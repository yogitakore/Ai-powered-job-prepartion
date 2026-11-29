import { useState } from "react";
import { Check, Loader2, Settings, Sparkles } from "lucide-react";
import { apiRequest } from "../lib/api";
import { COMPANIES, EXPERIENCE_LEVELS, ROLES } from "../data/presets";

export default function RoleCompanyPanel({ prepState, onStateUpdate, onNavigate }) {
  const [targetCompany, setTargetCompany] = useState(
    prepState.targetCompany || "Google"
  );
  const [targetRole, setTargetRole] = useState(
    prepState.targetRole || "Software Engineer"
  );
  const [experienceLevel, setExperienceLevel] = useState(
    prepState.experienceLevel || "Mid-Level"
  );
  const [location, setLocation] = useState(prepState.location || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSaved(false);
    setSaving(true);
    try {
      const data = await apiRequest("/api/prep/state", {
        method: "PUT",
        body: JSON.stringify({
          targetCompany: targetCompany.trim() || "Google",
          targetRole: targetRole.trim() || "Software Engineer",
          experienceLevel,
          location: location.trim(),
        }),
      });
      onStateUpdate(data.state);
      setSaved(true);
    } catch (err) {
      setError(err.message || "Could not save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className="glass glass-shimmer rounded-2xl p-6 space-y-6"
      >
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            <span>Change Plan &amp; Role</span>
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Choose from top companies &amp; roles or type{" "}
            <strong className="text-gray-200">any custom company or role</strong>.
            Prep Plan, Practice Arena, Mock Interview, Resume ATS, Final
            Assessment, and Apply Jobs adapt automatically.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {saved && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300 flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>
              Updated target to <strong>{targetRole}</strong> at{" "}
              <strong>{targetCompany}</strong>!
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="rc-role" className="text-xs font-medium text-gray-300">
              Target Role (Pick or type any role)
            </label>
            <input
              id="rc-role"
              list="role-presets"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. GenAI Engineer, Data Scientist, SDE-2"
              className="w-full rounded-xl bg-[#18181b] border border-white/10 px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
            />
            <datalist id="role-presets">
              {ROLES.map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rc-company" className="text-xs font-medium text-gray-300">
              Target Company (Pick or type ANY company)
            </label>
            <input
              id="rc-company"
              list="company-presets"
              value={targetCompany}
              onChange={(e) => setTargetCompany(e.target.value)}
              placeholder="e.g. Google, Razorpay, Zepto, or any company"
              className="w-full rounded-xl bg-[#18181b] border border-white/10 px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
            />
            <datalist id="company-presets">
              {COMPANIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rc-level" className="text-xs font-medium text-gray-300">
              Seniority Level
            </label>
            <select
              id="rc-level"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full rounded-xl bg-[#18181b] border border-white/10 px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
            >
              {EXPERIENCE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rc-loc" className="text-xs font-medium text-gray-300">
              Preferred Location (Optional)
            </label>
            <input
              id="rc-loc"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Bengaluru, Remote, Hyderabad"
              className="w-full rounded-xl bg-[#18181b] border border-white/10 px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-[11px] uppercase tracking-wider text-gray-400">
            Popular Companies
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              "Google",
              "Microsoft",
              "Amazon",
              "Meta",
              "Netflix",
              "Stripe",
              "Flipkart",
              "Razorpay",
              "Scaler",
              "TCS",
              "Infosys",
              "Accenture",
            ].map((quickCompany) => (
              <button
                key={quickCompany}
                type="button"
                onClick={() => setTargetCompany(quickCompany)}
                className={`px-3 py-1 rounded-full text-xs border transition-colors cursor-pointer ${
                  targetCompany === quickCompany
                    ? "bg-primary/20 border-primary text-purple-200"
                    : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
                }`}
              >
                {quickCompany}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate("roadmap")}
            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-gray-200 cursor-pointer"
          >
            Go to Prep Plan
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-white font-semibold text-sm shadow-lg shadow-primary/25 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>Save Target Profile</span>
          </button>
        </div>
      </form>
    </div>
  );
}
