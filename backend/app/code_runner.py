import json
import shutil
import subprocess
import sys
import tempfile
import uuid
from pathlib import Path
from typing import Any

from .ai import extract_json, run_chat_completion


def _normalize_output(val: Any) -> str:
    return str("" if val is None else val).replace("\r\n", "\n").strip()


def _run_subprocess(cmd: list[str], stdin_text: str, timeout_sec: float = 3.0) -> dict[str, Any]:
    try:
        completed = subprocess.run(
            cmd,
            input=str(stdin_text or ""),
            capture_output=True,
            text=True,
            timeout=timeout_sec,
        )
        stderr = _normalize_output(completed.stderr)
        return {
            "stdout": _normalize_output(completed.stdout),
            "stderr": stderr,
            "exitCode": completed.returncode,
        }
    except subprocess.TimeoutExpired as exc:
        return {
            "stdout": _normalize_output(exc.stdout or ""),
            "stderr": "Time Limit Exceeded (3s)",
            "exitCode": 124,
        }


def _run_native_tests(
    language: str, code: str, test_cases: list[dict[str, Any]]
) -> dict[str, Any] | None:
    if language == "javascript":
        node_bin = shutil.which("node")
        if not node_bin:
            return None
        cmd_prefix = [node_bin]
        ext = "js"
        wrapped_code = code
        if "process.stdin" not in code and "fs.readFileSync" not in code:
            wrapped_code = (
                f"{code}\n\n"
                ';(function() {\n'
                '  const fs = require("fs");\n'
                '  const raw = fs.readFileSync(0, "utf8").trim();\n'
                '  if (typeof solve === "function") {\n'
                '    const out = solve(raw);\n'
                '    if (out !== undefined) console.log(typeof out === "object" ? JSON.stringify(out) : String(out));\n'
                '  }\n'
                "})();\n"
            )
    else:
        cmd_prefix = [sys.executable]
        ext = "py"
        wrapped_code = code
        if "sys.stdin" not in code and "input(" not in code:
            wrapped_code = (
                f"{code}\n\n"
                'if __name__ == "__main__":\n'
                "    import sys, json\n"
                "    raw = sys.stdin.read().strip()\n"
                '    if "solve" in globals() and callable(globals()["solve"]):\n'
                '        out = globals()["solve"](raw)\n'
                "        if out is not None:\n"
                "            print(json.dumps(out) if isinstance(out, (dict, list)) else out)\n"
            )

    with tempfile.TemporaryDirectory(prefix="prepai-code-") as tmp_dir:
        file_path = Path(tmp_dir) / f"solution.{ext}"
        file_path.write_text(wrapped_code, encoding="utf-8")

        results = []
        for idx, tc in enumerate(test_cases):
            exec_res = _run_subprocess([*cmd_prefix, str(file_path)], str(tc.get("input") or ""))
            expected = _normalize_output(tc.get("expectedOutput"))
            actual = exec_res["stdout"]
            passed = exec_res["exitCode"] == 0 and actual == expected
            results.append(
                {
                    "id": tc.get("id") or f"tc-{idx + 1}",
                    "input": tc.get("input") or "",
                    "expectedOutput": expected,
                    "actualOutput": actual,
                    "stderr": exec_res["stderr"],
                    "passed": passed,
                }
            )
        engine_name = "native-python" if language == "python" else "native-node"
        return {"engine": engine_name, "results": results}


