import re
import uuid
from typing import Any

from .ai import extract_json, run_chat_completion
from .question_bank import (
    HARD_APTITUDE_BANK,
    HARD_DATA_TECH_BANK,
    HARD_SWE_TECH_BANK,
    HARD_VERBAL_BANK,
    shuffle_and_take,
)


def _is_data_role(role: str = "") -> bool:
    return bool(
        re.search(
            r"data|ml|machine learning|ai|genai|scientist|analyst|analytics",
            role,
            re.IGNORECASE,
        )
    )


SIMPLE_DATA_PROBLEMS = [
    {
        "skill": "Python / Moving Average Filter",
        "question": "Implement `solve(raw)` where `raw` is `k|v1,v2,...,vn`. Return a JSON array of simple moving averages (rounded to 2 decimal places) for every contiguous window of size `k`. Example: `'3|10,20,30,40'` -> `[20, 30]`.",
        "starterByLanguage": {
            "python": "def solve(raw: str):\n    k_str, arr_str = raw.strip().split('|')\n    k = int(k_str)\n    nums = [float(x) for x in arr_str.split(',') if x]\n    # Return list of rounded 2-decimal averages\n    return []\n",
            "javascript": "function solve(raw) {\n  const [kStr, arrStr] = raw.trim().split('|');\n  const k = Number(kStr);\n  const nums = arrStr.split(',').filter(Boolean).map(Number);\n  return [];\n}\n",
            "c": "#include <stdio.h>\nint main() { return 0; }\n",
            "cpp": "#include <iostream>\nint main() { return 0; }\n",
            "java": "public class Solution { public static void main(String[] args) {} }\n",
        },
        "testCases": [
            {"id": "tc-1", "input": "3|10,20,30,40", "expectedOutput": "[20.0, 30.0]"},
            {"id": "tc-2", "input": "2|1,3,5,7", "expectedOutput": "[2.0, 4.0, 6.0]"},
            {"id": "tc-3", "input": "4|2,4,6,8", "expectedOutput": "[5.0]"},
            {"id": "tc-4", "input": "2|1,2,4", "expectedOutput": "[1.5, 3.0]"},
        ],
    },
    {
        "skill": "Python / Z-Score Outlier Count",
        "question": "Implement `solve(raw)` where `raw` is comma-separated integers/floats (e.g. `'10,12,11,13,100'`). Return the count of values whose absolute sample/population z-score is strictly greater than 1.5 (use population mean & std).",
        "starterByLanguage": {
            "python": "import math\n\ndef solve(raw: str):\n    nums = [float(x) for x in raw.strip().split(',') if x]\n    # Return integer count where |x - mean| / std > 1.5\n    return 0\n",
            "javascript": "function solve(raw) {\n  const nums = raw.trim().split(',').filter(Boolean).map(Number);\n  return 0;\n}\n",
            "c": "#include <stdio.h>\nint main() { return 0; }\n",
            "cpp": "#include <iostream>\nint main() { return 0; }\n",
            "java": "public class Solution { public static void main(String[] args) {} }\n",
        },
        "testCases": [
            {"id": "tc-1", "input": "10,12,11,13,100", "expectedOutput": "1"},
            {"id": "tc-2", "input": "5,5,5,5", "expectedOutput": "0"},
            {"id": "tc-3", "input": "1,1,1,1,1,1,20", "expectedOutput": "1"},
            {"id": "tc-4", "input": "-50,2,2,2,2,2,2,60", "expectedOutput": "2"},
        ],
    },
]

