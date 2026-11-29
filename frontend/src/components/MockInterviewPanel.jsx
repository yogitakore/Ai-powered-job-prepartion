import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Award,
  Camera,
  Keyboard,
  Lightbulb,
  Loader2,
  Mic,
  MicOff,
  Send,
  Square,
  Target,
  Terminal,
  Users,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from "lucide-react";
import { apiRequest } from "../lib/api";

export default function MockInterviewPanel({ prepState, onStateUpdate }) {
  const company = prepState.targetCompany || "Google";
  const role = prepState.targetRole || "Software Engineer";
  const experienceLevel = prepState.experienceLevel || "Mid-Level";

  const [selectedMode, setSelectedMode] = useState(null);
  // "camera" (Camera + Voice simulation) | "text" (Text-only practice when camera/mic isn't possible)
  const [interviewFormat, setInterviewFormat] = useState("camera");
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [listening, setListening] = useState(false);
  const [speakPrompts, setSpeakPrompts] = useState(true);
  const [speakingSeconds, setSpeakingSeconds] = useState(0);

  const [messages, setMessages] = useState([]);
  const [turnFeedback, setTurnFeedback] = useState([]);
  const [input, setInput] = useState("");
  const [currentHint, setCurrentHint] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [scorecard, setScorecard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState("");

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOn(false);
  };

  const startCamera = async () => {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        "Webcam API is unavailable in this browser. Use Text Mode or microphone-only below."
      );
      setCameraOn(false);
      return;
    }
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOn(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError(
        "Camera permission denied or no webcam detected. You can still speak via mic or switch to Text Mode."
      );
      setCameraOn(false);
    }
  };

  const stopVoiceCapture = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    setListening(false);
  };

  const speakText = (text) => {
    if (!speakPrompts || typeof window === "undefined" || !window.speechSynthesis) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.0;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore speech synthesis fallback
    }
  };

  useEffect(() => {
    if (cameraOn && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraOn, selectedMode, interviewFormat]);

  useEffect(() => {
    if (!listening) return undefined;
    const id = setInterval(() => setSpeakingSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [listening]);

  useEffect(() => {
    return () => {
      stopCamera();
      stopVoiceCapture();
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const switchFormat = async (nextFormat) => {
    setInterviewFormat(nextFormat);
    setError("");
    setCameraError("");
    if (nextFormat === "text") {
      stopCamera();
      stopVoiceCapture();
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } else if (selectedMode && !scorecard) {
      await startCamera();
    }
  };

  const launchMode = async (modeTitle) => {
    setSelectedMode(modeTitle);
    setError("");
    setCameraError("");
    setScorecard(null);
    setTurnFeedback([]);
    setShowHint(false);
    setMessages([]);
    setInput("");
    setSpeakingSeconds(0);
    setLoading(true);

    if (interviewFormat === "camera") {
      startCamera();
    }

    try {
      const data = await apiRequest("/api/ai/interview", {
        method: "POST",
        body: JSON.stringify({
          action: "start",
          company,
          role,
          roundType: modeTitle,
          experienceLevel,
          history: [],
        }),
      });
      setMessages([{ role: "assistant", content: data.reply }]);
      setCurrentHint(data.hint || "");
      if (interviewFormat === "camera") {
        speakText(data.reply);
      }
    } catch (err) {
      setError(err.message || "Could not start mock interview.");
    } finally {
      setLoading(false);
    }
  };

  const submitAnswerText = async (answerText) => {
    const text = answerText.trim();
    if (!text || loading) return;

    stopVoiceCapture();
    const nextHistory = [...messages, { role: "user", content: text }];
    setMessages(nextHistory);
    setInput("");
    setSpeakingSeconds(0);
    setShowHint(false);
    setError("");
    setLoading(true);

    try {
      const data = await apiRequest("/api/ai/interview", {
        method: "POST",
        body: JSON.stringify({
          action: "reply",
          company,
          role,
          roundType: selectedMode,
          experienceLevel,
          history: nextHistory,
        }),
      });
      setMessages([...nextHistory, { role: "assistant", content: data.reply }]);
      setCurrentHint(data.hint || "");
      if (interviewFormat === "camera") {
        speakText(data.reply);
      }
      if (data.answerFeedback) {
        setTurnFeedback((prev) => [
          {
            turn: Math.ceil(nextHistory.length / 2),
            feedback: data.answerFeedback,
          },
          ...prev,
        ]);
      }
    } catch (err) {
      setError(err.message || "Failed to send response.");
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceToggle = () => {
    const SpeechRec =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setError(
        "Browser speech capture is unavailable here — type below or switch to Text Mode."
      );
      return;
    }

    if (listening && recognitionRef.current) {
      stopVoiceCapture();
      return;
    }

    setError("");
    const recognition = new SpeechRec();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;
    let finalTranscript = input ? `${input} ` : "";

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const res = event.results[i];
        if (res.isFinal) {
          finalTranscript += `${res[0].transcript} `;
        } else {
          interim += res[0].transcript;
        }
      }
      setInput((finalTranscript + interim).trim());
    };

    recognition.onerror = () => {
      setListening(false);
      setError(
        "Microphone unavailable or blocked. Type your response below or switch to Text Mode."
      );
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const endAndEvaluate = async () => {
    if (messages.length < 2) {
      setError("Answer at least one question before ending the simulation.");
      return;
    }
    stopVoiceCapture();
    stopCamera();
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setError("");
    setEvaluating(true);
    try {
      const data = await apiRequest("/api/ai/interview", {
        method: "POST",
        body: JSON.stringify({
          action: "evaluate",
          company,
          role,
          roundType: selectedMode,
          experienceLevel,
          history: messages,
        }),
      });
      setScorecard(data.scorecard);
      if (data.state) onStateUpdate(data.state);
    } catch (err) {
      setError(err.message || "Could not evaluate interview.");
    } finally {
      setEvaluating(false);
    }
  };

  const wordCount = useMemo(() => {
    const clean = input.trim();
    return clean ? clean.split(/\s+/).length : 0;
  }, [input]);

  const estimatedWpm = useMemo(() => {
    if (speakingSeconds < 3 || wordCount === 0) return 0;
    return Math.round((wordCount / speakingSeconds) * 60);
  }, [wordCount, speakingSeconds]);

  const formatDuration = (sec) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  const lastAssistantMsg = [...messages]
    .reverse()
    .find((m) => m.role === "assistant");

  if (!selectedMode) {
    return (
      <div className="max-w-4xl mx-auto py-4 space-y-7">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#191229] border border-primary/30 flex items-center justify-center shadow-[0_0_30px_-6px_rgba(139,92,246,0.55)]">
            {interviewFormat === "camera" ? (
              <Camera className="w-6 h-6 text-primary" />
            ) : (
              <Keyboard className="w-6 h-6 text-primary" />
            )}
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Professional Mock Interview
          </h2>
          <p className="text-xs sm:text-sm text-gray-400 max-w-xl mx-auto leading-relaxed">
            Practice like a real video interview with live webcam framing and
            vocal delivery, or switch to Text Mode anytime when using camera or
            mic isn&apos;t possible.
          </p>
        </div>

        {/* Camera + Voice vs Text Mode Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
          <button
            type="button"
            onClick={() => setInterviewFormat("camera")}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
              interviewFormat === "camera"
                ? "bg-primary/15 border-primary shadow-[0_0_24px_-8px_rgba(139,92,246,0.55)]"
                : "bg-[#101014] border-white/10 hover:border-white/25"
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/35 flex items-center justify-center shrink-0 mt-0.5">
              <Video className="w-4 h-4 text-primary" />
            </div>
            <div className="space-y-1">
              <div className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                <span>Camera + Voice Interview</span>
                {interviewFormat === "camera" && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary text-white">
                    Selected
                  </span>
                )}
              </div>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Live webcam preview, eye-contact guide, spoken prompts &amp; WPM
                communication pace.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setInterviewFormat("text")}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
              interviewFormat === "text"
                ? "bg-primary/15 border-primary shadow-[0_0_24px_-8px_rgba(139,92,246,0.55)]"
                : "bg-[#101014] border-white/10 hover:border-white/25"
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/15 flex items-center justify-center shrink-0 mt-0.5">
              <Keyboard className="w-4 h-4 text-sky-400" />
            </div>
            <div className="space-y-1">
              <div className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                <span>Text Interview Mode</span>
                {interviewFormat === "text" && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary text-white">
                    Selected
                  </span>
                )}
              </div>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Practice quietly anywhere using typed answers with zero camera
                or microphone required.
              </p>
            </div>
          </button>
        </div>

        {/* 2 Top Cards + 1 Full-Width Bottom Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div
            onClick={() => launchMode("Technical Round")}
            className="group relative overflow-hidden rounded-2xl bg-[#101014] border border-white/10 hover:border-sky-500/40 p-6 space-y-5 transition-all cursor-pointer"
          >
            <Terminal
              aria-hidden="true"
              className="w-28 h-28 text-white/[0.03] absolute -right-4 bottom-0 pointer-events-none"
            />
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center">
              <Terminal className="w-5 h-5 text-sky-400" />
            </div>
            <div className="space-y-2 relative z-10">
              <h3 className="text-lg font-bold text-white">Technical Round</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Engage in a live system design and architectural discussion
                specifically targeted at the {role} curriculum ({company}).
              </p>
            </div>
            <div className="inline-flex items-center gap-3 text-[11px] font-bold tracking-wider uppercase text-sky-400">
              <span>Start Simulation</span>
              <span className="h-[1px] w-8 bg-sky-400/70 group-hover:w-12 transition-all" />
            </div>
          </div>

          <div
            onClick={() => launchMode("HR / Behavioral")}
            className="group relative overflow-hidden rounded-2xl bg-[#101014] border border-white/10 hover:border-emerald-500/40 p-6 space-y-5 transition-all cursor-pointer"
          >
            <Users
              aria-hidden="true"
              className="w-28 h-28 text-white/[0.03] absolute -right-4 bottom-0 pointer-events-none"
            />
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <Users className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="space-y-2 relative z-10">
              <h3 className="text-lg font-bold text-white">HR / Behavioral</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Simulate high-pressure culture-fit interviews. Test conflict
                resolution and articulate your past projects effectively.
              </p>
            </div>
            <div className="inline-flex items-center gap-3 text-[11px] font-bold tracking-wider uppercase text-emerald-400">
              <span>Start Simulation</span>
              <span className="h-[1px] w-8 bg-emerald-400/70 group-hover:w-12 transition-all" />
            </div>
          </div>

          <div
            onClick={() => launchMode("End-to-End Mock")}
            className="group md:col-span-2 relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#111012] via-[#15120f] to-[#1a150b] border border-white/10 hover:border-amber-500/40 p-6 sm:p-7 space-y-4 transition-all cursor-pointer"
          >
            <Target
              aria-hidden="true"
              className="w-36 h-36 text-amber-500/[0.06] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <Target className="w-5 h-5 text-amber-400" />
            </div>
            <div className="space-y-1.5 relative z-10 max-w-2xl">
              <h3 className="text-xl font-extrabold tracking-tight text-white uppercase">
                END-TO-END MOCK
              </h3>
              <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
                The ultimate trial. A comprehensive 45-minute simulation covering
                Introductions, Tech Deep Dives, Systems Design, and STAR format
                Behavioral scenarios all in one seamless flow.
              </p>
            </div>
            <div className="inline-flex items-center gap-3 text-[11px] font-bold tracking-wider uppercase text-amber-400">
              <span>Launch Final Simulation</span>
              <span className="h-[1px] w-10 bg-amber-400/70 group-hover:w-14 transition-all" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="glass rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopCamera();
              stopVoiceCapture();
              if (typeof window !== "undefined" && window.speechSynthesis) {
                window.speechSynthesis.cancel();
              }
              setSelectedMode(null);
              setMessages([]);
              setScorecard(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-gray-200 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Rounds</span>
          </button>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              {selectedMode} · {company}
            </h2>
            <p className="text-xs text-gray-400">
              {role} ·{" "}
              {interviewFormat === "camera"
                ? "Camera + Voice live studio"
                : "Text-only quiet mode"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!scorecard && (
            <div className="inline-flex rounded-xl bg-[#0d0d12] border border-white/10 p-1">
              <button
                type="button"
                onClick={() => switchFormat("camera")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  interviewFormat === "camera"
                    ? "bg-primary text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span>Camera</span>
              </button>
              <button
                type="button"
                onClick={() => switchFormat("text")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  interviewFormat === "text"
                    ? "bg-primary text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <Keyboard className="w-3.5 h-3.5" />
                <span>Text</span>
              </button>
            </div>
          )}

          {!scorecard && (
            <button
              type="button"
              onClick={endAndEvaluate}
              disabled={evaluating || loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
            >
              {evaluating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Square className="w-3.5 h-3.5" />
              )}
              <span>{evaluating ? "Scoring..." : "End & Evaluate"}</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {cameraError && interviewFormat === "camera" && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-3">
          <span>{cameraError}</span>
          <button
            type="button"
            onClick={() => switchFormat("text")}
            className="px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-100 font-semibold cursor-pointer"
          >
            Switch to Text Mode
          </button>
        </div>
      )}

      <div className="glass rounded-2xl p-6 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
              Interviewer Prompt
            </span>
            {interviewFormat === "camera" && !scorecard && (
              <button
                type="button"
                onClick={() => {
                  const next = !speakPrompts;
                  setSpeakPrompts(next);
                  if (!next && window.speechSynthesis) {
                    window.speechSynthesis.cancel();
                  } else if (next && lastAssistantMsg?.content) {
                    speakText(lastAssistantMsg.content);
                  }
                }}
                className="inline-flex items-center gap-1.5 text-[11px] text-gray-300 hover:text-white px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 cursor-pointer"
              >
                {speakPrompts ? (
                  <Volume2 className="w-3.5 h-3.5 text-primary" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-gray-400" />
                )}
                <span>{speakPrompts ? "Audio Prompt On" : "Audio Muted"}</span>
              </button>
            )}
          </div>
          <div className="rounded-xl bg-[#18181b] border border-white/10 p-4 text-sm text-gray-200 leading-relaxed min-h-[72px]">
            {loading && !lastAssistantMsg ? (
              <span className="inline-flex items-center gap-2 text-gray-400">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                Initializing {selectedMode}...
              </span>
            ) : (
              lastAssistantMsg?.content
            )}
          </div>
        </div>

        {currentHint && !scorecard && (
          <div>
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{showHint ? "Hide hint" : "Show coach hint"}</span>
            </button>
            {showHint && (
              <div className="mt-2 rounded-xl bg-primary/10 border border-primary/30 px-4 py-2.5 text-xs text-purple-200">
                {currentHint}
              </div>
            )}
          </div>
        )}

        {!scorecard && (
          <>
            {interviewFormat === "camera" ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Left: Live Webcam Communication Studio */}
                <div className="lg:col-span-5 rounded-2xl bg-[#0c0c10] border border-white/10 p-3.5 flex flex-col justify-between gap-3">
                  <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-[#060609] border border-white/10 flex items-center justify-center">
                    {cameraOn ? (
                      <>
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          className="w-full h-full object-cover -scale-x-100"
                        />
                        <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/65 border border-white/15 text-[10px] font-bold text-emerald-300">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          <span>CAM LIVE</span>
                        </div>
                        <div className="absolute bottom-2 left-2 right-2 text-center pointer-events-none">
                          <span className="inline-block px-2.5 py-1 rounded-full bg-black/65 text-[10px] text-gray-200 border border-white/10">
                            Look at the lens · Keep shoulders centered
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="text-center space-y-2 p-4">
                        <VideoOff className="w-7 h-7 text-gray-500 mx-auto" />
                        <p className="text-xs text-gray-400">
                          Camera is paused. Turn it on to practice live
                          interview presence.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => (cameraOn ? stopCamera() : startCamera())}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                        cameraOn
                          ? "bg-white/5 border-white/15 text-gray-200 hover:bg-white/10"
                          : "bg-primary/20 border-primary/40 text-purple-200 hover:bg-primary/30"
                      }`}
                    >
                      {cameraOn ? (
                        <VideoOff className="w-3.5 h-3.5" />
                      ) : (
                        <Video className="w-3.5 h-3.5" />
                      )}
                      <span>{cameraOn ? "Turn Camera Off" : "Turn Camera On"}</span>
                    </button>

                    <div className="flex items-center gap-2 text-[11px] text-gray-400 font-mono">
                      <span>{formatDuration(speakingSeconds)}</span>
                      <span>·</span>
                      <span>{wordCount}w</span>
                      {estimatedWpm > 0 && <span>· {estimatedWpm} wpm</span>}
                    </div>
                  </div>
                </div>

                {/* Right: Voice Mic + Live Transcript Studio */}
                <div className="lg:col-span-7 rounded-2xl bg-[#111115] border border-white/10 p-5 flex flex-col justify-between gap-4">
                  <div className="flex flex-col items-center gap-3 text-center pt-1">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleVoiceToggle}
                      className={`w-16 h-16 rounded-full flex items-center justify-center transition-all cursor-pointer disabled:opacity-40 ${
                        listening
                          ? "bg-rose-600 shadow-lg shadow-rose-500/40 animate-pulse"
                          : "bg-gradient-to-br from-violet-500 to-primary shadow-lg shadow-primary/40 hover:scale-105"
                      }`}
                    >
                      {listening ? (
                        <MicOff className="w-6 h-6 text-white" />
                      ) : (
                        <Mic className="w-6 h-6 text-white" />
                      )}
                    </button>
                    <div className="text-xs text-gray-300">
                      {listening
                        ? "Listening while watching camera... Tap mic to pause, review transcript, then Send."
                        : "Tap microphone to speak your answer on camera (or edit text below)"}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <textarea
                      rows={4}
                      disabled={loading}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Your live spoken transcript appears here — you can also edit or type your answer..."
                      className="w-full rounded-xl bg-[#18181b] border border-white/10 px-4 py-2.5 text-sm text-foreground placeholder:text-gray-500 focus:outline-none focus:border-primary"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => switchFormat("text")}
                        className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white underline cursor-pointer"
                      >
                        <Keyboard className="w-3.5 h-3.5" />
                        <span>Can&apos;t use camera/mic? Switch to Text Mode</span>
                      </button>
                      <button
                        type="button"
                        disabled={loading || !input.trim()}
                        onClick={() => submitAnswerText(input)}
                        className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                      >
                        {loading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                        <span>Submit Answer</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitAnswerText(input);
                }}
                className="space-y-3"
              >
                <textarea
                  rows={4}
                  disabled={loading}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your structured interview response (STAR method / architecture explanation)..."
                  className="w-full rounded-xl bg-[#18181b] border border-white/10 px-4 py-3 text-sm text-foreground placeholder:text-gray-500 focus:outline-none focus:border-primary"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => switchFormat("camera")}
                    className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white underline cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Switch to Camera + Voice mode</span>
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                  >
                    {loading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>Send Answer</span>
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>

      {turnFeedback.length > 0 && (
        <div className="glass rounded-2xl p-5 space-y-2.5">
          <h3 className="text-sm font-bold text-white">
            Real-Time Communication &amp; Content Feedback
          </h3>
          {turnFeedback.map((item) => (
            <div
              key={item.turn}
              className="rounded-xl bg-[#18181b] border border-white/10 px-4 py-2.5 text-xs text-gray-300"
            >
              <span className="font-semibold text-primary mr-2">
                Turn {item.turn}:
              </span>
              {item.feedback}
            </div>
          ))}
        </div>
      )}

      {scorecard && (
        <div className="glass neon-glow rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center">
                <Award className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Interview Scorecard</h3>
                <p className="text-xs text-gray-400">
                  {company} · {role} · {scorecard.verdict}
                </p>
              </div>
            </div>
            <div className="text-3xl font-extrabold text-primary">
              {scorecard.overallScore}%
            </div>
          </div>

          <p className="text-sm text-gray-300 leading-relaxed">
            {scorecard.summary}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { label: "Technical Depth", value: scorecard.technicalDepth },
              { label: "Problem Solving", value: scorecard.problemSolving },
              { label: "Communication", value: scorecard.communication },
            ].map((m) => (
              <div
                key={m.label}
                className="rounded-xl bg-[#18181b] border border-white/10 p-3.5 space-y-2"
              >
                <div className="flex justify-between text-xs text-gray-400">
                  <span>{m.label}</span>
                  <span className="font-semibold text-white">{m.value}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-blue-400"
                    style={{ width: `${m.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
