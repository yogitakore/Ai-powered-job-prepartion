import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import {
  appendUserActivity,
  createUser,
  findUserByUsername,
  getUserPrepState,
  resetUserPrepState,
  saveUserPrepState,
} from "./lib/store.js";
import {
  hashPassword,
  requireAuth,
  signToken,
  verifyPassword,
} from "./lib/auth.js";
import { extractJson, runChatCompletion } from "./lib/ai.js";
import { resolveChapterLinks } from "./lib/resources.js";
import {
  buildFallbackAssessment,
  buildFallbackJobTargets,
  buildFallbackPracticeSet,
  buildFallbackResumeAnalysis,
  buildFallbackRoadmap,
} from "./lib/fallbacks.js";
import { generatePracticeArenaSet } from "./lib/practiceEngine.js";
import { executeCodeAgainstTestCases } from "./lib/codeRunner.js";
import { generateStructuredAssessment } from "./lib/assessmentEngine.js";
import mammoth from "mammoth";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "8mb" }));

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIST = path.join(__dirname, "..", "frontend", "dist");
const HAS_FRONTEND_BUILD = fs.existsSync(path.join(FRONTEND_DIST, "index.html"));

const PORT = Number(process.env.PORT) || 5000;

if (HAS_FRONTEND_BUILD) {
  app.use(express.static(FRONTEND_DIST));
} else {
  app.get("/", (req, res) => {
    res.send("Backend is running");
  });
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "ai-job-preparation-backend" });
});

app.post("/api/auth/register", (req, res) => {
  const rawUsername = String(req.body?.username || "").trim();
  const password = String(req.body?.password || "");

  if (rawUsername.length < 3 || rawUsername.length > 32) {
    return res
      .status(400)
      .json({ error: "Username must be between 3 and 32 characters." });
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(rawUsername)) {
    return res.status(400).json({
      error: "Username can only contain letters, numbers, dots, hyphens, and underscores.",
    });
  }
  if (password.length < 4) {
    return res
      .status(400)
      .json({ error: "Password must be at least 4 characters long." });
  }

  if (findUserByUsername(rawUsername)) {
    return res.status(409).json({ error: "That username is already taken." });
  }

  const user = createUser({
    id: crypto.randomUUID(),
    username: rawUsername,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  });

  const token = signToken(user);
  return res.status(201).json({
    token,
    user: {
      id: user.id,
      username: user.username,
      createdAt: user.createdAt,
    },
  });
});

app.post("/api/auth/login", (req, res) => {
  const rawUsername = String(req.body?.username || "").trim();
  const password = String(req.body?.password || "");

  if (!rawUsername || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  const user = findUserByUsername(rawUsername);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: "Invalid username or password." });
  }

  const token = signToken(user);
  return res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      createdAt: user.createdAt,
    },
  });
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.get("/api/prep/state", requireAuth, (req, res) => {
  const state = getUserPrepState(req.user.id);
  res.json({ state });
});

app.put("/api/prep/state", requireAuth, (req, res) => {
  const allowedKeys = [
    "targetCompany",
    "targetRole",
    "experienceLevel",
    "goalTitle",
    "location",
    "roadmap",
    "completedTaskIds",
    "practiceSets",
    "practiceAttempts",
    "finalAssessments",
    "interviews",
    "resumeAnalyses",
    "jobTargets",
    "appliedJobs",
    "recentActivity",
    "streakDays",
  ];

  const current = getUserPrepState(req.user.id);
  const updates = {};
  for (const key of allowedKeys) {
    if (req.body && key in req.body) {
      updates[key] = req.body[key];
    }
  }

  if (
    (updates.targetRole && updates.targetRole !== current.targetRole) ||
    (updates.targetCompany && updates.targetCompany !== current.targetCompany)
  ) {
    updates.jobTargets = null;
  }

  const state = saveUserPrepState(req.user.id, updates);
  res.json({ state });
});

app.post("/api/prep/reset", requireAuth, (req, res) => {
  const state = resetUserPrepState(req.user.id);
  res.json({ state });
});

app.post("/api/ai", async (req, res) => {
  const { messages, systemPrompt } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "messages array is required" });
  }

  try {
    const reply = await runChatCompletion({ messages, systemPrompt });
    return res.json({ reply });
  } catch (error) {
    console.error("AI error:", error);
    return res.status(500).json({ error: error.message || "AI request failed" });
  }
});

