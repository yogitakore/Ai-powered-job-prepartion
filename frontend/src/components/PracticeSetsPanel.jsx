import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  ChevronRight,
  Code2,
  Database,
  Eye,
  Layers,
  Lightbulb,
  Loader2,
  Play,
  RefreshCw,
  Send,
  Server,
  Table2,
  Terminal,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { apiRequest } from "../lib/api";

const ARENA_CATEGORIES = [
  {
    id: "Programming Languages",
    title: "Programming Languages",
    desc: "Master C, C++, Java, Python, JS, TS, Go, Rust & more from basics to OOP & concurrency.",
    icon: Terminal,
    accent: "text-rose-400 bg-rose-500/15 border-rose-500/30",
    btnStyle:
      "border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20",
    topics: [
      "Python (Basics to Advanced)",
      "C (Pointers, Memory & Structs)",
      "C++ (STL, OOP & Templates)",
      "Java (Core, Collections & Multithreading)",
      "JavaScript (Closures, Async & ES6+)",
      "TypeScript (Generics & Type System)",
      "Go (Goroutines, Channels & Interfaces)",
      "Rust (Ownership, Borrowing & Lifetimes)",
      "C# (.NET, LINQ & Async)",
      "Kotlin (Coroutines & Null Safety)",
      "PHP (Modern OOP & Web)",
      "Swift (Protocols & Memory ARC)",
    ],
  },
  {
    id: "Code IDE (DS & Algo)",
    title: "Code IDE (DS & Algo)",
    desc: "Write, compile, and test Data Structures & Algorithms with real test cases.",
    icon: Code2,
    accent: "text-sky-400 bg-sky-500/15 border-sky-500/30",
    btnStyle:
      "border-sky-500/30 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20",
    topics: [
      "Arrays, Hashing & Prefix Sums",
      "Two Pointers & Sliding Window",
      "Binary Search & Divide-Conquer",
      "Linked Lists, Stacks & Queues",
      "Trees, BST & Lowest Common Ancestor",
      "Heaps, Priority Queues & Intervals",
      "Graphs, BFS, DFS & Shortest Paths",
      "Dynamic Programming (1D, 2D & Knapsack)",
      "Backtracking & Recursion",
      "Tries, Union-Find & Bit Manipulation",
    ],
  },
  {
    id: "SQL Query Arena",
    title: "SQL Query Arena",
    desc: "Master joins, CTEs, window functions, schema design, and query optimization.",
    icon: Table2,
    accent: "text-cyan-400 bg-cyan-500/15 border-cyan-500/30",
    btnStyle:
      "border-cyan-500/30 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20",
    topics: [
      "SELECT, Filtering & Aggregations",
      "INNER, LEFT, SELF & CROSS Joins",
      "Subqueries & Common Table Expressions (CTEs)",
      "Window Functions (RANK, DENSE_RANK, LAG, LEAD)",
      "Indexing, B-Trees & Query Execution Plans",
      "Normalization, ACID & Isolation Levels",
      "PostgreSQL & MySQL Performance Tuning",
    ],
  },
  {
    id: "System Design",
    title: "System Design",
    desc: "Draft scalable architectures, caching strategies, and distributed systems.",
    icon: Server,
    accent: "text-indigo-400 bg-indigo-500/15 border-indigo-500/30",
    btnStyle:
      "border-indigo-500/30 bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20",
    topics: [
      "Scalability, Load Balancing & Consistent Hashing",
      "Caching (Redis, Memcached, Eviction & CDN)",
      "Database Sharding, Replication & CAP Theorem",
      "Rate Limiter & Distributed API Gateway",
      "Message Queues, Kafka & Event-Driven Systems",
      "Design URL Shortener / Pastebin",
      "Design Real-Time Chat / Notification Platform",
      "Design News Feed / Video Streaming",
    ],
  },
  {
    id: "Behavioral & HR",
    title: "Behavioral & HR",
    desc: "Practice STAR stories for leadership, ownership, conflict, and HR rounds.",
    icon: Users,
    accent: "text-red-400 bg-red-500/15 border-red-500/30",
    btnStyle:
      "border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20",
    topics: [
      "Ownership & Amazon Leadership Principles",
      "Conflict Resolution & Team Disagreements",
      "Handling Production Incidents & Failure",
      "Tight Deadlines & Ambiguous Requirements",
      "Project Deep-Dive & Architecture Defense",
      "Career Motivation & Culture Fit",
    ],
  },
  {
    id: "Cognitive Puzzles",
    title: "Cognitive Puzzles",
    desc: "Beat sequence finding, deductive reasoning, and grid-memory challenges.",
    icon: Brain,
    accent: "text-purple-400 bg-purple-500/15 border-purple-500/30",
    btnStyle:
      "border-purple-500/30 bg-purple-500/10 text-purple-300 hover:bg-purple-500/20",
    topics: [
      "Number & Pattern Sequence Deduction",
      "Grid & Spatial Memory Logic (Capgemini Style)",
      "Switch & Motion Flow Reasoning",
      "Deductive Logic & Truth-Teller Puzzles",
      "Algorithmic Brainteasers & Invariants",
    ],
  },
  {
    id: "Core CS Theory",
    title: "Core CS Theory",
    desc: "MCQ, theory & scenario checks covering OS, Networks, DBMS, and OOP.",
    icon: Database,
    accent: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
    btnStyle:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20",
    topics: [
      "Operating Systems: Processes, Threads & Scheduling",
      "OS Concurrency: Deadlocks, Mutexes & Semaphores",
      "OS Memory: Virtual Memory, Paging & Thrashing",
      "Computer Networks: OSI, TCP/UDP, HTTP/HTTPS & DNS",
      "DBMS: Transactions, Locking, MVCC & B+ Trees",
      "Object-Oriented Design & SOLID Principles",
      "Compilers, Garbage Collection & Runtime Internals",
    ],
  },
  {
    id: "General Aptitude",
    title: "General Aptitude",
    desc: "Quantitative math, probability, ratios, and logical reasoning tests.",
    icon: Layers,
    accent: "text-amber-400 bg-amber-500/15 border-amber-500/30",
    btnStyle:
      "border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20",
    topics: [
      "Percentages, Profit & Loss, and Ratios",
      "Time, Speed, Distance & Work",
      "Permutations, Combinations & Probability",
      "Number Series & Divisibility",
      "Data Interpretation & Averages",
      "Logical Syllogisms, Blood Relations & Seating",
    ],
  },
];

