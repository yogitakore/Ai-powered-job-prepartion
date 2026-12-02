import math
import re
import uuid
from datetime import datetime, timezone
from typing import Any

from .resources import resolve_chapter_links


def _iso_now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def build_fallback_roadmap(
    company: str, role: str, experience_level: str, total_days: int
) -> dict[str, Any]:
    tracks = [
        {
            "category": "DSA",
            "theme": "Core Data Structures & Patterns",
            "title": "Arrays, Hashing & Two Pointers",
        },
        {
            "category": "Core Skills",
            "theme": f"{role} Fundamentals",
            "title": f"{role} Architecture & Best Practices",
        },
        {
            "category": "DSA",
            "theme": "Trees, Graphs & Recursion",
            "title": "Graph Traversal & Dynamic Programming",
        },
        {
            "category": "System Design",
            "theme": f"Scalable Systems at {company}",
            "title": "Load Balancing, Caching & Database Sharding",
        },
        {
            "category": "Behavioral",
            "theme": f"{company} Culture & Leadership",
            "title": "STAR Stories & Conflict Resolution",
        },
        {
            "category": "Mock",
            "theme": "Timed Simulation & Review",
            "title": f"Full {company} {role} Mock Drill",
        },
    ]

    days = []
    for day_num in range(1, total_days + 1):
        t1 = tracks[(day_num - 1) % len(tracks)]
        t2 = tracks[day_num % len(tracks)]
        days.append(
            {
                "day": day_num,
                "week": ((day_num - 1) // 7) + 1,
                "theme": f"{t1['theme']} (Day {day_num})",
                "durationHours": 2.5,
                "tasks": [
                    {
                        "id": f"day-{day_num}-task-1",
                        "title": f"{t1['title']} — {company} Focus",
                        "category": t1["category"],
                        "detail": f"Deep-dive practice tailored for {experience_level} {role} interviews at {company}.",
                        "resources": resolve_chapter_links(
                            t1["title"], t1["category"], "", role
                        ),
                    },
                    {
                        "id": f"day-{day_num}-task-2",
                        "title": f"{t2['title']} — Applied Drills",
                        "category": t2["category"],
                        "detail": "Complete 2–3 timed exercises and document trade-offs and edge cases.",
                        "resources": resolve_chapter_links(
                            t2["title"], t2["category"], "", role
                        ),
                    },
                ],
            }
        )

    return {
        "id": str(uuid.uuid4()),
        "company": company,
        "role": role,
        "experienceLevel": experience_level,
        "totalDays": total_days,
        "weeks": math.ceil(total_days / 7),
        "createdAt": _iso_now(),
        "title": f"{total_days}-Day {company} {role} Preparation Plan",
        "summary": f"Comprehensive {total_days}-day study roadmap tailored for {experience_level} {role} candidates targeting {company}.",
        "focusAreas": [
            "DSA & Problem Solving",
            f"{role} Core Depth",
            "System Design",
            "Behavioral STAR",
        ],
        "days": days,
    }


def build_fallback_practice_set(
    company: str, role: str, topic: str, difficulty: str
) -> dict[str, Any]:
    return {
        "id": str(uuid.uuid4()),
        "company": company,
        "role": role,
        "topic": topic,
        "difficulty": difficulty,
        "setTitle": f"{company} · {topic} ({difficulty})",
        "createdAt": _iso_now(),
        "problems": [
            {
                "id": f"prob-{str(uuid.uuid4())[:8]}-1",
                "title": f"{topic}: Core Scenario Challenge",
                "difficulty": difficulty,
                "topic": topic,
                "prompt": f"Design and solve a realistic {topic} problem commonly asked in {company} {role} interviews. State your assumptions, optimal approach, and complexity.",
                "example": "Input: Sample production dataset / request stream\nOutput: Optimal deterministic result with O(n) or O(n log n) complexity",
                "hint": "Start with constraints, identify the bottleneck, and optimize data structures or queries.",
            },
            {
                "id": f"prob-{str(uuid.uuid4())[:8]}-2",
                "title": f"{topic}: Edge Case & Scale Optimization",
                "difficulty": difficulty,
                "topic": topic,
                "prompt": f"How would you adapt your {topic} solution for {company} scale (100x traffic, concurrency, or skewed inputs)?",
                "example": f"Scenario: High-throughput {role} workload with strict latency SLAs",
                "hint": "Address memory bounds, indexing/caching, and failure handling.",
            },
        ],
    }


def build_fallback_assessment(
    company: str, role: str, experience_level: str
) -> dict[str, Any]:
    return {
        "id": str(uuid.uuid4()),
        "title": f"{company} {role} Official Assessment",
        "company": company,
        "role": role,
        "experienceLevel": experience_level,
        "questions": [
            {
                "id": "q-1",
                "skill": "Aptitude & Logic",
                "question": f"A distributed job queue at {company} processes 1,200 tasks/min across 6 workers. If 2 workers fail and remaining workers scale throughput by 25%, how long will 4,500 queued tasks take? Explain step-by-step.",
                "guidance": "Show clear rate calculation per worker.",
            },
            {
                "id": "q-2",
                "skill": "Verbal & Communication",
                "question": f"Summarize a complex technical trade-off you would explain to a non-technical Product Manager at {company} in 4 clear sentences.",
                "guidance": "Focus on business impact, risk, and timeline.",
            },
            {
                "id": "q-3",
                "skill": "Technical Theory",
                "question": f"Compare indexing, caching, and database connection pooling for a high-read {role} service at {company}. When does each help or hurt?",
                "guidance": "Mention read/write trade-offs and cache invalidation.",
            },
            {
                "id": "q-4",
                "skill": "Coding Paradigm",
                "question": "Given an array of API latency logs, design an O(n) algorithm to detect the longest contiguous window whose average latency stays under threshold T.",
                "guidance": "Explain sliding window / prefix sum state and complexity.",
            },
        ],
    }


def build_fallback_resume_analysis(
    resume_text: str, target_company: str, target_role: str
) -> dict[str, Any]:
    words = resume_text.lower()
    benchmark_skills = [
        "react", "node", "python", "sql", "aws", "docker", "kubernetes",
        "typescript", "java", "system design", "api", "microservices", "git",
        "testing", "ci/cd", "machine learning", "analytics",
    ]
    matched = [k for k in benchmark_skills if k in words]
    missing = [k for k in benchmark_skills if k not in words][:6]
    score = min(92, max(42, 40 + len(matched) * 6))

    return {
        "id": str(uuid.uuid4()),
        "targetCompany": target_company,
        "targetRole": target_role,
        "createdAt": _iso_now(),
        "matchScore": score,
        "atsScore": min(95, score + 4),
        "rawPreview": resume_text[:2500],
        "executiveSummary": (
            f"Evaluated your resume for {target_role} at {target_company}. Found {len(matched)} core technical matches; adding quantified impact metrics and missing domain keywords will boost ATS pass-through."
        ),
        "priorityActions": [
            f"Quantify engineering impact (latency %, throughput, revenue, or time saved) across top bullets for {target_company}.",
            f"Incorporate missing {target_role} keywords naturally into your Experience and Skills sections.",
            "Ensure clean single-column formatting with standard section headings.",
        ],
        "strengths": (
            [f"Verified proficiency in {m.upper()}" for m in matched]
            if matched
            else ["Clear baseline project and role structure detected"]
        ),
        "missingKeywords": missing,
        "contextPlacementIdeas": (
            f"Group matched {target_role} tools inside a dedicated Technical Skills block and mirror exact job description phrasing in your top 2 experience entries."
        ),
        "bulletUpgrades": [
            {
                "original": "Built backend APIs and worked on database queries for the team.",
                "upgraded": (
                    f"Architected RESTful services and indexed PostgreSQL queries for {target_role} workflows, cutting p95 latency by 38% under peak load."
                ),
                "why": "Adds measurable scale, concrete technology, and clear ownership.",
            }
        ],
    }


def build_fallback_job_targets(
    company: str, role: str, experience_level: str
) -> dict[str, Any]:
    r = str(role or "").lower()
    matching_titles: list[dict[str, str]]
    backup_roles: list[dict[str, str]]

    if re.search(r"data scientist|machine learning|ml\b|genai|ai\b|nlp|deep learning", r):
        matching_titles = [
            {"title": "Machine Learning Engineer", "reason": "Builds and deploys production ML/DL models using Python & PyTorch."},
            {"title": "GenAI / LLM Engineer", "reason": "Architects RAG pipelines, fine-tuning, and agentic AI workflows."},
            {"title": "Applied AI Scientist", "reason": "Researches and productionizes predictive and generative models."},
            {"title": "Python Data Engineer", "reason": "Designs scalable Python, Spark, and SQL data pipelines."},
            {"title": "Data Analyst (SQL & Python)", "reason": "Drives experimentation, A/B testing, and product analytics."},
        ]
        backup_roles = [
            {"title": "Analytics Engineer (SQL / dbt)", "reason": "Transforms warehouse data for ML & BI models."},
            {"title": "MLOps Engineer", "reason": "Owns model serving, feature stores, and drift monitoring."},
            {"title": "Quantitative Analyst", "reason": "Applies statistical modeling and Python optimization."},
        ]
    elif re.search(r"data analyst|business analyst|sql|analytics", r):
        matching_titles = [
            {"title": "Senior Data Analyst", "reason": "SQL, Python, BI dashboards, and cohort experimentation."},
            {"title": "Analytics Engineer", "reason": "Builds clean SQL/dbt models powering company metrics."},
            {"title": "Product Analyst", "reason": "Partner with PMs on funnels, retention, and A/B tests."},
            {"title": "Business Intelligence Engineer", "reason": "Designs automated reporting and warehouse tables."},
        ]
        backup_roles = [
            {"title": "Junior Data Scientist", "reason": "Natural step into predictive modeling with Python & SQL."},
            {"title": "Operations Research Analyst", "reason": "Data-driven forecasting and optimization."},
        ]
    elif re.search(r"frontend|react|ui|ux|next", r):
        matching_titles = [
            {"title": "Frontend Software Engineer", "reason": "React, TypeScript, accessibility, and web performance."},
            {"title": "React / Next.js Engineer", "reason": "Modern SSR, state management, and design systems."},
            {"title": "UI Platform Engineer", "reason": "Component libraries and frontend tooling."},
            {"title": "Full-Stack TypeScript Engineer", "reason": "Bridges React frontend with APIs."},
        ]
        backup_roles = [
            {"title": "Design Technologist", "reason": "Interactive prototyping and motion UI systems."},
            {"title": "Web Performance Engineer", "reason": "Core Web Vitals and bundle optimization."},
        ]
    elif re.search(r"backend|node|java|spring|golang|distributed", r):
        matching_titles = [
            {"title": "Backend Software Engineer", "reason": "Scalable APIs, SQL/NoSQL storage, and caching."},
            {"title": "Distributed Systems Engineer", "reason": "High-throughput queues, microservices, and reliability."},
            {"title": "Platform / API Engineer", "reason": "Core service infrastructure and latency SLAs."},
            {"title": "Full-Stack Engineer", "reason": "End-to-end backend services plus UI integration."},
        ]
        backup_roles = [
            {"title": "Site Reliability Engineer (SRE)", "reason": "Applies backend depth to observability and resilience."},
            {"title": "Cloud Infrastructure Engineer", "reason": "Kubernetes, containers, and distributed networking."},
        ]
    elif re.search(r"devops|sre|cloud|kubernetes", r):
        matching_titles = [
            {"title": "Site Reliability Engineer (SRE)", "reason": "SLOs, incident automation, and distributed resilience."},
            {"title": "Cloud Infrastructure Engineer", "reason": "AWS/GCP/Azure, Terraform, and Kubernetes."},
            {"title": "Platform Engineer", "reason": "CI/CD pipelines and developer productivity."},
        ]
        backup_roles = [
            {"title": "Backend Infrastructure Engineer", "reason": "Builds observability and internal control planes."},
            {"title": "Security Infrastructure Engineer", "reason": "Hardens cloud IAM, secrets, and cluster policies."},
        ]
    else:
        matching_titles = [
            {"title": role, "reason": f"Direct match for your {experience_level} {company} target."},
            {"title": f"Senior {role}", "reason": "Stretch opportunity leveraging your core technical stack."},
            {"title": f"Platform {role}", "reason": "High-impact engineering focus on reliability and scale."},
            {"title": "Full-Stack Software Engineer", "reason": "End-to-end product and API execution."},
        ]
        backup_roles = [
            {"title": "Solutions Engineer", "reason": "Applies technical architecture skills in customer-facing builds."},
            {"title": "Technical Consultant", "reason": "Broadens domain exposure across enterprise deployments."},
        ]

    return {
        "company": company,
        "role": role,
        "experienceLevel": experience_level,
        "updatedAt": _iso_now(),
        "matchingTitles": matching_titles,
        "similarCompanies": [
            {"name": company, "reason": "Your primary target organization."},
            {"name": "Google", "reason": "High engineering & AI/data bar."},
            {"name": "Microsoft", "reason": "Strong cloud, AI, and enterprise product teams."},
            {"name": "Amazon", "reason": "Large-scale distributed systems & ML platforms."},
            {"name": "Flipkart", "reason": "Applied data science, search, and high-scale tech."},
        ],
        "backupRoles": backup_roles,
    }