async function generateRoadmapBatch({
  company,
  role,
  experienceLevel,
  startDay,
  endDay,
  totalDays,
}) {
  const systemPrompt = `You are a senior hiring manager and interview prep coach specializing in ${company}, FAANG, Scaler, and top startups.
Always return valid JSON matching this exact schema:
{
  "title": "string",
  "summary": "string",
  "focusAreas": ["string"],
  "days": [
    {
      "day": ${startDay},
      "theme": "string",
      "durationHours": 2.5,
      "tasks": [
        {
          "title": "string",
          "category": "DSA | System Design | Core Skills | Behavioral | Mock",
          "detail": "string"
        }
      ]
    }
  ]
}`;

  const count = endDay - startDay + 1;
  const userPrompt = `Create Days ${startDay} through ${endDay} (exactly ${count} days out of a ${totalDays}-day preparation plan) for a ${experienceLevel} ${role} candidate targeting ${company}.
Include 2-3 concrete, progressive tasks per day tailored to ${company}'s interview bar. Every day number from ${startDay} to ${endDay} must be present.`;

  const raw = await runChatCompletion({
    messages: [{ role: "user", content: userPrompt }],
    systemPrompt,
    temperature: 0.45,
    jsonMode: true,
  });

  const parsed = extractJson(raw);
  const rawDays = Array.isArray(parsed.days) ? parsed.days : [];
  const days = [];

  for (let offset = 0; offset < count; offset += 1) {
    const dayNum = startDay + offset;
    const found =
      rawDays.find((d) => Number(d.day) === dayNum) || rawDays[offset] || {};
    const rawTasks = Array.isArray(found.tasks) ? found.tasks : [];
    const safeTasks =
      rawTasks.length > 0
        ? rawTasks
        : [
            {
              title: `${role} Core Practice — Day ${dayNum}`,
              category: "Core Skills",
              detail: `Deep-dive practice and spaced repetition for ${company} ${role} interviews.`,
            },
          ];

    days.push({
      day: dayNum,
      week: Math.floor((dayNum - 1) / 7) + 1,
      theme: found.theme || `Day ${dayNum} Focus`,
      durationHours: Number(found.durationHours) || 2,
      tasks: safeTasks.map((task, tIdx) => {
        const title = task.title || `Chapter ${dayNum}.${tIdx + 1}`;
        const category = task.category || "Core Skills";
        const detail = task.detail || "";
        return {
          id: `day-${dayNum}-task-${tIdx + 1}`,
          title,
          category,
          detail,
          resources: resolveChapterLinks(title, category, detail, role),
        };
      }),
    });
  }

  return {
    title: parsed.title,
    summary: parsed.summary,
    focusAreas: Array.isArray(parsed.focusAreas) ? parsed.focusAreas : [],
    days,
  };
}

app.post("/api/ai/roadmap", requireAuth, async (req, res) => {
  const company = String(req.body?.company || "Google").trim();
  const role = String(req.body?.role || "Software Engineer").trim();
  const experienceLevel = String(req.body?.experienceLevel || "Mid-Level").trim();
  const requestedDays =
    Number(req.body?.days) ||
    (Number(req.body?.weeks) ? Number(req.body.weeks) * 7 : 14);
  const totalDays = Math.min(90, Math.max(1, Math.round(requestedDays)));

  try {
    const batchSize = 15;
    const ranges = [];
    for (let start = 1; start <= totalDays; start += batchSize) {
      ranges.push({
        startDay: start,
        endDay: Math.min(totalDays, start + batchSize - 1),
      });
    }

    const batchResults = await Promise.all(
      ranges.map((r) =>
        generateRoadmapBatch({
          company,
          role,
          experienceLevel,
          startDay: r.startDay,
          endDay: r.endDay,
          totalDays,
        })
      )
    );

    const allDays = batchResults
      .flatMap((b) => b.days)
      .sort((a, b) => a.day - b.day);

    const firstMeta = batchResults[0] || {};
    const focusSet = new Set();
    for (const b of batchResults) {
      for (const area of b.focusAreas || []) focusSet.add(area);
    }

    const normalizedRoadmap = {
      id: crypto.randomUUID(),
      company,
      role,
      experienceLevel,
      totalDays,
      weeks: Math.ceil(totalDays / 7),
      createdAt: new Date().toISOString(),
      title:
        firstMeta.title ||
        `${totalDays}-Day ${company} ${role} Preparation Roadmap`,
      summary:
        firstMeta.summary ||
        `Structured ${totalDays}-day preparation plan tailored for ${role} interviews at ${company}, complete with chapter walkthrough links.`,
      focusAreas: Array.from(focusSet).slice(0, 8),
      days: allDays,
    };

    saveUserPrepState(req.user.id, {
      targetCompany: company,
      targetRole: role,
      experienceLevel,
      roadmap: normalizedRoadmap,
      completedTaskIds: [],
    });
    const state = appendUserActivity(
      req.user.id,
      `Generated ${totalDays}-day ${company} ${role} Prep Plan`,
      "roadmap"
    );

    return res.json({ roadmap: normalizedRoadmap, state });
  } catch (error) {
    console.error("Roadmap generation fallback used:", error.message);
    const fallbackRoadmap = buildFallbackRoadmap({
      company,
      role,
      experienceLevel,
      totalDays,
    });
    saveUserPrepState(req.user.id, {
      targetCompany: company,
      targetRole: role,
      experienceLevel,
      roadmap: fallbackRoadmap,
      completedTaskIds: [],
    });
    const state = appendUserActivity(
      req.user.id,
      `Generated ${totalDays}-day ${company} ${role} Prep Plan`,
      "roadmap"
    );
    return res.json({ roadmap: fallbackRoadmap, state });
  }
});

