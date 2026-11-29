import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Sparkles,
  TrendingUp,
  Upload,
  X,
} from "lucide-react";
import { apiRequest } from "../lib/api";

export default function ResumeAnalyzerPanel({ prepState, onStateUpdate }) {
  const targetCompany = prepState.targetCompany || "Google";
  const targetRole = prepState.targetRole || "Software Engineer";

  const [pastedResumeText, setPastedResumeText] = useState("");
  const [extractedFileText, setExtractedFileText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  const latest = (prepState.resumeAnalyses || [])[0] || null;
  const effectiveResumeText = (extractedFileText || pastedResumeText).trim();

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploadedFileName(file.name);

    const ext = file.name.toLowerCase().split(".").pop();
    if (ext === "txt" || ext === "md" || ext === "text") {
      const text = await file.text();
      setExtractedFileText(text);
      return;
    }

    setExtracting(true);
    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = "";
      const chunkSize = 0x8000;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
      }
      const base64 = btoa(binary);

      const data = await apiRequest("/api/resume/extract", {
        method: "POST",
        body: JSON.stringify({ fileName: file.name, base64 }),
      });

      if (!data.text || data.text.trim().length < 20) {
        throw new Error(
          "Could not extract readable text from this file. Paste your resume text directly below."
        );
      }
      setExtractedFileText(data.text);
    } catch (err) {
      setUploadedFileName("");
      setExtractedFileText("");
      setError(
        err.message ||
          "Could not parse file. Try a text-based PDF/DOCX or paste resume text."
      );
    } finally {
      setExtracting(false);
    }
  };

  const clearUploadedFile = () => {
    setUploadedFileName("");
    setExtractedFileText("");
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (effectiveResumeText.length < 40) {
      setError("Please upload a resume file or paste at least 40 characters of resume text.");
      return;
    }
    setError("");
    setAnalyzing(true);
    try {
      const data = await apiRequest("/api/ai/resume", {
        method: "POST",
        body: JSON.stringify({
          resumeText: effectiveResumeText.slice(0, 12000),
          targetCompany,
          targetRole,
          jobDescription: jobDescription.slice(0, 3500),
        }),
      });
      if (data.state) onStateUpdate(data.state);
    } catch (err) {
      setError(err.message || "Failed to analyze resume.");
    } finally {
      setAnalyzing(false);
    }
  };

  const matchRate = latest ? Number(latest.matchScore ?? latest.atsScore) || 0 : 0;
  const strengthsList = latest?.strengths || [];
  const missingList = latest?.missingKeywords || [];

  const ringRadius = 46;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCirc - (Math.min(100, matchRate) / 100) * ringCirc;
  const scoreColor =
    matchRate >= 75
      ? "#34d399"
      : matchRate >= 50
      ? "#fbbf24"
      : "#ef4444";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <span>ATS Diagnostic Report</span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-400 mt-1 max-w-2xl">
            Upload your PDF/DOCX/text resume to compare keyword density and
            semantic alignment against{" "}
            <strong className="text-gray-200">{targetCompany}</strong>{" "}
            <strong className="text-gray-200">{targetRole}</strong>{" "}
            requirements.
          </p>
        </div>

        <div className="rounded-xl bg-[#111115] border border-white/10 px-4 py-2.5 shrink-0">
          <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            DOCUMENT STATUS
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 mt-0.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {extracting
                ? "Parsing Document..."
                : effectiveResumeText || latest
                ? "Successfully Parsed"
                : "Awaiting Resume"}
            </span>
          </div>
        </div>
      </div>

      {/* Upload & Optional Paste Form */}
      <form
        onSubmit={handleAnalyze}
        className="rounded-2xl bg-[#101015] border border-white/10 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-medium text-gray-200 cursor-pointer">
              {extracting ? (
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
              ) : (
                <Upload className="w-4 h-4 text-primary" />
              )}
              <span>
                {extracting ? "Parsing..." : "Upload PDF / DOCX / TXT"}
              </span>
              <input
                type="file"
                accept=".pdf,.docx,.txt,.md,.text"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            {uploadedFileName && (
              <span className="inline-flex items-center gap-2 text-xs text-purple-200 bg-primary/15 border border-primary/30 px-3 py-1.5 rounded-lg">
                <span>{uploadedFileName}</span>
                <button
                  type="button"
                  onClick={clearUploadedFile}
                  aria-label="Remove uploaded file"
                  className="text-purple-300 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={analyzing || extracting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-primary/25 cursor-pointer"
          >
            {analyzing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{analyzing ? "Running Diagnostic..." : "Run ATS Diagnostic"}</span>
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={4}
            value={pastedResumeText}
            onChange={(e) => setPastedResumeText(e.target.value)}
            placeholder={
              uploadedFileName
                ? `${uploadedFileName} attached — click Run ATS Diagnostic (or paste custom text here to override).`
                : "Or paste your resume content here if not uploading a PDF/DOCX..."
            }
            className="w-full rounded-xl bg-[#09090d] border border-white/10 px-4 py-3 text-xs sm:text-sm text-foreground placeholder:text-gray-500 focus:outline-none focus:border-primary resize-y"
          />
          <textarea
            rows={4}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Optional: Paste target job description for exact keyword density matching..."
            className="w-full rounded-xl bg-[#09090d] border border-white/10 px-4 py-3 text-xs sm:text-sm text-foreground placeholder:text-gray-500 focus:outline-none focus:border-primary resize-y"
          />
        </div>
      </form>

      {/* Diagnostic Report Grid */}
      {latest && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl bg-[#101015] border border-white/10 p-6 flex flex-col items-center text-center space-y-5">
              <div className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
                OVERALL MATCH RATE
              </div>

              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-32 h-32 -rotate-90" viewBox="0 0 112 112">
                  <circle
                    cx="56"
                    cy="56"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="8"
                  />
                  <circle
                    cx="56"
                    cy="56"
                    r={ringRadius}
                    fill="none"
                    stroke={scoreColor}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span
                    className="text-3xl font-extrabold"
                    style={{ color: scoreColor }}
                  >
                    {matchRate}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-gray-400">
                    OUT OF 100
                  </span>
                </div>
              </div>

              <div className="w-full rounded-xl bg-[#14141a] border border-white/10 p-4 text-left space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: scoreColor }}
                  />
                  <span>AI Verdict</span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  {latest.executiveSummary ||
                    (matchRate >= 75
                      ? "Strong alignment with target role requirements and ATS readability."
                      : "Resume needs stronger role keywords and quantified impact bullets.")}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#101015] border border-white/10 p-5 space-y-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-primary" />
                <span>OPTIMIZATION IMPACT</span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Strengths Found</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold">
                    {strengthsList.length} Keywords
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Missing Elements</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 font-semibold">
                    {missingList.length} Keywords
                  </span>
                </div>
              </div>

              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-primary"
                  style={{ width: `${latest.atsScore}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-8 space-y-5">
            <div className="rounded-2xl bg-[#101015] border border-rose-500/20 p-6 space-y-4">
              <div className="flex items-center gap-2 text-base font-bold text-white">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                <span>Missing Job-Critical Keywords</span>
              </div>
              <p className="text-xs text-gray-400">
                Automated screeners may filter out your resume if it lacks core{" "}
                {targetRole} proficiencies. Inject them naturally into bullet
                points using the STAR method.
              </p>

              {missingList.length === 0 ? (
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-3 text-xs text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Your resume covers the target keyword constraints!
                  </span>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {missingList.map((kw, i) => (
                    <span
                      key={i}
                      className="text-xs px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-200"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-[#101015] border border-white/10 p-6 space-y-4">
              <div className="flex items-center gap-2 text-base font-bold text-white">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Verified Proficiencies</span>
              </div>
              <p className="text-xs text-gray-400">
                These strengths passed our parsing checks and positively
                contributed to your overall ATS Match Rate.
              </p>

              {strengthsList.length > 0 ? (
                <div className="space-y-2">
                  {strengthsList.map((item, i) => (
                    <div
                      key={i}
                      className="rounded-xl bg-[#15151c] border border-emerald-500/20 px-4 py-2.5 text-xs text-emerald-200 flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs italic text-gray-500">
                  No specific role strengths detected. Validate your PDF
                  formatting or add more technical bullet points.
                </p>
              )}
            </div>

            {(latest.bulletUpgrades || []).length > 0 && (
              <div className="rounded-2xl bg-[#101015] border border-white/10 p-6 space-y-3">
                <h3 className="text-sm font-bold text-white">
                  AI Bullet Upgrades
                </h3>
                <div className="space-y-3">
                  {latest.bulletUpgrades.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-[#15151c] border border-white/10 p-3.5 space-y-1.5 text-xs"
                    >
                      <div className="text-gray-400 line-through">
                        {item.original}
                      </div>
                      <div className="text-emerald-300 font-medium">
                        {item.upgraded}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
