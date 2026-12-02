import asyncio
import base64
import io
import math
import os
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, PlainTextResponse
from fastapi.staticfiles import StaticFiles
from docx import Document
from pypdf import PdfReader

from app.ai import extract_json, run_chat_completion
from app.assessment_engine import generate_structured_assessment
from app.auth import hash_password, require_auth, sign_token, verify_password
from app.code_runner import execute_code_against_test_cases
from app.fallbacks import (
    build_fallback_job_targets,
    build_fallback_resume_analysis,
    build_fallback_roadmap,
)
from app.practice_engine import generate_practice_arena_set
from app.resources import resolve_chapter_links
from app.store import (
    append_user_activity,
    create_user,
    find_user_by_username,
    get_user_prep_state,
    reset_user_prep_state,
    save_user_prep_state,
)

load_dotenv(Path(__file__).resolve().parent / ".env")

FRONTEND_DIST = (Path(__file__).resolve().parent.parent / "frontend" / "dist").resolve()
HAS_FRONTEND_BUILD = (FRONTEND_DIST / "index.html").exists()

app = FastAPI(title="CareerPrep AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content={"error": str(exc.detail)})


def _iso_now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


async def _json_body(request: Request) -> dict[str, Any]:
    try:
        data = await request.json()
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {"ok": True, "service": "ai-job-preparation-backend", "runtime": "python-fastapi"}


@app.post("/api/auth/register", status_code=201)
async def register(request: Request) -> dict[str, Any]:
    body = await _json_body(request)
    raw_username = str(body.get("username") or "").strip()
    password = str(body.get("password") or "")

    if len(raw_username) < 3 or len(raw_username) > 32:
        raise HTTPException(400, "Username must be between 3 and 32 characters.")
    if not re.match(r"^[a-zA-Z0-9._-]+$", raw_username):
        raise HTTPException(
            400,
            "Username can only contain letters, numbers, dots, hyphens, and underscores.",
        )
    if len(password) < 4:
        raise HTTPException(400, "Password must be at least 4 characters long.")
    if find_user_by_username(raw_username):
        raise HTTPException(409, "That username is already taken.")

    user = create_user(
        {
            "id": str(uuid.uuid4()),
            "username": raw_username,
            "passwordHash": hash_password(password),
            "createdAt": _iso_now(),
        }
    )
    token = sign_token(user)
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "username": user["username"],
            "createdAt": user["createdAt"],
        },
    }


@app.post("/api/auth/login")
async def login(request: Request) -> dict[str, Any]:
    body = await _json_body(request)
    raw_username = str(body.get("username") or "").strip()
    password = str(body.get("password") or "")

    if not raw_username or not password:
        raise HTTPException(400, "Username and password are required.")

    user = find_user_by_username(raw_username)
    if not user or not verify_password(password, user.get("passwordHash", "")):
        raise HTTPException(401, "Invalid username or password.")

    token = sign_token(user)
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "username": user["username"],
            "createdAt": user.get("createdAt", ""),
        },
    }


@app.get("/api/auth/me")
def get_me(user: dict[str, Any] = Depends(require_auth)) -> dict[str, Any]:
    return {"user": user}


@app.get("/api/prep/state")
def get_prep_state(user: dict[str, Any] = Depends(require_auth)) -> dict[str, Any]:
    return {"state": get_user_prep_state(user["id"])}


@app.put("/api/prep/state")
async def update_prep_state(
    request: Request, user: dict[str, Any] = Depends(require_auth)
) -> dict[str, Any]:
    body = await _json_body(request)
    allowed_keys = [
        "targetCompany", "targetRole", "experienceLevel", "goalTitle",
        "location", "roadmap", "completedTaskIds", "practiceSets",
        "practiceAttempts", "finalAssessments", "interviews",
        "resumeAnalyses", "jobTargets", "appliedJobs",
        "recentActivity", "streakDays",
    ]
    current = get_user_prep_state(user["id"])
    updates = {k: body[k] for k in allowed_keys if k in body}

    if (updates.get("targetRole") and updates["targetRole"] != current.get("targetRole")) or (
        updates.get("targetCompany") and updates["targetCompany"] != current.get("targetCompany")
    ):
        updates["jobTargets"] = None

    state = save_user_prep_state(user["id"], updates)
    return {"state": state}


@app.post("/api/prep/reset")
def reset_prep(user: dict[str, Any] = Depends(require_auth)) -> dict[str, Any]:
    return {"state": reset_user_prep_state(user["id"])}


@app.post("/api/ai")
async def generic_ai(request: Request) -> dict[str, Any]:
    body = await _json_body(request)
    messages = body.get("messages")
    system_prompt = body.get("systemPrompt") or "You are an expert career coach and technical interviewer."
    if not isinstance(messages, list) or len(messages) == 0:
        raise HTTPException(400, "messages array is required")

    try:
        reply = await asyncio.to_thread(run_chat_completion, messages, system_prompt)
        return {"reply": reply}
    except Exception as error:
        raise HTTPException(500, str(error) or "AI request failed")


