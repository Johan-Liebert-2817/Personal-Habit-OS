import React, { useState, useEffect, useRef } from "react";
import { 
  Play, Pause, RotateCcw, Clock, AlertTriangle, ShieldAlert, CheckCircle, Flame, 
  Smile, Zap, MessageSquare, Coffee, LogOut, Award
} from "lucide-react";
import { PPOSDatabase, DeepWorkSession } from "../types";

interface DeepWorkTimerModuleProps {
  db: PPOSDatabase;
  onUpdateDb: (updatedDb: PPOSDatabase) => void;
  onAwardPoints: (points: number, xp: number, coins: number, activityName: string) => void;
}

export default function DeepWorkTimerModule({ db, onUpdateDb, onAwardPoints }: DeepWorkTimerModuleProps) {
  // Config state
  const [sessionTitle, setSessionTitle] = useState("");
  const [presetMinutes, setPresetMinutes] = useState(25);
  const [timerType, setTimerType] = useState<"FOCUS" | "BREAK">("FOCUS");
  const [category, setCategory] = useState("CODING");

  // Timer run state
  const [secondsRemaining, setSecondsRemaining] = useState(1500);
  const [isRunning, setIsRunning] = useState(false);
  const [totalSessionDuration, setTotalSessionDuration] = useState(1500);

  // Interruption tracker
  const [interruptionInput, setInterruptionInput] = useState("");
  const [loggedInterruptions, setLoggedInterruptions] = useState<string[]>([]);

  // Post-session ratings (modal simulation)
  const [showRatingScreen, setShowRatingScreen] = useState(false);
  const [productivityRating, setProductivityRating] = useState(8);
  const [energyRating, setEnergyRating] = useState(8);
  const [moodRating, setMoodRating] = useState(8);
  const [sessionNotes, setSessionNotes] = useState("");

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSecondsRemaining(prev => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, timerType]);

  const handleStartTimer = () => {
    if (!isRunning && secondsRemaining === presetMinutes * 60) {
      setTotalSessionDuration(presetMinutes * 60);
    }
    setIsRunning(true);
  };

  const handlePauseTimer = () => {
    setIsRunning(false);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setSecondsRemaining(presetMinutes * 60);
    setLoggedInterruptions([]);
  };

  const handleTimerComplete = () => {
    setIsRunning(false);
    if (timerType === "FOCUS") {
      setShowRatingScreen(true);
    } else {
      alert("☕ Break finished! Ready to lock back into your high-ROI deep work session?");
      setTimerType("FOCUS");
      setSecondsRemaining(presetMinutes * 60);
    }
  };

  const handleSaveRatings = () => {
    const elapsedMinutes = Math.round((totalSessionDuration - secondsRemaining) / 60) || presetMinutes;
    
    // Create actual session log
    const newSession: DeepWorkSession = {
      id: "sess-" + Date.now(),
      title: sessionTitle.trim() || `Deep Work Block: ${category}`,
      duration: elapsedMinutes,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      productivityScore: productivityRating,
      focusQuality: Math.round((productivityRating + energyRating) / 2),
      distractions: loggedInterruptions.length,
      interruptions: loggedInterruptions,
      category,
      energyRating,
      moodRating,
      notes: sessionNotes
    };

    // Award XP/Points dynamically based on duration and ratings
    const calculatedPoints = Math.round(elapsedMinutes * 1.5) + (productivityRating * 5);
    const calculatedXp = Math.round(elapsedMinutes * 1.5) + (energyRating * 5);
    const calculatedCoins = Math.round(elapsedMinutes * 0.4);

    onAwardPoints(calculatedPoints, calculatedXp, calculatedCoins, `Deep Focus Completed: ${newSession.title}`);

    // Commit to DB
    const updatedHistory = [
      ...(db.history || []),
      {
        id: `hist-dw-${Date.now()}`,
        title: newSession.title,
        type: "DEEP_WORK" as const,
        date: newSession.date,
        time: newSession.time,
        duration: newSession.duration,
        pointsEarned: calculatedPoints,
        xpEarned: calculatedXp,
        coinsEarned: calculatedCoins,
        category: newSession.category,
        notes: sessionNotes || "Maintained extreme cognitive focus."
      }
    ];

    // Increment achievements progress
    const updatedAchievements = (db.achievements || []).map(ach => {
      if (ach.id === "ach-2") { // Deep Focus Master
        const currentCount = ach.progressCurrent + 1;
        const unlocked = currentCount >= ach.progressTarget;
        return {
          ...ach,
          progressCurrent: currentCount,
          unlocked,
          unlockedAt: unlocked && !ach.unlocked ? new Date().toISOString() : ach.unlockedAt
        };
      }
      return ach;
    });

    onUpdateDb({
      ...db,
      deepWorkSessions: [newSession, ...(db.deepWorkSessions || [])],
      history: updatedHistory,
      achievements: updatedAchievements
    });

    // Reset Form
    setShowRatingScreen(false);
    setSessionTitle("");
    setSessionNotes("");
    setLoggedInterruptions([]);
    setSecondsRemaining(presetMinutes * 60);
  };

  const handleAddInterruption = () => {
    if (!interruptionInput.trim()) return;
    setLoggedInterruptions([...loggedInterruptions, interruptionInput.trim()]);
    setInterruptionInput("");
    // Deduct active points as minor warning/penalty
    onAwardPoints(-5, 0, -1, `Focus Interruption: ${interruptionInput}`);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // Helper presets
  const presetOptions = [
    { label: "25m Pomodoro", val: 25 },
    { label: "50m Extreme Focus", val: 50 },
    { label: "90m Ultradian Block", val: 90 },
    { label: "120m Cognitive Deep Block", val: 120 },
    { label: "5m Coffee Break", val: 5, type: "BREAK" as const },
    { label: "15m Long Break", val: 15, type: "BREAK" as const }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Visual Timer Display */}
      <div className="md:col-span-2 p-6 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md flex flex-col items-center justify-center relative overflow-hidden">
        {/* Ambient pulse when running */}
        {isRunning && (
          <div className="absolute inset-0 bg-orange-500/5 animate-pulse pointer-events-none" />
        )}

        <span className="text-[10px] font-extrabold text-orange-500 uppercase tracking-widest mb-2">
          {timerType === "FOCUS" ? "🔥 Cognitive Deep Focus Chamber" : "☕ Passive Recovery Intermission"}
        </span>

        <h3 className="text-sm text-slate-400 font-medium mb-6 text-center max-w-sm">
          {sessionTitle || (timerType === "FOCUS" ? "No Active Mission" : "Taking a short recovery break")}
        </h3>

        {/* Circular Clock Display */}
        <div className="relative w-48 h-48 rounded-full border-4 border-slate-800 flex flex-col items-center justify-center bg-slate-950/40 shadow-xl mb-6">
          <span className="text-4xl font-mono font-black text-slate-100 tracking-wider">
            {formatTime(secondsRemaining)}
          </span>
          <span className="text-[9px] font-bold text-slate-500 uppercase mt-1">
            {presetMinutes} Min preset
          </span>
        </div>

        {/* Controls */}
        <div className="flex gap-3 justify-center">
          {isRunning ? (
            <button
              onClick={handlePauseTimer}
              className="px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-orange-500/20 text-orange-400 border border-orange-500/30 hover:bg-orange-500/30 transition-all flex items-center gap-1.5"
            >
              <Pause className="w-4 h-4" /> Pause Timer
            </button>
          ) : (
            <button
              onClick={handleStartTimer}
              className="px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-orange-500 text-slate-950 hover:bg-orange-400 transition-all flex items-center gap-1.5"
            >
              <Play className="w-4 h-4" /> Begin Focus Block
            </button>
          )}

          <button
            onClick={handleResetTimer}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-all"
            title="Reset Timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Presets selector */}
        <div className="flex flex-wrap gap-2 mt-8 justify-center border-t border-slate-800/60 pt-6 w-full">
          {presetOptions.map(opt => (
            <button
              key={opt.label}
              onClick={() => {
                setPresetMinutes(opt.val);
                setSecondsRemaining(opt.val * 60);
                setTimerType(opt.type || "FOCUS");
                setIsRunning(false);
              }}
              className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-all border border-slate-850"
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Configuration & Interruptions panel */}
      <div className="space-y-4">
        {/* Session details configure */}
        <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/20">
          <span className="text-xs font-bold text-slate-300 block mb-3 uppercase tracking-wider">Configure Focus Mission</span>
          <div className="space-y-3">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase">Mission Title / Task</span>
              <input
                type="text"
                placeholder="e.g. Optimize HNSW embeddings..."
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded bg-slate-950 text-slate-200 outline-none border border-slate-850 focus:border-orange-500/30"
              />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase">Category Area</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-2 py-1.5 text-xs rounded bg-slate-950 text-slate-200 border border-slate-850"
              >
                <option value="CODING">Coding & Software</option>
                <option value="STUDY">Study & Academic</option>
                <option value="RESEARCH">Research & Design</option>
                <option value="MEDITATION">Meditation & Breather</option>
              </select>
            </div>
          </div>
        </div>

        {/* Real-time Interruption Logger */}
        <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/20 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Focus Interruption Log</span>
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400">
              PENALTY: -5 PTS
            </span>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal">
            Phone alerts, tab switches, and noise. Log them immediately. Training your prefrontal cortex requires conscious friction tracking.
          </p>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. Instantly checked Telegram chat"
              value={interruptionInput}
              onChange={(e) => setInterruptionInput(e.target.value)}
              className="flex-1 px-2 py-1 text-xs rounded bg-slate-950 border border-slate-850 text-slate-300"
            />
            <button
              onClick={handleAddInterruption}
              className="px-2 py-1 text-[10px] font-bold uppercase rounded bg-rose-500/20 text-rose-400 border border-rose-500/30"
            >
              Log Loss
            </button>
          </div>

          <div className="space-y-1 max-h-[100px] overflow-y-auto">
            {loggedInterruptions.map((intr, idx) => (
              <div key={idx} className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 bg-slate-950/40 p-1.5 rounded">
                <AlertTriangle className="w-3 h-3 text-rose-500" />
                <span>{intr}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ratings modal dialog simulation */}
      {showRatingScreen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="text-center space-y-2 mb-6">
              <span className="text-[10px] font-extrabold text-orange-500 uppercase tracking-wider block">Cognitive Audit Session</span>
              <h4 className="text-lg font-bold text-slate-100">Rate Focus Execution Parameters</h4>
              <p className="text-xs text-slate-400">Log energy levels, mood states, and productivity outputs before locking this block into history.</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-bold flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-orange-400" /> Productivity Rating</span>
                  <span className="text-slate-400 font-mono font-bold">{productivityRating} / 10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={productivityRating}
                  onChange={(e) => setProductivityRating(Number(e.target.value))}
                  className="w-full accent-orange-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-bold flex items-center gap-1"><Flame className="w-3.5 h-3.5 text-rose-400" /> Energy Rating</span>
                  <span className="text-slate-400 font-mono font-bold">{energyRating} / 10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={energyRating}
                  onChange={(e) => setEnergyRating(Number(e.target.value))}
                  className="w-full accent-rose-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-bold flex items-center gap-1"><Smile className="w-3.5 h-3.5 text-emerald-400" /> Mood Rating</span>
                  <span className="text-slate-400 font-mono font-bold">{moodRating} / 10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={moodRating}
                  onChange={(e) => setMoodRating(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-medium">Session Output Notes & Learnings</label>
                <textarea
                  placeholder="Identify blockers, technical details, or quick breakthrough summaries..."
                  value={sessionNotes}
                  onChange={(e) => setSessionNotes(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950 text-slate-100 outline-none resize-none"
                />
              </div>
            </div>

            <button
              onClick={handleSaveRatings}
              className="w-full mt-6 py-2.5 text-xs font-bold rounded-xl bg-orange-500 text-slate-950 hover:bg-orange-400 transition-all uppercase tracking-wider flex items-center justify-center gap-1.5"
            >
              <CheckCircle className="w-4 h-4" /> Log Focus Session & Claim Rewards
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
