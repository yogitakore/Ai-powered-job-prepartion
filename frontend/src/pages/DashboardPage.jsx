import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Bell,
  Briefcase,
  ChevronDown,
  FileText,
  Home,
  Loader2,
  Menu,
  Mic,
  RotateCcw,
  Search,
  Settings,
  Target,
  User,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";
import OverviewSection from "../components/OverviewSection";
import RoleCompanyPanel from "../components/RoleCompanyPanel";
import RoadmapPanel from "../components/RoadmapPanel";
import PracticeSetsPanel from "../components/PracticeSetsPanel";
import FinalAssessmentPanel from "../components/FinalAssessmentPanel";
import MockInterviewPanel from "../components/MockInterviewPanel";
import ResumeAnalyzerPanel from "../components/ResumeAnalyzerPanel";
import AppliedJobsPanel from "../components/AppliedJobsPanel";

const NAV_ITEMS = [
  {
    id: "overview",
    label: "Dashboard",
    keywords: "overview readiness progress streak coach home",
    icon: Home,
  },
  {
    id: "roadmap",
    label: "Prep Plan",
    keywords: "roadmap 30 days 60 days chapters walkthrough links study",
    icon: Target,
  },
  {
    id: "practice",
    label: "Practice Arena",
    keywords: "coding dsa python sql system design problems practice",
    icon: Briefcase,
  },
  {
    id: "interview",
    label: "Mock Interview",
    keywords: "voice mock interview behavioral hr technical feedback",
    icon: Mic,
  },
  {
    id: "resume",
    label: "Resume ATS",
    keywords: "resume optimizer ats score bullet keywords",
    icon: FileText,
  },
  {
    id: "assessment",
    label: "Final Assessment",
    keywords: "final assessment test readiness exam skill gap",
    icon: AlertCircle,
  },
  {
    id: "applied",
    label: "Apply Jobs",
    keywords: "applied jobs tracker applications linkedin indeed naukri",
    icon: Target,
  },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const [prepState, setPrepState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/api/prep/state")
      .then((data) => {
        setPrepState(data.state);
      })
      .catch((err) => {
        setError(err.message || "Failed to load your prep workspace.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const metrics = useMemo(() => {
    if (!prepState) {
      return {
        totalTasks: 0,
        doneTasks: 0,
        roadmapPct: 0,
        practiceAvg: 0,
        practiceCount: 0,
        mockAvg: 0,
        mockCount: 0,
        finalPct: 0,
        resumeMatch: null,
        readiness: 0,
      };
    }

    const days = prepState.roadmap?.days || [];
    const completed = new Set(prepState.completedTaskIds || []);
    let totalTasks = 0;
    let doneTasks = 0;
    for (const d of days) {
      for (const t of d.tasks || []) {
        totalTasks += 1;
        if (completed.has(t.id)) doneTasks += 1;
      }
    }
    const roadmapPct =
      totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

    const attempts = prepState.practiceAttempts || [];
    const practiceAvg =
      attempts.length > 0
        ? Math.round(
            attempts.reduce((sum, a) => sum + (Number(a.score) || 0), 0) /
              attempts.length
          )
        : 0;

    const interviews = prepState.interviews || [];
    const mockAvg =
      interviews.length > 0
        ? Math.round(
            interviews.reduce(
              (sum, i) => sum + (Number(i.scorecard?.overallScore) || 0),
              0
            ) / interviews.length
          )
        : 0;

    const latestAssessment = (prepState.finalAssessments || [])[0];
    const finalPct = latestAssessment
      ? Number(latestAssessment.overallScore) || 0
      : 0;

    const latestResume = (prepState.resumeAnalyses || [])[0];
    const resumeMatch = latestResume
      ? Number(latestResume.matchScore ?? latestResume.atsScore) || 0
      : null;

    const readiness = Number(
      (
        roadmapPct * 0.2 +
        practiceAvg * 0.25 +
        mockAvg * 0.25 +
        finalPct * 0.15 +
        (resumeMatch ?? 0) * 0.15
      ).toFixed(1)
    );

    return {
      totalTasks,
      doneTasks,
      roadmapPct,
      practiceAvg,
      practiceCount: attempts.length,
      mockAvg,
      mockCount: interviews.length,
      finalPct,
      resumeMatch,
      readiness,
    };
  }, [prepState]);

  const allSearchable = useMemo(
    () => [
      ...NAV_ITEMS,
      {
        id: "role",
        label: "Change Plan & Role",
        keywords: "target role company duration goal settings",
        icon: Settings,
      },
    ],
    []
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allSearchable.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [searchQuery, allSearchable]);

  const handleSignOut = () => {
    logout();
    navigate("/", { replace: true });
  };

  const handleResetWorkspace = async () => {
    setResetting(true);
    setError("");
    try {
      const data = await apiRequest("/api/prep/reset", { method: "POST" });
      setPrepState(data.state);
      setActiveTab("overview");
    } catch (err) {
      setError(err.message || "Could not reset workspace.");
    } finally {
      setResetting(false);
    }
  };

  const selectTab = (id) => {
    setActiveTab(id);
    setMobileNavOpen(false);
    setSearchQuery("");
  };

  if (loading) {
    return (
      <main className="bg-mesh min-h-screen flex items-center justify-center p-4">
        <div className="glass rounded-2xl px-6 py-4 flex items-center gap-3 text-sm text-gray-300">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          <span>Loading your PrepAI workspace...</span>
        </div>
      </main>
    );
  }

  const initials = (user?.username || "U").slice(0, 2).toUpperCase();
  const notifItems = (prepState?.recentActivity || []).slice(0, 3);

  const renderNavItem = (item) => {
    const Icon = item.icon;
    const active = activeTab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => selectTab(item.id)}
        className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm font-medium transition-all cursor-pointer ${
          active
            ? "bg-[#141022] text-[#8b5cf6] border border-white/75 shadow-[0_0_24px_-10px_rgba(139,92,246,0.75)]"
            : "text-gray-400 hover:text-gray-100 hover:bg-white/[0.04] border border-transparent"
        }`}
      >
        <Icon
          className={`w-[18px] h-[18px] shrink-0 ${
            active ? "text-[#8b5cf6]" : "text-gray-400"
          }`}
        />
        <span>{item.label}</span>
      </button>
    );
  };

  return (
    <div className="bg-mesh min-h-screen flex bg-[#09090b] text-foreground">
      {/* Desktop Left Sidebar matching PrepAI Screenshot */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-white/10 bg-[#0b0b10] px-4 py-5">
        <div className="space-y-7">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-3 px-2 text-left cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center shadow-lg shadow-primary/30">
              <User className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              PrepAI
            </span>
          </button>

          <nav className="space-y-1.5">{NAV_ITEMS.map(renderNavItem)}</nav>
        </div>

        <div className="space-y-2 pt-5 border-t border-white/10">
          <button
            type="button"
            onClick={() => selectTab("role")}
            className={`w-full flex items-center gap-3.5 px-4 py-2.5 rounded-2xl text-sm font-medium transition-all cursor-pointer ${
              activeTab === "role"
                ? "bg-[#141022] text-[#8b5cf6] border border-white/75"
                : "text-gray-400 hover:text-white hover:bg-white/[0.04] border border-transparent"
            }`}
          >
            <Settings
              className={`w-[18px] h-[18px] shrink-0 ${
                activeTab === "role" ? "text-[#8b5cf6]" : "text-gray-400"
              }`}
            />
            <span>Change Plan &amp; Role</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-2xl text-sm font-medium text-[#f87171] hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <User className="w-[18px] h-[18px] shrink-0 text-[#f87171]" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-50 w-64 bg-[#0b0b10] border-r border-white/10 px-4 py-5 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-base font-extrabold text-white">
                    PrepAI
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="space-y-1.5">{NAV_ITEMS.map(renderNavItem)}</nav>
            </div>

            <div className="space-y-2 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => selectTab("role")}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-gray-300"
              >
                <Settings className="w-4 h-4" />
                <span>Change Plan &amp; Role</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-[#f87171]"
              >
                <User className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar matching Image 2 (Search + Bell + Dynamic User Name) */}
        <header className="sticky top-0 z-20 border-b border-white/10 bg-[#09090b]/80 backdrop-blur-xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md relative">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-white/5 text-gray-300"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search anything... (e.g. Python, interviews)"
                className="w-full rounded-full bg-[#13131d] border border-white/10 pl-10 pr-4 py-2 text-xs sm:text-sm text-white placeholder:text-gray-400 focus:outline-none focus:border-primary"
              />

              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 rounded-2xl glass border border-white/15 shadow-2xl p-2 z-30 space-y-1">
                  {searchResults.map((res) => {
                    const Icon = res.icon;
                    return (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => selectTab(res.id)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/10 text-left text-xs text-gray-200 cursor-pointer"
                      >
                        <Icon className="w-4 h-4 text-primary" />
                        <span>{res.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setUserMenuOpen(false);
              }}
              aria-label="Notifications"
              className="relative p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center">
                {notifItems.length || 1}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setUserMenuOpen((v) => !v);
                setNotifOpen(false);
              }}
              className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white cursor-pointer"
            >
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 text-[10px] font-bold flex items-center justify-center">
                {initials}
              </span>
              <span className="hidden sm:inline font-medium">
                {user?.username}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>

            {notifOpen && (
              <div className="absolute right-12 top-12 w-72 glass rounded-2xl border border-white/15 p-3 shadow-2xl z-30 space-y-2">
                <div className="text-xs font-bold text-white px-1">
                  Notifications
                </div>
                {notifItems.length > 0 ? (
                  notifItems.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl bg-[#18181b] border border-white/10 px-3 py-2 text-xs text-gray-300"
                    >
                      {n.label}
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl bg-[#18181b] border border-white/10 px-3 py-2 text-xs text-gray-400">
                    Welcome! Start with Prep Plan or Practice Arena.
                  </div>
                )}
              </div>
            )}

            {userMenuOpen && (
              <div className="absolute right-0 top-12 w-52 glass rounded-2xl border border-white/15 p-2 shadow-2xl z-30 space-y-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    selectTab("role");
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/10 text-gray-200 cursor-pointer flex items-center gap-2"
                >
                  <Settings className="w-3.5 h-3.5 text-primary" />
                  <span>Change Plan &amp; Role</span>
                </button>
                <button
                  type="button"
                  disabled={resetting}
                  onClick={() => {
                    setUserMenuOpen(false);
                    handleResetWorkspace();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/10 text-gray-300 cursor-pointer flex items-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{resetting ? "Resetting..." : "Reset Workspace"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    handleSignOut();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-rose-500/15 text-[#f87171] cursor-pointer flex items-center gap-2"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5">
          {error && (
            <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {activeTab === "overview" && prepState && (
            <OverviewSection
              user={user}
              prepState={prepState}
              metrics={metrics}
              onSelectTab={selectTab}
              onStateUpdate={setPrepState}
            />
          )}

          {activeTab === "roadmap" && prepState && (
            <RoadmapPanel prepState={prepState} onStateUpdate={setPrepState} />
          )}

          {activeTab === "practice" && prepState && (
            <PracticeSetsPanel
              prepState={prepState}
              onStateUpdate={setPrepState}
            />
          )}

          {activeTab === "interview" && prepState && (
            <MockInterviewPanel
              prepState={prepState}
              onStateUpdate={setPrepState}
            />
          )}

          {activeTab === "resume" && prepState && (
            <ResumeAnalyzerPanel
              prepState={prepState}
              onStateUpdate={setPrepState}
            />
          )}

          {activeTab === "assessment" && prepState && (
            <FinalAssessmentPanel
              prepState={prepState}
              onStateUpdate={setPrepState}
            />
          )}

          {activeTab === "applied" && prepState && (
            <AppliedJobsPanel
              prepState={prepState}
              onStateUpdate={setPrepState}
            />
          )}

          {activeTab === "role" && prepState && (
            <RoleCompanyPanel
              prepState={prepState}
              onStateUpdate={setPrepState}
              onNavigate={selectTab}
            />
          )}
        </main>
      </div>
    </div>
  );
}
