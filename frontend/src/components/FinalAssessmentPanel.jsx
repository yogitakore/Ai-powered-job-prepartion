import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Loader2,
  Monitor,
  Play,
  Terminal,
  XCircle,
} from "lucide-react";
import { apiRequest } from "../lib/api";

const PREVIEW_SECTIONS = [
  { id: "aptitude", title: "Section 1: Aptitude & Logic", badge: "30 Nodes (Hard)", dot: "bg-blue-500" },
  { id: "verbal", title: "Section 2: Verbal Ability", badge: "30 Nodes (Hard)", dot: "bg-purple-500" },
  { id: "theory", title: "Section 3: Technical Theory", badge: "30 Nodes (Hard)", dot: "bg-orange-500" },
  { id: "coding", title: "Section 4: Coding Paradigm", badge: "2 Tasks (1 Simple, 1 Hard)", dot: "bg-rose-500" },
];

const CODE_LANGUAGES = [
  { id: "python", label: "Python" },
  { id: "javascript", label: "JavaScript" },
  { id: "c", label: "C" },
  { id: "cpp", label: "C++" },
  { id: "java", label: "Java" },
];

const PAGE_SIZE = 5;

export default function FinalAssessmentPanel({ prepState, onStateUpdate }) {
  const [assessment, setAssessment] = useState(null);
  const [answers, setAnswers] = useState({});
  const [codeLanguages, setCodeLanguages] = useState({});
  const [codeExecutions, setCodeExecutions] = useState({});
  const [runningCodeId, setRunningCodeId] = useState("");
  const [activeSectionIdx, setActiveSectionIdx] = useState(0);
  const [sectionPage, setSectionPage] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(3600);
  const [tabSwitches, setTabSwitches] = useState(0);

  const [loading, setLoading] = useState(false);
  const [grading, setGrading] = useState(false);
  const [error, setError] = useState("");

  const latestReport = (prepState.finalAssessments || [])[0] || null;

  useEffect(() => {
    if (!assessment) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    const onVisChange = () => {
      if (document.hidden) {
        setTabSwitches((c) => c + 1);
      }
    };
    document.addEventListener("visibilitychange", onVisChange);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, [assessment]);

  const initializeSequence = async () => {
    setError("");
    setLoading(true);
    try {
      const data = await apiRequest("/api/ai/assessment/generate", {
        method: "POST",
        body: JSON.stringify({
          company: prepState.targetCompany,
          role: prepState.targetRole,
          experienceLevel: prepState.experienceLevel,
        }),
      });
      const nextAssessment = data.assessment;
      const initialAnswers = {};
      const initialLangs = {};
      for (const sec of nextAssessment?.sections || []) {
        for (const q of sec.questions || []) {
          if (q.type === "coding") {
            initialLangs[q.id] = "python";
            if (q.starterByLanguage?.python || q.starterCode) {
              initialAnswers[q.id] = q.starterByLanguage?.python || q.starterCode;
            }
          }
        }
      }
      setAssessment(nextAssessment);
      setAnswers(initialAnswers);
      setCodeLanguages(initialLangs);
      setCodeExecutions({});
      setRunningCodeId("");
      setActiveSectionIdx(0);
      setSectionPage(0);
      setSecondsLeft(3600);
      setTabSwitches(0);
    } catch (err) {
      setError(err.message || "Could not initialize assessment sequence.");
    } finally {
      setLoading(false);
    }
  };

  const isQuestionAnswered = (q) => {
    const val = answers[q.id];
    if (q.type === "mcq") return val !== undefined;
    const trimmed = String(val || "").trim();
    if (!trimmed || trimmed.length <= 10) return false;
    const lang = codeLanguages[q.id] || "python";
    const starter = String(q.starterByLanguage?.[lang] || q.starterCode || "").trim();
    return trimmed !== starter || Boolean(codeExecutions[q.id]);
  };

  const handleLanguageChange = (q, nextLang) => {
    const prevLang = codeLanguages[q.id] || "python";
    const prevStarter = String(q.starterByLanguage?.[prevLang] || q.starterCode || "").trim();
    const currentCode = String(answers[q.id] || "").trim();
    setCodeLanguages((prev) => ({ ...prev, [q.id]: nextLang }));
    if (!currentCode || currentCode === prevStarter) {
      const nextStarter = q.starterByLanguage?.[nextLang] || q.starterCode || "";
      setAnswers((prev) => ({ ...prev, [q.id]: nextStarter }));
    }
  };

  const runCodingTestCases = async (q) => {
    setError("");
    setRunningCodeId(q.id);
    try {
      const lang = codeLanguages[q.id] || "python";
      const data = await apiRequest("/api/ai/practice/run-code", {
        method: "POST",
        body: JSON.stringify({
          company: assessment?.company || prepState.targetCompany,
          role: assessment?.role || prepState.targetRole,
          language: lang,
          code: answers[q.id] || "",
          problem: { id: q.id, title: q.skill || q.id, prompt: q.question },
          testCases: q.testCases || [],
          isSubmit: false,
        }),
      });
      if (data.execution) {
        setCodeExecutions((prev) => ({ ...prev, [q.id]: data.execution }));
      }
    } catch (err) {
      setError(err.message || "Could not run test cases.");
    } finally {
      setRunningCodeId("");
    }
  };

  const totalQuestions = useMemo(() => {
    if (!assessment?.sections) return 0;
    return assessment.sections.reduce(
      (sum, s) => sum + (s.questions?.length || 0),
      0
    );
  }, [assessment]);

  const answeredCount = useMemo(() => {
    if (!assessment?.sections) return 0;
    let count = 0;
    for (const sec of assessment.sections) {
      for (const q of sec.questions || []) {
        if (isQuestionAnswered(q)) count += 1;
      }
    }
    return count;
  }, [assessment, answers, codeLanguages, codeExecutions]);

  const submitAssessment = async () => {
    if (!assessment) return;
    setError("");
    setGrading(true);
    try {
      const data = await apiRequest("/api/ai/assessment/grade", {
        method: "POST",
        body: JSON.stringify({ assessment, answers, codeLanguages }),
      });
      setAssessment(null);
      if (data.state) onStateUpdate(data.state);
    } catch (err) {
      setError(err.message || "Could not grade assessment.");
    } finally {
      setGrading(false);
    }
  };

  const formatTimer = (sec) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  if (assessment && assessment.sections?.length) {
    const activeSection =
      assessment.sections[activeSectionIdx] || assessment.sections[0];
    const sectionQuestions = activeSection.questions || [];
    const totalPages = Math.max(1, Math.ceil(sectionQuestions.length / PAGE_SIZE));
    const safePage = Math.min(sectionPage, totalPages - 1);
    const pageStart = safePage * PAGE_SIZE;
    const visibleQuestions = sectionQuestions.slice(pageStart, pageStart + PAGE_SIZE);
    const isLastSection = activeSectionIdx >= assessment.sections.length - 1;

    return (
      <div className="space-y-5">
        {/* Proctored Header */}
        <div className="rounded-2xl bg-[#111116] border border-rose-500/30 p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-rose-400">
              Proctored Session Active · {assessment.company} · {assessment.role}
            </div>
            <h2 className="text-lg font-extrabold text-white mt-0.5">
              {assessment.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-200">
              Answered: {answeredCount} / {totalQuestions}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-mono font-bold text-rose-300">
              <Clock className="w-3.5 h-3.5" />
              {formatTimer(secondsLeft)}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-300">
              <Monitor className="w-3.5 h-3.5 text-amber-400" />
              Tab Switches: {tabSwitches}
            </span>
          </div>
        </div>

        {/* Interactive Section Switcher Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {assessment.sections.map((sec, idx) => {
            const secAnswered = (sec.questions || []).filter((q) =>
              isQuestionAnswered(q)
            ).length;

            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  setActiveSectionIdx(idx);
                  setSectionPage(0);
                }}
                className={`p-3 rounded-xl text-left border transition-all cursor-pointer ${
                  activeSectionIdx === idx
                    ? "bg-primary/20 border-primary text-white shadow-sm"
                    : "bg-[#111116] border-white/10 text-gray-400 hover:text-white"
                }`}
              >
                <div className="text-xs font-bold truncate">{sec.title}</div>
                <div className="text-[11px] opacity-80 mt-0.5">
                  {secAnswered} / {(sec.questions || []).length} answered
                </div>
              </button>
            );
          })}
        </div>

        {/* Node Jump Map (1..30) */}
        {sectionQuestions.length > PAGE_SIZE && (
          <div className="glass rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>
                {activeSection.title} · Showing Nodes {pageStart + 1}–
                {Math.min(pageStart + PAGE_SIZE, sectionQuestions.length)} of{" "}
                {sectionQuestions.length}
              </span>
              <span>
                Page {safePage + 1} / {totalPages}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {sectionQuestions.map((q, idx) => {
                const isAnswered = isQuestionAnswered(q);
                const onCurrentPage =
                  idx >= pageStart && idx < pageStart + PAGE_SIZE;

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setSectionPage(Math.floor(idx / PAGE_SIZE))}
                    className={`w-7 h-7 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                      isAnswered
                        ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                        : onCurrentPage
                        ? "bg-primary/25 border-primary text-white"
                        : "bg-[#14141b] border-white/10 text-gray-400 hover:text-white"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Section Questions */}
        <div className="space-y-4">
          {visibleQuestions.map((q, localIdx) => {
            const globalNodeNum = pageStart + localIdx + 1;
            return (
              <div key={q.id} className="glass rounded-2xl p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                    {activeSection.title} · Node {globalNodeNum} · {q.skill}
                  </span>
                  <span
                    className={`text-[11px] uppercase px-2.5 py-0.5 rounded-full border ${
                      q.type === "coding" && q.difficulty === "Simple"
                        ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                        : q.type === "coding"
                        ? "bg-rose-500/15 border-rose-500/35 text-rose-300"
                        : "bg-white/5 border-white/10 text-gray-300"
                    }`}
                  >
                    {q.type === "coding"
                      ? `${q.difficulty || "Hard"} Coding Task`
                      : "Hard MCQ"}
                  </span>
                </div>

                <p className="text-sm font-medium text-white leading-relaxed">
                  {q.question}
                </p>

                {q.type === "mcq" ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {(q.options || []).map((opt, oIdx) => {
                      const selected = answers[q.id] === oIdx;
                      const letter = String.fromCharCode(65 + oIdx);
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                          }
                          className={`text-left rounded-xl px-3.5 py-2.5 border text-xs sm:text-sm flex items-center gap-2.5 transition-all cursor-pointer ${
                            selected
                              ? "bg-primary/20 border-primary text-white"
                              : "bg-[#0d0d12] border-white/10 text-gray-300 hover:border-white/25"
                          }`}
                        >
                          <span className="w-6 h-6 rounded-lg bg-white/5 border border-white/15 flex items-center justify-center text-xs font-bold shrink-0">
                            {letter}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {CODE_LANGUAGES.map((langOpt) => {
                          const activeLang = (codeLanguages[q.id] || "python") === langOpt.id;
                          return (
                            <button
                              key={langOpt.id}
                              type="button"
                              onClick={() => handleLanguageChange(q, langOpt.id)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                                activeLang
                                  ? "bg-primary/25 border-primary text-white"
                                  : "bg-[#0d0d12] border-white/10 text-gray-400 hover:text-white"
                              }`}
                            >
                              {langOpt.label}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        disabled={runningCodeId === q.id}
                        onClick={() => runCodingTestCases(q)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                      >
                        {runningCodeId === q.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Terminal className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {runningCodeId === q.id ? "Running..." : "Run Code & Test Cases"}
                        </span>
                      </button>
                    </div>

                    <textarea
                      rows={8}
                      value={answers[q.id] || ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      spellCheck={false}
                      placeholder="Write your solution implementing solve(raw)..."
                      className="w-full rounded-xl bg-[#09090d] border border-white/15 px-4 py-3 text-xs sm:text-sm font-mono text-emerald-200 placeholder:text-gray-500 focus:outline-none focus:border-primary"
                    />

                    {/* Sample & Hidden Execution Test Cases */}
                    {(q.testCases || []).length > 0 && (
                      <div className="rounded-xl bg-[#0b0b10] border border-white/10 p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-gray-200">
                            Test Cases ({q.testCases.length})
                          </span>
                          {codeExecutions[q.id] && (
                            <span
                              className={`font-bold ${
                                codeExecutions[q.id].passedCount ===
                                codeExecutions[q.id].totalCount
                                  ? "text-emerald-400"
                                  : "text-amber-400"
                              }`}
                            >
                              {codeExecutions[q.id].passedCount} /{" "}
                              {codeExecutions[q.id].totalCount} Test Cases Passed (
                              {codeExecutions[q.id].score}%)
                            </span>
                          )}
                        </div>

                        {codeExecutions[q.id]?.compileError && (
                          <div className="rounded-lg bg-red-500/10 border border-red-500/30 p-2 text-xs font-mono text-red-300">
                            {codeExecutions[q.id].compileError}
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {q.testCases.map((tc, tIdx) => {
                            const resItem = codeExecutions[q.id]?.results?.[tIdx];
                            return (
                              <div
                                key={tc.id || tIdx}
                                className={`rounded-lg border p-2.5 text-xs space-y-1 ${
                                  resItem
                                    ? resItem.passed
                                      ? "bg-emerald-500/5 border-emerald-500/30"
                                      : "bg-rose-500/5 border-rose-500/30"
                                    : "bg-[#121218] border-white/10"
                                }`}
                              >
                                <div className="flex items-center justify-between font-semibold">
                                  <span className="text-gray-300">Case {tIdx + 1}</span>
                                  {resItem && (
                                    <span
                                      className={`inline-flex items-center gap-1 ${
                                        resItem.passed
                                          ? "text-emerald-400"
                                          : "text-rose-400"
                                      }`}
                                    >
                                      {resItem.passed ? (
                                        <CheckCircle2 className="w-3 h-3" />
                                      ) : (
                                        <XCircle className="w-3 h-3" />
                                      )}
                                      {resItem.passed ? "Passed" : "Failed"}
                                    </span>
                                  )}
                                </div>
                                <div className="font-mono text-[11px] text-gray-400 break-all">
                                  <span className="text-gray-500">Input:</span>{" "}
                                  {tc.input}
                                </div>
                                <div className="font-mono text-[11px] text-gray-300 break-all">
                                  <span className="text-gray-500">Expected:</span>{" "}
                                  {tc.expectedOutput}
                                </div>
                                {resItem && (
                                  <div className="font-mono text-[11px] text-cyan-300 break-all">
                                    <span className="text-gray-500">Output:</span>{" "}
                                    {resItem.actualOutput || "(empty)"}
                                  </div>
                                )}
                                {resItem?.stderr && (
                                  <div className="font-mono text-[11px] text-rose-300 break-all">
                                    {resItem.stderr}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Pagination, Section Navigation & Submit */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAssessment(null)}
              className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-300 cursor-pointer"
            >
              Exit Assessment
            </button>
            {safePage > 0 && (
              <button
                type="button"
                onClick={() => setSectionPage((p) => Math.max(0, p - 1))}
                className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-gray-200 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Prev 5</span>
              </button>
            )}
            {safePage < totalPages - 1 && (
              <button
                type="button"
                onClick={() =>
                  setSectionPage((p) => Math.min(totalPages - 1, p + 1))
                }
                className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-gray-200 cursor-pointer"
              >
                <span>Next 5</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {!isLastSection && (
              <button
                type="button"
                onClick={() => {
                  setActiveSectionIdx((i) =>
                    Math.min(assessment.sections.length - 1, i + 1)
                  );
                  setSectionPage(0);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                <span>Next Section</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              disabled={grading}
              onClick={submitAssessment}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-semibold text-xs sm:text-sm cursor-pointer"
            >
              {grading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>
                {grading
                  ? "Grading Assessment..."
                  : `Submit Final Assessment (${answeredCount}/${totalQuestions})`}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="max-w-lg mx-auto pt-2">
        <div className="relative overflow-hidden rounded-2xl bg-[#101014] border border-white/10 shadow-[0_0_50px_-15px_rgba(239,68,68,0.28)] p-6 sm:p-8 space-y-6">
          <div
            aria-hidden="true"
            className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500"
          />

          <div className="text-center space-y-3 pt-1">
            <div className="w-12 h-12 mx-auto rounded-full bg-rose-500/15 border border-rose-500/35 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-rose-400" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white uppercase leading-tight">
              OFFICIAL COMPANY
              <br />
              MOCK
            </h2>
            <p className="text-xs text-gray-400 leading-relaxed max-w-sm mx-auto">
              You are about to enter a rigorous, strict-proctored 92-node
              hard simulation replicating enterprise pipelines for{" "}
              <strong className="text-gray-200">
                {prepState.targetCompany} · {prepState.targetRole}
              </strong>
              .
            </p>
          </div>

          <div className="rounded-xl bg-[#141419] border border-white/10 divide-y divide-white/10">
            {PREVIEW_SECTIONS.map((sec) => (
              <div
                key={sec.id}
                className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
              >
                <span className="inline-flex items-center gap-2.5 text-gray-200 font-medium">
                  <span className={`w-1.5 h-1.5 rounded-full ${sec.dot}`} />
                  {sec.title}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-[11px] font-semibold text-gray-200">
                  {sec.badge}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-rose-500/5 border border-rose-500/25 py-2.5 px-3 flex items-center justify-center gap-2 text-xs font-medium text-rose-300">
              <Clock className="w-3.5 h-3.5" />
              <span>60 Min Timer</span>
            </div>
            <div className="rounded-xl bg-rose-500/5 border border-rose-500/25 py-2.5 px-3 flex items-center justify-center gap-2 text-xs font-medium text-rose-300">
              <Monitor className="w-3.5 h-3.5" />
              <span>Tab Locked</span>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={initializeSequence}
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-white hover:bg-gray-100 disabled:opacity-70 text-[#09090b] text-xs sm:text-sm font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <span>
              {loading ? "Initializing Sequence..." : "Initialize Sequence"}
            </span>
          </button>
        </div>
      </div>

      {latestReport && (
        <div className="max-w-3xl mx-auto glass neon-glow rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center">
                <Award className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Latest Assessment Result</h3>
                <p className="text-xs text-gray-400">
                  {latestReport.company} · {latestReport.role} ·{" "}
                  {latestReport.verdict}
                </p>
              </div>
            </div>
            <div className="text-3xl font-extrabold text-primary">
              {latestReport.overallScore}%
            </div>
          </div>

          <p className="text-sm text-gray-300 leading-relaxed">
            {latestReport.summary}
          </p>

          {(latestReport.skillBreakdown || []).length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {latestReport.skillBreakdown.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-[#18181b] border border-white/10 p-4 space-y-2"
                >
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-white">{item.skill}</span>
                    <span className="text-primary">{item.score}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-blue-400"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-400">{item.feedback}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
