import { useState } from "react";
import {
  Building2,
  Compass,
  ExternalLink,
  Loader2,
  RefreshCw,
  Search,
} from "lucide-react";
import { apiRequest } from "../lib/api";

export default function JobTargetsPanel({ prepState, onStateUpdate }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const role = prepState.targetRole || "Software Engineer";
  const company = prepState.targetCompany || "Google";
  const location = prepState.location || "";
  const query = encodeURIComponent(`${role}${location ? ` ${location}` : ""}`);
  const roleAtCompany = encodeURIComponent(`${role} at ${company}`);

  const searchLinks = [
    {
      label: "LinkedIn search",
      href: `https://www.linkedin.com/jobs/search/?keywords=${query}`,
    },
    {
      label: "Google Jobs",
      href: `https://www.google.com/search?q=${encodeURIComponent(
        `${role} jobs${location ? ` in ${location}` : ""}`
      )}`,
    },
    {
      label: "Indeed search",
      href: `https://www.indeed.com/jobs?q=${query}`,
    },
    {
      label: "Naukri search",
      href: `https://www.naukri.com/${encodeURIComponent(
        role.toLowerCase().replace(/\s+/g, "-")
      )}-jobs`,
    },
    {
      label: "Google: role at company",
      href: `https://www.google.com/search?q=${roleAtCompany}`,
    },
  ];

  const targets = prepState.jobTargets;

  const refreshSuggestions = async () => {
    setError("");
    setLoading(true);
    try {
      const data = await apiRequest("/api/ai/job-targets", {
        method: "POST",
        body: JSON.stringify({
          company,
          role,
          experienceLevel: prepState.experienceLevel,
        }),
      });
      if (data.state) onStateUpdate(data.state);
    } catch (err) {
      setError(err.message || "Could not refresh AI job suggestions.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass glass-shimmer rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Compass className="w-5 h-5 text-primary" />
              <span>Job targets & apply</span>
            </h2>
            <p className="text-sm text-gray-400 mt-1">
              AI-suggested titles and companies based on your profile — plus one-click
              search links (LinkedIn, Google, Indeed, Naukri) for your target role.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshSuggestions}
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-white text-sm font-semibold shadow-lg shadow-primary/25 cursor-pointer shrink-0"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            <span>
              {loading ? "Generating..." : "Refresh AI suggestions"}
            </span>
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="rounded-2xl bg-[#18181b]/90 border border-white/10 p-5 space-y-3">
          <div className="text-sm font-semibold text-white flex items-center gap-2">
            <Search className="w-4 h-4 text-primary" />
            <span>Search & Apply (opens in new tab)</span>
          </div>
          <p className="text-xs text-gray-400">
            Queries use your current target ({role} at {company}
            {location ? ` · ${location}` : ""}).
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            {searchLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-primary/20 border border-white/10 hover:border-primary/40 text-xs font-medium text-gray-200 transition-colors"
              >
                <span>{link.label}</span>
                <ExternalLink className="w-3.5 h-3.5 text-primary" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {targets ? (
        <div className="space-y-5">
          <div className="glass rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-bold text-white">Matching job titles</h3>
            <div className="space-y-2.5">
              {(targets.matchingTitles || []).map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-[#18181b] border border-white/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {item.title}
                    </div>
                    <div className="text-xs text-gray-400">{item.reason}</div>
                  </div>
                  <a
                    href={`https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(
                      item.title
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline inline-flex items-center gap-1 shrink-0"
                  >
                    Search <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-primary" />
              <span>Similar companies</span>
            </h3>
            <div className="space-y-2.5">
              {(targets.similarCompanies || []).map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-[#18181b] border border-white/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {item.name}
                    </div>
                    <div className="text-xs text-gray-400">{item.reason}</div>
                  </div>
                  <a
                    href={`https://www.google.com/search?q=${encodeURIComponent(
                      `${role} jobs at ${item.name}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline inline-flex items-center gap-1 shrink-0"
                  >
                    View roles <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-bold text-white">Backup roles</h3>
            <div className="space-y-2.5">
              {(targets.backupRoles || []).map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-[#18181b] border border-white/10 px-4 py-3"
                >
                  <div className="text-sm font-semibold text-white">
                    {item.title}
                  </div>
                  <div className="text-xs text-gray-400">{item.reason}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="glass rounded-2xl p-8 text-center text-sm text-gray-400">
          Click <strong className="text-gray-200">Refresh AI suggestions</strong> to
          populate matching job titles, similar companies, and backup roles for{" "}
          {role} at {company}.
        </div>
      )}
    </div>
  );
}
