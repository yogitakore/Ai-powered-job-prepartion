import re
import time
import uuid
from datetime import datetime, timezone
from typing import Any

from .ai import extract_json, run_chat_completion

DEFAULT_STARTER_CODE = {
    "python": "def solve(raw_input: str):\n    # Write your solution here and return the output\n    return raw_input\n",
    "javascript": "function solve(rawInput) {\n  // Write your solution here and return the output\n  return rawInput;\n}\n",
    "cpp": "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string line;\n    getline(cin, line);\n    // Print your output to stdout\n    cout << line << endl;\n    return 0;\n}\n",
    "c": '#include <stdio.h>\n\nint main() {\n    char buf[256];\n    if (fgets(buf, sizeof(buf), stdin)) {\n        printf("%s", buf);\n    }\n    return 0;\n}\n',
    "java": 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String input = sc.hasNextLine() ? sc.nextLine() : "";\n        System.out.println(input);\n    }\n}\n',
}


def _iso_now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def _normalize_question(q: dict[str, Any], idx: int, fallback_topic: str) -> dict[str, Any]:
    raw_type = str(q.get("type") or "theory").lower()
    q_type = raw_type if raw_type in ("mcq", "theory", "scenario", "coding") else "theory"

    base: dict[str, Any] = {
        "id": q.get("id") or f"q-{str(uuid.uuid4())[:8]}-{idx + 1}",
        "type": q_type,
        "chapter": q.get("chapter") or ("Basic" if idx < 2 else "Intermediate" if idx < 4 else "Advanced"),
        "title": q.get("title") or f"Question {idx + 1}",
        "difficulty": q.get("difficulty") or "Medium",
        "topic": q.get("topic") or fallback_topic,
        "prompt": q.get("prompt") or "",
        "hint": q.get("hint") or "Break down the requirements and check edge cases step by step.",
        "explanation": q.get("explanation") or q.get("modelAnswer") or "",
    }

    if q_type == "mcq":
        raw_opts = q.get("options")
        opts = (
            raw_opts[:4]
            if isinstance(raw_opts, list) and len(raw_opts) >= 2
            else ["Option A", "Option B", "Option C", "Option D"]
        )
        try:
            correct_idx = int(q.get("correctOptionIndex") or 0)
        except (TypeError, ValueError):
            correct_idx = 0
        correct_idx = min(len(opts) - 1, max(0, correct_idx))
        return {
            **base,
            "options": opts,
            "correctOptionIndex": correct_idx,
            "modelAnswer": opts[correct_idx],
        }

    if q_type == "coding":
        starter = (
            {**DEFAULT_STARTER_CODE, **q["starterCode"]}
            if isinstance(q.get("starterCode"), dict)
            else dict(DEFAULT_STARTER_CODE)
        )
        solutions = (
            q["modelSolutions"]
            if isinstance(q.get("modelSolutions"), dict)
            else {"python": q.get("modelAnswer") or starter["python"]}
        )
        raw_cases = q.get("testCases")
        test_cases = (
            [
                {
                    "id": tc.get("id") or f"tc-{t_idx + 1}",
                    "input": str(tc.get("input") if tc.get("input") is not None else ""),
                    "expectedOutput": str(
                        tc.get("expectedOutput") if tc.get("expectedOutput") is not None else ""
                    ),
                    "explanation": str(tc.get("explanation") or ""),
                }
                for t_idx, tc in enumerate(raw_cases)
            ]
            if isinstance(raw_cases, list) and len(raw_cases) > 0
            else [
                {"id": "tc-1", "input": "hello", "expectedOutput": "olleh", "explanation": "Basic sample"},
                {"id": "tc-2", "input": "PrepAI", "expectedOutput": "IAperP", "explanation": "Mixed case"},
            ]
        )
        return {
            **base,
            "example": q.get("example")
            or f"Input: {test_cases[0]['input']}\nOutput: {test_cases[0]['expectedOutput']}",
            "starterCode": starter,
            "testCases": test_cases,
            "modelSolutions": solutions,
            "modelAnswer": solutions.get("python") or solutions.get("javascript") or "",
            "timeSpaceComplexity": q.get("timeSpaceComplexity") or "O(n) time, O(n) space",
        }

    return {
        **base,
        "example": q.get("example") or "",
        "modelAnswer": q.get("modelAnswer") or q.get("explanation") or "",
    }


