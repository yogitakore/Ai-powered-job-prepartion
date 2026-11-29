import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ChevronDown,
  Code2,
  FileText,
  GraduationCap,
  MapPin,
  Mic,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const PARTNER_LOGOS = [
  { name: "Google", style: "font-semibold tracking-tight" },
  { name: "Microsoft", style: "font-semibold tracking-tight", hasGrid: true },
  { name: "amazon", style: "font-bold tracking-tight lowercase" },
  { name: "Meta", style: "font-semibold tracking-tight", hasInfinity: true },
  { name: "TATA", style: "font-extrabold tracking-widest" },
  { name: "accenture", style: "font-semibold tracking-tight lowercase" },
];

const BOTTOM_CARDS = [
  {
    icon: Mic,
    title: "AI Mock Interview",
    desc: "Practice HR, technical, and behavioral interviews with AI feedback.",
    iconBg:
      "from-violet-600/35 to-purple-500/20 border-violet-400/30 text-violet-300",
  },
  {
    icon: FileText,
    title: "AI Resume Analyzer",
    desc: "Upload your resume and get expert suggestions.",
    iconBg: "from-blue-600/35 to-cyan-500/20 border-blue-400/30 text-sky-300",
  },
  {
    icon: Code2,
    title: "Coding Practice",
    desc: "Solve coding problems and improve your skills.",
    iconBg:
      "from-indigo-600/35 to-blue-500/20 border-indigo-400/30 text-cyan-300",
  },
  {
    icon: MapPin,
    title: "Personalized Learning Roadmap",
    desc: "Get a step-by-step plan for your dream role.",
    iconBg:
      "from-purple-600/35 to-fuchsia-500/20 border-purple-400/30 text-purple-300",
  },
];

