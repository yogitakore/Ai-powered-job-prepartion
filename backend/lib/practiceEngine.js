import crypto from "crypto";
import { extractJson, runChatCompletion } from "./ai.js";

const DEFAULT_STARTER_CODE = {
  python: `def solve(raw_input: str):\n    # Write your solution here and return the output\n    return raw_input\n`,
  javascript: `function solve(rawInput) {\n  // Write your solution here and return the output\n  return rawInput;\n}\n`,
  cpp: `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string line;\n    getline(cin, line);\n    // Print your output to stdout\n    cout << line << endl;\n    return 0;\n}\n`,
  c: `#include <stdio.h>\n\nint main() {\n    char buf[256];\n    if (fgets(buf, sizeof(buf), stdin)) {\n        printf("%s", buf);\n    }\n    return 0;\n}\n`,
  java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String input = sc.hasNextLine() ? sc.nextLine() : "";\n        System.out.println(input);\n    }\n}\n`,
};

function normalizeQuestion(q, idx, fallbackTopic) {
  const rawType = String(q.type || "theory").toLowerCase();
  const type = ["mcq", "theory", "scenario", "coding"].includes(rawType)
    ? rawType
    : "theory";

  const base = {
    id: q.id || `q-${crypto.randomUUID().slice(0, 8)}-${idx + 1}`,
    type,
    chapter: q.chapter || (idx < 2 ? "Basic" : idx < 4 ? "Intermediate" : "Advanced"),
    title: q.title || `Question ${idx + 1}`,
    difficulty: q.difficulty || "Medium",
    topic: q.topic || fallbackTopic,
    prompt: q.prompt || "",
    hint: q.hint || "Break down the requirements and check edge cases step by step.",
    explanation: q.explanation || q.modelAnswer || "",
  };

  if (type === "mcq") {
    const opts =
      Array.isArray(q.options) && q.options.length >= 2
        ? q.options.slice(0, 4)
        : ["Option A", "Option B", "Option C", "Option D"];
    const correctIdx = Math.min(
      opts.length - 1,
      Math.max(0, Number(q.correctOptionIndex) || 0)
    );
    return {
      ...base,
      options: opts,
      correctOptionIndex: correctIdx,
      modelAnswer: opts[correctIdx],
    };
  }

  if (type === "coding") {
    const starter = q.starterCode && typeof q.starterCode === "object"
      ? { ...DEFAULT_STARTER_CODE, ...q.starterCode }
      : { ...DEFAULT_STARTER_CODE };
    const solutions = q.modelSolutions && typeof q.modelSolutions === "object"
      ? q.modelSolutions
      : { python: q.modelAnswer || starter.python };
    const testCases =
      Array.isArray(q.testCases) && q.testCases.length > 0
        ? q.testCases.map((tc, tIdx) => ({
            id: tc.id || `tc-${tIdx + 1}`,
            input: String(tc.input ?? ""),
            expectedOutput: String(tc.expectedOutput ?? ""),
            explanation: String(tc.explanation ?? ""),
          }))
        : [
            { id: "tc-1", input: "hello", expectedOutput: "olleh", explanation: "Basic sample" },
            { id: "tc-2", input: "PrepAI", expectedOutput: "IAperP", explanation: "Mixed case" },
          ];

    return {
      ...base,
      example: q.example || `Input: ${testCases[0].input}\nOutput: ${testCases[0].expectedOutput}`,
      starterCode: starter,
      testCases,
      modelSolutions: solutions,
      modelAnswer: solutions.python || solutions.javascript || "",
      timeSpaceComplexity: q.timeSpaceComplexity || "O(n) time, O(n) space",
    };
  }

  return {
    ...base,
    example: q.example || "",
    modelAnswer: q.modelAnswer || q.explanation || "",
  };
}

export function buildFallbackPracticeArenaSet({
  company,
  role,
  topic,
  difficulty,
  questionFormat,
  depth = "Basic to Advanced",
}) {
  const isCodingTopic = /python|java|c\+\+|c\b|javascript|typescript|go|rust|code|algo|sql|data structure/i.test(
    topic
  );

  const questions = [
    normalizeQuestion(
      {
        type: "mcq",
        chapter: "Chapter 1 · Basic Fundamentals",
        title: `${topic}: Core Foundations Check`,
        difficulty: "Easy",
        prompt: `Which statement best describes a core foundational principle of ${topic} in ${role} interviews at ${company}?`,
        options: [
          `Choosing clean abstractions, predictable time/space bounds, and clear edge-case handling`,
          `Ignoring input validation to minimize code length`,
          `Always favoring global mutable state over local scope`,
          `Avoiding modular decomposition in production code`,
        ],
        correctOptionIndex: 0,
        explanation: `Strong ${topic} solutions prioritize predictable complexity, modularity, and explicit edge-case handling.`,
      },
      0,
      topic
    ),
    normalizeQuestion(
      {
        type: "mcq",
        chapter: "Chapter 2 · Intermediate Mechanics",
        title: `${topic}: Complexity & Edge Case Trap`,
        difficulty,
        prompt: `When scaling ${topic} workloads for ${company}, what is the most common bottleneck to watch out for?`,
        options: [
          `Using descriptive variable names`,
          `Hidden O(n^2) nested scans, redundant allocations, or unindexed lookups`,
          `Writing unit tests before refactoring`,
          `Returning early on empty input`,
        ],
        correctOptionIndex: 1,
        explanation: `Quadratic scans, repeated memory allocations, or missing indexes degrade latency rapidly as input size grows.`,
      },
      1,
      topic
    ),
    normalizeQuestion(
      {
        type: "theory",
        chapter: "Chapter 3 · Deep Theory & Internals",
        title: `${topic}: Internal Architecture & Trade-offs`,
        difficulty,
        prompt: `Explain the internal mechanics, memory/execution model, and real-world trade-offs of ${topic} for a ${role} building systems at ${company}.`,
        hint: `Cover how data flows, complexity guarantees, and common pitfalls.`,
        modelAnswer: `A complete answer defines core primitives in ${topic}, contrasts naive vs optimal memory/execution behavior, explains concurrency or scaling constraints, and gives a concrete example from production ${role} systems.`,
      },
      2,
      topic
    ),
    normalizeQuestion(
      {
        type: "scenario",
        chapter: "Chapter 4 · Production Scenario",
        title: `${company} Production Scenario: ${topic}`,
        difficulty: "Hard",
        prompt: `At ${company}, a critical ${role} service relying on ${topic} begins timing out under a 5x traffic spike. Walk through how you diagnose, mitigate, and prevent recurrence.`,
        hint: `Think about profiling, bottlenecks, caching/batching, and observability.`,
        modelAnswer: `1) Triage via latency metrics, logs, and flamegraphs. 2) Identify hot path (N+1 queries, lock contention, or O(n^2) loop). 3) Apply immediate mitigation (rate limiting, caching, indexing). 4) Add load tests and regression alerts.`,
      },
      3,
      topic
    ),
  ];

  if (isCodingTopic || questionFormat === "Coding + Compiler" || questionFormat === "Mixed") {
    questions.push(
      normalizeQuestion(
        {
          type: "coding",
          chapter: "Chapter 5 · Applied Coding Lab",
          title: `${topic}: Sum of Unique Elements (Coding Lab)`,
          difficulty,
          prompt: `Given comma-separated integers as a single input string (e.g. "1,2,2,3"), write a program that computes and outputs the sum of all integers that appear strictly once.`,
          example: `Input: 1,2,2,3\nOutput: 4\nExplanation: 1 and 3 appear once -> 1 + 3 = 4.`,
          hint: `Use a hash map / frequency dictionary in O(n) time.`,
          starterCode: {
            python: `def solve(raw_input: str):\n    # raw_input is e.g. "1,2,2,3"\n    # Return the sum of numbers appearing once\n    pass\n`,
            javascript: `function solve(rawInput) {\n  // rawInput is e.g. "1,2,2,3"\n  // Return the sum of numbers appearing once\n  return 0;\n}\n`,
            cpp: `#include <iostream>\n#include <sstream>\n#include <unordered_map>\n#include <vector>\nusing namespace std;\n\nint main() {\n    string s;\n    getline(cin, s);\n    // Parse comma-separated ints and print sum of unique numbers\n    return 0;\n}\n`,
            c: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    char buf[1024];\n    if (!fgets(buf, sizeof(buf), stdin)) return 0;\n    // Parse comma-separated ints and print sum of unique numbers\n    return 0;\n}\n`,
            java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.hasNextLine() ? sc.nextLine().trim() : "";\n        // Parse comma-separated ints and print sum of unique numbers\n    }\n}\n`,
          },
          testCases: [
            { id: "tc-1", input: "1,2,2,3", expectedOutput: "4", explanation: "1 + 3 = 4" },
            { id: "tc-2", input: "5,5,5", expectedOutput: "0", explanation: "No unique elements" },
            { id: "tc-3", input: "10,20,10,30,40,30", expectedOutput: "60", explanation: "20 + 40 = 60" },
            { id: "tc-4", input: "7", expectedOutput: "7", explanation: "Single element" },
          ],
          modelSolutions: {
            python: `def solve(raw_input: str):\n    if not raw_input.strip():\n        return 0\n    nums = [int(x.strip()) for x in raw_input.split(",") if x.strip()]\n    freq = {}\n    for n in nums:\n        freq[n] = freq.get(n, 0) + 1\n    return sum(n for n, c in freq.items() if c == 1)\n`,
            javascript: `function solve(rawInput) {\n  if (!rawInput.trim()) return 0;\n  const nums = rawInput.split(",").map((x) => Number(x.trim())).filter((n) => !Number.isNaN(n));\n  const freq = new Map();\n  for (const n of nums) freq.set(n, (freq.get(n) || 0) + 1);\n  let total = 0;\n  for (const [n, c] of freq.entries()) if (c === 1) total += n;\n  return total;\n}\n`,
            cpp: `#include <iostream>\n#include <sstream>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    string s, token;\n    getline(cin, s);\n    stringstream ss(s);\n    unordered_map<int, int> freq;\n    while (getline(ss, token, ',')) {\n        if (!token.empty()) freq[stoi(token)]++;\n    }\n    long long sum = 0;\n    for (auto &kv : freq) if (kv.second == 1) sum += kv.first;\n    cout << sum << endl;\n    return 0;\n}\n`,
            c: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    char buf[2048];\n    if (!fgets(buf, sizeof(buf), stdin)) return 0;\n    int arr[512], n = 0;\n    char *tok = strtok(buf, ",\\n\\r ");\n    while (tok && n < 512) { arr[n++] = atoi(tok); tok = strtok(NULL, ",\\n\\r "); }\n    long long sum = 0;\n    for (int i = 0; i < n; i++) {\n        int cnt = 0;\n        for (int j = 0; j < n; j++) if (arr[i] == arr[j]) cnt++;\n        if (cnt == 1) sum += arr[i];\n    }\n    printf("%lld\\n", sum);\n    return 0;\n}\n`,
            java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.hasNextLine() ? sc.nextLine().trim() : "";\n        if (s.isEmpty()) { System.out.println(0); return; }\n        Map<Integer, Integer> freq = new HashMap<>();\n        for (String part : s.split(",")) {\n            int val = Integer.parseInt(part.trim());\n            freq.put(val, freq.getOrDefault(val, 0) + 1);\n        }\n        long sum = 0;\n        for (Map.Entry<Integer, Integer> e : freq.entrySet()) {\n            if (e.getValue() == 1) sum += e.getKey();\n        }\n        System.out.println(sum);\n    }\n}\n`,
          },
          timeSpaceComplexity: "O(n) time, O(n) space",
        },
        4,
        topic
      )
    );
  }

  return {
    id: crypto.randomUUID(),
    company,
    role,
    topic,
    difficulty,
    questionFormat,
    depth,
    setTitle: `${company} · ${topic} (${depth})`,
    createdAt: new Date().toISOString(),
    problems: questions,
  };
}

