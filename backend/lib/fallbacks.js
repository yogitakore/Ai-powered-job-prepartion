import crypto from "crypto";
import { resolveChapterLinks } from "./resources.js";

export function buildFallbackRoadmap({ company, role, experienceLevel, totalDays }) {
  const tracks = [
    { category: "DSA", theme: "Core Data Structures & Patterns", title: "Arrays, Hashing & Two Pointers" },
    { category: "Core Skills", theme: `${role} Fundamentals`, title: `${role} Architecture & Best Practices` },
    { category: "DSA", theme: "Trees, Graphs & Recursion", title: "Graph Traversal & Dynamic Programming" },
    { category: "System Design", theme: `Scalable Systems at ${company}`, title: "Load Balancing, Caching & Database Sharding" },
    { category: "Behavioral", theme: `${company} Culture & Leadership`, title: "STAR Stories & Conflict Resolution" },
    { category: "Mock", theme: "Timed Simulation & Review", title: `Full ${company} ${role} Mock Drill` },
  ];

  const days = [];
  for (let dayNum = 1; dayNum <= totalDays; dayNum += 1) {
    const t1 = tracks[(dayNum - 1) % tracks.length];
    const t2 = tracks[dayNum % tracks.length];
    days.push({
      day: dayNum,
      week: Math.floor((dayNum - 1) / 7) + 1,
      theme: `${t1.theme} (Day ${dayNum})`,
      durationHours: 2.5,
      tasks: [
        {
          id: `day-${dayNum}-task-1`,
          title: `${t1.title} — ${company} Focus`,
          category: t1.category,
          detail: `Deep-dive practice tailored for ${experienceLevel} ${role} interviews at ${company}.`,
          resources: resolveChapterLinks(t1.title, t1.category, "", role),
        },
        {
          id: `day-${dayNum}-task-2`,
          title: `${t2.title} — Applied Drills`,
          category: t2.category,
          detail: `Complete 2–3 timed exercises and document trade-offs and edge cases.`,
          resources: resolveChapterLinks(t2.title, t2.category, "", role),
        },
      ],
    });
  }

  return {
    id: crypto.randomUUID(),
    company,
    role,
    experienceLevel,
    totalDays,
    weeks: Math.ceil(totalDays / 7),
    createdAt: new Date().toISOString(),
    title: `${totalDays}-Day ${company} ${role} Preparation Plan`,
    summary: `Comprehensive ${totalDays}-day study roadmap tailored for ${experienceLevel} ${role} candidates targeting ${company}.`,
    focusAreas: ["DSA & Problem Solving", `${role} Core Depth`, "System Design", "Behavioral STAR"],
    days,
  };
}

export function buildFallbackPracticeSet({ company, role, topic, difficulty }) {
  return {
    id: crypto.randomUUID(),
    company,
    role,
    topic,
    difficulty,
    setTitle: `${company} · ${topic} (${difficulty})`,
    createdAt: new Date().toISOString(),
    problems: [
      {
        id: `prob-${crypto.randomUUID().slice(0, 8)}-1`,
        title: `${topic}: Core Scenario Challenge`,
        difficulty,
        topic,
        prompt: `Design and solve a realistic ${topic} problem commonly asked in ${company} ${role} interviews. State your assumptions, optimal approach, and complexity.`,
        example: `Input: Sample production dataset / request stream\nOutput: Optimal deterministic result with O(n) or O(n log n) complexity`,
        hint: "Start with constraints, identify the bottleneck, and optimize data structures or queries.",
      },
      {
        id: `prob-${crypto.randomUUID().slice(0, 8)}-2`,
        title: `${topic}: Edge Case & Scale Optimization`,
        difficulty,
        topic,
        prompt: `How would you adapt your ${topic} solution for ${company} scale (100x traffic, concurrency, or skewed inputs)?`,
        example: `Scenario: High-throughput ${role} workload with strict latency SLAs`,
        hint: "Address memory bounds, indexing/caching, and failure handling.",
      },
    ],
  };
}