const COMPILER_LANGS = [
  { id: "python", label: "Python" },
  { id: "javascript", label: "JavaScript" },
  { id: "cpp", label: "C++" },
  { id: "c", label: "C" },
  { id: "java", label: "Java" },
];

const QUESTION_FORMATS = [
  "Mixed",
  "MCQ Only",
  "Coding + Compiler",
  "Theory & Scenario",
];

const DEPTH_OPTIONS = [
  "Basic to Advanced",
  "Fundamentals Only",
  "Intermediate Deep Dive",
  "Advanced Mastery",
];

const DIFF_BADGE = {
  Easy: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Medium: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Hard: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

const TYPE_BADGE = {
  mcq: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  theory: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  scenario: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  coding: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

export default function PracticeSetsPanel({ prepState, onStateUpdate }) {
  const [setupCategory, setSetupCategory] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [questionFormat, setQuestionFormat] = useState("Mixed");
  const [depth, setDepth] = useState("Basic to Advanced");
  const [generating, setGenerating] = useState(false);

  const [inSession, setInSession] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [solutions, setSolutions] = useState({});
  const [mcqSelections, setMcqSelections] = useState({});
  const [codeLangs, setCodeLangs] = useState({});
  const [codeBuffers, setCodeBuffers] = useState({});
  const [codeExecutions, setCodeExecutions] = useState({});
  const [revealedAnswers, setRevealedAnswers] = useState({});
  const [showHints, setShowHints] = useState({});

  const [gradingId, setGradingId] = useState("");
  const [runningCodeId, setRunningCodeId] = useState("");
  const [revealingId, setRevealingId] = useState("");
  const [error, setError] = useState("");

  const activeSet = (prepState.practiceSets || [])[0] || null;
  const attemptsByProblem = useMemo(() => {
    const map = {};
    for (const att of prepState.practiceAttempts || []) {
      map[att.problemId] = att;
    }
    return map;
  }, [prepState.practiceAttempts]);

  const currentProblem = activeSet?.problems?.[selectedIdx] || null;
  const currentAttempt = currentProblem
    ? attemptsByProblem[currentProblem.id]
    : null;

  const openSetupModal = (cat) => {
    setSetupCategory(cat);
    setSelectedTopic(cat.topics[0] || "");
    setCustomTopic("");
    setDifficulty("Medium");
    setQuestionFormat("Mixed");
    setDepth("Basic to Advanced");
    setError("");
  };

  const generateSet = async ({
    topicLabel,
    diff,
    format,
    coverageDepth,
    avoidTitles = [],
  }) => {
    setError("");
    setGenerating(true);
    try {
      const data = await apiRequest("/api/ai/practice/generate", {
        method: "POST",
        body: JSON.stringify({
          company: prepState.targetCompany,
          role: prepState.targetRole,
          experienceLevel: prepState.experienceLevel,
          topic: topicLabel,
          difficulty: diff,
          questionFormat: format,
          depth: coverageDepth,
          avoidTitles,
          seed: Date.now(),
        }),
      });
      setSelectedIdx(0);
      setRevealedAnswers({});
      setCodeExecutions({});
      if (data.state) onStateUpdate(data.state);
      setSetupCategory(null);
      setInSession(true);
    } catch (err) {
      setError(err.message || "Could not generate practice questions.");
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateScenario = async (e) => {
    e.preventDefault();
    if (!setupCategory) return;
    const chosen = customTopic.trim() || selectedTopic || setupCategory.title;
    const topicLabel = customTopic.trim()
      ? chosen
      : `${setupCategory.title}: ${chosen}`;
    await generateSet({
      topicLabel,
      diff: difficulty,
      format: questionFormat,
      coverageDepth: depth,
    });
  };

  const handleRefreshQuestions = async () => {
    if (!activeSet || generating) return;
    const avoidTitles = (activeSet.problems || []).map((p) => p.title);
    await generateSet({
      topicLabel: activeSet.topic || "Coding & DSA",
      diff: activeSet.difficulty || "Medium",
      format: activeSet.questionFormat || "Mixed",
      coverageDepth: activeSet.depth || "Basic to Advanced",
      avoidTitles,
    });
  };

  const handleMcqCheck = async (problem) => {
    const sel = mcqSelections[problem.id];
    if (sel === undefined) {
      setError("Please select an option before checking your answer.");
      return;
    }
    setError("");
    setGradingId(problem.id);
    try {
      const data = await apiRequest("/api/ai/practice/grade", {
        method: "POST",
        body: JSON.stringify({
          company: prepState.targetCompany,
          role: prepState.targetRole,
          problem,
          selectedOptionIndex: sel,
          solution: problem.options?.[sel] || "selected",
        }),
      });
      if (data.state) onStateUpdate(data.state);
    } catch (err) {
      setError(err.message || "Could not check MCQ.");
    } finally {
      setGradingId("");
    }
  };

  const handleSubmitTextAnswer = async (e, problem) => {
    e.preventDefault();
    const sol = solutions[problem.id] || "";
    setError("");
    setGradingId(problem.id);
    try {
      const data = await apiRequest("/api/ai/practice/grade", {
        method: "POST",
        body: JSON.stringify({
          company: prepState.targetCompany,
          role: prepState.targetRole,
          problem,
          solution: sol,
        }),
      });
      if (data.state) onStateUpdate(data.state);
    } catch (err) {
      setError(err.message || "Could not grade answer.");
    } finally {
      setGradingId("");
    }
  };

  const getActiveLang = (problem) => codeLangs[problem.id] || "python";

  const getActiveCode = (problem) => {
    const lang = getActiveLang(problem);
    const key = `${problem.id}:${lang}`;
    if (key in codeBuffers) return codeBuffers[key];
    return problem.starterCode?.[lang] || "";
  };

  const handleRunCode = async (problem, isSubmit) => {
    const lang = getActiveLang(problem);
    const code = getActiveCode(problem);
    const allCases = problem.testCases || [];
    const casesToRun = isSubmit ? allCases : allCases.slice(0, 2);

    setError("");
    setRunningCodeId(problem.id);
    try {
      const data = await apiRequest("/api/ai/practice/run-code", {
        method: "POST",
        body: JSON.stringify({
          company: prepState.targetCompany,
          role: prepState.targetRole,
          language: lang,
          code,
          problem,
          testCases: casesToRun,
          isSubmit,
        }),
      });
      setCodeExecutions((prev) => ({
        ...prev,
        [problem.id]: { ...data.execution, isSubmit },
      }));
      if (data.state) onStateUpdate(data.state);
    } catch (err) {
      setError(err.message || "Could not run code.");
    } finally {
      setRunningCodeId("");
    }
  };

  const handleRevealAnswer = async (problem) => {
    const lang = getActiveLang(problem);
    if (revealedAnswers[problem.id]) {
      setRevealedAnswers((prev) => ({ ...prev, [problem.id]: null }));
      return;
    }

    setError("");
    setRevealingId(problem.id);
    try {
      const data = await apiRequest("/api/ai/practice/reveal", {
        method: "POST",
        body: JSON.stringify({
          problem,
          language: lang,
          company: prepState.targetCompany,
          role: prepState.targetRole,
        }),
      });
      setRevealedAnswers((prev) => ({ ...prev, [problem.id]: data }));
    } catch (err) {
      setError(err.message || "Could not load model answer.");
    } finally {
      setRevealingId("");
    }
  };

  if (inSession && activeSet && currentProblem) {
    const activeLang = getActiveLang(currentProblem);
    const currentCode = getActiveCode(currentProblem);
    const currentExec = codeExecutions[currentProblem.id];
    const revealed = revealedAnswers[currentProblem.id];

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setInSession(false)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-gray-200 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Arena Topics</span>
            </button>

            <button
              type="button"
              disabled={generating}
              onClick={handleRefreshQuestions}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/40 text-xs font-semibold text-purple-200 cursor-pointer disabled:opacity-60"
            >
              {generating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              <span>{generating ? "Refreshing..." : "Refresh New Questions"}</span>
            </button>
          </div>

          <span className="text-xs text-gray-400">
            {prepState.targetCompany} · {prepState.targetRole}
          </span>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Question & Chapter List */}
          <div className="lg:col-span-4 space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-400 px-1">
              {activeSet.setTitle}
            </div>
            {activeSet.problems.map((prob, idx) => {
              const att = attemptsByProblem[prob.id];
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={prob.id}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`w-full text-left glass rounded-xl p-3.5 border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? "border-primary bg-primary/10"
                      : "border-white/10 hover:border-white/25"
                  }`}
                >
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                    {prob.chapter || `Chapter ${idx + 1}`}
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs sm:text-sm font-semibold text-white">
                      {idx + 1}. {prob.title}
                    </span>
                    {att && (
                      <span
                        className={`text-xs font-bold shrink-0 ${
                          att.score >= 70
                            ? "text-emerald-400"
                            : "text-amber-400"
                        }`}
                      >
                        {att.score}%
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full border ${
                        TYPE_BADGE[prob.type] || TYPE_BADGE.theory
                      }`}
                    >
                      {prob.type}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full border ${
                        DIFF_BADGE[prob.difficulty] ||
                        "bg-white/5 text-gray-300 border-white/10"
                      }`}
                    >
                      {prob.difficulty}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Question / Compiler Workspace */}
          <div className="lg:col-span-8 space-y-4">
            <div className="glass rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                    {currentProblem.chapter}
                  </span>
                  <h3 className="text-lg font-bold text-white mt-0.5">
                    {currentProblem.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[11px] uppercase font-semibold px-2.5 py-1 rounded-full border ${
                      TYPE_BADGE[currentProblem.type] || TYPE_BADGE.theory
                    }`}
                  >
                    {currentProblem.type}
                  </span>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full border ${
                      DIFF_BADGE[currentProblem.difficulty] ||
                      "bg-white/5 text-gray-300 border-white/10"
                    }`}
                  >
                    {currentProblem.difficulty}
                  </span>
                </div>
              </div>

              <p className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
                {currentProblem.prompt}
              </p>

              {currentProblem.example && (
                <div className="rounded-xl bg-[#18181b] border border-white/10 p-4 text-xs text-gray-300 font-mono whitespace-pre-wrap">
                  {currentProblem.example}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4">
                {currentProblem.hint && (
                  <button
                    type="button"
                    onClick={() =>
                      setShowHints((h) => ({
                        ...h,
                        [currentProblem.id]: !h[currentProblem.id],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline cursor-pointer"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>
                      {showHints[currentProblem.id] ? "Hide Hint" : "Show Hint"}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={revealingId === currentProblem.id}
                  onClick={() => handleRevealAnswer(currentProblem)}
                  className="inline-flex items-center gap-1.5 text-xs text-amber-300 hover:underline cursor-pointer"
                >
                  {revealingId === currentProblem.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {revealed
                      ? "Hide Answer & Explanation"
                      : "Show Answer & Explanation"}
                  </span>
                </button>
              </div>

              {showHints[currentProblem.id] && (
                <div className="rounded-xl bg-primary/10 border border-primary/30 px-4 py-2.5 text-xs text-purple-200">
                  {currentProblem.hint}
                </div>
              )}

              {/* MCQ UI */}
              {currentProblem.type === "mcq" && (
                <div className="space-y-3 pt-2">
                  <div className="space-y-2">
                    {(currentProblem.options || []).map((opt, oIdx) => {
                      const chosen = mcqSelections[currentProblem.id] === oIdx;
                      const letter = String.fromCharCode(65 + oIdx);
                      const checked = Boolean(currentAttempt);
                      const isRightOpt =
                        checked && oIdx === currentProblem.correctOptionIndex;
                      const isWrongChosen =
                        checked &&
                        chosen &&
                        oIdx !== currentProblem.correctOptionIndex;

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() =>
                            setMcqSelections((prev) => ({
                              ...prev,
                              [currentProblem.id]: oIdx,
                            }))
                          }
                          className={`w-full text-left rounded-xl px-4 py-3 border text-xs sm:text-sm flex items-center gap-3 transition-all cursor-pointer ${
                            isRightOpt
                              ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-200"
                              : isWrongChosen
                              ? "bg-rose-500/15 border-rose-500/50 text-rose-200"
                              : chosen
                              ? "bg-primary/20 border-primary text-white"
                              : "bg-[#15151b] border-white/10 text-gray-300 hover:border-white/25"
                          }`}
                        >
                          <span className="w-6 h-6 rounded-lg bg-white/5 border border-white/15 flex items-center justify-center text-xs font-bold shrink-0">
                            {letter}
                          </span>
                          <span className="flex-1">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={gradingId === currentProblem.id}
                      onClick={() => handleMcqCheck(currentProblem)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                    >
                      {gradingId === currentProblem.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4" />
                      )}
                      <span>Check Answer</span>
                    </button>
                  </div>
                </div>
              )}

              {/* THEORY / SCENARIO UI */}
              {(currentProblem.type === "theory" ||
                currentProblem.type === "scenario") && (
                <form
                  onSubmit={(e) => handleSubmitTextAnswer(e, currentProblem)}
                  className="space-y-3 pt-2"
                >
                  <label className="block text-xs font-medium text-gray-300">
                    Your Structured Explanation
                  </label>
                  <textarea
                    rows={6}
                    value={solutions[currentProblem.id] || ""}
                    onChange={(e) =>
                      setSolutions((s) => ({
                        ...s,
                        [currentProblem.id]: e.target.value,
                      }))
                    }
                    placeholder="Write your detailed theory explanation or production scenario plan..."
                    className="w-full rounded-xl bg-[#0d0d12] border border-white/10 px-4 py-3 text-sm text-foreground placeholder:text-gray-500 focus:outline-none focus:border-primary"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={gradingId === currentProblem.id}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                    >
                      {gradingId === currentProblem.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      <span>
                        {gradingId === currentProblem.id
                          ? "Evaluating..."
                          : "Submit & Grade"}
                      </span>
                    </button>
                  </div>
                </form>
              )}

              {/* CODING COMPILER + TEST CASES UI */}
              {currentProblem.type === "coding" && (
                <div className="space-y-4 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#14141b] border border-white/10 rounded-xl px-3.5 py-2.5">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-primary" />
                      <span className="text-xs font-semibold text-gray-200">
                        Multi-Language Compiler
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {COMPILER_LANGS.map((lang) => (
                        <button
                          key={lang.id}
                          type="button"
                          onClick={() =>
                            setCodeLangs((prev) => ({
                              ...prev,
                              [currentProblem.id]: lang.id,
                            }))
                          }
                          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            activeLang === lang.id
                              ? "bg-primary text-white"
                              : "bg-white/5 text-gray-400 hover:text-white"
                          }`}
                        >
                          {lang.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    rows={11}
                    value={currentCode}
                    onChange={(e) =>
                      setCodeBuffers((prev) => ({
                        ...prev,
                        [`${currentProblem.id}:${activeLang}`]: e.target.value,
                      }))
                    }
                    spellCheck={false}
                    className="w-full rounded-xl bg-[#09090d] border border-white/15 px-4 py-3 text-xs sm:text-sm font-mono text-emerald-200 focus:outline-none focus:border-primary leading-relaxed"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-gray-400">
                      Test Cases: {(currentProblem.testCases || []).length} total
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        disabled={runningCodeId === currentProblem.id}
                        onClick={() => handleRunCode(currentProblem, false)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-gray-200 cursor-pointer disabled:opacity-60"
                      >
                        {runningCodeId === currentProblem.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Play className="w-3.5 h-3.5 text-sky-400" />
                        )}
                        <span>Run Sample Tests</span>
                      </button>

                      <button
                        type="button"
                        disabled={runningCodeId === currentProblem.id}
                        onClick={() => handleRunCode(currentProblem, true)}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                      >
                        {runningCodeId === currentProblem.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                        <span>Submit &amp; Check All Test Cases</span>
                      </button>
                    </div>
                  </div>

                  {/* Test Case Execution Results */}
                  {currentExec && (
                    <div className="rounded-2xl bg-[#0e0e14] border border-white/15 p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                        <div className="flex items-center gap-2">
                          {currentExec.passedCount === currentExec.totalCount ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <XCircle className="w-5 h-5 text-amber-400" />
                          )}
                          <span className="text-sm font-bold text-white">
                            Passed {currentExec.passedCount} /{" "}
                            {currentExec.totalCount} Test Cases
                          </span>
                        </div>
                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full border ${
                            currentExec.passedCount === currentExec.totalCount
                              ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                              : "bg-amber-500/15 border-amber-500/35 text-amber-300"
                          }`}
                        >
                          {currentExec.score}% Passed
                        </span>
                      </div>

                      {currentExec.compileError && (
                        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs font-mono text-rose-300">
                          {currentExec.compileError}
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {(currentExec.results || []).map((tc, i) => (
                          <div
                            key={tc.id || i}
                            className={`rounded-xl p-3.5 border text-xs space-y-1.5 ${
                              tc.passed
                                ? "bg-emerald-500/5 border-emerald-500/25"
                                : "bg-rose-500/5 border-rose-500/25"
                            }`}
                          >
                            <div className="flex items-center justify-between font-bold">
                              <span className="text-white">
                                Test Case #{i + 1}
                              </span>
                              <span
                                className={
                                  tc.passed
                                    ? "text-emerald-400"
                                    : "text-rose-400"
                                }
                              >
                                {tc.passed ? "PASS" : "FAIL"}
                              </span>
                            </div>
                            <div className="font-mono text-gray-300">
                              <span className="text-gray-500">Input: </span>
                              {tc.input || "(empty)"}
                            </div>
                            <div className="font-mono text-gray-300">
                              <span className="text-gray-500">Expected: </span>
                              {tc.expectedOutput}
                            </div>
                            <div className="font-mono text-gray-200">
                              <span className="text-gray-500">Output: </span>
                              {tc.actualOutput || "(none)"}
                            </div>
                            {tc.stderr && (
                              <div className="font-mono text-rose-300">
                                {tc.stderr}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {currentExec.passedCount < currentExec.totalCount &&
                        !revealed && (
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleRevealAnswer(currentProblem)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-xs font-semibold text-amber-200 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Show Working Solution</span>
                            </button>
                          </div>
                        )}
                    </div>
                  )}
                </div>
              )}

              {/* Prev / Next Navigation Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <button
                  type="button"
                  disabled={selectedIdx === 0}
                  onClick={() => setSelectedIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 text-xs text-gray-200 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
                <span className="text-xs text-gray-400">
                  Question {selectedIdx + 1} of {activeSet.problems.length}
                </span>
                <button
                  type="button"
                  disabled={selectedIdx >= activeSet.problems.length - 1}
                  onClick={() =>
                    setSelectedIdx((i) =>
                      Math.min(activeSet.problems.length - 1, i + 1)
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-40 text-xs text-gray-200 cursor-pointer"
                >
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Grading Feedback Card */}
            {currentAttempt && currentProblem.type !== "coding" && (
              <div className="glass rounded-2xl p-5 border border-primary/30 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <span className="font-bold text-white">
                      Evaluation: {currentAttempt.verdict}
                    </span>
                  </div>
                  <span className="text-xl font-extrabold text-primary">
                    {currentAttempt.score}%
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  {currentAttempt.feedback}
                </p>
                {currentAttempt.score < 70 && !revealed && (
                  <button
                    type="button"
                    onClick={() => handleRevealAnswer(currentProblem)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-xs font-semibold text-amber-200 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Show Model Answer</span>
                  </button>
                )}
              </div>
            )}

            {/* Revealed Model Answer & Solution */}
            {revealed && (
              <div className="glass rounded-2xl p-5 border border-amber-500/35 bg-amber-500/[0.04] space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-amber-300 flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    <span>Answer &amp; Walkthrough Explanation</span>
                  </h4>
                  {revealed.complexity && (
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-gray-300">
                      {revealed.complexity}
                    </span>
                  )}
                </div>
                {revealed.explanation && (
                  <p className="text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
                    {revealed.explanation}
                  </p>
                )}
                {revealed.solution && (
                  <pre className="rounded-xl bg-[#09090d] border border-white/10 p-4 text-xs font-mono text-emerald-200 overflow-x-auto whitespace-pre-wrap">
                    {revealed.solution}
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-white">
            Full-Stack Practice Arena
          </h2>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Practice MCQs, theory, real-world scenarios, and compiled coding
            with test cases for {prepState.targetCompany} ·{" "}
            {prepState.targetRole}.
          </p>
        </div>

        {activeSet && (
          <button
            type="button"
            onClick={() => setInSession(true)}
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/40 text-xs font-semibold text-purple-200 cursor-pointer"
          >
            Resume Last Set →
          </button>
        )}
      </div>

      {/* 8-Card 3-Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {ARENA_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          return (
            <div
              key={cat.id}
              onClick={() => openSetupModal(cat)}
              className="group relative overflow-hidden rounded-2xl bg-[#101015] border border-white/10 hover:border-white/25 p-5 flex flex-col justify-between gap-5 transition-all cursor-pointer"
            >
              <Icon
                aria-hidden="true"
                className="w-28 h-28 text-white/[0.03] absolute -right-3 -top-2 pointer-events-none"
              />

              <div className="space-y-3 relative z-10">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center ${cat.accent}`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                <div>
                  <h3 className="text-base font-bold text-white">{cat.title}</h3>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    {cat.desc}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openSetupModal(cat);
                }}
                className={`relative z-10 w-full px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${cat.btnStyle}`}
              >
                <span>Start Practice</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          );
        })}
      </div>

      {/* SETUP SIMULATION Modal */}
      {setupCategory && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSetupCategory(null)}
        >
          <form
            onSubmit={handleGenerateScenario}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#141418] border border-white/15 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold tracking-tight text-white uppercase">
                SETUP SIMULATION
              </h3>
              <button
                type="button"
                onClick={() => setSetupCategory(null)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="sim-topic"
                className="block text-[11px] font-bold uppercase tracking-wider text-gray-400"
              >
                CHOOSE TARGET TOPIC ({setupCategory.title})
              </label>
              <select
                id="sim-topic"
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="w-full rounded-xl bg-[#0d0d11] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              >
                {setupCategory.topics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="sim-custom"
                className="block text-[11px] font-bold uppercase tracking-wider text-gray-400"
              >
                OR TYPE ANY SPECIFIC LANGUAGE / TOPIC
              </label>
              <input
                id="sim-custom"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="e.g. Python, C++, Java, Dynamic Programming, Joins..."
                className="w-full rounded-xl bg-[#0d0d11] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="sim-diff"
                  className="block text-[11px] font-bold uppercase tracking-wider text-gray-400"
                >
                  DIFFICULTY SCALE
                </label>
                <select
                  id="sim-diff"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full rounded-xl bg-[#0d0d11] border border-white/15 px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-primary"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="sim-format"
                  className="block text-[11px] font-bold uppercase tracking-wider text-gray-400"
                >
                  QUESTION FORMAT
                </label>
                <select
                  id="sim-format"
                  value={questionFormat}
                  onChange={(e) => setQuestionFormat(e.target.value)}
                  className="w-full rounded-xl bg-[#0d0d11] border border-white/15 px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-primary"
                >
                  {QUESTION_FORMATS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="sim-depth"
                className="block text-[11px] font-bold uppercase tracking-wider text-gray-400"
              >
                CHAPTER COVERAGE
              </label>
              <select
                id="sim-depth"
                value={depth}
                onChange={(e) => setDepth(e.target.value)}
                className="w-full rounded-xl bg-[#0d0d11] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
              >
                {DEPTH_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={generating}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#5b3cc4] to-[#6d4aff] hover:brightness-110 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-lg shadow-primary/25 cursor-pointer"
            >
              {generating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4 fill-current" />
              )}
              <span>
                {generating ? "Generating Chapters..." : "Generate Scenario"}
              </span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