app.post("/api/ai/practice/generate", requireAuth, async (req, res) => {
  const company = String(req.body?.company || "Google").trim();
  const role = String(req.body?.role || "Software Engineer").trim();
  const experienceLevel = String(req.body?.experienceLevel || "Mid-Level").trim();
  const topic = String(req.body?.topic || "Coding & DSA").trim();
  const difficulty = String(req.body?.difficulty || "Medium").trim();
  const questionFormat = String(req.body?.questionFormat || "Mixed").trim();
  const depth = String(req.body?.depth || "Basic to Advanced").trim();
  const avoidTitles = Array.isArray(req.body?.avoidTitles) ? req.body.avoidTitles : [];
  const seed = req.body?.seed || Date.now();

  const practiceSet = await generatePracticeArenaSet({
    company,
    role,
    experienceLevel,
    topic,
    difficulty,
    questionFormat,
    depth,
    avoidTitles,
    seed,
  });

  const current = getUserPrepState(req.user.id);
  const updatedSets = [practiceSet, ...(current.practiceSets || [])].slice(0, 10);
  saveUserPrepState(req.user.id, { practiceSets: updatedSets });
  const state = appendUserActivity(
    req.user.id,
    `Started Practice Arena: ${topic}`,
    "practice"
  );

  return res.json({ practiceSet, state });
});

app.post("/api/ai/practice/run-code", requireAuth, async (req, res) => {
  const company = String(req.body?.company || "Google").trim();
  const role = String(req.body?.role || "Software Engineer").trim();
  const language = String(req.body?.language || "python").toLowerCase();
  const code = String(req.body?.code || "");
  const problem = req.body?.problem || {};
  const testCases = Array.isArray(req.body?.testCases)
    ? req.body.testCases
    : problem.testCases || [];
  const isSubmit = Boolean(req.body?.isSubmit);

  const execution = await executeCodeAgainstTestCases({
    language,
    code,
    problem,
    testCases,
  });

  if (!isSubmit) {
    return res.json({ execution });
  }

  const attempt = {
    id: crypto.randomUUID(),
    problemId: problem.id,
    problemTitle: problem.title,
    company,
    role,
    language,
    passedCount: execution.passedCount,
    totalCount: execution.totalCount,
    score: execution.score,
    verdict:
      execution.passedCount === execution.totalCount && execution.totalCount > 0
        ? "All Test Cases Passed"
        : execution.passedCount > 0
        ? "Partial Pass"
        : "Needs Fix",
    feedback: `Passed ${execution.passedCount} of ${execution.totalCount} test cases (${language.toUpperCase()}).`,
    timeSpaceComplexity: problem.timeSpaceComplexity || "",
    improvedSolution:
      problem.modelSolutions?.[language] || problem.modelAnswer || "",
    createdAt: new Date().toISOString(),
  };

  const current = getUserPrepState(req.user.id);
  const filtered = (current.practiceAttempts || []).filter(
    (a) => a.problemId !== problem.id
  );
  saveUserPrepState(req.user.id, {
    practiceAttempts: [attempt, ...filtered].slice(0, 40),
  });
  const state = appendUserActivity(
    req.user.id,
    `Code Submit: ${problem.title} (${execution.passedCount}/${execution.totalCount} tests)`,
    "practice"
  );

  return res.json({ execution, attempt, state });
});

app.post("/api/ai/practice/reveal", requireAuth, async (req, res) => {
  const problem = req.body?.problem || {};
  const language = String(req.body?.language || "python").toLowerCase();
  const company = String(req.body?.company || "Google").trim();
  const role = String(req.body?.role || "Software Engineer").trim();

  const existingSolution =
    problem.modelSolutions?.[language] ||
    problem.modelAnswer ||
    problem.explanation;

  if (existingSolution && String(existingSolution).trim().length > 15) {
    return res.json({
      answer: problem.modelAnswer || existingSolution,
      solution: existingSolution,
      explanation:
        problem.explanation ||
        `Step-by-step reference solution for ${problem.title}.`,
      complexity: problem.timeSpaceComplexity || "",
    });
  }

  try {
    const raw = await runChatCompletion({
      messages: [
        {
          role: "user",
          content: `Provide a clear, complete answer and explanation for this ${company} ${role} question (if coding, write working ${language} code):\nTitle: ${problem.title}\nPrompt: ${problem.prompt}`,
        },
      ],
      systemPrompt: `Return valid JSON: { "answer": "string", "solution": "string", "explanation": "string", "complexity": "string" }`,
      temperature: 0.3,
      jsonMode: true,
    });
    const parsed = extractJson(raw);
    return res.json({
      answer: parsed.answer || parsed.solution || "",
      solution: parsed.solution || parsed.answer || "",
      explanation: parsed.explanation || "",
      complexity: parsed.complexity || "",
    });
  } catch {
    return res.json({
      answer: `Key approach for ${problem.title}: identify constraints, handle base/empty cases, and apply optimal ${problem.topic || "algorithmic"} patterns.`,
      solution: existingSolution || "",
      explanation: problem.hint || "Review core definitions, edge cases, and complexity bounds.",
      complexity: problem.timeSpaceComplexity || "",
    });
  }
});

