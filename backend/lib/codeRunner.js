import { execFile, execFileSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import { extractJson, runChatCompletion } from "./ai.js";

function normalizeOutput(val) {
  return String(val ?? "")
    .replace(/\r\n/g, "\n")
    .trim();
}

function runSubprocess(command, args, stdinText, timeoutMs = 3000) {
  return new Promise((resolve) => {
    const child = execFile(
      command,
      args,
      { timeout: timeoutMs, maxBuffer: 512 * 1024 },
      (error, stdout, stderr) => {
        if (error && error.killed) {
          resolve({
            stdout: normalizeOutput(stdout),
            stderr: "Time Limit Exceeded (3s)",
            exitCode: 124,
          });
          return;
        }
        resolve({
          stdout: normalizeOutput(stdout),
          stderr: normalizeOutput(stderr || (error && !stdout ? error.message : "")),
          exitCode: error ? error.code || 1 : 0,
        });
      }
    );
    if (child.stdin) {
      child.stdin.write(String(stdinText ?? ""));
      child.stdin.end();
    }
  });
}

async function runNativeTests({ language, code, testCases }) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "prepai-code-"));
  const ext = language === "python" ? "py" : "js";
  const filePath = path.join(tmpDir, `solution.${ext}`);

  let wrappedCode = code;
  if (language === "javascript" && !code.includes("process.stdin") && !code.includes("fs.readFileSync")) {
    wrappedCode = `${code}

;(function() {
  const fs = require("fs");
  const raw = fs.readFileSync(0, "utf8").trim();
  if (typeof solve === "function") {
    const out = solve(raw);
    if (out !== undefined) console.log(typeof out === "object" ? JSON.stringify(out) : String(out));
  }
})();`;
  } else if (language === "python" && !code.includes("sys.stdin") && !code.includes("input(")) {
    wrappedCode = `${code}

if __name__ == "__main__":
    import sys, json
    raw = sys.stdin.read().strip()
    if "solve" in globals() and callable(globals()["solve"]):
        out = solve(raw)
        if out is not None:
            print(json.dumps(out) if isinstance(out, (dict, list)) else out)
`;
  }

  fs.writeFileSync(filePath, wrappedCode, "utf8");
  let cmd = "node";
  if (language === "python") {
    const pyBin = ["python3", "python"].find((bin) => {
      try {
        execFileSync(bin, ["--version"], { stdio: "ignore", timeout: 1500 });
        return true;
      } catch {
        return false;
      }
    });
    if (!pyBin) {
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      } catch {
        // ignore cleanup failure
      }
      return null;
    }
    cmd = pyBin;
  }

  try {
    const results = [];
    for (let i = 0; i < testCases.length; i += 1) {
      const tc = testCases[i];
      const execRes = await runSubprocess(cmd, [filePath], tc.input || "");
      const expected = normalizeOutput(tc.expectedOutput);
      const actual = execRes.stdout;
      const passed = execRes.exitCode === 0 && actual === expected;

      results.push({
        id: tc.id || `tc-${i + 1}`,
        input: tc.input || "",
        expectedOutput: expected,
        actualOutput: actual,
        stderr: execRes.stderr,
        passed,
      });
    }
    return { engine: `native-${cmd}`, results };
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // ignore temp cleanup failure
    }
  }
}

async function runSimulatedTests({ language, code, problem, testCases }) {
  const systemPrompt = `You are a strict compiler and test-case execution engine for ${language.toUpperCase()}.
Analyze the candidate's ${language} code carefully for syntax errors, logic bugs, and exact stdout behavior on each test case.
Return valid JSON matching:
{
  "compileError": "string or empty if valid",
  "results": [
    {
      "id": "tc-1",
      "actualOutput": "exact stdout string",
      "stderr": "runtime error if any, else empty",
      "passed": true
    }
  ]
}`;

  const userPrompt = `Problem: ${problem?.title || "Coding Challenge"}
Language: ${language}
Code:
\`\`\`${language}
${code}
\`\`\`

Test Cases:
${JSON.stringify(
  testCases.map((tc, idx) => ({
    id: tc.id || `tc-${idx + 1}`,
    input: tc.input,
    expectedOutput: tc.expectedOutput,
  })),
  null,
  2
)}`;

  try {
    const raw = await runChatCompletion({
      messages: [{ role: "user", content: userPrompt }],
      systemPrompt,
      temperature: 0.1,
      jsonMode: true,
    });
    const parsed = extractJson(raw);
    const compileError = String(parsed.compileError || "").trim();
    const aiResults = Array.isArray(parsed.results) ? parsed.results : [];

    const results = testCases.map((tc, idx) => {
      const id = tc.id || `tc-${idx + 1}`;
      const match = aiResults.find((r) => r.id === id) || aiResults[idx] || {};
      const expected = normalizeOutput(tc.expectedOutput);
      const actual = normalizeOutput(match.actualOutput);
      const passed = !compileError && Boolean(match.passed ?? actual === expected);
      return {
        id,
        input: tc.input || "",
        expectedOutput: expected,
        actualOutput: compileError ? "" : actual,
        stderr: compileError || String(match.stderr || ""),
        passed,
      };
    });

    return { engine: `ai-compiler-${language}`, compileError, results };
  } catch {
    return {
      engine: `fallback-${language}`,
      compileError: "",
      results: testCases.map((tc, idx) => ({
        id: tc.id || `tc-${idx + 1}`,
        input: tc.input || "",
        expectedOutput: normalizeOutput(tc.expectedOutput),
        actualOutput: "",
        stderr: "Could not execute test case right now. Check syntax or try Python/JavaScript.",
        passed: false,
      })),
    };
  }
}

export async function executeCodeAgainstTestCases({
  language = "python",
  code = "",
  problem = {},
  testCases = [],
}) {
  const lang = String(language || "python").toLowerCase();
  const safeCases = Array.isArray(testCases) ? testCases : [];

  if (!code.trim()) {
    return {
      id: crypto.randomUUID(),
      language: lang,
      passedCount: 0,
      totalCount: safeCases.length,
      score: 0,
      results: safeCases.map((tc, i) => ({
        id: tc.id || `tc-${i + 1}`,
        input: tc.input || "",
        expectedOutput: normalizeOutput(tc.expectedOutput),
        actualOutput: "",
        stderr: "No code provided.",
        passed: false,
      })),
    };
  }

  let runOut;
  if (lang === "python" || lang === "javascript") {
    runOut = await runNativeTests({ language: lang, code, testCases: safeCases });
    if (!runOut) {
      runOut = await runSimulatedTests({
        language: lang,
        code,
        problem,
        testCases: safeCases,
      });
    }
  } else {
    runOut = await runSimulatedTests({
      language: lang,
      code,
      problem,
      testCases: safeCases,
    });
  }

  const passedCount = runOut.results.filter((r) => r.passed).length;
  const totalCount = runOut.results.length;
  const score = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0;

  return {
    id: crypto.randomUUID(),
    language: lang,
    engine: runOut.engine,
    compileError: runOut.compileError || "",
    passedCount,
    totalCount,
    score,
    results: runOut.results,
  };
}
