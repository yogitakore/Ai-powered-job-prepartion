import crypto from "crypto";
import { extractJson, runChatCompletion } from "./ai.js";
import {
  HARD_APTITUDE_BANK,
  HARD_DATA_TECH_BANK,
  HARD_SWE_TECH_BANK,
  HARD_VERBAL_BANK,
  shuffleAndTake,
} from "./questionBank.js";

function isDataRole(role = "") {
  return /data|ml|machine learning|ai|genai|scientist|analyst|analytics/i.test(role);
}

const SIMPLE_DATA_PROBLEMS = [
  {
    skill: "Python / Moving Average Filter",
    question:
      "Implement `solve(raw)` where `raw` is `k|v1,v2,...,vn`. Return a JSON array of simple moving averages (rounded to 2 decimal places) for every contiguous window of size `k`. Example: `'3|10,20,30,40'` -> `[20, 30]`.",
    starterByLanguage: {
      python: "def solve(raw: str):\n    k_str, arr_str = raw.strip().split('|')\n    k = int(k_str)\n    nums = [float(x) for x in arr_str.split(',') if x]\n    # Return list of rounded 2-decimal averages\n    return []\n",
      javascript: "function solve(raw) {\n  const [kStr, arrStr] = raw.trim().split('|');\n  const k = Number(kStr);\n  const nums = arrStr.split(',').filter(Boolean).map(Number);\n  // Return array of 2-decimal averages\n  return [];\n}\n",
      c: "#include <stdio.h>\nint main() { /* Read k|nums from stdin and print JSON array */ return 0; }\n",
      cpp: "#include <iostream>\nint main() { /* Read k|nums from stdin and print JSON array */ return 0; }\n",
      java: "public class Solution { public static void main(String[] args) { /* Read k|nums and print JSON array */ } }\n",
    },
    testCases: [
      { id: "tc-1", input: "3|10,20,30,40", expectedOutput: "[20.0, 30.0]" },
      { id: "tc-2", input: "2|1,3,5,7", expectedOutput: "[2.0, 4.0, 6.0]" },
      { id: "tc-3", input: "4|2,4,6,8", expectedOutput: "[5.0]" },
      { id: "tc-4", input: "2|1,2,4", expectedOutput: "[1.5, 3.0]" },
    ],
  },
  {
    skill: "Python / Z-Score Outlier Count",
    question:
      "Implement `solve(raw)` where `raw` is comma-separated integers/floats (e.g. `'10,12,11,13,100'`). Return the count of values whose absolute sample/population z-score is strictly greater than 1.5 (use population mean & std).",
    starterByLanguage: {
      python: "import math\n\ndef solve(raw: str):\n    nums = [float(x) for x in raw.strip().split(',') if x]\n    # Return integer count where |x - mean| / std > 1.5\n    return 0\n",
      javascript: "function solve(raw) {\n  const nums = raw.trim().split(',').filter(Boolean).map(Number);\n  // Return count where |x - mean| / std > 1.5\n  return 0;\n}\n",
      c: "#include <stdio.h>\nint main() { /* Print outlier count */ return 0; }\n",
      cpp: "#include <iostream>\nint main() { /* Print outlier count */ return 0; }\n",
      java: "public class Solution { public static void main(String[] args) { /* Print outlier count */ } }\n",
    },
    testCases: [
      { id: "tc-1", input: "10,12,11,13,100", expectedOutput: "1" },
      { id: "tc-2", input: "5,5,5,5", expectedOutput: "0" },
      { id: "tc-3", input: "1,1,1,1,1,1,20", expectedOutput: "1" },
      { id: "tc-4", input: "-50,2,2,2,2,2,2,60", expectedOutput: "2" },
    ],
  },
];