app.post("/api/ai/practice/grade", requireAuth, async (req, res) => {
  const company = String(req.body?.company || "Google").trim();
  const role = String(req.body?.role || "Software Engineer").trim();
  const problem = req.body?.problem || {};
  const solution = String(req.body?.solution || "").trim();

  if (problem.type === "mcq") {
    const selectedIdx = Number(req.body?.selectedOptionIndex);
    const correctIdx = Number(problem.correctOptionIndex ?? 0);
    const isCorrect = selectedIdx === correctIdx;
    const score = isCorrect ? 100 : 0;
    const attempt = {
      id: crypto.randomUUID(),
      problemId: problem.id,
      problemTitle: problem.title,
      company,
      role,
      score,
      verdict: isCorrect ? "Correct" : "Incorrect",
      feedback:
        problem.explanation ||
        (isCorrect
          ? "Great job! Your answer matches the core concept."
          : `Correct answer: ${problem.options?.[correctIdx] || problem.modelAnswer}`),
      improvedSolution: problem.options?.[correctIdx] || problem.modelAnswer || "",
      createdAt: new Date().toISOString(),
    };
    const current = getUserPrepState(req.user.id);
    const filtered = (current.practiceAttempts || []).filter((a) => a.problemId !== problem.id);
    saveUserPrepState(req.user.id, { practiceAttempts: [attempt, ...filtered].slice(0, 40) });
    const state = appendUserActivity(
      req.user.id,
      `MCQ: ${problem.title} (${isCorrect ? "Correct" : "Needs Review"})`,
      "practice"
    );
    return res.json({ attempt, state });
  }

  if (solution.length < 3) {
    return res
      .status(400)
      .json({ error: "Please write an answer before submitting." });
  }

  const systemPrompt = `You are a senior ${company} engineer grading a ${role} candidate's practice solution.
Return valid JSON matching:
{
  "score": 0-100,
  "verdict": "Optimal | Solid | Needs Optimization | Incomplete",
  "feedback": "string",
  "timeSpaceComplexity": "string",
  "improvedSolution": "string"
}`;

  const userPrompt = `Problem: ${problem.title}
Prompt: ${problem.prompt}

Candidate Solution:
${solution}`;

  try {
    const raw = await runChatCompletion({
      messages: [{ role: "user", content: userPrompt }],
      systemPrompt,
      temperature: 0.35,
      jsonMode: true,
    });

    const result = extractJson(raw);
    const attempt = {
      id: crypto.randomUUID(),
      problemId: problem.id,
      problemTitle: problem.title,
      company,
      role,
      score: Math.min(100, Math.max(0, Number(result.score) || 65)),
      verdict: result.verdict || "Solid",
      feedback: result.feedback || "",
      timeSpaceComplexity: result.timeSpaceComplexity || "",
      improvedSolution: result.improvedSolution || "",
      createdAt: new Date().toISOString(),
    };

    const current = getUserPrepState(req.user.id);
    const filtered = (current.practiceAttempts || []).filter(
      (a) => a.problemId !== problem.id
    );
    const updatedAttempts = [attempt, ...filtered].slice(0, 40);
    saveUserPrepState(req.user.id, {
      practiceAttempts: updatedAttempts,
    });
    const state = appendUserActivity(
      req.user.id,
      `Attempted: ${problem.title} (${attempt.score}%)`,
      "practice"
    );

    return res.json({ attempt, state });
  } catch (error) {
    console.error("Practice grade fallback used:", error.message);
    const attempt = {
      id: crypto.randomUUID(),
      problemId: problem.id,
      problemTitle: problem.title,
      company,
      role,
      score: 76,
      verdict: "Solid",
      feedback: `Good structured attempt for ${company} ${role}. Make sure to explicitly mention edge cases, invariants, and time/space complexity.`,
      timeSpaceComplexity: "Aim for optimal O(n) or O(n log n) time and minimal extra space.",
      improvedSolution: "Clarify input constraints -> outline brute-force -> optimize with hashing/two-pointers/DP -> verify edge cases.",
      createdAt: new Date().toISOString(),
    };
    const current = getUserPrepState(req.user.id);
    const filtered = (current.practiceAttempts || []).filter((a) => a.problemId !== problem.id);
    saveUserPrepState(req.user.id, { practiceAttempts: [attempt, ...filtered].slice(0, 40) });
    const state = appendUserActivity(req.user.id, `Attempted: ${problem.title} (76%)`, "practice");
    return res.json({ attempt, state });
  }
});

