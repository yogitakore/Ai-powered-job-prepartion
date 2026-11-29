import { useEffect, useState } from "react";
import {
  Briefcase,
  Building2,
  Compass,
  ExternalLink,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { apiRequest } from "../lib/api";

const STATUS_OPTIONS = ["Saved", "Applied", "Interviewing", "Offer", "Rejected"];

const STATUS_BADGE = {
  Saved: "bg-white/5 text-gray-300 border-white/15",
  Applied: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  Interviewing: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  Offer: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Rejected: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export default function AppliedJobsPanel({ prepState, onStateUpdate }) {
  const targetRole = prepState.targetRole || "Software Engineer";
  const targetCompany = prepState.targetCompany || "Google";
  const location = prepState.location || "";

  const [company, setCompany] = useState(targetCompany);
  const [role, setRole] = useState(targetRole);
  const [status, setStatus] = useState("Applied");
  const [jobUrl, setJobUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const [saving, setSaving] = useState(false);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setCompany(targetCompany);
    setRole(targetRole);
  }, [targetCompany, targetRole]);

  const appliedJobs = prepState.appliedJobs || [];
  const targets = prepState.jobTargets;
  const targetsMatchCurrent =
    targets &&
    targets.role?.toLowerCase() === targetRole.toLowerCase() &&
    targets.company?.toLowerCase() === targetCompany.toLowerCase();

  useEffect(() => {
    if (!targetsMatchCurrent && !suggestLoading) {
      refreshSuggestions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetRole, targetCompany]);

  const query = encodeURIComponent(
    `${targetRole}${location ? ` ${location}` : ""}`
  );
  const slugRole = encodeURIComponent(
    targetRole.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  );

  const searchLinks = [
    {
      label: "LinkedIn Jobs",
      href: `https://www.linkedin.com/jobs/search/?keywords=${query}`,
    },
    {
      label: "Glassdoor",
      href: `https://www.glassdoor.com/Job/jobs.htm?sc.keyword=${query}`,
    },
    {
      label: "Indeed",
      href: `https://www.indeed.com/jobs?q=${query}`,
    },
    {
      label: "Google Jobs",
      href: `https://www.google.com/search?q=${encodeURIComponent(
        `${targetRole} jobs${location ? ` in ${location}` : ""}`
      )}`,
    },
    {
      label: "Naukri",
      href: `https://www.naukri.com/${slugRole}-jobs`,
    },
    {
      label: "Wellfound",
      href: `https://wellfound.com/jobs?query=${query}`,
    },
    {
      label: "Instahyre",
      href: `https://www.instahyre.com/search-jobs/?q=${query}`,
    },
    {
      label: "Foundit",
      href: `https://www.foundit.in/srp/results?query=${query}`,
    },
  ];

  const handleAddJob = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const data = await apiRequest("/api/jobs/apply", {
        method: "POST",
        body: JSON.stringify({ company, role, status, jobUrl, notes }),
      });
      if (data.state) onStateUpdate(data.state);
      setJobUrl("");
      setNotes("");
    } catch (err) {
      setError(err.message || "Could not add job application.");
    } finally {
      setSaving(false);
    }
  };

  const updateJobStatus = async (id, nextStatus) => {
    try {
      const data = await apiRequest(`/api/jobs/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      if (data.state) onStateUpdate(data.state);
    } catch {
      // ignore transient error
    }
  };

  const deleteJob = async (id) => {
    try {
      const data = await apiRequest(`/api/jobs/${id}`, { method: "DELETE" });
      if (data.state) onStateUpdate(data.state);
    } catch {
      // ignore transient error
    }
  };

  const quickTrackJob = async ({ trackCompany, trackRole, trackStatus = "Saved" }) => {
    setError("");
    setSaving(true);
    try {
      const data = await apiRequest("/api/jobs/apply", {
        method: "POST",
        body: JSON.stringify({
          company: trackCompany,
          role: trackRole,
          status: trackStatus,
          jobUrl: "",
          notes: `Added from suggested targets for ${targetRole}`,
        }),
      });
      if (data.state) onStateUpdate(data.state);
      setFilterStatus("All");
    } catch (err) {
      setError(err.message || "Could not add job to tracker.");
    } finally {
      setSaving(false);
    }
  };

  const refreshSuggestions = async () => {
    setError("");
    setSuggestLoading(true);
    try {
      const data = await apiRequest("/api/ai/job-targets", {
        method: "POST",
        body: JSON.stringify({
          company: targetCompany,
          role: targetRole,
          experienceLevel: prepState.experienceLevel,
        }),
      });
      if (data.state) onStateUpdate(data.state);
    } catch (err) {
      setError(err.message || "Could not fetch job suggestions.");
    } finally {
      setSuggestLoading(false);
    }
  };

  const visibleJobs =
    filterStatus === "All"
      ? appliedJobs
      : appliedJobs.filter((j) => j.status === filterStatus);

  return (
    <div className="space-y-6">
      {/* Add Application Card */}
      <form
        onSubmit={handleAddJob}
        className="glass glass-shimmer rounded-2xl p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-primary" />
              <span>Apply Jobs</span>
            </h2>
            <p className="text-sm text-gray-400 mt-1">
              Track your applications and discover tailored{" "}
              <strong className="text-gray-200">{targetRole}</strong> roles
              across 8 top job portals.
            </p>
          </div>
          <div className="text-xs text-gray-400">
            Total tracked:{" "}
            <strong className="text-white">{appliedJobs.length}</strong>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <input
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company (e.g. Google)"
            className="rounded-xl bg-[#18181b] border border-white/10 px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
          />
          <input
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role (e.g. Data Scientist)"
            className="rounded-xl bg-[#18181b] border border-white/10 px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl bg-[#18181b] border border-white/10 px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <input
            type="url"
            value={jobUrl}
            onChange={(e) => setJobUrl(e.target.value)}
            placeholder="Job link (optional)"
            className="rounded-xl bg-[#18181b] border border-white/10 px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes (e.g. Referral submitted, OA scheduled Friday)..."
            className="flex-1 rounded-xl bg-[#18181b] border border-white/10 px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-white text-sm font-semibold shadow-lg shadow-primary/25 cursor-pointer shrink-0"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            <span>Add Application</span>
          </button>
        </div>
      </form>

      {/* Applications Pipeline List */}
      <div className="glass rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">
              Application Tracker
            </h3>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Update any job&apos;s stage (Saved → Applied → Interviewing →
              Offer / Rejected) using the status dropdown on each row.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["All", ...STATUS_OPTIONS].map((tab) => {
              const count =
                tab === "All"
                  ? appliedJobs.length
                  : appliedJobs.filter((j) => j.status === tab).length;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterStatus(tab)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    filterStatus === tab
                      ? "bg-primary text-white"
                      : "bg-white/5 text-gray-400 hover:text-white"
                  }`}
                >
                  {tab} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {visibleJobs.length > 0 ? (
          <div className="space-y-3">
            {visibleJobs.map((job) => (
              <div
                key={job.id}
                className="rounded-xl bg-[#18181b] border border-white/10 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-white">
                      {job.role}
                    </span>
                    <span className="text-xs text-gray-400">at</span>
                    <span className="font-semibold text-sm text-primary">
                      {job.company}
                    </span>
                    <span
                      className={`text-[11px] px-2.5 py-0.5 rounded-full border ${
                        STATUS_BADGE[job.status] || STATUS_BADGE.Applied
                      }`}
                    >
                      {job.status}
                    </span>
                  </div>
                  {job.notes && (
                    <p className="text-xs text-gray-400">{job.notes}</p>
                  )}
                  <div className="flex items-center gap-3 text-[11px] text-gray-500">
                    <span>
                      Added {new Date(job.appliedAt).toLocaleDateString()}
                    </span>
                    {job.jobUrl && (
                      <a
                        href={job.jobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline inline-flex items-center gap-1"
                      >
                        Job Posting <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={job.status}
                    onChange={(e) => updateJobStatus(job.id, e.target.value)}
                    className="rounded-lg bg-[#09090b] border border-white/10 px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-primary"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => deleteJob(job.id)}
                    aria-label="Delete application"
                    className="p-2 rounded-lg bg-white/5 hover:bg-rose-500/20 text-gray-400 hover:text-rose-300 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-[#18181b]/60 border border-white/10 p-6 text-center text-xs text-gray-400 space-y-1">
            <p>
              {appliedJobs.length === 0
                ? "No applications tracked yet. Fill the form above or click '+ Track' on any suggested role below."
                : `No applications marked as "${filterStatus}" yet. Change any tracked job's dropdown to "${filterStatus}" or select "All (${appliedJobs.length})".`}
            </p>
          </div>
        )}
      </div>

      {/* Quick Search (8 Portals including Glassdoor) & Role-Matched AI Suggestions */}
      <div className="glass rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-primary" />
              <span>Discover &amp; Apply ({targetRole})</span>
            </h3>
            <p className="text-xs text-gray-400">
              One-click job portals and curated matching roles strictly aligned
              with <strong className="text-gray-200">{targetRole}</strong> at{" "}
              <strong className="text-gray-200">{targetCompany}</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={refreshSuggestions}
            disabled={suggestLoading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-gray-200 cursor-pointer shrink-0"
          >
            {suggestLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5 text-primary" />
            )}
            <span>Refresh Suggestions</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {searchLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#18181b] hover:bg-primary/20 border border-white/10 hover:border-primary/40 text-xs font-medium text-gray-200 transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-primary" />
              <span>{link.label}</span>
              <ExternalLink className="w-3 h-3 text-gray-400" />
            </a>
          ))}
        </div>

        {targets && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="rounded-xl bg-[#18181b] border border-white/10 p-4 space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-primary">
                Matching Job Titles
              </div>
              {(targets.matchingTitles || []).map((t, i) => (
                <div
                  key={i}
                  className="flex items-start justify-between gap-2 text-xs border-b border-white/5 pb-2 last:border-0 last:pb-0"
                >
                  <div>
                    <div className="font-semibold text-white">{t.title}</div>
                    <div className="text-gray-400">{t.reason}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setRole(t.title);
                        setCompany(targetCompany);
                      }}
                      className="text-primary hover:underline cursor-pointer"
                    >
                      Prefill
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        quickTrackJob({
                          trackCompany: targetCompany,
                          trackRole: t.title,
                        })
                      }
                      className="px-2 py-0.5 rounded-md bg-white/5 hover:bg-primary/20 border border-white/10 text-[11px] text-gray-200 cursor-pointer"
                    >
                      + Track
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-[#18181b] border border-white/10 p-4 space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                <span>Similar Companies</span>
              </div>
              {(targets.similarCompanies || []).map((c, i) => (
                <div
                  key={i}
                  className="flex items-start justify-between gap-2 text-xs border-b border-white/5 pb-2 last:border-0 last:pb-0"
                >
                  <div>
                    <div className="font-semibold text-white">{c.name}</div>
                    <div className="text-gray-400">{c.reason}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setCompany(c.name);
                        setRole(targetRole);
                      }}
                      className="text-primary hover:underline cursor-pointer"
                    >
                      Prefill
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        quickTrackJob({
                          trackCompany: c.name,
                          trackRole: targetRole,
                        })
                      }
                      className="px-2 py-0.5 rounded-md bg-white/5 hover:bg-primary/20 border border-white/10 text-[11px] text-gray-200 cursor-pointer"
                    >
                      + Track
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-[#18181b] border border-white/10 p-4 space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Related Roles
              </div>
              {(targets.backupRoles || []).map((b, i) => (
                <div
                  key={i}
                  className="flex items-start justify-between gap-2 text-xs border-b border-white/5 pb-2 last:border-0 last:pb-0"
                >
                  <div>
                    <div className="font-semibold text-white">{b.title}</div>
                    <div className="text-gray-400">{b.reason}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setRole(b.title);
                        setCompany(targetCompany);
                      }}
                      className="text-primary hover:underline cursor-pointer"
                    >
                      Prefill
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        quickTrackJob({
                          trackCompany: targetCompany,
                          trackRole: b.title,
                        })
                      }
                      className="px-2 py-0.5 rounded-md bg-white/5 hover:bg-primary/20 border border-white/10 text-[11px] text-gray-200 cursor-pointer"
                    >
                      + Track
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