def build_fallback_practice_arena_set(
    company: str,
    role: str,
    topic: str,
    difficulty: str,
    question_format: str = "Mixed",
    depth: str = "Basic to Advanced",
) -> dict[str, Any]:
    is_coding_topic = bool(
        re.search(
            r"python|java|c\+\+|c\b|javascript|typescript|go|rust|code|algo|sql|data structure",
            topic,
            re.IGNORECASE,
        )
    )

    questions = [
        _normalize_question(
            {
                "type": "mcq",
                "chapter": "Chapter 1 · Basic Fundamentals",
                "title": f"{topic}: Core Foundations Check",
                "difficulty": "Easy",
                "prompt": f"Which statement best describes a core foundational principle of {topic} in {role} interviews at {company}?",
                "options": [
                    "Choosing clean abstractions, predictable time/space bounds, and clear edge-case handling",
                    "Ignoring input validation to minimize code length",
                    "Always favoring global mutable state over local scope",
                    "Avoiding modular decomposition in production code",
                ],
                "correctOptionIndex": 0,
                "explanation": f"Strong {topic} solutions prioritize predictable complexity, modularity, and explicit edge-case handling.",
            },
            0,
            topic,
        ),
        _normalize_question(
            {
                "type": "mcq",
                "chapter": "Chapter 2 · Intermediate Mechanics",
                "title": f"{topic}: Complexity & Edge Case Trap",
                "difficulty": difficulty,
                "prompt": f"When scaling {topic} workloads for {company}, what is the most common bottleneck to watch out for?",
                "options": [
                    "Using descriptive variable names",
                    "Hidden O(n^2) nested scans, redundant allocations, or unindexed lookups",
                    "Writing unit tests before refactoring",
                    "Returning early on empty input",
                ],
                "correctOptionIndex": 1,
                "explanation": "Quadratic scans, repeated memory allocations, or missing indexes degrade latency rapidly as input size grows.",
            },
            1,
            topic,
        ),
        _normalize_question(
            {
                "type": "theory",
                "chapter": "Chapter 3 · Deep Theory & Internals",
                "title": f"{topic}: Internal Architecture & Trade-offs",
                "difficulty": difficulty,
                "prompt": f"Explain the internal mechanics, memory/execution model, and real-world trade-offs of {topic} for a {role} building systems at {company}.",
                "hint": "Cover how data flows, complexity guarantees, and common pitfalls.",
                "modelAnswer": f"A complete answer defines core primitives in {topic}, contrasts naive vs optimal memory/execution behavior, explains concurrency or scaling constraints, and gives a concrete example from production {role} systems.",
            },
            2,
            topic,
        ),
        _normalize_question(
            {
                "type": "scenario",
                "chapter": "Chapter 4 · Production Scenario",
                "title": f"{company} Production Scenario: {topic}",
                "difficulty": "Hard",
                "prompt": f"At {company}, a critical {role} service relying on {topic} begins timing out under a 5x traffic spike. Walk through how you diagnose, mitigate, and prevent recurrence.",
                "hint": "Think about profiling, bottlenecks, caching/batching, and observability.",
                "modelAnswer": "1) Triage via latency metrics, logs, and flamegraphs. 2) Identify hot path (N+1 queries, lock contention, or O(n^2) loop). 3) Apply immediate mitigation (rate limiting, caching, indexing). 4) Add load tests and regression alerts.",
            },
            3,
            topic,
        ),
    ]

    if is_coding_topic or question_format in ("Coding + Compiler", "Mixed"):
        questions.append(
            _normalize_question(
                {
                    "type": "coding",
                    "chapter": "Chapter 5 · Applied Coding Lab",
                    "title": f"{topic}: Sum of Unique Elements (Coding Lab)",
                    "difficulty": difficulty,
                    "prompt": 'Given comma-separated integers as a single input string (e.g. "1,2,2,3"), write a program that computes and outputs the sum of all integers that appear strictly once.',
                    "example": "Input: 1,2,2,3\nOutput: 4\nExplanation: 1 and 3 appear once -> 1 + 3 = 4.",
                    "hint": "Use a hash map / frequency dictionary in O(n) time.",
                    "starterCode": {
                        "python": 'def solve(raw_input: str):\n    # raw_input is e.g. "1,2,2,3"\n    # Return the sum of numbers appearing once\n    pass\n',
                        "javascript": 'function solve(rawInput) {\n  // rawInput is e.g. "1,2,2,3"\n  // Return the sum of numbers appearing once\n  return 0;\n}\n',
                        "cpp": "#include <iostream>\n#include <sstream>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    string s;\n    getline(cin, s);\n    return 0;\n}\n",
                        "c": "#include <stdio.h>\nint main() {\n    char buf[1024];\n    if (!fgets(buf, sizeof(buf), stdin)) return 0;\n    return 0;\n}\n",
                        "java": 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.hasNextLine() ? sc.nextLine().trim() : "";\n    }\n}\n',
                    },
                    "testCases": [
                        {"id": "tc-1", "input": "1,2,2,3", "expectedOutput": "4", "explanation": "1 + 3 = 4"},
                        {"id": "tc-2", "input": "5,5,5", "expectedOutput": "0", "explanation": "No unique elements"},
                        {"id": "tc-3", "input": "10,20,10,30,40,30", "expectedOutput": "60", "explanation": "20 + 40 = 60"},
                        {"id": "tc-4", "input": "7", "expectedOutput": "7", "explanation": "Single element"},
                    ],
                    "modelSolutions": {
                        "python": 'def solve(raw_input: str):\n    if not raw_input.strip():\n        return 0\n    nums = [int(x.strip()) for x in raw_input.split(",") if x.strip()]\n    freq = {}\n    for n in nums:\n        freq[n] = freq.get(n, 0) + 1\n    return sum(n for n, c in freq.items() if c == 1)\n',
                        "javascript": 'function solve(rawInput) {\n  if (!rawInput.trim()) return 0;\n  const nums = rawInput.split(",").map((x) => Number(x.trim())).filter((n) => !Number.isNaN(n));\n  const freq = new Map();\n  for (const n of nums) freq.set(n, (freq.get(n) || 0) + 1);\n  let total = 0;\n  for (const [n, c] of freq.entries()) if (c === 1) total += n;\n  return total;\n}\n',
                    },
                    "timeSpaceComplexity": "O(n) time, O(n) space",
                },
                4,
                topic,
            )
        )

    return {
        "id": str(uuid.uuid4()),
        "company": company,
        "role": role,
        "topic": topic,
        "difficulty": difficulty,
        "questionFormat": question_format,
        "depth": depth,
        "setTitle": f"{company} · {topic} ({depth})",
        "createdAt": _iso_now(),
        "problems": questions,
    }