const HARD_DATA_PROBLEMS = [
  {
    skill: "ML / Maximum Subarray With At Most K Negatives Flipped",
    question:
      "Implement `solve(raw)` where `raw` is `k|n1,n2,...` (positive/negative numbers). Find the maximum sum of any contiguous subarray if you can change at most `k` elements inside it to `0` (drop anomalies). Return an integer/float sum.",
    starterByLanguage: {
      python: "def solve(raw: str):\n    k_str, arr_str = raw.strip().split('|')\n    k = int(k_str)\n    nums = [int(x) for x in arr_str.split(',') if x]\n    # DP: dp[j] = max subarray sum ending here with j drops\n    return 0\n",
      javascript: "function solve(raw) {\n  const [kStr, arrStr] = raw.trim().split('|');\n  const k = Number(kStr);\n  const nums = arrStr.split(',').filter(Boolean).map(Number);\n  return 0;\n}\n",
      c: "#include <stdio.h>\nint main() { return 0; }\n",
      cpp: "#include <iostream>\nint main() { return 0; }\n",
      java: "public class Solution { public static void main(String[] args) {} }\n",
    },
    testCases: [
      { id: "tc-1", input: "1|1,-2,3,4,-5,2", expectedOutput: "10" },
      { id: "tc-2", input: "0|1,-2,3,4,-5,2", expectedOutput: "7" },
      { id: "tc-3", input: "2|-3,-1,-4", expectedOutput: "0" },
      { id: "tc-4", input: "1|5,-10,4,3,-2,6", expectedOutput: "16" },
    ],
  },
  {
    skill: "Python / Longest Strictly Increasing Subsequence Length",
    question:
      "Implement `solve(raw)` where `raw` is comma-separated integers. Compute the length of the Longest Strictly Increasing Subsequence (LIS) in O(n log n) time using binary search (`bisect_left`).",
    starterByLanguage: {
      python: "import bisect\n\ndef solve(raw: str):\n    nums = [int(x) for x in raw.strip().split(',') if x]\n    # Return integer length of LIS in O(n log n)\n    return 0\n",
      javascript: "function solve(raw) {\n  const nums = raw.trim().split(',').filter(Boolean).map(Number);\n  return 0;\n}\n",
      c: "#include <stdio.h>\nint main() { return 0; }\n",
      cpp: "#include <iostream>\nint main() { return 0; }\n",
      java: "public class Solution { public static void main(String[] args) {} }\n",
    },
    testCases: [
      { id: "tc-1", input: "10,9,2,5,3,7,101,18", expectedOutput: "4" },
      { id: "tc-2", input: "0,1,0,3,2,3", expectedOutput: "4" },
      { id: "tc-3", input: "7,7,7,7,7", expectedOutput: "1" },
      { id: "tc-4", input: "4,10,4,3,8,9", expectedOutput: "3" },
    ],
  },
];

const SIMPLE_SWE_PROBLEMS = [
  {
    skill: "Arrays & Hashing / Two Sum Indices",
    question:
      "Implement `solve(raw)` where `raw` is `target|n1,n2,...`. Return the two 0-based indices `[i, j]` (`i < j`) whose values add up to `target` in O(n) time as a JSON array.",
    starterByLanguage: {
      python: "def solve(raw: str):\n    t_str, arr_str = raw.strip().split('|')\n    target = int(t_str)\n    nums = [int(x) for x in arr_str.split(',') if x]\n    # Return [i, j]\n    return []\n",
      javascript: "function solve(raw) {\n  const [tStr, arrStr] = raw.trim().split('|');\n  const target = Number(tStr);\n  const nums = arrStr.split(',').filter(Boolean).map(Number);\n  return [];\n}\n",
      c: "#include <stdio.h>\nint main() { return 0; }\n",
      cpp: "#include <iostream>\nint main() { return 0; }\n",
      java: "public class Solution { public static void main(String[] args) {} }\n",
    },
    testCases: [
      { id: "tc-1", input: "9|2,7,11,15", expectedOutput: "[0, 1]" },
      { id: "tc-2", input: "6|3,2,4", expectedOutput: "[1, 2]" },
      { id: "tc-3", input: "6|3,3", expectedOutput: "[0, 1]" },
      { id: "tc-4", input: "0|-3,4,3,90", expectedOutput: "[0, 2]" },
    ],
  },
  {
    skill: "Stacks / Balanced Brackets",
    question:
      "Implement `solve(raw)` where `raw` is a string containing `()[]{}`. Return `'true'` if every bracket is closed in exact nested order, otherwise `'false'`.",
    starterByLanguage: {
      python: "def solve(raw: str):\n    s = raw.strip()\n    # Return 'true' or 'false'\n    return 'false'\n",
      javascript: "function solve(raw) {\n  const s = raw.trim();\n  return 'false';\n}\n",
      c: "#include <stdio.h>\nint main() { return 0; }\n",
      cpp: "#include <iostream>\nint main() { return 0; }\n",
      java: "public class Solution { public static void main(String[] args) {} }\n",
    },
    testCases: [
      { id: "tc-1", input: "({[]})", expectedOutput: "true" },
      { id: "tc-2", input: "([)]", expectedOutput: "false" },
      { id: "tc-3", input: "()[]{}", expectedOutput: "true" },
      { id: "tc-4", input: "(((", expectedOutput: "false" },
    ],
  },
];