HARD_DATA_PROBLEMS = [
    {
        "skill": "ML / Maximum Subarray With At Most K Negatives Flipped",
        "question": "Implement `solve(raw)` where `raw` is `k|n1,n2,...` (positive/negative numbers). Find the maximum sum of any contiguous subarray if you can change at most `k` elements inside it to `0` (drop anomalies). Return an integer/float sum.",
        "starterByLanguage": {
            "python": "def solve(raw: str):\n    k_str, arr_str = raw.strip().split('|')\n    k = int(k_str)\n    nums = [int(x) for x in arr_str.split(',') if x]\n    # DP: dp[j] = max subarray sum ending here with j drops\n    return 0\n",
            "javascript": "function solve(raw) {\n  const [kStr, arrStr] = raw.trim().split('|');\n  const k = Number(kStr);\n  const nums = arrStr.split(',').filter(Boolean).map(Number);\n  return 0;\n}\n",
            "c": "#include <stdio.h>\nint main() { return 0; }\n",
            "cpp": "#include <iostream>\nint main() { return 0; }\n",
            "java": "public class Solution { public static void main(String[] args) {} }\n",
        },
        "testCases": [
            {"id": "tc-1", "input": "1|1,-2,3,4,-5,2", "expectedOutput": "10"},
            {"id": "tc-2", "input": "0|1,-2,3,4,-5,2", "expectedOutput": "7"},
            {"id": "tc-3", "input": "2|-3,-1,-4", "expectedOutput": "0"},
            {"id": "tc-4", "input": "1|5,-10,4,3,-2,6", "expectedOutput": "16"},
        ],
    },
    {
        "skill": "Python / Longest Strictly Increasing Subsequence Length",
        "question": "Implement `solve(raw)` where `raw` is comma-separated integers. Compute the length of the Longest Strictly Increasing Subsequence (LIS) in O(n log n) time using binary search (`bisect_left`).",
        "starterByLanguage": {
            "python": "import bisect\n\ndef solve(raw: str):\n    nums = [int(x) for x in raw.strip().split(',') if x]\n    # Return integer length of LIS in O(n log n)\n    return 0\n",
            "javascript": "function solve(raw) {\n  const nums = raw.trim().split(',').filter(Boolean).map(Number);\n  return 0;\n}\n",
            "c": "#include <stdio.h>\nint main() { return 0; }\n",
            "cpp": "#include <iostream>\nint main() { return 0; }\n",
            "java": "public class Solution { public static void main(String[] args) {} }\n",
        },
        "testCases": [
            {"id": "tc-1", "input": "10,9,2,5,3,7,101,18", "expectedOutput": "4"},
            {"id": "tc-2", "input": "0,1,0,3,2,3", "expectedOutput": "4"},
            {"id": "tc-3", "input": "7,7,7,7,7", "expectedOutput": "1"},
            {"id": "tc-4", "input": "4,10,4,3,8,9", "expectedOutput": "3"},
        ],
    },
]

SIMPLE_SWE_PROBLEMS = [
    {
        "skill": "Arrays & Hashing / Two Sum Indices",
        "question": "Implement `solve(raw)` where `raw` is `target|n1,n2,...`. Return the two 0-based indices `[i, j]` (`i < j`) whose values add up to `target` in O(n) time as a JSON array.",
        "starterByLanguage": {
            "python": "def solve(raw: str):\n    t_str, arr_str = raw.strip().split('|')\n    target = int(t_str)\n    nums = [int(x) for x in arr_str.split(',') if x]\n    # Return [i, j]\n    return []\n",
            "javascript": "function solve(raw) {\n  const [tStr, arrStr] = raw.trim().split('|');\n  const target = Number(tStr);\n  const nums = arrStr.split(',').filter(Boolean).map(Number);\n  return [];\n}\n",
            "c": "#include <stdio.h>\nint main() { return 0; }\n",
            "cpp": "#include <iostream>\nint main() { return 0; }\n",
            "java": "public class Solution { public static void main(String[] args) {} }\n",
        },
        "testCases": [
            {"id": "tc-1", "input": "9|2,7,11,15", "expectedOutput": "[0, 1]"},
            {"id": "tc-2", "input": "6|3,2,4", "expectedOutput": "[1, 2]"},
            {"id": "tc-3", "input": "6|3,3", "expectedOutput": "[0, 1]"},
            {"id": "tc-4", "input": "0|-3,4,3,90", "expectedOutput": "[0, 2]"},
        ],
    },
    {
        "skill": "Stacks / Balanced Brackets",
        "question": "Implement `solve(raw)` where `raw` is a string containing `()[]{}`. Return `'true'` if every bracket is closed in exact nested order, otherwise `'false'`.",
        "starterByLanguage": {
            "python": "def solve(raw: str):\n    s = raw.strip()\n    # Return 'true' or 'false'\n    return 'false'\n",
            "javascript": "function solve(raw) {\n  const s = raw.trim();\n  return 'false';\n}\n",
            "c": "#include <stdio.h>\nint main() { return 0; }\n",
            "cpp": "#include <iostream>\nint main() { return 0; }\n",
            "java": "public class Solution { public static void main(String[] args) {} }\n",
        },
        "testCases": [
            {"id": "tc-1", "input": "({[]})", "expectedOutput": "true"},
            {"id": "tc-2", "input": "([)]", "expectedOutput": "false"},
            {"id": "tc-3", "input": "()[]{}", "expectedOutput": "true"},
            {"id": "tc-4", "input": "(((", "expectedOutput": "false"},
        ],
    },
]

