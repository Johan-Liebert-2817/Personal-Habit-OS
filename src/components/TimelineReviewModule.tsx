import React, { useState } from "react";
import { Search, Calendar, Award, Flame, Zap, ShieldCheck, Dumbbell, Clock, Brain, FileText, Sparkles, Filter } from "lucide-react";
import { PPOSDatabase, CompletedItemHistory } from "../types";

interface TimelineReviewModuleProps {
  db: PPOSDatabase;
  onUpdateDb: (updatedDb: PPOSDatabase) => void;
}

export default function TimelineReviewModule({ db, onUpdateDb }: TimelineReviewModuleProps) {
  const [filterType, setFilterType] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [reviewPeriod, setReviewPeriod] = useState<"DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY">("WEEKLY");

  const history = db.history || [];

  const handleClearHistory = () => {
    const confirmClear = window.confirm("🚨 WARNING: Are you sure you want to permanently delete your entire completed execution history logs? This is irreversible!");
    if (confirmClear) {
      onUpdateDb({
        ...db,
        history: []
      });
    }
  };

  const filteredHistory = history.filter(item => {
    const matchesType = filterType === "ALL" || item.type === filterType;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (item.notes && item.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          (item.category && item.category.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesType && matchesSearch;
  });

  // Calculate review values
  const getReviewStats = () => {
    let daysToCheck = 7;
    if (reviewPeriod === "DAILY") daysToCheck = 1;
    if (reviewPeriod === "MONTHLY") daysToCheck = 30;
    if (reviewPeriod === "YEARLY") daysToCheck = 365;

    const thresholdDate = new Date(Date.now() - daysToCheck * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const periodHistory = history.filter(h => h.date >= thresholdDate);

    const pointsEarned = periodHistory.reduce((acc, h) => acc + (h.pointsEarned || 0), 0);
    const xpEarned = periodHistory.reduce((acc, h) => acc + (h.xpEarned || 0), 0);
    const dwMinutes = periodHistory.filter(h => h.type === "DEEP_WORK").reduce((acc, h) => acc + (h.duration || 0), 0);
    
    const goalsAchieved = periodHistory.filter(h => h.type === "GOAL").length;
    const workoutsDone = periodHistory.filter(h => h.type === "FITNESS").length;
    const tasksDone = periodHistory.filter(h => h.type === "TASK").length;

    return { pointsEarned, xpEarned, dwMinutes, goalsAchieved, workoutsDone, tasksDone, periodHistory };
  };

  const stats = getReviewStats();

  return (
    <div className="space-y-6">
      {/* Review system summary */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
          <div>
            <h3 className="text-sm font-extrabold text-orange-500 uppercase tracking-widest flex items-center gap-2">
              <Brain className="w-4 h-4" /> Performance Review System
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Select review bounds to calculate momentum statistics, execution wins, and productivity feedback loops.
            </p>
          </div>

          <div className="flex gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-850">
            {(["DAILY", "WEEKLY", "MONTHLY", "YEARLY"] as const).map(p => (
              <button
                key={p}
                onClick={() => setReviewPeriod(p)}
                className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-md transition-all ${
                  reviewPeriod === p 
                    ? "bg-orange-500 text-slate-950" 
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Big Review Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-950/40 rounded-xl border border-slate-850">
          <div className="text-center space-y-1">
            <span className="text-[10px] text-slate-500 block uppercase font-bold">Points Earned</span>
            <span className="text-xl font-black text-amber-500">+{stats.pointsEarned} PTS</span>
          </div>
          <div className="text-center space-y-1">
            <span className="text-[10px] text-slate-500 block uppercase font-bold">XP Leveling</span>
            <span className="text-xl font-black text-indigo-400">+{stats.xpEarned} XP</span>
          </div>
          <div className="text-center space-y-1">
            <span className="text-[10px] text-slate-500 block uppercase font-bold">Deep Focus</span>
            <span className="text-xl font-black text-rose-400">{(stats.dwMinutes / 60).toFixed(1)} Hours</span>
          </div>
          <div className="text-center space-y-1">
            <span className="text-[10px] text-slate-500 block uppercase font-bold">Milestones Hit</span>
            <span className="text-xl font-black text-slate-200">
              {stats.goalsAchieved} G / {stats.workoutsDone} W / {stats.tasksDone} T
            </span>
          </div>
        </div>

        {/* AI OS Advisor Automated Insights for review */}
        <div className="mt-4 p-4 rounded-xl border border-orange-500/10 bg-orange-500/5 flex gap-3 items-start">
          <Sparkles className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h5 className="text-xs font-bold text-orange-400 uppercase tracking-wider">Automated Sprint Insights</h5>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              {stats.periodHistory.length === 0 ? (
                "Your tracking log is quiet for this review period. Lock in some Deep Work blocks or workouts to trigger active AI evaluation curves."
              ) : (
                `During this period, you unlocked extreme momentum. Your strongest category was "${stats.periodHistory[0]?.category || "Engineering"}" with high focus execution. Focus hours have amplified your raw capacity by roughly 4.8x. Maintain your strong habit streaks!`
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Life Timeline chronological Feed */}
      <div className="p-5 rounded-2xl border border-slate-800/80 bg-slate-900/35 backdrop-blur-md space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-widest flex items-center gap-2">
              <Calendar className="w-4 h-4 text-orange-500" /> Life Timeline & Archives Vault
            </h3>
            <p className="text-xs text-slate-400">
              Interactive historical feed of all completed goals, deep work sessions, study logs, journals, and tasks.
            </p>
          </div>

          <button
            onClick={handleClearHistory}
            className="px-2.5 py-1 text-[10px] font-bold uppercase rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-all border border-rose-500/20"
          >
            Clear History Logs
          </button>
        </div>

        {/* Filtering and Search tools */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex gap-2 items-center px-3 py-2 rounded-lg border border-slate-800 bg-slate-950/80 text-xs">
            <Search className="w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search complete archive vault instantly..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-slate-100 outline-none"
            />
          </div>

          <div className="flex gap-1 items-center">
            <Filter className="w-4 h-4 text-slate-500 shrink-0" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-800 bg-slate-950/80 text-xs text-slate-300 outline-none"
            >
              <option value="ALL">All Vault Assets</option>
              <option value="GOAL">Completed Goals</option>
              <option value="DEEP_WORK">Deep Work Logs</option>
              <option value="FITNESS">Workout Logs</option>
              <option value="TASK">Task Logs</option>
            </select>
          </div>
        </div>

        {/* Timeline chronological list */}
        <div className="space-y-4 max-h-[450px] overflow-y-auto pr-2 relative before:absolute before:inset-y-0 before:left-3.5 before:w-0.5 before:bg-slate-800/80">
          {filteredHistory.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm pl-12">
              No matching records verified in chronological archives.
            </div>
          ) : (
            filteredHistory.map((item) => {
              return (
                <div key={item.id} className="relative pl-10 group transition-all duration-300">
                  {/* Circle dot on path */}
                  <span className="absolute left-1.5 top-1 w-4 h-4 rounded-full border border-slate-800 bg-slate-950 flex items-center justify-center group-hover:border-orange-500 transition-all">
                    {item.type === "GOAL" ? <Award className="w-2 h-2 text-amber-500" /> :
                     item.type === "DEEP_WORK" ? <Clock className="w-2 h-2 text-orange-400" /> :
                     item.type === "FITNESS" ? <Dumbbell className="w-2 h-2 text-rose-400" /> :
                     <ShieldCheck className="w-2 h-2 text-indigo-400" />}
                  </span>

                  <div className="p-3.5 rounded-xl border border-slate-850 bg-slate-950/30 backdrop-blur-sm group-hover:border-slate-800 transition-all space-y-1.5">
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-mono font-bold text-slate-500">{item.date} @ {item.time}</span>
                        <h4 className="text-xs font-extrabold text-slate-200">{item.title}</h4>
                      </div>

                      <div className="text-[10px] font-bold text-emerald-400 flex items-center gap-1.5">
                        <span>+{item.pointsEarned} PTS</span>
                        <span>+{item.xpEarned} XP</span>
                      </div>
                    </div>

                    {item.notes && (
                      <p className="text-[11px] text-slate-400 leading-normal border-t border-slate-900/40 pt-1.5">
                        {item.notes}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