app.post("/api/ai/assessment/generate", requireAuth, async (req, res) => {
  const company = String(req.body?.company || "Google").trim();
  const role = String(req.body?.role || "Software Engineer").trim();
  const experienceLevel = String(req.body?.experienceLevel || "Mid-Level").trim();

  const assessment = await generateStructuredAssessment({
    company,
    role,
    experienceLevel,
  });

  return res.json({ assessment });
});

app.post("/api/ai/assessment/grade", requireAuth, async (req, res) => {
  const { assessment, answers, codeLanguages } = req.body || {};
  const sections = Array.isArray(assessment?.sections) ? assessment.sections : [];
  if (sections.length === 0) {
    return res.status(400).json({ error: "Assessment sections are required." });
  }

  const skillBreakdown = [];
  let totalScoreSum = 0;

  for (const sec of sections) {
    const qs = Array.isArray(sec.questions) ? sec.questions : [];
    if (qs.length === 0) continue;

    if (sec.id !== "coding") {
      let correct = 0;
      for (const q of qs) {
        if (Number(answers?.[q.id]) === Number(q.correctOptionIndex)) {
          correct += 1;
        }
      }
      const secScore = Math.round((correct / qs.length) * 100);
      totalScoreSum += secScore;
      skillBreakdown.push({
        skill: sec.title,
        score: secScore,
        feedback: `Answered ${correct} of ${qs.length} questions correctly.`,
      });
    } else {
      const taskScores = [];
      const feedbackParts = [];

      for (let i = 0; i < qs.length; i += 1) {
        const q = qs[i];
        const code = String(answers?.[q.id] || "");
        const lang = String(codeLanguages?.[q.id] || "python").toLowerCase();
        const cases = Array.isArray(q.testCases) ? q.testCases : [];
        const starter = String(q.starterByLanguage?.[lang] || q.starterCode || "").trim();

        if (!code.trim() || code.trim() === starter) {
          taskScores.push(0);
          feedbackParts.push(`${q.difficulty || `Task ${i + 1}`}: Not attempted (0/${cases.length || 1} tests)`);
          continue;
        }

        if (cases.length > 0) {
          const execRes = await executeCodeAgainstTestCases({
            language: lang,
            code,
            problem: { title: q.skill || q.id, prompt: q.question },
            testCases: cases,
          });
          taskScores.push(execRes.score);
          feedbackParts.push(
            `${q.difficulty || `Task ${i + 1}`}: ${execRes.passedCount}/${execRes.totalCount} test cases passed`
          );
        } else {
          taskScores.push(65);
          feedbackParts.push(`${q.difficulty || `Task ${i + 1}`}: Submitted`);
        }
      }

      const codingScore =
        taskScores.length > 0
          ? Math.round(taskScores.reduce((a, b) => a + b, 0) / taskScores.length)
          : 0;
      const codingFeedback = feedbackParts.join(" · ");

      totalScoreSum += codingScore;
      skillBreakdown.push({
        skill: sec.title,
        score: codingScore,
        feedback: codingFeedback,
      });
    }
  }

  const overallScore =
    skillBreakdown.length > 0
      ? Math.round(totalScoreSum / skillBreakdown.length)
      : 50;

  const verdict =
    overallScore >= 75
      ? "Interview Ready"
      : overallScore >= 50
      ? "Almost Ready"
      : "Needs Focused Practice";

  const record = {
    id: crypto.randomUUID(),
    company: assessment.company,
    role: assessment.role,
    overallScore,
    verdict,
    summary: `Completed all 4 sections of the ${assessment.company} ${assessment.role} Official Assessment with an overall score of ${overallScore}%.`,
    skillBreakdown,
    strengths: skillBreakdown
      .filter((s) => s.score >= 60)
      .map((s) => `${s.skill}: ${s.score}%`),
    gaps: skillBreakdown
      .filter((s) => s.score < 60)
      .map((s) => `${s.skill} needs focused practice (${s.score}%)`),
    createdAt: new Date().toISOString(),
  };

  const current = getUserPrepState(req.user.id);
  const updated = [record, ...(current.finalAssessments || [])].slice(0, 10);
  saveUserPrepState(req.user.id, { finalAssessments: updated });
  const state = appendUserActivity(
    req.user.id,
    `Completed Final Assessment (${record.overallScore}%)`,
    "assessment"
  );

  return res.json({ report: record, state });
});