def _generate_roadmap_batch(
    company: str,
    role: str,
    experience_level: str,
    start_day: int,
    end_day: int,
    total_days: int,
) -> dict[str, Any]:
    system_prompt = f"""You are a senior hiring manager and interview prep coach specializing in {company}, FAANG, Scaler, and top startups.
Always return valid JSON matching this exact schema:
{{
  "title": "string",
  "summary": "string",
  "focusAreas": ["string"],
  "days": [
    {{
      "day": {start_day},
      "theme": "string",
      "durationHours": 2.5,
      "tasks": [
        {{
          "title": "string",
          "category": "DSA | System Design | Core Skills | Behavioral | Mock",
          "detail": "string"
        }}
      ]
    }}
  ]
}}"""

    count = end_day - start_day + 1
    user_prompt = (
        f"Create Days {start_day} through {end_day} (exactly {count} days out of a {total_days}-day preparation plan) for a {experience_level} {role} candidate targeting {company}.\n"
        f"Include 2-3 concrete, progressive tasks per day tailored to {company}'s interview bar. Every day number from {start_day} to {end_day} must be present."
    )

    raw = run_chat_completion(
        messages=[{"role": "user", "content": user_prompt}],
        system_prompt=system_prompt,
        temperature=0.45,
        json_mode=True,
    )
    parsed = extract_json(raw)
    raw_days = parsed.get("days") if isinstance(parsed.get("days"), list) else []
    days = []

    for offset in range(count):
        day_num = start_day + offset
        found = next((d for d in raw_days if isinstance(d, dict) and int(d.get("day") or 0) == day_num), None)
        if found is None and offset < len(raw_days) and isinstance(raw_days[offset], dict):
            found = raw_days[offset]
        found = found or {}

        raw_tasks = found.get("tasks") if isinstance(found.get("tasks"), list) else []
        safe_tasks = raw_tasks if raw_tasks else [
            {
                "title": f"{role} Core Practice — Day {day_num}",
                "category": "Core Skills",
                "detail": f"Deep-dive practice and spaced repetition for {company} {role} interviews.",
            }
        ]

        normalized_tasks = []
        for t_idx, task in enumerate(safe_tasks):
            title = task.get("title") or f"Chapter {day_num}.{t_idx + 1}"
            category = task.get("category") or "Core Skills"
            detail = task.get("detail") or ""
            normalized_tasks.append(
                {
                    "id": f"day-{day_num}-task-{t_idx + 1}",
                    "title": title,
                    "category": category,
                    "detail": detail,
                    "resources": resolve_chapter_links(title, category, detail, role),
                }
            )

        days.append(
            {
                "day": day_num,
                "week": ((day_num - 1) // 7) + 1,
                "theme": found.get("theme") or f"Day {day_num} Focus",
                "durationHours": float(found.get("durationHours") or 2),
                "tasks": normalized_tasks,
            }
        )

    return {
        "title": parsed.get("title"),
        "summary": parsed.get("summary"),
        "focusAreas": parsed.get("focusAreas") if isinstance(parsed.get("focusAreas"), list) else [],
        "days": days,
    }


@app.post("/api/ai/roadmap")
async def create_roadmap(
    request: Request, user: dict[str, Any] = Depends(require_auth)
) -> dict[str, Any]:
    body = await _json_body(request)
    company = str(body.get("company") or "Google").strip()
    role = str(body.get("role") or "Software Engineer").strip()
    experience_level = str(body.get("experienceLevel") or "Mid-Level").strip()

    try:
        req_days = float(body.get("days") or (float(body.get("weeks")) * 7 if body.get("weeks") else 14))
    except (TypeError, ValueError):
        req_days = 14
    total_days = min(90, max(1, round(req_days)))

    try:
        batch_size = 15
        ranges = [
            (start, min(total_days, start + batch_size - 1))
            for start in range(1, total_days + 1, batch_size)
        ]
        batch_results = await asyncio.gather(
            *[
                asyncio.to_thread(
                    _generate_roadmap_batch,
                    company, role, experience_level, start, end, total_days,
                )
                for start, end in ranges
            ]
        )

        all_days = sorted(
            [day for b in batch_results for day in b["days"]],
            key=lambda d: d["day"],
        )
        first_meta = batch_results[0] if batch_results else {}
        focus_list: list[str] = []
        for b in batch_results:
            for area in b.get("focusAreas") or []:
                if area not in focus_list:
                    focus_list.append(area)

        normalized_roadmap = {
            "id": str(uuid.uuid4()),
            "company": company,
            "role": role,
            "experienceLevel": experience_level,
            "totalDays": total_days,
            "weeks": math.ceil(total_days / 7),
            "createdAt": _iso_now(),
            "title": first_meta.get("title") or f"{total_days}-Day {company} {role} Preparation Roadmap",
            "summary": first_meta.get("summary")
            or f"Structured {total_days}-day preparation plan tailored for {role} interviews at {company}, complete with chapter walkthrough links.",
            "focusAreas": focus_list[:8],
            "days": all_days,
        }

        save_user_prep_state(
            user["id"],
            {
                "targetCompany": company,
                "targetRole": role,
                "experienceLevel": experience_level,
                "roadmap": normalized_roadmap,
                "completedTaskIds": [],
            },
        )
        state = append_user_activity(
            user["id"], f"Generated {total_days}-day {company} {role} Prep Plan", "roadmap"
        )
        return {"roadmap": normalized_roadmap, "state": state}
    except Exception as error:
        print(f"Roadmap generation fallback used: {error}")
        fallback_roadmap = build_fallback_roadmap(company, role, experience_level, total_days)
        save_user_prep_state(
            user["id"],
            {
                "targetCompany": company,
                "targetRole": role,
                "experienceLevel": experience_level,
                "roadmap": fallback_roadmap,
                "completedTaskIds": [],
            },
        )
        state = append_user_activity(
            user["id"], f"Generated {total_days}-day {company} {role} Prep Plan", "roadmap"
        )
        return {"roadmap": fallback_roadmap, "state": state}


@app.post("/api/ai/practice/generate")
async def generate_practice(
    request: Request, user: dict[str, Any] = Depends(require_auth)
) -> dict[str, Any]:
    body = await _json_body(request)
    company = str(body.get("company") or "Google").strip()
    role = str(body.get("role") or "Software Engineer").strip()
    experience_level = str(body.get("experienceLevel") or "Mid-Level").strip()
    topic = str(body.get("topic") or "Coding & DSA").strip()
    difficulty = str(body.get("difficulty") or "Medium").strip()
    question_format = str(body.get("questionFormat") or "Mixed").strip()
    depth = str(body.get("depth") or "Basic to Advanced").strip()
    avoid_titles = body.get("avoidTitles") if isinstance(body.get("avoidTitles"), list) else []
    seed = body.get("seed")

    practice_set = await asyncio.to_thread(
        generate_practice_arena_set,
        company, role, experience_level, topic, difficulty, question_format, depth, avoid_titles, seed,
    )

    current = get_user_prep_state(user["id"])
    updated_sets = [practice_set, *(current.get("practiceSets") or [])][:10]
    save_user_prep_state(user["id"], {"practiceSets": updated_sets})
    state = append_user_activity(user["id"], f"Generated {topic} Arena ({depth})", "practice")
    return {"practiceSet": practice_set, "state": state}


@app.post("/api/ai/practice/run-code")
async def run_practice_code(
    request: Request, user: dict[str, Any] = Depends(require_auth)
) -> dict[str, Any]:
    body = await _json_body(request)
    company = str(body.get("company") or "Google").strip()
    role = str(body.get("role") or "Software Engineer").strip()
    language = str(body.get("language") or "python").lower()
    code = str(body.get("code") or "")
    problem = body.get("problem") if isinstance(body.get("problem"), dict) else {}
    test_cases = (
        body["testCases"]
        if isinstance(body.get("testCases"), list)
        else (problem.get("testCases") or [])
    )
    is_submit = bool(body.get("isSubmit"))

    execution = await asyncio.to_thread(
        execute_code_against_test_cases, language, code, problem, test_cases
    )

    if not is_submit:
        return {"execution": execution}

    attempt = {
        "id": str(uuid.uuid4()),
        "problemId": problem.get("id"),
        "problemTitle": problem.get("title"),
        "company": company,
        "role": role,
        "language": language,
        "passedCount": execution["passedCount"],
        "totalCount": execution["totalCount"],
        "score": execution["score"],
        "verdict": (
            "All Test Cases Passed"
            if execution["passedCount"] == execution["totalCount"] and execution["totalCount"] > 0
            else "Partial Pass"
            if execution["passedCount"] > 0
            else "Needs Fix"
        ),
        "feedback": f"Passed {execution['passedCount']} of {execution['totalCount']} test cases ({language.upper()}).",
        "timeSpaceComplexity": problem.get("timeSpaceComplexity") or "",
        "improvedSolution": (problem.get("modelSolutions") or {}).get(language)
        or problem.get("modelAnswer")
        or "",
        "createdAt": _iso_now(),
    }

    current = get_user_prep_state(user["id"])
    filtered = [a for a in (current.get("practiceAttempts") or []) if a.get("problemId") != problem.get("id")]
    save_user_prep_state(user["id"], {"practiceAttempts": [attempt, *filtered][:40]})
    state = append_user_activity(
        user["id"],
        f"Code Submit: {problem.get('title')} ({execution['passedCount']}/{execution['totalCount']} tests)",
        "practice",
    )
    return {"execution": execution, "attempt": attempt, "state": state}


@app.post("/api/ai/practice/reveal")
async def reveal_practice_answer(
    request: Request, _user: dict[str, Any] = Depends(require_auth)
) -> dict[str, Any]:
    body = await _json_body(request)
    problem = body.get("problem") if isinstance(body.get("problem"), dict) else {}
    language = str(body.get("language") or "python").lower()
    company = str(body.get("company") or "Google").strip()
    role = str(body.get("role") or "Software Engineer").strip()

    existing_solution = (
        (problem.get("modelSolutions") or {}).get(language)
        or problem.get("modelAnswer")
        or problem.get("explanation")
    )

    if existing_solution and len(str(existing_solution).strip()) > 15:
        return {
            "answer": problem.get("modelAnswer") or existing_solution,
            "solution": existing_solution,
            "explanation": problem.get("explanation")
            or f"Step-by-step reference solution for {problem.get('title')}.",
            "complexity": problem.get("timeSpaceComplexity") or "",
        }

    try:
        raw = await asyncio.to_thread(
            run_chat_completion,
            [
                {
                    "role": "user",
                    "content": (
                        f"Provide a clear, complete answer and explanation for this {company} {role} question (if coding, write working {language} code):\nTitle: {problem.get('title')}\nPrompt: {problem.get('prompt')}"
                    ),
                }
            ],
            'Return valid JSON: { "answer": "string", "solution": "string", "explanation": "string", "complexity": "string" }',
            0.3,
            True,
        )
        parsed = extract_json(raw)
        return {
            "answer": parsed.get("answer") or parsed.get("solution") or "",
            "solution": parsed.get("solution") or parsed.get("answer") or "",
            "explanation": parsed.get("explanation") or "",
            "complexity": parsed.get("complexity") or "",
        }
    except Exception:
        return {
            "answer": f"Key approach for {problem.get('title')}: identify constraints, handle base/empty cases, and apply optimal {problem.get('topic') or 'algorithmic'} patterns.",
            "solution": existing_solution or "",
            "explanation": problem.get("hint") or "Review core definitions, edge cases, and complexity bounds.",
            "complexity": problem.get("timeSpaceComplexity") or "",
        }


@app.post("/api/ai/practice/grade")
async def grade_practice(
    request: Request, user: dict[str, Any] = Depends(require_auth)
) -> dict[str, Any]:
    body = await _json_body(request)
    company = str(body.get("company") or "Google").strip()
    role = str(body.get("role") or "Software Engineer").strip()
    problem = body.get("problem") if isinstance(body.get("problem"), dict) else {}
    solution = str(body.get("solution") or "").strip()

    if problem.get("type") == "mcq":
        try:
            selected_idx = int(body.get("selectedOptionIndex"))
        except (TypeError, ValueError):
            selected_idx = -1
        try:
            correct_idx = int(problem.get("correctOptionIndex") or 0)
        except (TypeError, ValueError):
            correct_idx = 0
        is_correct = selected_idx == correct_idx
        score = 100 if is_correct else 0
        opts = problem.get("options") if isinstance(problem.get("options"), list) else []
        correct_opt = opts[correct_idx] if 0 <= correct_idx < len(opts) else (problem.get("modelAnswer") or "")
        attempt = {
            "id": str(uuid.uuid4()),
            "problemId": problem.get("id"),
            "problemTitle": problem.get("title"),
            "company": company,
            "role": role,
            "score": score,
            "verdict": "Correct" if is_correct else "Needs Review",
            "feedback": problem.get("explanation")
            or ("Great job! Your answer matches the core concept." if is_correct else f"Correct answer: {correct_opt}"),
            "improvedSolution": correct_opt,
            "createdAt": _iso_now(),
        }
        current = get_user_prep_state(user["id"])
        filtered = [a for a in (current.get("practiceAttempts") or []) if a.get("problemId") != problem.get("id")]
        save_user_prep_state(user["id"], {"practiceAttempts": [attempt, *filtered][:40]})
        state = append_user_activity(
            user["id"],
            f"MCQ: {problem.get('title')} ({'Correct' if is_correct else 'Needs Review'})",
            "practice",
        )
        return {"attempt": attempt, "state": state}

    if len(solution) < 3:
        raise HTTPException(400, "Please write an answer before submitting.")

    system_prompt = f"""You are a senior {company} engineer grading a {role} candidate's practice solution.
Return valid JSON matching:
{{
  "score": 0-100,
  "verdict": "Optimal | Solid | Needs Optimization | Incomplete",
  "feedback": "string",
  "timeSpaceComplexity": "string",
  "improvedSolution": "string"
}}"""
    user_prompt = f"Problem: {problem.get('title')}\nPrompt: {problem.get('prompt')}\n\nCandidate Solution:\n{solution}"

    try:
        raw = await asyncio.to_thread(
            run_chat_completion,
            [{"role": "user", "content": user_prompt}],
            system_prompt,
            0.35,
            True,
        )
        result = extract_json(raw)
        attempt = {
            "id": str(uuid.uuid4()),
            "problemId": problem.get("id"),
            "problemTitle": problem.get("title"),
            "company": company,
            "role": role,
            "score": min(100, max(0, round(float(result.get("score") or 65)))),
            "verdict": result.get("verdict") or "Solid",
            "feedback": result.get("feedback") or "",
            "timeSpaceComplexity": result.get("timeSpaceComplexity") or "",
            "improvedSolution": result.get("improvedSolution") or "",
            "createdAt": _iso_now(),
        }
    except Exception as error:
        print(f"Practice grade fallback used: {error}")
        attempt = {
            "id": str(uuid.uuid4()),
            "problemId": problem.get("id"),
            "problemTitle": problem.get("title"),
            "company": company,
            "role": role,
            "score": 76,
            "verdict": "Solid",
            "feedback": f"Good structured attempt for {company} {role}. Make sure to explicitly mention edge cases, invariants, and time/space complexity.",
            "timeSpaceComplexity": "Aim for optimal O(n) or O(n log n) time and minimal extra space.",
            "improvedSolution": "Clarify input constraints -> outline brute-force -> optimize with hashing/two-pointers/DP -> verify edge cases.",
            "createdAt": _iso_now(),
        }

    current = get_user_prep_state(user["id"])
    filtered = [a for a in (current.get("practiceAttempts") or []) if a.get("problemId") != problem.get("id")]
    save_user_prep_state(user["id"], {"practiceAttempts": [attempt, *filtered][:40]})
    state = append_user_activity(
        user["id"], f"Attempted: {problem.get('title')} ({attempt['score']}%)", "practice"
    )
    return {"attempt": attempt, "state": state}


@app.post("/api/ai/assessment/generate")
async def generate_assessment(
    request: Request, _user: dict[str, Any] = Depends(require_auth)
) -> dict[str, Any]:
    body = await _json_body(request)
    company = str(body.get("company") or "Google").strip()
    role = str(body.get("role") or "Software Engineer").strip()
    experience_level = str(body.get("experienceLevel") or "Mid-Level").strip()

    assessment = await asyncio.to_thread(
        generate_structured_assessment, company, role, experience_level
    )
    return {"assessment": assessment}


@app.post("/api/ai/assessment/grade")
async def grade_assessment(
    request: Request, user: dict[str, Any] = Depends(require_auth)
) -> dict[str, Any]:
    body = await _json_body(request)
    assessment = body.get("assessment") if isinstance(body.get("assessment"), dict) else {}
    answers = body.get("answers") if isinstance(body.get("answers"), dict) else {}
    code_languages = body.get("codeLanguages") if isinstance(body.get("codeLanguages"), dict) else {}
    sections = assessment.get("sections") if isinstance(assessment.get("sections"), list) else []

    if not sections:
        raise HTTPException(400, "Assessment sections are required.")

    skill_breakdown = []
    total_score_sum = 0

    for sec in sections:
        qs = sec.get("questions") if isinstance(sec.get("questions"), list) else []
        if not qs:
            continue

        if sec.get("id") != "coding":
            correct = 0
            for q in qs:
                ans = answers.get(q.get("id"))
                if ans is not None:
                    try:
                        if int(ans) == int(q.get("correctOptionIndex", -1)):
                            correct += 1
                    except (TypeError, ValueError):
                        pass
            sec_score = round((correct / len(qs)) * 100)
            total_score_sum += sec_score
            skill_breakdown.append(
                {
                    "skill": sec.get("title"),
                    "score": sec_score,
                    "feedback": f"Answered {correct} of {len(qs)} questions correctly.",
                }
            )
        else:
            task_scores = []
            feedback_parts = []
            for idx, q in enumerate(qs):
                q_id = q.get("id")
                code = str(answers.get(q_id) or "")
                lang = str(code_languages.get(q_id) or "python").lower()
                cases = q.get("testCases") if isinstance(q.get("testCases"), list) else []
                starter = str(
                    (q.get("starterByLanguage") or {}).get(lang) or q.get("starterCode") or ""
                ).strip()
                label = q.get("difficulty") or f"Task {idx + 1}"

                if not code.strip() or code.strip() == starter:
                    task_scores.append(0)
                    feedback_parts.append(f"{label}: Not attempted (0/{len(cases) or 1} tests)")
                    continue

                if cases:
                    exec_res = await asyncio.to_thread(
                        execute_code_against_test_cases,
                        lang,
                        code,
                        {"title": q.get("skill") or q_id, "prompt": q.get("question")},
                        cases,
                    )
                    task_scores.append(exec_res["score"])
                    feedback_parts.append(
                        f"{label}: {exec_res['passedCount']}/{exec_res['totalCount']} test cases passed"
                    )
                else:
                    task_scores.append(65)
                    feedback_parts.append(f"{label}: Submitted")

            coding_score = round(sum(task_scores) / len(task_scores)) if task_scores else 0
            total_score_sum += coding_score
            skill_breakdown.append(
                {
                    "skill": sec.get("title"),
                    "score": coding_score,
                    "feedback": " · ".join(feedback_parts),
                }
            )

    overall_score = round(total_score_sum / len(skill_breakdown)) if skill_breakdown else 50
    verdict = (
        "Interview Ready"
        if overall_score >= 75
        else "Almost Ready"
        if overall_score >= 50
        else "Needs Focused Practice"
    )

    record = {
        "id": str(uuid.uuid4()),
        "company": assessment.get("company"),
        "role": assessment.get("role"),
        "overallScore": overall_score,
        "verdict": verdict,
        "summary": f"Completed all 4 sections of the {assessment.get('company')} {assessment.get('role')} Official Assessment with an overall score of {overall_score}%.",
        "skillBreakdown": skill_breakdown,
        "strengths": [f"{s['skill']}: {s['score']}%" for s in skill_breakdown if s["score"] >= 60],
        "gaps": [f"{s['skill']} needs focused practice ({s['score']}%)" for s in skill_breakdown if s["score"] < 60],
        "createdAt": _iso_now(),
    }

    current = get_user_prep_state(user["id"])
    updated = [record, *(current.get("finalAssessments") or [])][:10]
    save_user_prep_state(user["id"], {"finalAssessments": updated})
    state = append_user_activity(
        user["id"], f"Completed Final Assessment ({record['overallScore']}%)", "assessment"
    )
    return {"report": record, "state": state}


@app.post("/api/ai/interview")
async def mock_interview(
    request: Request, user: dict[str, Any] = Depends(require_auth)
) -> dict[str, Any]:
    body = await _json_body(request)
    action = str(body.get("action") or "reply")
    company = str(body.get("company") or "Google").strip()
    role = str(body.get("role") or "Software Engineer").strip()
    round_type = str(body.get("roundType") or "Voice-First Mock").strip()
    experience_level = str(body.get("experienceLevel") or "Mid-Level").strip()
    history = body.get("history") if isinstance(body.get("history"), list) else []

    try:
        if action == "evaluate":
            eval_system = f"""You are a bar-raiser interviewer at {company} evaluating a {experience_level} {role} candidate's {round_type} mock interview.
Return valid JSON matching:
{{
  "overallScore": 0-100,
  "technicalDepth": 0-100,
  "problemSolving": 0-100,
  "communication": 0-100,
  "behavioral": 0-100,
  "verdict": "Strong Hire | Hire | Lean Hire | Needs Practice",
  "summary": "string",
  "strengths": ["string"],
  "improvements": ["string"]
}}"""
            transcript = "\n\n".join(
                f"{'Candidate' if m.get('role') == 'user' else 'Interviewer'}: {m.get('content')}"
                for m in history
            )
            raw_eval = await asyncio.to_thread(
                run_chat_completion,
                [{"role": "user", "content": f"Evaluate this interview transcript honestly and constructively:\n\n{transcript}"}],
                eval_system,
                0.4,
                True,
            )
            scorecard = extract_json(raw_eval)
            session_record = {
                "id": str(uuid.uuid4()),
                "company": company,
                "role": role,
                "roundType": round_type,
                "createdAt": _iso_now(),
                "messageCount": len(history),
                "scorecard": scorecard,
            }
            current = get_user_prep_state(user["id"])
            updated_interviews = [session_record, *(current.get("interviews") or [])][:15]
            save_user_prep_state(user["id"], {"interviews": updated_interviews})
            state = append_user_activity(
                user["id"],
                f"Completed {round_type} Mock ({scorecard.get('overallScore', 78)}%)",
                "interview",
            )
            return {"scorecard": scorecard, "session": session_record, "state": state}

        interviewer_system = f"""You are a real {company} interviewer conducting a {round_type} mock interview for a {experience_level} {role} candidate.
Rules:
- Ask ONE focused question or follow-up at a time.
- React briefly with constructive coaching feedback on the candidate's previous answer before asking the next follow-up question.
- Return valid JSON with:
{{
  "reply": "Your natural conversational interviewer message",
  "answerFeedback": "Short 1-sentence evaluation of the candidate's last answer (or 'Session started' on turn 1)",
  "hint": "A concise 1-sentence coaching tip the candidate can optionally reveal"
}}"""
        messages = (
            [
                {
                    "role": "user",
                    "content": f"Start the {round_type} mock interview for {experience_level} {role} at {company}. Ask an authentic opening question.",
                }
            ]
            if action == "start" or len(history) == 0
            else [
                {
                    "role": "assistant" if m.get("role") == "assistant" else "user",
                    "content": str(m.get("content") or ""),
                }
                for m in history
            ]
        )

        raw = await asyncio.to_thread(
            run_chat_completion, messages, interviewer_system, 0.65, True
        )
        parsed = extract_json(raw)
        return {
            "reply": parsed.get("reply") or "Let's walk through your approach step by step.",
            "answerFeedback": parsed.get("answerFeedback") or "",
            "hint": parsed.get("hint")
            or "Think aloud about constraints, edge cases, and trade-offs first.",
        }
    except Exception as error:
        print(f"Mock interview fallback used: {error}")
        if action == "evaluate":
            scorecard = {
                "overallScore": 78,
                "technicalDepth": 80,
                "problemSolving": 76,
                "communication": 78,
                "behavioral": 78,
                "verdict": "Hire",
                "summary": f"Solid {round_type} simulation for {role} at {company}.",
                "strengths": ["Clear problem framing", "Structured communication"],
                "improvements": ["Quantify trade-offs and edge cases earlier"],
            }
            session_record = {
                "id": str(uuid.uuid4()),
                "company": company,
                "role": role,
                "roundType": round_type,
                "createdAt": _iso_now(),
                "messageCount": len(history),
                "scorecard": scorecard,
            }
            current = get_user_prep_state(user["id"])
            save_user_prep_state(
                user["id"], {"interviews": [session_record, *(current.get("interviews") or [])][:15]}
            )
            state = append_user_activity(user["id"], f"Completed {round_type} Mock (78%)", "interview")
            return {"scorecard": scorecard, "session": session_record, "state": state}

        return {
            "reply": (
                f"Welcome to your {round_type} interview for {role} at {company}. Tell me about a challenging system or project you built and how you handled scale or reliability."
                if len(history) == 0
                else f"Good point. For {company}'s {role} environment, how would you measure bottlenecks and handle failure modes in that approach?"
            ),
            "answerFeedback": (
                "Clear structure; probe deeper into trade-offs and metrics." if len(history) > 0 else ""
            ),
            "hint": "Use concrete metrics, complexity bounds, or STAR impact.",
        }


@app.post("/api/resume/extract")
async def extract_resume_file(
    request: Request, _user: dict[str, Any] = Depends(require_auth)
) -> dict[str, Any]:
    body = await _json_body(request)
    file_name = str(body.get("fileName") or "").lower()
    raw_b64 = str(body.get("base64") or "")
    if not raw_b64:
        raise HTTPException(400, "No file content provided.")

    try:
        file_bytes = base64.b64decode(raw_b64)
        extracted = ""
        if file_name.endswith(".pdf"):
            reader = PdfReader(io.BytesIO(file_bytes))
            pages = [(page.extract_text() or "") for page in reader.pages]
            extracted = re.sub(r"\s+", " ", "\n".join(pages)).strip()
        elif file_name.endswith(".docx"):
            doc = Document(io.BytesIO(file_bytes))
            extracted = "\n".join(p.text for p in doc.paragraphs if p.text).strip()
        else:
            extracted = file_bytes.decode("utf-8", errors="replace").strip()

        return {"text": extracted[:14000]}
    except Exception as error:
        print(f"Resume extract error: {error}")
        raise HTTPException(
            400, "Could not read this file. Please try a text-based PDF/DOCX or paste text."
        )


@app.post("/api/ai/resume")
async def analyze_resume(
    request: Request, user: dict[str, Any] = Depends(require_auth)
) -> dict[str, Any]:
    body = await _json_body(request)
    resume_text = str(body.get("resumeText") or "").strip()[:10000]
    target_company = str(body.get("targetCompany") or "FAANG / Top Startups").strip()
    target_role = str(body.get("targetRole") or "Software Engineer").strip()
    job_description = str(body.get("jobDescription") or "").strip()[:3000]

    if len(resume_text) < 40:
        raise HTTPException(400, "Please provide at least 40 characters of resume text to analyze.")

    system_prompt = f"""You are an expert technical recruiter and ATS resume optimizer hiring for {target_company}.
Return valid JSON matching:
{{
  "matchScore": 0-100,
  "atsScore": 0-100,
  "executiveSummary": "string",
  "priorityActions": ["string", "string", "string"],
  "strengths": ["string"],
  "missingKeywords": ["string"],
  "contextPlacementIdeas": "string",
  "sectionFeedback": [
    {{ "section": "string", "status": "Strong | Needs Work | Critical", "advice": "string" }}
  ],
  "bulletUpgrades": [
    {{ "original": "string", "upgraded": "string", "why": "string" }}
  ]
}}"""
    user_prompt = (
        f"Optimize and evaluate this resume for a {target_role} position at {target_company}.\n"
        + (f"Target Job Description:\n{job_description}\n\n" if job_description else "")
        + f"Resume Text:\n{resume_text}"
    )

    try:
        raw = await asyncio.to_thread(
            run_chat_completion, [{"role": "user", "content": user_prompt}], system_prompt, 0.4, True
        )
        parsed = extract_json(raw)
        analysis = {
            "id": str(uuid.uuid4()),
            "targetCompany": target_company,
            "targetRole": target_role,
            "createdAt": _iso_now(),
            "rawPreview": resume_text[:2500],
            "matchScore": min(100, max(0, round(float(parsed.get("matchScore") or parsed.get("atsScore") or 70)))),
            "atsScore": min(100, max(0, round(float(parsed.get("atsScore") or 75)))),
            "executiveSummary": parsed.get("executiveSummary") or parsed.get("summary") or "",
            "priorityActions": parsed.get("priorityActions") if isinstance(parsed.get("priorityActions"), list) else [],
            "strengths": parsed.get("strengths") if isinstance(parsed.get("strengths"), list) else [],
            "missingKeywords": parsed.get("missingKeywords") if isinstance(parsed.get("missingKeywords"), list) else [],
            "contextPlacementIdeas": parsed.get("contextPlacementIdeas") or "",
            "sectionFeedback": parsed.get("sectionFeedback") if isinstance(parsed.get("sectionFeedback"), list) else [],
            "bulletUpgrades": parsed.get("bulletUpgrades") if isinstance(parsed.get("bulletUpgrades"), list) else [],
        }
    except Exception as error:
        print(f"Resume analysis fallback used: {error}")
        analysis = build_fallback_resume_analysis(resume_text, target_company, target_role)

    current = get_user_prep_state(user["id"])
    updated_analyses = [analysis, *(current.get("resumeAnalyses") or [])][:10]
    save_user_prep_state(user["id"], {"resumeAnalyses": updated_analyses})
    state = append_user_activity(user["id"], f"Scanned Resume ({analysis['atsScore']}% ATS)", "resume")
    return {"analysis": analysis, "state": state}


@app.post("/api/ai/job-targets")
async def generate_job_targets(
    request: Request, user: dict[str, Any] = Depends(require_auth)
) -> dict[str, Any]:
    body = await _json_body(request)
    company = str(body.get("company") or "Google").strip()
    role = str(body.get("role") or "Software Engineer").strip()
    experience_level = str(body.get("experienceLevel") or "Mid-Level").strip()

    system_prompt = f"""You are a technical career strategist recommending strictly domain-matched job titles, similar target companies, and related roles.
CRITICAL RULE: Suggested job titles and related roles MUST belong strictly to the candidate's target role family ("{role}").
For example:
- If the role is Data Scientist / ML / AI: suggest ONLY Data Scientist, Machine Learning Engineer, GenAI Engineer, Applied AI Scientist, Python Data Engineer, SQL / Analytics Engineer, Data Analyst, or MLOps Engineer (NEVER Frontend/React/UI developer!).
- If the role is Frontend / UI: suggest Frontend, React/Next.js, UI Platform, Design Technologist, or Full-Stack TS.
- If the role is Backend / Distributed: suggest Backend, Platform, API, Distributed Systems, or SRE.

Return valid JSON matching:
{{
  "matchingTitles": [
    {{ "title": "string", "reason": "string" }}
  ],
  "similarCompanies": [
    {{ "name": "string", "reason": "string" }}
  ],
  "backupRoles": [
    {{ "title": "string", "reason": "string" }}
  ]
}}"""
    user_prompt = f"Provide 5 strictly aligned matching job titles, 5 similar companies, and 3 closely related roles for a {experience_level} {role} candidate targeting {company}."

    try:
        raw = await asyncio.to_thread(
            run_chat_completion, [{"role": "user", "content": user_prompt}], system_prompt, 0.5, True
        )
        parsed = extract_json(raw)
        job_targets = {
            "company": company,
            "role": role,
            "experienceLevel": experience_level,
            "updatedAt": _iso_now(),
            "matchingTitles": parsed.get("matchingTitles") if isinstance(parsed.get("matchingTitles"), list) else [],
            "similarCompanies": parsed.get("similarCompanies") if isinstance(parsed.get("similarCompanies"), list) else [],
            "backupRoles": parsed.get("backupRoles") if isinstance(parsed.get("backupRoles"), list) else [],
        }
    except Exception as error:
        print(f"Job targets fallback used: {error}")
        job_targets = build_fallback_job_targets(company, role, experience_level)

    state = save_user_prep_state(user["id"], {"jobTargets": job_targets})
    return {"jobTargets": job_targets, "state": state}


@app.post("/api/jobs/apply", status_code=201)
async def apply_job(
    request: Request, user: dict[str, Any] = Depends(require_auth)
) -> dict[str, Any]:
    body = await _json_body(request)
    company = str(body.get("company") or "").strip()
    role = str(body.get("role") or "").strip()
    status = str(body.get("status") or "Applied").strip()
    job_url = str(body.get("jobUrl") or "").strip()
    notes = str(body.get("notes") or "").strip()

    if not company or not role:
        raise HTTPException(400, "Company and role are required.")

    job_entry = {
        "id": str(uuid.uuid4()),
        "company": company,
        "role": role,
        "status": status,
        "jobUrl": job_url,
        "notes": notes,
        "appliedAt": _iso_now(),
    }

    current = get_user_prep_state(user["id"])
    updated_jobs = [job_entry, *(current.get("appliedJobs") or [])]
    save_user_prep_state(user["id"], {"appliedJobs": updated_jobs})
    state = append_user_activity(user["id"], f"Applied: {role} at {company}", "job")
    return {"job": job_entry, "state": state}


@app.patch("/api/jobs/{job_id}")
async def update_job(
    job_id: str, request: Request, user: dict[str, Any] = Depends(require_auth)
) -> dict[str, Any]:
    body = await _json_body(request)
    current = get_user_prep_state(user["id"])
    updated_jobs = [
        {
            **job,
            "status": body["status"] if "status" in body and body["status"] is not None else job.get("status"),
            "notes": body["notes"] if "notes" in body and body["notes"] is not None else job.get("notes"),
        }
        if job.get("id") == job_id
        else job
        for job in (current.get("appliedJobs") or [])
    ]
    state = save_user_prep_state(user["id"], {"appliedJobs": updated_jobs})
    return {"state": state}


@app.delete("/api/jobs/{job_id}")
def delete_job(job_id: str, user: dict[str, Any] = Depends(require_auth)) -> dict[str, Any]:
    current = get_user_prep_state(user["id"])
    updated_jobs = [job for job in (current.get("appliedJobs") or []) if job.get("id") != job_id]
    state = save_user_prep_state(user["id"], {"appliedJobs": updated_jobs})
    return {"state": state}


if HAS_FRONTEND_BUILD:
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(404, "API route not found")
        if full_path:
            candidate = (FRONTEND_DIST / full_path).resolve()
            if candidate.is_relative_to(FRONTEND_DIST) and candidate.is_file():
                return FileResponse(str(candidate))
        return FileResponse(str(FRONTEND_DIST / "index.html"))
else:
    @app.get("/", response_class=PlainTextResponse)
    def root() -> str:
        return "Backend is running"


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "5000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port)
