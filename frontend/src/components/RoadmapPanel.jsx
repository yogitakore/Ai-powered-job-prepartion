import { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Loader2,
  Map,
  Sparkles,
} from "lucide-react";
import { apiRequest } from "../lib/api";
import { COMPANIES, EXPERIENCE_LEVELS, ROLES } from "../data/presets";

const CATEGORY_COLORS = {
  DSA: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  "System Design": "bg-blue-500/15 text-blue-300 border-blue-500/30",
  "Core Skills": "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  Behavioral: "bg-pink-500/15 text-pink-300 border-pink-500/30",
  Mock: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

const QUICK_DURATIONS = [7, 14, 30, 60];

export default function RoadmapPanel({ prepState, onStateUpdate }) {
  const [company, setCompany] = useState(prepState.targetCompany || "Google");
  const [role, setRole] = useState(prepState.targetRole || "Software Engineer");
  const [experienceLevel, setExperienceLevel] = useState(
    prepState.experienceLevel || "Mid-Level"
  );
  const [daysCount, setDaysCount] = useState(
    prepState.roadmap?.totalDays || 30
  );
  const [activeWeek, setActiveWeek] = useState("all");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const roadmap = prepState.roadmap;
  const completedIds = useMemo(
    () => new Set(prepState.completedTaskIds || []),
    [prepState.completedTaskIds]
  );

  const stats = useMemo(() => {
    if (!roadmap?.days?.length) return { total: 0, completed: 0, percent: 0 };
    let total = 0;
    let completed = 0;
    for (const day of roadmap.days) {
      for (const task of day.tasks || []) {
        total += 1;
        if (completedIds.has(task.id)) completed += 1;
      }
    }
    return {
      total,
      completed,
      percent: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  }, [roadmap, completedIds]);

  const weekNumbers = useMemo(() => {
    if (!roadmap?.days?.length) return [];
    return Array.from(new Set(roadmap.days.map((d) => d.week))).sort(
      (a, b) => a - b
    );
  }, [roadmap]);

  const filteredDays = useMemo(() => {
    if (!roadmap?.days?.length) return [];
    if (activeWeek === "all") return roadmap.days;
    return roadmap.days.filter((d) => String(d.week) === String(activeWeek));
  }, [roadmap, activeWeek]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    const clampedDays = Math.min(90, Math.max(1, Number(daysCount) || 14));
    setDaysCount(clampedDays);
    setError("");
    setGenerating(true);
    try {
      const data = await apiRequest("/api/ai/roadmap", {
        method: "POST",
        body: JSON.stringify({
          company,
          role,
          experienceLevel,
          days: clampedDays,
        }),
      });
      setActiveWeek("all");
      onStateUpdate(data.state);
    } catch (err) {
      setError(err.message || "Failed to generate prep plan.");
    } finally {
      setGenerating(false);
    }
  };

  const toggleTask = async (taskId) => {
    const next = new Set(completedIds);
    if (next.has(taskId)) {
      next.delete(taskId);
    } else {
      next.add(taskId);
    }
    const updatedList = Array.from(next);
    onStateUpdate({ ...prepState, completedTaskIds: updatedList });

    try {
      const data = await apiRequest("/api/prep/state", {
        method: "PUT",
        body: JSON.stringify({ completedTaskIds: updatedList }),
      });
      onStateUpdate(data.state);
    } catch {
      // Optimistic state kept
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleGenerate}
        className="glass glass-shimmer rounded-2xl p-6 space-y-5"
      >
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Map className="w-5 h-5 text-primary" />
            <span>Personalized Prep Plan</span>
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Set any custom duration (7, 14, 30, 60, or up to 90 days). Every
            chapter includes curated walkthrough links so you can study right away.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="rm-company" className="text-xs font-medium text-gray-300">
              Target Company
            </label>
            <input
              id="rm-company"
              list="roadmap-company-list"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Select or type any company"
              className="w-full rounded-xl bg-[#18181b] border border-white/10 px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
            />
            <datalist id="roadmap-company-list">
              {COMPANIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rm-role" className="text-xs font-medium text-gray-300">
              Target Role
            </label>
            <input
              id="rm-role"
              list="roadmap-role-list"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Select or type any role"
              className="w-full rounded-xl bg-[#18181b] border border-white/10 px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
            />
            <datalist id="roadmap-role-list">
              {ROLES.map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rm-exp" className="text-xs font-medium text-gray-300">
              Experience Level
            </label>
            <select
              id="rm-exp"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full rounded-xl bg-[#18181b] border border-white/10 px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
            >
              {EXPERIENCE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rm-days" className="text-xs font-medium text-gray-300">
              Custom Duration (Days: 1–90)
            </label>
            <input
              id="rm-days"
              type="number"
              min={1}
              max={90}
              value={daysCount}
              onChange={(e) => setDaysCount(e.target.value)}
              placeholder="e.g. 30 or 60"
              className="w-full rounded-xl bg-[#18181b] border border-white/10 px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-gray-400">Quick select:</span>
            {QUICK_DURATIONS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDaysCount(d)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  Number(daysCount) === d
                    ? "bg-primary/20 border-primary text-purple-200"
                    : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                }`}
              >
                {d} Days
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={generating}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-white font-semibold text-sm shadow-lg shadow-primary/25 transition-all cursor-pointer"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>
              {generating
                ? `Building ${daysCount}-Day Plan...`
                : `Generate ${daysCount}-Day Plan`}
            </span>
          </button>
        </div>
      </form>

      {roadmap ? (
        <div className="space-y-5">
          <div className="glass rounded-2xl p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">
                  {roadmap.totalDays || roadmap.days?.length}-Day Roadmap
                </div>
                <h3 className="text-lg font-bold">{roadmap.title}</h3>
                <p className="text-sm text-gray-400 mt-1">{roadmap.summary}</p>
              </div>
              <div className="shrink-0 text-left md:text-right">
                <div className="text-2xl font-extrabold text-primary">
                  {stats.percent}%
                </div>
                <div className="text-xs text-gray-400">
                  {stats.completed} / {stats.total} chapters completed
                </div>
              </div>
            </div>

            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-blue-400 transition-all duration-300"
                style={{ width: `${stats.percent}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap gap-2">
                {(roadmap.focusAreas || []).map((area) => (
                  <span
                    key={area}
                    className="text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-gray-300"
                  >
                    {area}
                  </span>
                ))}
              </div>

              {weekNumbers.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveWeek("all")}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      activeWeek === "all"
                        ? "bg-primary text-white"
                        : "bg-white/5 text-gray-400 hover:text-white"
                    }`}
                  >
                    All ({roadmap.days?.length}d)
                  </button>
                  {weekNumbers.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setActiveWeek(String(w))}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        String(activeWeek) === String(w)
                          ? "bg-primary text-white"
                          : "bg-white/5 text-gray-400 hover:text-white"
                      }`}
                    >
                      Week {w}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDays.map((dayItem) => (
              <div
                key={dayItem.day}
                className="glass rounded-2xl p-5 space-y-3.5 border border-white/10"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Week {dayItem.week} · Day {dayItem.day}
                    </span>
                    <h4 className="font-bold text-base mt-0.5">{dayItem.theme}</h4>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-gray-400 shrink-0 bg-white/5 px-2.5 py-1 rounded-full">
                    <Clock className="w-3.5 h-3.5" />
                    {dayItem.durationHours}h
                  </span>
                </div>

                <div className="space-y-3">
                  {(dayItem.tasks || []).map((task) => {
                    const done = completedIds.has(task.id);
                    const badgeStyle =
                      CATEGORY_COLORS[task.category] ||
                      "bg-white/5 text-gray-300 border-white/10";
                    const links = task.resources || [];

                    return (
                      <div
                        key={task.id}
                        className={`rounded-xl p-3.5 border transition-all space-y-2.5 ${
                          done
                            ? "bg-primary/10 border-primary/30 opacity-85"
                            : "bg-[#18181b]/80 border-white/10 hover:border-white/20"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleTask(task.id)}
                          className="w-full text-left flex items-start gap-3 cursor-pointer"
                        >
                          {done ? (
                            <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-500 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span
                                className={`text-sm font-medium ${
                                  done
                                    ? "line-through text-gray-400"
                                    : "text-foreground"
                                }`}
                              >
                                {task.title}
                              </span>
                              <span
                                className={`text-[11px] px-2 py-0.5 rounded-full border ${badgeStyle}`}
                              >
                                {task.category}
                              </span>
                            </div>
                            {task.detail && (
                              <p className="text-xs text-gray-400 leading-relaxed">
                                {task.detail}
                              </p>
                            )}
                          </div>
                        </button>

                        {links.length > 0 && (
                          <div className="pl-8 flex flex-wrap items-center gap-2 pt-0.5">
                            <span className="inline-flex items-center gap-1 text-[11px] text-gray-400">
                              <BookOpen className="w-3 h-3 text-primary" />
                              Walkthrough:
                            </span>
                            {links.map((res) => (
                              <a
                                key={res.url}
                                href={res.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-primary/20 border border-white/10 hover:border-primary/40 text-[11px] text-purple-200 transition-colors"
                              >
                                <span>{res.label}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="glass rounded-2xl p-10 text-center space-y-2">
          <p className="text-gray-300 font-medium">No prep plan generated yet.</p>
          <p className="text-sm text-gray-400">
            Enter your desired duration (e.g. 30 or 60 days) above to generate a
            chapter-by-chapter plan with walkthrough links.
          </p>
        </div>
      )}
    </div>
  );
}