HARD_SWE_PROBLEMS = [
    {
        "skill": "Monotonic Stack / Trapping Rain Water",
        "question": "Implement `solve(raw)` where `raw` is comma-separated elevation bar heights (e.g. `'0,1,0,2,1,0,1,3,2,1,2,1'`). Return total trapped rain water units in O(n) time and O(1) extra space using two pointers.",
        "starterByLanguage": {
            "python": "def solve(raw: str):\n    h = [int(x) for x in raw.strip().split(',') if x]\n    # O(n) time, O(1) space two-pointer trap\n    return 0\n",
            "javascript": "function solve(raw) {\n  const h = raw.trim().split(',').filter(Boolean).map(Number);\n  return 0;\n}\n",
            "c": "#include <stdio.h>\nint main() { return 0; }\n",
            "cpp": "#include <iostream>\nint main() { return 0; }\n",
            "java": "public class Solution { public static void main(String[] args) {} }\n",
        },
        "testCases": [
            {"id": "tc-1", "input": "0,1,0,2,1,0,1,3,2,1,2,1", "expectedOutput": "6"},
            {"id": "tc-2", "input": "4,2,0,3,2,5", "expectedOutput": "9"},
            {"id": "tc-3", "input": "1,2,3,4", "expectedOutput": "0"},
            {"id": "tc-4", "input": "5,0,5", "expectedOutput": "5"},
        ],
    },
    {
        "skill": "Sliding Window / Longest Substring Without Repeating Characters",
        "question": "Implement `solve(raw)` returning the integer length of the longest contiguous substring of `raw` containing no duplicate characters in O(n) time.",
        "starterByLanguage": {
            "python": "def solve(raw: str):\n    s = raw.strip()\n    # O(n) sliding window\n    return 0\n",
            "javascript": "function solve(raw) {\n  const s = raw.trim();\n  return 0;\n}\n",
            "c": "#include <stdio.h>\nint main() { return 0; }\n",
            "cpp": "#include <iostream>\nint main() { return 0; }\n",
            "java": "public class Solution { public static void main(String[] args) {} }\n",
        },
        "testCases": [
            {"id": "tc-1", "input": "abcabcbb", "expectedOutput": "3"},
            {"id": "tc-2", "input": "bbbbb", "expectedOutput": "1"},
            {"id": "tc-3", "input": "pwwkew", "expectedOutput": "3"},
            {"id": "tc-4", "input": "dvdf", "expectedOutput": "3"},
        ],
    },
]


def _build_coding_tasks(company: str, role: str) -> list[dict[str, Any]]:
    simple_pool = SIMPLE_DATA_PROBLEMS if _is_data_role(role) else SIMPLE_SWE_PROBLEMS
    hard_pool = HARD_DATA_PROBLEMS if _is_data_role(role) else HARD_SWE_PROBLEMS

    simple_item = shuffle_and_take(simple_pool, 1)[0]
    hard_item = shuffle_and_take(hard_pool, 1)[0]

    return [
        {
            "id": "code-1",
            "type": "coding",
            "difficulty": "Simple",
            "skill": simple_item["skill"],
            "question": f"Task 1 [Simple] ({company} {role}): {simple_item['question']}",
            "starterCode": simple_item["starterByLanguage"]["python"],
            "starterByLanguage": simple_item["starterByLanguage"],
            "testCases": simple_item["testCases"],
        },
        {
            "id": "code-2",
            "type": "coding",
            "difficulty": "Hard",
            "skill": hard_item["skill"],
            "question": f"Task 2 [Hard] ({company} {role}): {hard_item['question']}",
            "starterCode": hard_item["starterByLanguage"]["python"],
            "starterByLanguage": hard_item["starterByLanguage"],
            "testCases": hard_item["testCases"],
        },
    ]