export function buildFallbackAssessment({ company, role, experienceLevel }) {
  return {
    id: crypto.randomUUID(),
    title: `${company} ${role} Official Assessment`,
    company,
    role,
    experienceLevel,
    questions: [
      {
        id: "q-1",
        skill: "Aptitude & Logic",
        question: `A distributed job queue at ${company} processes 1,200 tasks/min across 6 workers. If 2 workers fail and remaining workers scale throughput by 25%, how long will 4,500 queued tasks take? Explain step-by-step.`,
        guidance: "Show clear rate calculation per worker.",
      },
      {
        id: "q-2",
        skill: "Verbal & Communication",
        question: `Summarize a complex technical trade-off you would explain to a non-technical Product Manager at ${company} in 4 clear sentences.`,
        guidance: "Focus on business impact, risk, and timeline.",
      },
      {
        id: "q-3",
        skill: "Technical Theory",
        question: `Compare indexing, caching, and database connection pooling for a high-read ${role} service at ${company}. When does each help or hurt?`,
        guidance: "Mention read/write trade-offs and cache invalidation.",
      },
      {
        id: "q-4",
        skill: "Coding Paradigm",
        question: `Given an array of API latency logs, design an O(n) algorithm to detect the longest contiguous window whose average latency stays under threshold T.`,
        guidance: "Explain sliding window / prefix sum state and complexity.",
      },
    ],
  };
}

export function buildFallbackResumeAnalysis({ resumeText, targetCompany, targetRole }) {
  const words = resumeText.toLowerCase();
  const benchmarkSkills = [
    "react", "node", "python", "sql", "aws", "docker", "kubernetes",
    "typescript", "java", "system design", "api", "microservices", "git",
    "testing", "ci/cd", "machine learning", "analytics",
  ];
  const matched = benchmarkSkills.filter((k) => words.includes(k));
  const missing = benchmarkSkills.filter((k) => !words.includes(k)).slice(0, 6);
  const score = Math.min(92, Math.max(42, 40 + matched.length * 6));

  return {
    id: crypto.randomUUID(),
    targetCompany,
    targetRole,
    createdAt: new Date().toISOString(),
    matchScore: score,
    atsScore: Math.min(95, score + 4),
    rawPreview: resumeText.slice(0, 2500),
    executiveSummary: `Evaluated your resume for ${targetRole} at ${targetCompany}. Found ${matched.length} core technical matches; adding quantified impact metrics and missing domain keywords will boost ATS pass-through.`,
    priorityActions: [
      `Quantify engineering impact (latency %, throughput, revenue, or time saved) across top bullets for ${targetCompany}.`,
      `Incorporate missing ${targetRole} keywords naturally into your Experience and Skills sections.`,
      "Ensure clean single-column formatting with standard section headings.",
    ],
    strengths: matched.length
      ? matched.map((m) => `Verified proficiency in ${m.toUpperCase()}`)
      : ["Clear baseline project and role structure detected"],
    missingKeywords: missing,
    contextPlacementIdeas: `Group matched ${targetRole} tools inside a dedicated Technical Skills block and mirror exact job description phrasing in your top 2 experience entries.`,
    bulletUpgrades: [
      {
        original: "Built backend APIs and worked on database queries for the team.",
        upgraded: `Architected RESTful services and indexed PostgreSQL queries for ${targetRole} workflows, cutting p95 latency by 38% under peak load.`,
        why: "Adds measurable scale, concrete technology, and clear ownership.",
      },
    ],
  };
}