app.post("/api/ai/interview", requireAuth, async (req, res) => {
  const action = String(req.body?.action || "reply");
  const company = String(req.body?.company || "Google").trim();
  const role = String(req.body?.role || "Software Engineer").trim();
  const roundType = String(req.body?.roundType || "Voice-First Mock").trim();
  const experienceLevel = String(req.body?.experienceLevel || "Mid-Level").trim();
  const history = Array.isArray(req.body?.history) ? req.body.history : [];

  try {
    if (action === "evaluate") {
      const evalSystem = `You are a bar-raiser interviewer at ${company} evaluating a ${experienceLevel} ${role} candidate's ${roundType} mock interview.
Return valid JSON matching:
{
  "overallScore": 0-100,
  "technicalDepth": 0-100,
  "problemSolving": 0-100,
  "communication": 0-100,
  "behavioral": 0-100,
  "verdict": "Strong Hire | Hire | Lean Hire | Needs Practice",
  "summary": "string",
  "strengths": ["string"],
  "improvements": ["string"]
}`;

      const transcript = history
        .map((m) => `${m.role === "user" ? "Candidate" : "Interviewer"}: ${m.content}`)
        .join("\n\n");

      const rawEval = await runChatCompletion({
        messages: [
          {
            role: "user",
            content: `Evaluate this interview transcript honestly and constructively:\n\n${transcript}`,
          },
        ],
        systemPrompt: evalSystem,
        temperature: 0.4,
        jsonMode: true,
      });

      const scorecard = extractJson(rawEval);
      const sessionRecord = {
        id: crypto.randomUUID(),
        company,
        role,
        roundType,
        createdAt: new Date().toISOString(),
        messageCount: history.length,
        scorecard,
      };

      const current = getUserPrepState(req.user.id);
      const updatedInterviews = [sessionRecord, ...(current.interviews || [])].slice(
        0,
        15
      );
      saveUserPrepState(req.user.id, {
        interviews: updatedInterviews,
      });
      const state = appendUserActivity(
        req.user.id,
        `Completed ${roundType} Mock (${scorecard.overallScore}%)`,
        "interview"
      );

      return res.json({ scorecard, session: sessionRecord, state });
    }

    const interviewerSystem = `You are a real ${company} interviewer conducting a ${roundType} mock interview for a ${experienceLevel} ${role} candidate.
Rules:
- Ask ONE focused question or follow-up at a time.
- React briefly with constructive coaching feedback on the candidate's previous answer before asking the next follow-up question.
- Return valid JSON with:
{
  "reply": "Your natural conversational interviewer message",
  "answerFeedback": "Short 1-sentence evaluation of the candidate's last answer (or 'Session started' on turn 1)",
  "hint": "A concise 1-sentence coaching tip the candidate can optionally reveal"
}`;

    const messages =
      action === "start" || history.length === 0
        ? [
            {
              role: "user",
              content: `Start the ${roundType} mock interview for ${experienceLevel} ${role} at ${company}. Ask an authentic opening question.`,
            },
          ]
        : history.map((m) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: String(m.content || ""),
          }));

    const raw = await runChatCompletion({
      messages,
      systemPrompt: interviewerSystem,
      temperature: 0.65,
      jsonMode: true,
    });

    const parsed = extractJson(raw);
    return res.json({
      reply: parsed.reply || "Let's walk through your approach step by step.",
      answerFeedback: parsed.answerFeedback || "",
      hint:
        parsed.hint ||
        "Think aloud about constraints, edge cases, and trade-offs first.",
    });
  } catch (error) {
    console.error("Mock interview fallback used:", error.message);
    if (action === "evaluate") {
      const scorecard = {
        overallScore: 78,
        technicalDepth: 80,
        problemSolving: 76,
        communication: 78,
        behavioral: 78,
        verdict: "Hire",
        summary: `Solid ${roundType} simulation for ${role} at ${company}.`,
        strengths: ["Clear problem framing", "Structured communication"],
        improvements: ["Quantify trade-offs and edge cases earlier"],
      };
      const sessionRecord = {
        id: crypto.randomUUID(),
        company,
        role,
        roundType,
        createdAt: new Date().toISOString(),
        messageCount: history.length,
        scorecard,
      };
      const current = getUserPrepState(req.user.id);
      saveUserPrepState(req.user.id, {
        interviews: [sessionRecord, ...(current.interviews || [])].slice(0, 15),
      });
      const state = appendUserActivity(
        req.user.id,
        `Completed ${roundType} Mock (78%)`,
        "interview"
      );
      return res.json({ scorecard, session: sessionRecord, state });
    }
    return res.json({
      reply:
        history.length === 0
          ? `Welcome to your ${roundType} interview for ${role} at ${company}. Tell me about a challenging system or project you built and how you handled scale or reliability.`
          : `Good point. For ${company}'s ${role} environment, how would you measure bottlenecks and handle failure modes in that approach?`,
      answerFeedback: history.length > 0 ? "Clear structure; probe deeper into trade-offs and metrics." : "",
      hint: "Use concrete metrics, complexity bounds, or STAR impact.",
    });
  }
});