const INFO_MODALS = {
  features: {
    title: "Platform Features",
    items: [
      {
        heading: "Custom 30 / 60-Day Prep Plan",
        body: "Generate a custom 7–90 day roadmap with chapter walkthrough links.",
      },
      {
        heading: "Practice Arena",
        body: "Practice MCQs, theory, scenarios, and multi-language coding with real test cases.",
      },
      {
        heading: "Professional Mock Interview",
        body: "High-fidelity vocal or text mock rounds with bar-raiser scorecards.",
      },
      {
        heading: "Resume ATS, Final Assessment & Apply Jobs",
        body: "Upload PDF/DOCX resumes for ATS diagnostics, pass proctored mocks, and track applications.",
      },
    ],
  },
  how: {
    title: "How It Works",
    items: [
      {
        heading: "1. Set Your Goal & Target Role",
        body: "Pick from 45+ companies, 28+ roles, or type any custom company and duration.",
      },
      {
        heading: "2. Follow Chapters & Practice Arena",
        body: "Walk through chapter links, run coding test cases, and optimize your resume.",
      },
      {
        heading: "3. Pass Mock Interviews & Apply",
        body: "Complete Official Company Mock assessments and track real job applications.",
      },
    ],
  },
  testimonials: {
    title: "Candidate Stories",
    items: [
      {
        heading: "SDE-2 · Google",
        body: "“The 30-day roadmap with chapter links and mock interview follow-ups took my readiness score from 48 to 92.”",
      },
      {
        heading: "Data Scientist · Top Tech",
        body: "“Resume ATS caught exact missing keywords and upgraded my impact bullets immediately.”",
      },
      {
        heading: "Full-Stack Engineer · Startup",
        body: "“Practice Arena compiler + Apply Jobs tracker kept every interview round organized.”",
      },
    ],
  },
  faq: {
    title: "Frequently Asked Questions",
    items: [
      {
        heading: "Can I generate a 30-day or 60-day prep plan?",
        body: "Yes — enter any custom duration from 1 to 90 days, each with clickable chapter walkthrough links.",
      },
      {
        heading: "Can I upload a PDF or DOCX resume?",
        body: "Yes — Resume ATS supports PDF, DOCX, TXT, and MD uploads as well as direct text paste.",
      },
      {
        heading: "Does Practice Arena include a compiler and test cases?",
        body: "Yes — run Python, JavaScript, C, C++, and Java solutions and see exact passed test cases.",
      },
    ],
  },
};

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeModal, setActiveModal] = useState(null);

  const handleGo = () => {
    navigate(user ? "/dashboard" : "/login");
  };

  const modalData = activeModal ? INFO_MODALS[activeModal] : null;

  return (
    <div className="bg-mesh min-h-screen flex flex-col justify-between text-foreground relative overflow-x-hidden">
      {/* Top Navbar */}
      <header className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-8 pt-3.5 pb-1 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-primary/35">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold text-white">AI Job</div>
            <div className="text-sm font-bold text-white">Preparation</div>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-7 text-xs sm:text-sm text-gray-300">
          <button
            type="button"
            onClick={() => setActiveModal("features")}
            className="inline-flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
          >
            <span>Features</span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
          </button>
          <button
            type="button"
            onClick={() => setActiveModal("how")}
            className="hover:text-white transition-colors cursor-pointer"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => setActiveModal("testimonials")}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Testimonials
          </button>
          <button
            type="button"
            onClick={() => setActiveModal("faq")}
            className="hover:text-white transition-colors cursor-pointer"
          >
            FAQ
          </button>
        </nav>

        <button
          type="button"
          onClick={handleGo}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-xs sm:text-sm font-medium text-white transition-all cursor-pointer"
        >
          <User className="w-3.5 h-3.5 text-gray-200" />
          <span>{user ? "Dashboard" : "Login"}</span>
        </button>
      </header>

      {/* Center Hero Section */}
      <main className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-8 flex-1 flex flex-col justify-center py-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-5 space-y-4 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass border border-primary/35 text-xs font-medium text-purple-200 neon-glow">
              <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>Your AI Career Coach</span>
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-[54px] font-extrabold tracking-tight leading-[1.06] text-white">
              Your Dream Job
              <br />
              Starts With
              <br />
              <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-primary to-purple-500">
                One Interview.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 320 14"
                  className="w-full h-3 mt-0.5 overflow-visible"
                  fill="none"
                >
                  <path
                    d="M4 10C90 3 210 2 316 8"
                    stroke="url(#heroUnderline)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="heroUnderline" x1="0" y1="0" x2="320" y2="0">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#38bdf8" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
            </h1>

            <p className="text-sm sm:text-base text-gray-300 max-w-md leading-relaxed">
              Practice smarter. Prepare faster. Get interview-ready with your
              personal AI career coach.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={handleGo}
                className="group inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-violet-600 via-primary to-blue-600 hover:brightness-110 text-white text-sm font-semibold shadow-lg shadow-primary/35 transition-all hover:scale-[1.02] cursor-pointer"
              >
                <span>{user ? "Open Dashboard" : "Start Preparing Free"}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Right Studio Portrait + Floating Cards Visual (Matched to Uploaded Image) */}
          <div className="lg:col-span-7 relative flex items-center justify-center">
            <div className="relative w-full max-w-[600px] overflow-hidden rounded-3xl">
              <img
                src="/hero-visual.jpg"
                alt="AI Job Preparation Studio Coach"
                className="w-full h-auto object-cover select-none [mask-image:radial-gradient(ellipse_90%_88%_at_52%_52%,black_66%,transparent_100%)]"
              />
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Partner Strip + 4 Feature Cards (1-Page Layout) */}
      <section className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-8 pb-4 space-y-3">
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-12 py-2 border-t border-white/10 text-gray-300/90 text-sm sm:text-base">
          {PARTNER_LOGOS.map((logo) => (
            <span
              key={logo.name}
              className={`inline-flex items-center gap-1.5 opacity-85 hover:opacity-100 transition-opacity ${logo.style}`}
            >
              {logo.hasGrid && (
                <span className="grid grid-cols-2 gap-0.5 w-3.5 h-3.5">
                  <span className="bg-white/90 rounded-[1px]" />
                  <span className="bg-white/90 rounded-[1px]" />
                  <span className="bg-white/90 rounded-[1px]" />
                  <span className="bg-white/90 rounded-[1px]" />
                </span>
              )}
              {logo.hasInfinity && <span className="text-lg leading-none">∞</span>}
              <span>{logo.name}</span>
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {BOTTOM_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                type="button"
                onClick={handleGo}
                className="group glass glass-shimmer hover:neon-glow rounded-2xl p-3.5 sm:p-4 border border-white/10 text-left flex items-center justify-between gap-3 transition-all cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-br border flex items-center justify-center shrink-0 ${card.iconBg}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-white leading-snug">
                      {card.title}
                    </div>
                    <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-2 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>
                <span className="w-6 h-6 rounded-full border border-white/15 flex items-center justify-center shrink-0 text-gray-300 group-hover:text-white group-hover:border-primary/60 transition-colors">
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Modals for Navbar Links & Watch Demo */}
      {modalData && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-xl glass neon-glow rounded-3xl p-6 sm:p-7 border border-white/15 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-white">{modalData.title}</h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              {modalData.items.map((item) => (
                <div
                  key={item.heading}
                  className="rounded-xl bg-[#18181b]/90 border border-white/10 p-3.5 space-y-1"
                >
                  <div className="text-sm font-semibold text-primary">
                    {item.heading}
                  </div>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => {
                  setActiveModal(null);
                  handleGo();
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-white text-xs font-semibold cursor-pointer"
              >
                <span>{user ? "Go to Dashboard" : "Start Preparing Free"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