def generate_practice_arena_set(
    company: str,
    role: str,
    experience_level: str,
    topic: str,
    difficulty: str,
    question_format: str = "Mixed",
    depth: str = "Basic to Advanced",
    avoid_titles: list[str] | None = None,
    seed: Any = None,
) -> dict[str, Any]:
    seed_val = seed if seed is not None else int(time.time() * 1000)
    avoid = avoid_titles or []
    avoid_note = (
        f"IMPORTANT: Do NOT repeat any of these previous questions: {' | '.join(avoid[:8])}. Variation seed: {seed_val}."
        if avoid
        else f"Variation seed: {seed_val}."
    )

    if question_format == "MCQ Only":
        format_instruction = "Generate 5 MCQ questions progressing from Basic -> Intermediate -> Advanced chapters."
    elif question_format == "Coding + Compiler":
        format_instruction = "Generate 3 Coding questions (Basic, Intermediate, Advanced chapters) with starterCode in python, javascript, cpp, c, java and 4 deterministic stdin->stdout testCases each."
    elif question_format == "Theory & Scenario":
        format_instruction = "Generate 2 Theory questions and 3 Production Scenario questions progressing from Basic -> Advanced chapters."
    else:
        format_instruction = "Generate 5 questions covering Basic to Advanced chapters: 2 MCQ, 1 Theory, 1 Production Scenario, and 1 Coding question with starterCode (python, javascript, cpp, c, java) and 4 deterministic testCases."

    system_prompt = f"""You are a principal engineer and curriculum architect creating a comprehensive Practice Arena module for {company} ({role}, {experience_level}).
Cover ALL chapters from Basic to Advanced for the requested topic.
For any "coding" question:
- Python & JavaScript starterCode MUST define `solve(raw_input)` / `solve(rawInput)` returning a string or number/primitive (NO external libraries).
- C, C++, and Java starterCode MUST read from stdin and print exact expectedOutput to stdout.
- TestCases MUST have simple single-line string `input` and exact single-line string `expectedOutput`.

Return valid JSON matching:
{{
  "setTitle": "string",
  "problems": [
    {{
      "id": "string",
      "type": "mcq | theory | scenario | coding",
      "chapter": "Chapter label e.g. Chapter 1 · Basic",
      "title": "string",
      "difficulty": "Easy | Medium | Hard",
      "topic": "string",
      "prompt": "string",
      "options": ["A", "B", "C", "D"],
      "correctOptionIndex": 0,
      "hint": "string",
      "explanation": "string",
      "modelAnswer": "string",
      "example": "string",
      "starterCode": {{ "python": "string", "javascript": "string", "cpp": "string", "c": "string", "java": "string" }},
      "testCases": [{{ "id": "tc-1", "input": "string", "expectedOutput": "string", "explanation": "string" }}],
      "modelSolutions": {{ "python": "string", "javascript": "string", "cpp": "string", "c": "string", "java": "string" }},
      "timeSpaceComplexity": "string"
    }}
  ]
}}"""

    user_prompt = (
        f"Topic: {topic}\n"
        f"Coverage: {depth}\n"
        f"Difficulty: {difficulty}\n"
        f"Target: {experience_level} {role} at {company}\n"
        f"{format_instruction}\n"
        f"{avoid_note}"
    )

    try:
        raw = run_chat_completion(
            messages=[{"role": "user", "content": user_prompt}],
            system_prompt=system_prompt,
            temperature=0.75,
            json_mode=True,
        )
        parsed = extract_json(raw)
        raw_list = parsed.get("problems") if isinstance(parsed.get("problems"), list) else []
        if not raw_list:
            raise ValueError("Empty problem list")

        return {
            "id": str(uuid.uuid4()),
            "company": company,
            "role": role,
            "experienceLevel": experience_level,
            "topic": topic,
            "difficulty": difficulty,
            "questionFormat": question_format,
            "depth": depth,
            "setTitle": parsed.get("setTitle") or f"{company} · {topic} ({depth})",
            "createdAt": _iso_now(),
            "problems": [_normalize_question(q, idx, topic) for idx, q in enumerate(raw_list)],
        }
    except Exception as err:
        print(f"Practice Arena generator fallback: {err}")
        return build_fallback_practice_arena_set(
            company=company,
            role=role,
            topic=topic,
            difficulty=difficulty,
            question_format=question_format,
            depth=depth,
        )