app.post("/api/resume/extract", requireAuth, async (req, res) => {
  const fileName = String(req.body?.fileName || "").toLowerCase();
  const base64 = String(req.body?.base64 || "");

  if (!base64) {
    return res.status(400).json({ error: "No file content provided." });
  }

  try {
    const buffer = Buffer.from(base64, "base64");
    let extracted = "";

    if (fileName.endsWith(".pdf")) {
      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(buffer),
        useSystemFonts: true,
      });
      const pdfDoc = await loadingTask.promise;
      const pages = [];
      for (let i = 1; i <= pdfDoc.numPages; i += 1) {
        const page = await pdfDoc.getPage(i);
        const content = await page.getTextContent();
        const strings = content.items.map((item) => item.str || "");
        pages.push(strings.join(" "));
      }
      extracted = pages.join("\n").replace(/\s+/g, " ").trim();
    } else if (fileName.endsWith(".docx")) {
      const result = await mammoth.extractRawText({ buffer });
      extracted = String(result.value || "").trim();
    } else {
      extracted = buffer.toString("utf8").trim();
    }

    return res.json({ text: extracted.slice(0, 14000) });
  } catch (error) {
    console.error("Resume extract error:", error);
    return res.status(400).json({
      error: "Could not read this file. Please try a text-based PDF/DOCX or paste text.",
    });
  }
});

app.post("/api/ai/resume", requireAuth, async (req, res) => {
  const rawResume = String(req.body?.resumeText || "").trim();
  const resumeText = rawResume.slice(0, 10000);
  const targetCompany = String(req.body?.targetCompany || "FAANG / Top Startups").trim();
  const targetRole = String(req.body?.targetRole || "Software Engineer").trim();
  const jobDescription = String(req.body?.jobDescription || "").trim().slice(0, 3000);

  if (resumeText.length < 40) {
    return res.status(400).json({
      error: "Please provide at least 40 characters of resume text to analyze.",
    });
  }

  const systemPrompt = `You are an expert technical recruiter and ATS resume optimizer hiring for ${targetCompany}.
Return valid JSON matching:
{
  "matchScore": 0-100,
  "atsScore": 0-100,
  "executiveSummary": "string",
  "priorityActions": ["string", "string", "string"],
  "strengths": ["string"],
  "missingKeywords": ["string"],
  "contextPlacementIdeas": "string",
  "sectionFeedback": [
    { "section": "string", "status": "Strong | Needs Work | Critical", "advice": "string" }
  ],
  "bulletUpgrades": [
    { "original": "string", "upgraded": "string", "why": "string" }
  ]
}`;

  const userPrompt = `Optimize and evaluate this resume for a ${targetRole} position at ${targetCompany}.
${jobDescription ? `Target Job Description:\n${jobDescription}\n\n` : ""}Resume Text:\n${resumeText}`;

  try {
    const raw = await runChatCompletion({
      messages: [{ role: "user", content: userPrompt }],
      systemPrompt,
      temperature: 0.4,
      jsonMode: true,
    });

    const parsed = extractJson(raw);
    const bulletUpgrades = Array.isArray(parsed.bulletUpgrades)
      ? parsed.bulletUpgrades
      : [];

    const analysis = {
      id: crypto.randomUUID(),
      targetCompany,
      targetRole,
      createdAt: new Date().toISOString(),
      rawPreview: resumeText.slice(0, 2500),
      matchScore: Math.min(
        100,
        Math.max(0, Number(parsed.matchScore ?? parsed.atsScore) || 70)
      ),
      atsScore: Math.min(100, Math.max(0, Number(parsed.atsScore) || 75)),
      executiveSummary: parsed.executiveSummary || parsed.summary || "",
      priorityActions: Array.isArray(parsed.priorityActions)
        ? parsed.priorityActions
        : [],
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      missingKeywords: Array.isArray(parsed.missingKeywords)
        ? parsed.missingKeywords
        : [],
      contextPlacementIdeas: parsed.contextPlacementIdeas || "",
      sectionFeedback: Array.isArray(parsed.sectionFeedback)
        ? parsed.sectionFeedback
        : [],
      bulletUpgrades,
    };

    const current = getUserPrepState(req.user.id);
    const updatedAnalyses = [
      analysis,
      ...(current.resumeAnalyses || []),
    ].slice(0, 10);

    saveUserPrepState(req.user.id, {
      resumeAnalyses: updatedAnalyses,
    });
    const state = appendUserActivity(
      req.user.id,
      `Scanned Resume (${analysis.atsScore}% ATS)`,
      "resume"
    );

    return res.json({ analysis, state });
  } catch (error) {
    console.error("Resume analysis fallback used:", error.message);
    const fallbackAnalysis = buildFallbackResumeAnalysis({
      resumeText,
      targetCompany,
      targetRole,
    });
    const current = getUserPrepState(req.user.id);
    const updatedAnalyses = [
      fallbackAnalysis,
      ...(current.resumeAnalyses || []),
    ].slice(0, 10);
    saveUserPrepState(req.user.id, { resumeAnalyses: updatedAnalyses });
    const state = appendUserActivity(
      req.user.id,
      `Scanned Resume (${fallbackAnalysis.atsScore}% ATS)`,
      "resume"
    );
    return res.json({ analysis: fallbackAnalysis, state });
  }
});