export async function generatePracticeArenaSet({
  company,
  role,
  experienceLevel,
  topic,
  difficulty,
  questionFormat = "Mixed",
  depth = "Basic to Advanced",
  avoidTitles = [],
  seed = Date.now(),
}) {
  const avoidNote =
    avoidTitles.length > 0
      ? `IMPORTANT: Do NOT repeat any of these previous questions: ${avoidTitles.slice(0, 8).join(" | ")}. Variation seed: ${seed}.`
      : `Variation seed: ${seed}.`;

  const formatInstruction =
    questionFormat === "MCQ Only"
      ? "Generate 5 MCQ questions progressing from Basic -> Intermediate -> Advanced chapters."
      : questionFormat === "Coding + Compiler"
      ? "Generate 3 Coding questions (Basic, Intermediate, Advanced chapters) with starterCode in python, javascript, cpp, c, java and 4 deterministic stdin->stdout testCases each."
      : questionFormat === "Theory & Scenario"
      ? "Generate 2 Theory questions and 3 Production Scenario questions progressing from Basic -> Advanced chapters."
      : "Generate 5 questions covering Basic to Advanced chapters: 2 MCQ, 1 Theory, 1 Production Scenario, and 1 Coding question with starterCode (python, javascript, cpp, c, java) and 4 deterministic testCases.";

  const systemPrompt = `You are a principal engineer and curriculum architect creating a comprehensive Practice Arena module for ${company} (${role}, ${experienceLevel}).
Cover ALL chapters from Basic to Advanced for the requested topic.
For any "coding" question:
- Python & JavaScript starterCode MUST define \`solve(raw_input)\` / \`solve(rawInput)\` returning a string or number/primitive (NO external libraries).
- C, C++, and Java starterCode MUST read from stdin and print exact expectedOutput to stdout.
- TestCases MUST have simple single-line string \`input\` and exact single-line string \`expectedOutput\`.

Return valid JSON matching:
{
  "setTitle": "string",
  "problems": [
    {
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
      "starterCode": { "python": "string", "javascript": "string", "cpp": "string", "c": "string", "java": "string" },
      "testCases": [{ "id": "tc-1", "input": "string", "expectedOutput": "string", "explanation": "string" }],
      "modelSolutions": { "python": "string", "javascript": "string", "cpp": "string", "c": "string", "java": "string" },
      "timeSpaceComplexity": "string"
    }
  ]
}`;

  const userPrompt = `Topic: ${topic}
Coverage: ${depth}
Difficulty: ${difficulty}
Target: ${experienceLevel} ${role} at ${company}
${formatInstruction}
${avoidNote}`;

  try {
    const raw = await runChatCompletion({
      messages: [{ role: "user", content: userPrompt }],
      systemPrompt,
      temperature: 0.75,
      jsonMode: true,
    });
    const parsed = extractJson(raw);
    const rawList = Array.isArray(parsed.problems) ? parsed.problems : [];
    if (rawList.length === 0) {
      throw new Error("Empty problem list");
    }

    return {
      id: crypto.randomUUID(),
      company,
      role,
      experienceLevel,
      topic,
      difficulty,
      questionFormat,
      depth,
      setTitle: parsed.setTitle || `${company} · ${topic} (${depth})`,
      createdAt: new Date().toISOString(),
      problems: rawList.map((q, idx) => normalizeQuestion(q, idx, topic)),
    };
  } catch (err) {
    console.error("Practice Arena generator fallback:", err.message);
    return buildFallbackPracticeArenaSet({
      company,
      role,
      topic,
      difficulty,
      questionFormat,
      depth,
    });
  }
}
