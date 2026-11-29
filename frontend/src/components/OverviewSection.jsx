import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  Bot,
  CheckCircle2,
  ChevronRight,
  Edit3,
  FileText,
  Flame,
  Lightbulb,
  Loader2,
  Lock,
  Mic,
  Play,
  Send,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  X,
} from "lucide-react";
import { apiRequest } from "../lib/api";

const TIMEFRAMES = ["1W", "1M", "3M", "1Y"];

const HOVER_CARD =
  "transition-all duration-200 hover:border-primary/60 hover:shadow-[0_0_30px_-10px_rgba(139,92,246,0.55)] hover:-translate-y-0.5 cursor-pointer";

export default function OverviewSection({
  user,
  prepState,
  metrics,
  onSelectTab,
  onStateUpdate,
}) {
  const [timeframe, setTimeframe] = useState("1M");
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [goalText, setGoalText] = useState(
    prepState.goalTitle || "Get Hired in Top Tech Company"
  );
  const [savingGoal, setSavingGoal] = useState(false);

  const [coachOpen, setCoachOpen] = useState(false);
  const [coachMessages, setCoachMessages] = useState([
    {
      role: "assistant",
      content: `Hi ${
        user?.username || "there"
      }! Ask me anything about your ${prepState.targetRole} prep for ${
        prepState.targetCompany
      } — DSA patterns, system design trade-offs, resume bullets, or interview strategy.`,
    },
  ]);
  const [coachInput, setCoachInput] = useState("");
  const [coachLoading, setCoachLoading] = useState(false);

  const totalTasks = metrics.totalTasks || 0;
  const doneTasks = metrics.doneTasks || 0;
  const skillsProgressPct =
    totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const mockPct =
    metrics.mockCount > 0 ? Math.min(100, metrics.mockAvg) : 0;
  const resumeScore = metrics.resumeMatch ?? 0;

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const readinessOffset =
    circumference -
    (Math.min(100, metrics.readiness) / 100) * circumference;

  const breakdown = useMemo(() => {
    const latestMock = (prepState.interviews || [])[0]?.scorecard;
    const tech =
      Number(latestMock?.technicalDepth) ||
      (metrics.practiceCount > 0 ? metrics.practiceAvg : 0);
    const prob =
      Number(latestMock?.problemSolving) ||
      (metrics.finalPct > 0 ? metrics.finalPct : metrics.practiceAvg);
    const comm = Number(latestMock?.communication) || 0;
    const beh =
      Number(latestMock?.behavioral) ||
      Number(latestMock?.communication) ||
      0;
    const vals = [tech, prob, comm, beh].filter((v) => v > 0);
    const overall = vals.length
      ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length)
      : Math.round(metrics.readiness);

    return { tech, prob, comm, beh, overall };
  }, [prepState, metrics]);

  const donutRadius = 42;
  const donutCirc = 2 * Math.PI * donutRadius;
  const donutOffset =
    donutCirc - (Math.min(100, breakdown.overall) / 100) * donutCirc;

  const chartSeries = useMemo(() => {
    const baseLearn = Math.max(20, skillsProgressPct || 35);
    const basePrac = Math.max(15, metrics.practiceAvg || 25);
    const baseMock = Math.max(12, metrics.mockAvg || 20);
    const mult =
      timeframe === "1W"
        ? 0.85
        : timeframe === "1M"
        ? 1
        : timeframe === "3M"
        ? 1.08
        : 1.15;

    const scale = (arr) =>
      arr.map((v) => Math.min(98, Math.max(8, Math.round(v * mult))));

    return {
      labels:
        timeframe === "1W"
          ? ["Mon", "Wed", "Fri", "Sun"]
          : timeframe === "1M"
          ? ["Week 1", "Week 2", "Week 3", "Week 4"]
          : timeframe === "3M"
          ? ["Month 1", "Month 2", "Month 3", "Now"]
          : ["Q1", "Q2", "Q3", "Q4"],
      learning: scale([
        baseLearn * 0.45,
        baseLearn * 0.65,
        baseLearn * 0.82,
        baseLearn,
      ]),
      practice: scale([
        basePrac * 0.35,
        basePrac * 0.55,
        basePrac * 0.78,
        basePrac,
      ]),
      interviews: scale([
        baseMock * 0.3,
        baseMock * 0.52,
        baseMock * 0.74,
        baseMock,
      ]),
    };
  }, [timeframe, skillsProgressPct, metrics.practiceAvg, metrics.mockAvg]);

  const toPolyline = (vals) =>
    vals
      .map((val, idx) => {
        const x = 12 + idx * 92;
        const y = 105 - (val / 100) * 90;
        return `${x},${y}`;
      })
      .join(" ");

  const recentActivity = useMemo(() => {
    if ((prepState.recentActivity || []).length > 0) {
      return prepState.recentActivity.slice(0, 3);
    }
    return [
      {
        id: "init-1",
        label: `Target set: ${prepState.targetRole} at ${prepState.targetCompany}`,
        kind: "completed",
        createdAt: prepState.updatedAt,
      },
      {
        id: "init-2",
        label: "Create a 30 or 60-day Prep Plan with chapter links",
        kind: "roadmap",
        createdAt: prepState.updatedAt,
      },
      {
        id: "init-3",
        label: "Solve a problem in Practice Arena",
        kind: "practice",
        createdAt: prepState.updatedAt,
      },
    ];
  }, [prepState]);

  const handleSaveGoal = async (e) => {
    e.preventDefault();
    setSavingGoal(true);
    try {
      const data = await apiRequest("/api/prep/state", {
        method: "PUT",
        body: JSON.stringify({
          goalTitle: goalText.trim() || "Get Hired in Top Tech Company",
        }),
      });
      onStateUpdate(data.state);
      setGoalModalOpen(false);
    } finally {
      setSavingGoal(false);
    }
  };

  const askCoach = async (e) => {
    e.preventDefault();
    const q = coachInput.trim();
    if (!q || coachLoading) return;
    const next = [...coachMessages, { role: "user", content: q }];
    setCoachMessages(next);
    setCoachInput("");
    setCoachLoading(true);
    try {
      const data = await apiRequest("/api/ai", {
        method: "POST",
        body: JSON.stringify({
          systemPrompt: `You are a supportive, concise AI Career Coach helping ${
            user?.username || "the candidate"
          } prepare for ${prepState.targetRole} at ${prepState.targetCompany}.`,
          messages: next,
        }),
      });
      setCoachMessages([
        ...next,
        { role: "assistant", content: data.reply || "Keep practicing steadily!" },
      ]);
    } catch {
      setCoachMessages([
        ...next,
        {
          role: "assistant",
          content: "Could not reach AI Coach right now. Please try again.",
        },
      ]);
    } finally {
      setCoachLoading(false);
    }
  };

  const roadmapMilestones = [
    {
      label: "Strengthen Core Concepts",
      state: prepState.roadmap ? "done" : "current",
    },
    {
      label: "Practice Interview Questions",
      state:
        metrics.practiceCount > 0
          ? "done"
          : prepState.roadmap
          ? "current"
          : "locked",
    },
    {
      label: "Build Real Projects",
      state:
        metrics.mockCount > 0 && metrics.resumeMatch !== null
          ? "done"
          : metrics.practiceCount > 0
          ? "current"
          : "locked",
    },
    {
      label: "Prepare for Interviews",
      state:
        metrics.finalPct > 0 || (prepState.appliedJobs || []).length > 0
          ? "done"
          : "locked",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Scenic Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-[#110f24] via-[#1a1338] to-[#2e1a4a] p-5 sm:p-6">
        <svg
          aria-hidden="true"
          viewBox="0 0 600 140"
          className="absolute right-0 bottom-0 h-full w-auto opacity-50 pointer-events-none"
          preserveAspectRatio="xMaxYMax slice"
        >
          <defs>
            <radialGradient id="sunGlow" cx="85%" cy="35%" r="35%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#ec4899" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="600" height="140" fill="url(#sunGlow)" />
          <path
            d="M160 140 L290 68 L360 105 L485 32 L600 112 L600 140 Z"
            fill="#0c0a1d"
            opacity="0.75"
          />
          <path
            d="M350 140 L485 45 L600 125 L600 140 Z"
            fill="#09090b"
            opacity="0.88"
          />
          <line
            x1="485"
            y1="45"
            x2="485"
            y2="20"
            stroke="#c4b5fd"
            strokeWidth="2"
          />
          <polygon points="485,20 503,26 485,32" fill="#8b5cf6" />
        </svg>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Welcome back,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-primary">
                {user?.username || "there"}!
              </span>{" "}
              <span aria-hidden="true">👋</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-300">
              Keep going! You&apos;re making great progress towards your dream
              career.
            </p>
          </div>

          <div className="text-left md:text-right max-w-xs md:mr-28">
            <p className="text-xs sm:text-sm italic font-medium text-purple-100/95 leading-snug">
              “Dream it.
              <br />
              Prepare for it.
              <br />
              Achieve it.”
            </p>
          </div>
        </div>
      </section>

      {/* Row 1: Overall Readiness | Next Recommended Step | Your Goal */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div
          role="button"
          tabIndex={0}
          onClick={() => onSelectTab("assessment")}
          onKeyDown={(e) => e.key === "Enter" && onSelectTab("assessment")}
          className={`group lg:col-span-4 glass rounded-2xl p-4 sm:p-5 border border-primary/40 shadow-[0_0_30px_-12px_rgba(139,92,246,0.55)] flex items-center gap-4 ${HOVER_CARD}`}
        >
          <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 92 92">
              <circle
                cx="46"
                cy="46"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="7"
              />
              <circle
                cx="46"
                cy="46"
                r={radius}
                fill="none"
                stroke="url(#readyRing)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={readinessOffset}
              />
              <defs>
                <linearGradient id="readyRing" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#38bdf8" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div className="flex-1">
            <div className="text-xs text-gray-300 font-medium flex items-center justify-between">
              <span>Your Overall Readiness</span>
              <ArrowRight className="w-3.5 h-3.5 text-primary opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
            </div>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-3xl font-extrabold text-white">
                {Math.round(metrics.readiness)}
              </span>
              <span className="text-xs text-gray-400">/ 100</span>
              <span className="text-xs font-semibold text-emerald-400 ml-1">
                ↑ +6%
              </span>
            </div>
          </div>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() =>
            onSelectTab(prepState.roadmap ? "practice" : "roadmap")
          }
          onKeyDown={(e) =>
            e.key === "Enter" &&
            onSelectTab(prepState.roadmap ? "practice" : "roadmap")
          }
          className={`group lg:col-span-5 relative overflow-hidden glass rounded-2xl p-4 sm:p-5 border border-white/10 flex flex-col justify-between gap-3 ${HOVER_CARD}`}
        >
          <Target
            aria-hidden="true"
            className="w-24 h-24 text-primary/15 absolute -right-3 -top-2 pointer-events-none"
          />
          <div className="space-y-1 relative z-10">
            <div className="flex items-center gap-1.5 text-xs text-gray-300 font-medium">
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
              <span>Next Recommended Step</span>
            </div>
            <div className="text-base font-bold text-white">
              {prepState.roadmap
                ? "Practice Interview Questions"
                : "Strengthen Your Core Skills"}
            </div>
            <p className="text-xs text-gray-400 max-w-sm">
              Focus on {prepState.targetRole} DSA, core concepts, and system
              design basics for {prepState.targetCompany}.
            </p>
          </div>
          <div className="flex justify-end relative z-10">
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-primary group-hover:brightness-110 text-white text-xs font-semibold">
              <span>Start Learning</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => onSelectTab("role")}
          onKeyDown={(e) => e.key === "Enter" && onSelectTab("role")}
          className={`group lg:col-span-3 glass rounded-2xl p-4 sm:p-5 border border-white/10 flex flex-col justify-between gap-3 ${HOVER_CARD}`}
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-gray-300 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <Target className="w-4 h-4 text-primary" />
                <span>Your Goal</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-sm font-bold text-white leading-snug">
              {prepState.goalTitle || "Get Hired in Top Tech Company"}
            </div>
            <div className="text-[11px] text-gray-400">
              {prepState.targetRole} · {prepState.targetCompany}
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setGoalText(
                prepState.goalTitle || "Get Hired in Top Tech Company"
              );
              setGoalModalOpen(true);
            }}
            className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 text-xs text-gray-200 cursor-pointer"
          >
            <span>Update Goal</span>
            <Edit3 className="w-3 h-3" />
          </button>
        </div>
      </section>

      {/* Row 2: 4 Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onSelectTab("roadmap")}
          className={`group glass rounded-2xl p-4 border border-white/10 text-left space-y-2.5 ${HOVER_CARD}`}
        >
          <div className="flex items-center justify-between text-xs text-gray-300">
            <span className="inline-flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-violet-400" />
              Skills in Progress
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
          </div>
          <div className="text-xl font-extrabold text-white">
            {doneTasks}{" "}
            <span className="text-xs font-normal text-gray-400">
              of {totalTasks || 8} key skills
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-purple-400 rounded-full"
                style={{ width: `${skillsProgressPct}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-gray-300">
              {skillsProgressPct}%
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("interview")}
          className={`group glass rounded-2xl p-4 border border-white/10 text-left space-y-2.5 ${HOVER_CARD}`}
        >
          <div className="flex items-center justify-between text-xs text-gray-300">
            <span className="inline-flex items-center gap-1.5">
              <Mic className="w-4 h-4 text-sky-400" />
              Mock Interviews
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
          </div>
          <div className="text-xl font-extrabold text-white">
            {metrics.mockCount}{" "}
            <span className="text-xs font-normal text-gray-400">completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                style={{ width: `${mockPct}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-gray-300">
              {mockPct}%
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("resume")}
          className={`group glass rounded-2xl p-4 border border-white/10 text-left space-y-2 ${HOVER_CARD}`}
        >
          <div className="flex items-center justify-between text-xs text-gray-300">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-emerald-400" />
              Resume Score
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
          </div>
          <div className="text-2xl font-extrabold text-white">
            {metrics.resumeMatch !== null ? `${resumeScore}%` : "--"}
          </div>
          <div className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {metrics.resumeMatch !== null
                ? "ATS Friendly"
                : "Scan resume to check"}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("roadmap")}
          className={`group glass rounded-2xl p-4 border border-white/10 text-left space-y-2 ${HOVER_CARD}`}
        >
          <div className="flex items-center justify-between text-xs text-gray-300">
            <span className="inline-flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-orange-400" />
              Learning Streak
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
          </div>
          <div className="text-2xl font-extrabold text-white">
            {prepState.streakDays || 1}{" "}
            <span className="text-xs font-normal text-gray-400">days</span>
          </div>
          <svg viewBox="0 0 140 26" className="w-full h-5" fill="none">
            <path
              d="M4 22 L30 17 L56 19 L82 11 L108 13 L136 4"
              stroke="#a855f7"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {[
              [30, 17],
              [56, 19],
              [82, 11],
              [108, 13],
              [136, 4],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="2.2" fill="#e9d5ff" />
            ))}
          </svg>
        </button>
      </section>

      {/* Row 3: Progress Overview | Performance Breakdown | AI Career Coach */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div
          role="button"
          tabIndex={0}
          onClick={() => onSelectTab("practice")}
          onKeyDown={(e) => e.key === "Enter" && onSelectTab("practice")}
          className={`group lg:col-span-5 glass rounded-2xl p-5 border border-white/10 space-y-4 ${HOVER_CARD}`}
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Your Progress Overview</span>
              <ArrowRight className="w-3.5 h-3.5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
            </h3>
            <div
              className="flex items-center gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              {TIMEFRAMES.map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium cursor-pointer ${
                    timeframe === tf
                      ? "bg-white/15 text-white"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-gray-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-400" />
              Learning
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-400" />
              Practice
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Interviews
            </span>
          </div>

          <div className="space-y-1.5">
            <svg viewBox="0 0 300 115" className="w-full h-32">
              {[20, 45, 70, 95].map((y) => (
                <line
                  key={y}
                  x1="8"
                  y1={y}
                  x2="292"
                  y2={y}
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                />
              ))}
              <polyline
                fill="none"
                stroke="#a855f7"
                strokeWidth="2.5"
                strokeLinecap="round"
                points={toPolyline(chartSeries.learning)}
              />
              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.5"
                strokeLinecap="round"
                points={toPolyline(chartSeries.practice)}
              />
              <polyline
                fill="none"
                stroke="#34d399"
                strokeWidth="2.5"
                strokeLinecap="round"
                points={toPolyline(chartSeries.interviews)}
              />
            </svg>
            <div className="flex justify-between text-[11px] text-gray-400 px-1">
              {chartSeries.labels.map((lbl) => (
                <span key={lbl}>{lbl}</span>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab("assessment")}
          className={`group lg:col-span-4 glass rounded-2xl p-5 border border-white/10 text-left space-y-4 ${HOVER_CARD}`}
        >
          <h3 className="text-sm font-bold text-white flex items-center justify-between">
            <span>Performance Breakdown</span>
            <ArrowRight className="w-3.5 h-3.5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
          </h3>
          <div className="flex items-center gap-4">
            <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={donutRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="10"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={donutRadius}
                  fill="none"
                  stroke="url(#perfDonut)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={donutCirc}
                  strokeDashoffset={donutOffset}
                />
                <defs>
                  <linearGradient id="perfDonut" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="50%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-base font-extrabold text-white">
                  {breakdown.overall}%
                </span>
                <span className="text-[10px] text-gray-400">Overall</span>
              </div>
            </div>

            <div className="flex-1 space-y-2 text-xs">
              {[
                { label: "Technical Skills", val: breakdown.tech, dot: "bg-purple-400" },
                { label: "Problem Solving", val: breakdown.prob, dot: "bg-sky-400" },
                { label: "Communication", val: breakdown.comm, dot: "bg-emerald-400" },
                { label: "Behavioral", val: breakdown.beh, dot: "bg-amber-400" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-gray-300">
                    <span className={`w-2 h-2 rounded-full ${row.dot}`} />
                    {row.label}
                  </span>
                  <span className="font-semibold text-white">{row.val}%</span>
                </div>
              ))}
            </div>
          </div>
        </button>

        <div
          role="button"
          tabIndex={0}
          onClick={() => setCoachOpen(true)}
          onKeyDown={(e) => e.key === "Enter" && setCoachOpen(true)}
          className={`group lg:col-span-3 glass rounded-2xl p-5 border border-primary/35 bg-gradient-to-br from-[#141129] to-[#231645] flex flex-col justify-between gap-3 ${HOVER_CARD}`}
        >
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Sparkles className="w-4 h-4 text-primary" />
            <span>Meet Your AI Career Coach</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/30 to-sky-500/25 border border-primary/45 shadow-lg shadow-primary/25 flex items-center justify-center shrink-0">
              <Bot className="w-9 h-9 text-purple-100" />
            </div>
            <div className="rounded-xl bg-[#18181b]/90 border border-white/10 p-2.5 text-[11px] text-gray-200 leading-relaxed">
              <strong className="text-white block mb-0.5">
                You&apos;re on track!
              </strong>
              Keep focusing on your weak areas to reach your goal.
            </div>
          </div>

          <span className="w-full py-2 rounded-xl bg-gradient-to-r from-violet-600 to-primary group-hover:brightness-110 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5">
            <span>Ask Anything</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </span>
        </div>
      </section>

      {/* Row 4: Learning Roadmap | Recent Activity | Achievements */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <button
          type="button"
          onClick={() => onSelectTab("roadmap")}
          className={`group lg:col-span-5 glass rounded-2xl p-5 border border-white/10 text-left space-y-4 ${HOVER_CARD}`}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">
              Your Learning Roadmap
            </h3>
            <span className="text-xs text-sky-400 group-hover:underline inline-flex items-center gap-1">
              View Plan <ArrowRight className="w-3 h-3" />
            </span>
          </div>

          <div className="relative pt-2">
            <div
              aria-hidden="true"
              className="absolute top-6 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-emerald-400/60 via-primary/60 to-white/15"
            />
            <div className="relative z-10 grid grid-cols-4 gap-2">
              {roadmapMilestones.map((step) => (
                <div
                  key={step.label}
                  className="flex flex-col items-center text-center gap-2"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center border bg-[#11111a] ${
                      step.state === "done"
                        ? "border-emerald-400 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.4)]"
                        : step.state === "current"
                        ? "border-primary text-purple-200 shadow-[0_0_12px_rgba(139,92,246,0.45)]"
                        : "border-white/15 text-gray-500"
                    }`}
                  >
                    {step.state === "done" ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : step.state === "current" ? (
                      <Play className="w-3.5 h-3.5" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <span className="text-[11px] text-gray-300 leading-tight">
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("applied")}
          className={`group lg:col-span-4 glass rounded-2xl p-5 border border-white/10 text-left space-y-3 ${HOVER_CARD}`}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Recent Activity</h3>
            <span className="text-xs text-sky-400 group-hover:underline inline-flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </span>
          </div>
          <div className="space-y-2.5">
            {recentActivity.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-gray-200 truncate">{item.label}</span>
                </div>
                <span className="text-[11px] text-gray-500 shrink-0">
                  {new Date(item.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("assessment")}
          className={`group lg:col-span-3 glass rounded-2xl p-5 border border-white/10 text-left space-y-3 ${HOVER_CARD}`}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Achievements</span>
            </h3>
            <span className="text-xs text-sky-400 group-hover:underline inline-flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </span>
          </div>
          <div className="rounded-xl bg-[#18181b] border border-amber-500/25 p-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">
                Consistency Champion
              </div>
              <div className="text-[11px] text-amber-300">
                {prepState.streakDays || 1} Days Streak
              </div>
            </div>
          </div>
        </button>
      </section>

      {/* Update Goal Modal */}
      {goalModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setGoalModalOpen(false)}
        >
          <form
            onSubmit={handleSaveGoal}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md glass neon-glow rounded-2xl p-6 space-y-4 border border-white/15"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Update Your Goal</h3>
              <button
                type="button"
                onClick={() => setGoalModalOpen(false)}
                className="p-1 text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              value={goalText}
              onChange={(e) => setGoalText(e.target.value)}
              placeholder="e.g. Land SDE-2 Offer at Google"
              className="w-full rounded-xl bg-[#18181b] border border-white/10 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => onSelectTab("role")}
                className="px-4 py-2 rounded-xl bg-white/5 text-xs text-gray-300 cursor-pointer"
              >
                Change Plan &amp; Role
              </button>
              <button
                type="submit"
                disabled={savingGoal}
                className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold cursor-pointer"
              >
                {savingGoal ? "Saving..." : "Save Goal"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Ask AI Career Coach Modal */}
      {coachOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setCoachOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg glass neon-glow rounded-2xl p-6 border border-white/15 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-primary" />
                <h3 className="text-base font-bold text-white">
                  AI Career Coach
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCoachOpen(false)}
                className="p-1 text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {coachMessages.map((m, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl px-4 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-primary text-white ml-8"
                      : "bg-[#18181b] border border-white/10 text-gray-200 mr-8"
                  }`}
                >
                  {m.content}
                </div>
              ))}
              {coachLoading && (
                <div className="text-xs text-gray-400 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                  <span>Thinking...</span>
                </div>
              )}
            </div>

            <form onSubmit={askCoach} className="flex gap-2">
              <input
                value={coachInput}
                onChange={(e) => setCoachInput(e.target.value)}
                placeholder="Ask about coding patterns, resume, or interview prep..."
                className="flex-1 rounded-xl bg-[#18181b] border border-white/10 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-primary"
              />
              <button
                type="submit"
                disabled={coachLoading || !coachInput.trim()}
                className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Ask</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