app.post("/api/ai/job-targets", requireAuth, async (req, res) => {
  const company = String(req.body?.company || "Google").trim();
  const role = String(req.body?.role || "Software Engineer").trim();
  const experienceLevel = String(req.body?.experienceLevel || "Mid-Level").trim();

  const systemPrompt = `You are a technical career strategist recommending strictly domain-matched job titles, similar target companies, and related roles.
CRITICAL RULE: Suggested job titles and related roles MUST belong strictly to the candidate's target role family ("${role}").
For example:
- If the role is Data Scientist / ML / AI: suggest ONLY Data Scientist, Machine Learning Engineer, GenAI Engineer, Applied AI Scientist, Python Data Engineer, SQL / Analytics Engineer, Data Analyst, or MLOps Engineer (NEVER Frontend/React/UI developer!).
- If the role is Frontend / UI: suggest Frontend, React/Next.js, UI Platform, Design Technologist, or Full-Stack TS.
- If the role is Backend / Distributed: suggest Backend, Platform, API, Distributed Systems, or SRE.

Return valid JSON matching:
{
  "matchingTitles": [
    { "title": "string", "reason": "string" }
  ],
  "similarCompanies": [
    { "name": "string", "reason": "string" }
  ],
  "backupRoles": [
    { "title": "string", "reason": "string" }
  ]
}`;

  const userPrompt = `Provide 5 strictly aligned matching job titles, 5 similar companies, and 3 closely related roles for a ${experienceLevel} ${role} candidate targeting ${company}.`;

  try {
    const raw = await runChatCompletion({
      messages: [{ role: "user", content: userPrompt }],
      systemPrompt,
      temperature: 0.5,
      jsonMode: true,
    });

    const parsed = extractJson(raw);
    const jobTargets = {
      company,
      role,
      experienceLevel,
      updatedAt: new Date().toISOString(),
      matchingTitles: Array.isArray(parsed.matchingTitles)
        ? parsed.matchingTitles
        : [],
      similarCompanies: Array.isArray(parsed.similarCompanies)
        ? parsed.similarCompanies
        : [],
      backupRoles: Array.isArray(parsed.backupRoles) ? parsed.backupRoles : [],
    };

    const state = saveUserPrepState(req.user.id, { jobTargets });
    return res.json({ jobTargets, state });
  } catch (error) {
    console.error("Job targets fallback used:", error.message);
    const fallbackTargets = buildFallbackJobTargets({
      company,
      role,
      experienceLevel,
    });
    const state = saveUserPrepState(req.user.id, { jobTargets: fallbackTargets });
    return res.json({ jobTargets: fallbackTargets, state });
  }
});

app.post("/api/jobs/apply", requireAuth, (req, res) => {
  const company = String(req.body?.company || "").trim();
  const role = String(req.body?.role || "").trim();
  const status = String(req.body?.status || "Applied").trim();
  const jobUrl = String(req.body?.jobUrl || "").trim();
  const notes = String(req.body?.notes || "").trim();

  if (!company || !role) {
    return res.status(400).json({ error: "Company and role are required." });
  }

  const jobEntry = {
    id: crypto.randomUUID(),
    company,
    role,
    status,
    jobUrl,
    notes,
    appliedAt: new Date().toISOString(),
  };

  const current = getUserPrepState(req.user.id);
  const updatedJobs = [jobEntry, ...(current.appliedJobs || [])];
  saveUserPrepState(req.user.id, { appliedJobs: updatedJobs });
  const state = appendUserActivity(
    req.user.id,
    `Applied: ${role} at ${company}`,
    "job"
  );

  return res.status(201).json({ job: jobEntry, state });
});

app.patch("/api/jobs/:id", requireAuth, (req, res) => {
  const { id } = req.params;
  const current = getUserPrepState(req.user.id);
  const updatedJobs = (current.appliedJobs || []).map((job) =>
    job.id === id
      ? {
          ...job,
          status: req.body?.status ?? job.status,
          notes: req.body?.notes ?? job.notes,
        }
      : job
  );
  const state = saveUserPrepState(req.user.id, { appliedJobs: updatedJobs });
  return res.json({ state });
});

app.delete("/api/jobs/:id", requireAuth, (req, res) => {
  const { id } = req.params;
  const current = getUserPrepState(req.user.id);
  const updatedJobs = (current.appliedJobs || []).filter((job) => job.id !== id);
  const state = saveUserPrepState(req.user.id, { appliedJobs: updatedJobs });
  return res.json({ state });
});

if (HAS_FRONTEND_BUILD) {
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) return next();
    return res.sendFile(path.join(FRONTEND_DIST, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