def build_structured_assessment_fallback(
    company: str, role: str, experience_level: str
) -> dict[str, Any]:
    apt_qs = [
        {**q, "id": f"apt-{i + 1}", "type": "mcq"}
        for i, q in enumerate(shuffle_and_take(HARD_APTITUDE_BANK, 30))
    ]
    verb_qs = [
        {**q, "id": f"verb-{i + 1}", "type": "mcq"}
        for i, q in enumerate(shuffle_and_take(HARD_VERBAL_BANK, 30))
    ]
    tech_pool = HARD_DATA_TECH_BANK if _is_data_role(role) else HARD_SWE_TECH_BANK
    tech_qs = [
        {**q, "id": f"tech-{i + 1}", "type": "mcq"}
        for i, q in enumerate(shuffle_and_take(tech_pool, 30))
    ]
    coding_qs = _build_coding_tasks(company, role)

    return {
        "id": str(uuid.uuid4()),
        "title": f"{company} {role} Official Assessment",
        "company": company,
        "role": role,
        "experienceLevel": experience_level,
        "sections": [
            {
                "id": "aptitude",
                "title": "Section 1: Aptitude & Logic",
                "badge": f"{len(apt_qs)} Nodes",
                "questions": apt_qs,
            },
            {
                "id": "verbal",
                "title": "Section 2: Verbal Ability",
                "badge": f"{len(verb_qs)} Nodes",
                "questions": verb_qs,
            },
            {
                "id": "theory",
                "title": "Section 3: Technical Theory",
                "badge": f"{len(tech_qs)} Nodes",
                "questions": tech_qs,
            },
            {
                "id": "coding",
                "title": "Section 4: Coding Paradigm",
                "badge": f"{len(coding_qs)} Tasks",
                "questions": coding_qs,
            },
        ],
    }


def generate_structured_assessment(
    company: str, role: str, experience_level: str
) -> dict[str, Any]:
    base = build_structured_assessment_fallback(company, role, experience_level)

    try:
        raw = run_chat_completion(
            messages=[
                {
                    "role": "user",
                    "content": (
                        f"Create 5 genuinely DIFFICULT technical MCQ questions specifically tailored for a {experience_level} {role} candidate interviewing at {company}."
                    ),
                }
            ],
            system_prompt="""Return valid JSON matching:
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
}""",
            temperature=0.5,
            json_mode=True,
        )
        parsed = extract_json(raw)
        raw_qs = parsed.get("questions") if isinstance(parsed.get("questions"), list) else []
        ai_tech = []
        for idx, q in enumerate(raw_qs):
            if q.get("question") and isinstance(q.get("options"), list) and len(q["options"]) >= 2:
                try:
                    c_idx = int(q.get("correctOptionIndex") or 0)
                except (TypeError, ValueError):
                    c_idx = 0
                ai_tech.append(
                    {
                        "id": f"ai-tech-{idx + 1}",
                        "type": "mcq",
                        "skill": q.get("skill") or f"{company} {role}",
                        "question": q["question"],
                        "options": q["options"][:4],
                        "correctOptionIndex": min(3, max(0, c_idx)),
                        "explanation": q.get("explanation") or "",
                    }
                )
            if len(ai_tech) >= 5:
                break

        if ai_tech:
            remaining = base["sections"][2]["questions"][: 30 - len(ai_tech)]
            base["sections"][2]["questions"] = [*ai_tech, *remaining]
            base["sections"][2]["badge"] = f"{len(base['sections'][2]['questions'])} Nodes"
    except Exception:
        pass

    return base