export function buildFallbackJobTargets({ company, role, experienceLevel }) {
  const r = String(role || "").toLowerCase();

  let matchingTitles = [];
  let backupRoles = [];

  if (/data scientist|machine learning|ml\b|genai|ai\b|nlp|deep learning/.test(r)) {
    matchingTitles = [
      { title: "Machine Learning Engineer", reason: "Builds and deploys production ML/DL models using Python & PyTorch." },
      { title: "GenAI / LLM Engineer", reason: "Architects RAG pipelines, fine-tuning, and agentic AI workflows." },
      { title: "Applied AI Scientist", reason: "Researches and productionizes predictive and generative models." },
      { title: "Python Data Engineer", reason: "Designs scalable Python, Spark, and SQL data pipelines." },
      { title: "Data Analyst (SQL & Python)", reason: "Drives experimentation, A/B testing, and product analytics." },
    ];
    backupRoles = [
      { title: "Analytics Engineer (SQL / dbt)", reason: "Transforms warehouse data for ML & BI models." },
      { title: "MLOps Engineer", reason: "Owns model serving, feature stores, and drift monitoring." },
      { title: "Quantitative Analyst", reason: "Applies statistical modeling and Python optimization." },
    ];
  } else if (/data analyst|business analyst|sql|analytics/.test(r)) {
    matchingTitles = [
      { title: "Senior Data Analyst", reason: "SQL, Python, BI dashboards, and cohort experimentation." },
      { title: "Analytics Engineer", reason: "Builds clean SQL/dbt models powering company metrics." },
      { title: "Product Analyst", reason: "Partner with PMs on funnels, retention, and A/B tests." },
      { title: "Business Intelligence Engineer", reason: "Designs automated reporting and warehouse tables." },
    ];
    backupRoles = [
      { title: "Junior Data Scientist", reason: "Natural step into predictive modeling with Python & SQL." },
      { title: "Operations Research Analyst", reason: "Data-driven forecasting and optimization." },
    ];
  } else if (/frontend|react|ui|ux|next/.test(r)) {
    matchingTitles = [
      { title: "Frontend Software Engineer", reason: "React, TypeScript, accessibility, and web performance." },
      { title: "React / Next.js Engineer", reason: "Modern SSR, state management, and design systems." },
      { title: "UI Platform Engineer", reason: "Component libraries and frontend tooling." },
      { title: "Full-Stack TypeScript Engineer", reason: "Bridges React frontend with Node.js APIs." },
    ];
    backupRoles = [
      { title: "Design Technologist", reason: "Interactive prototyping and motion UI systems." },
      { title: "Web Performance Engineer", reason: "Core Web Vitals and bundle optimization." },
    ];
  } else if (/backend|node|java|spring|golang|distributed/.test(r)) {
    matchingTitles = [
      { title: "Backend Software Engineer", reason: "Scalable APIs, SQL/NoSQL storage, and caching." },
      { title: "Distributed Systems Engineer", reason: "High-throughput queues, microservices, and reliability." },
      { title: "Platform / API Engineer", reason: "Core service infrastructure and latency SLAs." },
      { title: "Full-Stack Engineer", reason: "End-to-end backend services plus UI integration." },
    ];
    backupRoles = [
      { title: "Site Reliability Engineer (SRE)", reason: "Applies backend depth to observability and resilience." },
      { title: "Cloud Infrastructure Engineer", reason: "Kubernetes, containers, and distributed networking." },
    ];
  } else if (/devops|sre|cloud|kubernetes/.test(r)) {
    matchingTitles = [
      { title: "Site Reliability Engineer (SRE)", reason: "SLOs, incident automation, and distributed resilience." },
      { title: "Cloud Infrastructure Engineer", reason: "AWS/GCP/Azure, Terraform, and Kubernetes." },
      { title: "Platform Engineer", reason: "CI/CD pipelines and developer productivity." },
    ];
    backupRoles = [
      { title: "Backend Infrastructure Engineer", reason: "Builds observability and internal control planes." },
      { title: "Security Infrastructure Engineer", reason: "Hardens cloud IAM, secrets, and cluster policies." },
    ];
  } else {
    matchingTitles = [
      { title: role, reason: `Direct match for your ${experienceLevel} ${company} target.` },
      { title: `Senior ${role}`, reason: "Stretch opportunity leveraging your core technical stack." },
      { title: `Platform ${role}`, reason: "High-impact engineering focus on reliability and scale." },
      { title: "Full-Stack Software Engineer", reason: "End-to-end product and API execution." },
    ];
    backupRoles = [
      { title: "Solutions Engineer", reason: "Applies technical architecture skills in customer-facing builds." },
      { title: "Technical Consultant", reason: "Broadens domain exposure across enterprise deployments." },
    ];
  }

  return {
    company,
    role,
    experienceLevel,
    updatedAt: new Date().toISOString(),
    matchingTitles,
    similarCompanies: [
      { name: company, reason: "Your primary target organization." },
      { name: "Google", reason: "High engineering & AI/data bar." },
      { name: "Microsoft", reason: "Strong cloud, AI, and enterprise product teams." },
      { name: "Amazon", reason: "Large-scale distributed systems & ML platforms." },
      { name: "Flipkart", reason: "Applied data science, search, and high-scale tech." },
    ],
    backupRoles,
  };
}