def _run_simulated_tests(
    language: str, code: str, problem: dict[str, Any], test_cases: list[dict[str, Any]]
) -> dict[str, Any]:
    system_prompt = f"""You are a strict compiler and test-case execution engine for {language.upper()}.
Analyze the candidate's {language} code carefully for syntax errors, logic bugs, and exact stdout behavior on each test case.
Return valid JSON matching:
{{
  "compileError": "string or empty if valid",
  "results": [
    {{
      "id": "tc-1",
      "actualOutput": "exact stdout string",
      "stderr": "runtime error if any, else empty",
      "passed": true
    }}
  ]
}}"""

    formatted_cases = json.dumps(
        [
            {
                "id": tc.get("id") or f"tc-{idx + 1}",
                "input": tc.get("input"),
                "expectedOutput": tc.get("expectedOutput"),
            }
            for idx, tc in enumerate(test_cases)
        ],
        indent=2,
    )
    user_prompt = (
        f"Problem: {problem.get('title') or 'Coding Challenge'}\n"
        f"Language: {language}\n"
        f"Code:\n```{language}\n{code}\n```\n\n"
        f"Test Cases:\n{formatted_cases}"
    )

    try:
        raw = run_chat_completion(
            messages=[{"role": "user", "content": user_prompt}],
            system_prompt=system_prompt,
            temperature=0.1,
            json_mode=True,
        )
        parsed = extract_json(raw)
        compile_error = str(parsed.get("compileError") or "").strip()
        ai_results = parsed.get("results") if isinstance(parsed.get("results"), list) else []

        results = []
        for idx, tc in enumerate(test_cases):
            tc_id = tc.get("id") or f"tc-{idx + 1}"
            match = next((r for r in ai_results if r.get("id") == tc_id), None)
            if match is None and idx < len(ai_results):
                match = ai_results[idx]
            match = match or {}

            expected = _normalize_output(tc.get("expectedOutput"))
            actual = _normalize_output(match.get("actualOutput"))
            passed = not compile_error and bool(
                match["passed"] if "passed" in match else actual == expected
            )
            results.append(
                {
                    "id": tc_id,
                    "input": tc.get("input") or "",
                    "expectedOutput": expected,
                    "actualOutput": "" if compile_error else actual,
                    "stderr": compile_error or str(match.get("stderr") or ""),
                    "passed": passed,
                }
            )
        return {"engine": f"ai-compiler-{language}", "compileError": compile_error, "results": results}
    except Exception:
        return {
            "engine": f"fallback-{language}",
            "compileError": "",
            "results": [
                {
                    "id": tc.get("id") or f"tc-{idx + 1}",
                    "input": tc.get("input") or "",
                    "expectedOutput": _normalize_output(tc.get("expectedOutput")),
                    "actualOutput": "",
                    "stderr": "Could not execute test case right now. Check syntax or try Python.",
                    "passed": False,
                }
                for idx, tc in enumerate(test_cases)
            ],
        }


def execute_code_against_test_cases(
    language: str = "python",
    code: str = "",
    problem: dict[str, Any] | None = None,
    test_cases: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    lang = str(language or "python").lower()
    safe_cases = test_cases if isinstance(test_cases, list) else []
    safe_problem = problem if isinstance(problem, dict) else {}

    if not code.strip():
        return {
            "id": str(uuid.uuid4()),
            "language": lang,
            "passedCount": 0,
            "totalCount": len(safe_cases),
            "score": 0,
            "results": [
                {
                    "id": tc.get("id") or f"tc-{idx + 1}",
                    "input": tc.get("input") or "",
                    "expectedOutput": _normalize_output(tc.get("expectedOutput")),
                    "actualOutput": "",
                    "stderr": "No code provided.",
                    "passed": False,
                }
                for idx, tc in enumerate(safe_cases)
            ],
        }

    run_out = None
    if lang in ("python", "javascript"):
        run_out = _run_native_tests(lang, code, safe_cases)
    if run_out is None:
        run_out = _run_simulated_tests(lang, code, safe_problem, safe_cases)

    passed_count = sum(1 for r in run_out["results"] if r["passed"])
    total_count = len(run_out["results"])
    score = round((passed_count / total_count) * 100) if total_count > 0 else 0

    return {
        "id": str(uuid.uuid4()),
        "language": lang,
        "engine": run_out["engine"],
        "compileError": run_out.get("compileError") or "",
        "passedCount": passed_count,
        "totalCount": total_count,
        "score": score,
        "results": run_out["results"],
    }