const HARD_SWE_PROBLEMS = [
  {
    skill: "Monotonic Stack / Trapping Rain Water",
    question:
      "Implement `solve(raw)` where `raw` is comma-separated elevation bar heights (e.g. `'0,1,0,2,1,0,1,3,2,1,2,1'`). Return total trapped rain water units in O(n) time and O(1) extra space using two pointers.",
    starterByLanguage: {
      python: "def solve(raw: str):\n    h = [int(x) for x in raw.strip().split(',') if x]\n    # O(n) time, O(1) space two-pointer trap\n    return 0\n",
      javascript: "function solve(raw) {\n  const h = raw.trim().split(',').filter(Boolean).map(Number);\n  return 0;\n}\n",
      c: "#include <stdio.h>\nint main() { return 0; }\n",
      cpp: "#include <iostream>\nint main() { return 0; }\n",
      java: "public class Solution { public static void main(String[] args) {} }\n",
    },
    testCases: [
      { id: "tc-1", input: "0,1,0,2,1,0,1,3,2,1,2,1", expectedOutput: "6" },
      { id: "tc-2", input: "4,2,0,3,2,5", expectedOutput: "9" },
      { id: "tc-3", input: "1,2,3,4", expectedOutput: "0" },
      { id: "tc-4", input: "5,0,5", expectedOutput: "5" },
    ],
  },
  {
    skill: "Sliding Window / Longest Substring Without Repeating Characters",
    question:
      "Implement `solve(raw)` returning the integer length of the longest contiguous substring of `raw` containing no duplicate characters in O(n) time.",
    starterByLanguage: {
      python: "def solve(raw: str):\n    s = raw.strip()\n    # O(n) sliding window\n    return 0\n",
      javascript: "function solve(raw) {\n  const s = raw.trim();\n  return 0;\n}\n",
      c: "#include <stdio.h>\nint main() { return 0; }\n",
      cpp: "#include <iostream>\nint main() { return 0; }\n",
      java: "public class Solution { public static void main(String[] args) {} }\n",
    },
    testCases: [
      { id: "tc-1", input: "abcabcbb", expectedOutput: "3" },
      { id: "tc-2", input: "bbbbb", expectedOutput: "1" },
      { id: "tc-3", input: "pwwkew", expectedOutput: "3" },
      { id: "tc-4", input: "dvdf", expectedOutput: "3" },
    ],
  },
];

function buildCodingTasks({ company, role }) {
  const simplePool = isDataRole(role) ? SIMPLE_DATA_PROBLEMS : SIMPLE_SWE_PROBLEMS;
  const hardPool = isDataRole(role) ? HARD_DATA_PROBLEMS : HARD_SWE_PROBLEMS;

  const simpleItem = shuffleAndTake(simplePool, 1)[0];
  const hardItem = shuffleAndTake(hardPool, 1)[0];

  return [
    {
      id: "code-1",
      type: "coding",
      difficulty: "Simple",
      skill: simpleItem.skill,
      question: `Task 1 [Simple] (${company} ${role}): ${simpleItem.question}`,
      starterCode: simpleItem.starterByLanguage.python,
      starterByLanguage: simpleItem.starterByLanguage,
      testCases: simpleItem.testCases,
    },
    {
      id: "code-2",
      type: "coding",
      difficulty: "Hard",
      skill: hardItem.skill,
      question: `Task 2 [Hard] (${company} ${role}): ${hardItem.question}`,
      starterCode: hardItem.starterByLanguage.python,
      starterByLanguage: hardItem.starterByLanguage,
      testCases: hardItem.testCases,
    },
  ];
}

export function buildStructuredAssessmentFallback({ company, role, experienceLevel }) {
  const aptQs = shuffleAndTake(HARD_APTITUDE_BANK, 30).map((q, i) => ({
    ...q,
    id: `apt-${i + 1}`,
    type: "mcq",
  }));

  const verbQs = shuffleAndTake(HARD_VERBAL_BANK, 30).map((q, i) => ({
    ...q,
    id: `verb-${i + 1}`,
    type: "mcq",
  }));

  const techPool = isDataRole(role) ? HARD_DATA_TECH_BANK : HARD_SWE_TECH_BANK;
  const techQs = shuffleAndTake(techPool, 30).map((q, i) => ({
    ...q,
    id: `tech-${i + 1}`,
    type: "mcq",
  }));

  const codingQs = buildCodingTasks({ company, role });

  return {
    id: crypto.randomUUID(),
    title: `${company} ${role} Official Assessment`,
    company,
    role,
    experienceLevel,
    sections: [
      {
        id: "aptitude",
        title: "Section 1: Aptitude & Logic",
        badge: `${aptQs.length} Nodes`,
        questions: aptQs,
      },
      {
        id: "verbal",
        title: "Section 2: Verbal Ability",
        badge: `${verbQs.length} Nodes`,
        questions: verbQs,
      },
      {
        id: "theory",
        title: "Section 3: Technical Theory",
        badge: `${techQs.length} Nodes`,
        questions: techQs,
      },
      {
        id: "coding",
        title: "Section 4: Coding Paradigm",
        badge: `${codingQs.length} Tasks`,
        questions: codingQs,
      },
    ],
  };
}

export async function generateStructuredAssessment({ company, role, experienceLevel }) {
  const base = buildStructuredAssessmentFallback({ company, role, experienceLevel });

  // Also enrich Section 3 (Technical Theory) with 5 fresh AI-crafted hard questions tailored specifically to company + role
  try {
    const raw = await runChatCompletion({
      messages: [
        {
          role: "user",
          content: `Create 5 genuinely DIFFICULT technical MCQ questions specifically tailored for a ${experienceLevel} ${role} candidate interviewing at ${company}.`,
        },
      ],
      systemPrompt: `Return valid JSON matching:
{
  "questions": [
    {
      "skill": "string",
      "question": "string",
      "options": ["A", "B", "C", "D"],
      "correctOptionIndex": 0,
      "explanation": "string"
    }
  ]
}`,
      temperature: 0.5,
      jsonMode: true,
    });
    const parsed = extractJson(raw);
    const aiTech = (Array.isArray(parsed.questions) ? parsed.questions : [])
      .filter((q) => q.question && Array.isArray(q.options) && q.options.length >= 2)
      .slice(0, 5)
      .map((q, idx) => ({
        id: `ai-tech-${idx + 1}`,
        type: "mcq",
        skill: q.skill || `${company} ${role}`,
        question: q.question,
        options: q.options.slice(0, 4),
        correctOptionIndex: Math.min(3, Math.max(0, Number(q.correctOptionIndex) || 0)),
        explanation: q.explanation || "",
      }));

    if (aiTech.length > 0) {
      const remaining = base.sections[2].questions.slice(0, 30 - aiTech.length);
      base.sections[2].questions = [...aiTech, ...remaining];
      base.sections[2].badge = `${base.sections[2].questions.length} Nodes`;
    }
  } catch {
    // Bank already provides 30 verified hard questions cleanly
  }

  return base;
}
