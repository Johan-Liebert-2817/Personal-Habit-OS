import React, { useState } from "react";
import { Plus, Trash2, ShieldCheck, Zap, Coins, Award, ToggleLeft, Sparkles, Flame, Check } from "lucide-react";
import { PPOSDatabase, PointRule, AutomationRule, Achievement } from "../types";

interface AutomationScoringModuleProps {
  db: PPOSDatabase;
  onUpdateDb: (updatedDb: PPOSDatabase) => void;
}

export default function AutomationScoringModule({ db, onUpdateDb }: AutomationScoringModuleProps) {
  const [newRuleAction, setNewRuleAction] = useState("");
  const [newRulePoints, setNewRulePoints] = useState(20);
  const [newRuleXp, setNewRuleXp] = useState(20);
  const [newRuleCoins, setNewRuleCoins] = useState(5);
  const [newRuleDifficulty, setNewRuleDifficulty] = useState<"EASY" | "MEDIUM" | "HIGH">("EASY");
  const [newRuleBonus, setNewRuleBonus] = useState(0);
  const [newRulePenalty, setNewRulePenalty] = useState(0);

  const [newAutoTrigger, setNewAutoTrigger] = useState("ON_GOAL_COMPLETED");
  const [newAutoAction, setNewAutoAction] = useState("ARCHIVE_GOAL");

  const pointRules = db.pointRules || [];
  const achievements = db.achievements || [];
  const automations = db.automations || [];

  const handleCreatePointRule = () => {
    if (!newRuleAction.trim()) return;

    const newRule: PointRule = {
      id: "rule-" + Date.now(),
      actionName: newRuleAction,
      points: newRulePoints,
      xp: newRuleXp,
      coins: newRuleCoins,
      difficulty: newRuleDifficulty,
      bonusPoints: newRuleBonus,
      penaltyPoints: newRulePenalty
    };

    onUpdateDb({
      ...db,
      pointRules: [...pointRules, newRule]
    });

    setNewRuleAction("");
  };

  const handleDeletePointRule = (ruleId: string) => {
    onUpdateDb({
      ...db,
      pointRules: pointRules.filter(r => r.id !== ruleId)
    });
  };

  const handleCreateAutomation = () => {
    const newRule: AutomationRule = {
      id: "auto-" + Date.now(),
      trigger: newAutoTrigger,
      action: newAutoAction,
      active: true
    };

    onUpdateDb({
      ...db,
      automations: [...automations, newRule]
    });
  };

  const handleToggleAutomation = (autoId: string) => {
    onUpdateDb({
      ...db,
      automations: automations.map(a => a.id === autoId ? { ...a, active: !a.active } : a)
    });
  };

  const handleDeleteAutomation = (autoId: string) => {
    onUpdateDb({
      ...db,
      automations: automations.filter(a => a.id !== autoId)
    });
  };

  return (
    <div className="space-y-6">
      {/* Achievements Unlocks Panel */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md">
        <h3 className="text-sm font-extrabold text-orange-500 uppercase tracking-widest mb-4 flex items-center gap-2">
          <Award className="w-4 h-4" /> Autonomous Milestones & Achievements
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((ach: Achievement) => {
            const progressPct = Math.min(Math.round((ach.progressCurrent / ach.progressTarget) * 100), 100);
            return (
              <div
                key={ach.id}
                className={`p-4 rounded-xl border flex gap-3.5 items-center relative overflow-hidden transition-all duration-300 ${
                  ach.unlocked 
                    ? "bg-amber-500/10 border-amber-500/30 text-amber-400 shadow-lg shadow-amber-500/5" 
                    : "bg-slate-950/40 border-slate-850 text-slate-400"
                }`}
              >
                <div className={`p-2.5 rounded-lg ${ach.unlocked ? "bg-amber-500/20" : "bg-slate-900"}`}>
                  <Award className="w-6 h-6" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider">{ach.title}</h4>
                    {ach.unlocked && (
                      <span className="text-[8px] font-black uppercase tracking-widest text-amber-500 bg-amber-500/20 px-1.5 py-0.5 rounded">
                        UNLOCKED
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal">{ach.description}</p>
                  
                  {/* Progress bar */}
                  <div className="flex items-center gap-2 pt-1.5">
                    <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className={`h-full transition-all duration-300 ${ach.unlocked ? "bg-amber-500" : "bg-orange-500"}`} style={{ width: `${progressPct}%` }} />
                    </div>
                    <span className="text-[10px] font-mono font-bold">{ach.progressCurrent}/{ach.progressTarget}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Custom Point Values engine */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md space-y-4">
          <h3 className="text-sm font-extrabold text-orange-500 uppercase tracking-widest flex items-center gap-2">
            <Coins className="w-4 h-4" /> Point Scoring Matrix Configuration
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Customize how many system XP, Points, and Coins are generated for your actions. Align metrics to your real cognitive weights.
          </p>

          <div className="space-y-3 p-3.5 bg-slate-950/40 rounded-xl border border-slate-850">
            <div className="space-y-1.5">
              <span className="text-xs text-slate-300 font-bold block">Action Template Name</span>
              <input
                type="text"
                placeholder="e.g. Complete HIIT Core Sprint"
                value={newRuleAction}
                onChange={(e) => setNewRuleAction(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded bg-slate-900 text-slate-100 outline-none border border-slate-800"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Points</span>
                <input
                  type="number"
                  value={newRulePoints}
                  onChange={(e) => setNewRulePoints(Number(e.target.value))}
                  className="w-full px-2 py-1 text-xs rounded bg-slate-900 text-slate-100 border border-slate-800"
                />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold">XP</span>
                <input
                  type="number"
                  value={newRuleXp}
                  onChange={(e) => setNewRuleXp(Number(e.target.value))}
                  className="w-full px-2 py-1 text-xs rounded bg-slate-900 text-slate-100 border border-slate-800"
                />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Coins</span>
                <input
                  type="number"
                  value={newRuleCoins}
                  onChange={(e) => setNewRuleCoins(Number(e.target.value))}
                  className="w-full px-2 py-1 text-xs rounded bg-slate-900 text-slate-100 border border-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Bonus Multiplier</span>
                <input
                  type="number"
                  value={newRuleBonus}
                  onChange={(e) => setNewRuleBonus(Number(e.target.value))}
                  className="w-full px-2 py-1 text-xs rounded bg-slate-900 text-slate-100 border border-slate-800"
                />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Penalty Cost</span>
                <input
                  type="number"
                  value={newRulePenalty}
                  onChange={(e) => setNewRulePenalty(Number(e.target.value))}
                  className="w-full px-2 py-1 text-xs rounded bg-slate-900 text-slate-100 border border-slate-800"
                />
              </div>
            </div>

            <button
              onClick={handleCreatePointRule}
              className="w-full py-2 text-xs font-bold rounded-lg bg-orange-500 text-slate-950 hover:bg-orange-400 transition-all flex items-center justify-center gap-1.5 uppercase tracking-wider mt-2"
            >
              <Plus className="w-4 h-4" /> Save Score Rule
            </button>
          </div>

          {/* List of rules */}
          <div className="space-y-1.5 max-h-[180px] overflow-y-auto">
            {pointRules.map((rule) => (
              <div key={rule.id} className="p-2.5 rounded-lg border border-slate-850 bg-slate-950/20 text-xs flex justify-between items-center">
                <div>
                  <h5 className="font-bold text-slate-200">{rule.actionName}</h5>
                  <div className="flex gap-2 text-[10px] text-emerald-400 font-medium mt-1">
                    <span>+{rule.points} PTS</span>
                    <span>+{rule.xp} XP</span>
                    <span>+{rule.coins} COINS</span>
                    {rule.penaltyPoints > 0 && <span className="text-rose-400">-{rule.penaltyPoints} PEN</span>}
                  </div>
                </div>
                <button
                  onClick={() => handleDeletePointRule(rule.id)}
                  className="p-1 hover:bg-slate-900 rounded text-slate-500 hover:text-rose-400 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Automation rules */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md space-y-4">
          <h3 className="text-sm font-extrabold text-orange-500 uppercase tracking-widest flex items-center gap-2">
            <Zap className="w-4 h-4" /> Custom Automation Rules engine
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Construct automated triggers connecting actions in your environment (e.g., auto-archiving goals, awarding multiplier XP, or scheduling catchup sessions).
          </p>

          <div className="space-y-3 p-3.5 bg-slate-950/40 rounded-xl border border-slate-850">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 uppercase">When Event Occurs</span>
                <select
                  value={newAutoTrigger}
                  onChange={(e) => setNewAutoTrigger(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs rounded bg-slate-900 text-slate-200 border border-slate-800"
                >
                  <option value="ON_GOAL_COMPLETED">Goal Completed</option>
                  <option value="ON_DAILY_POINTS_TARGET">Earned 100+ Points Daily</option>
                  <option value="ON_WORKOUT_MISSED">Skip Workout</option>
                  <option value="ON_DEEP_WORK_FINISHED">Finish 50m Deep Work</option>
                </select>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 uppercase">Then Run Automation</span>
                <select
                  value={newAutoAction}
                  onChange={(e) => setNewAutoAction(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs rounded bg-slate-900 text-slate-200 border border-slate-800"
                >
                  <option value="ARCHIVE_GOAL">Archive Goal into Vault</option>
                  <option value="AWARD_BONUS_XP">Award Bonus +50 XP</option>
                  <option value="SCHEDULE_WORKOUT_TOMORROW">Schedule Strength block tomorrow</option>
                  <option value="SUGGEST_BREAK">Suggest recovery break</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleCreateAutomation}
              className="w-full py-2 text-xs font-bold rounded-lg bg-orange-500 text-slate-950 hover:bg-orange-400 transition-all flex items-center justify-center gap-1.5 uppercase tracking-wider"
            >
              <Plus className="w-4 h-4" /> Save Automation Rule
            </button>
          </div>

          {/* List of active automation rules */}
          <div className="space-y-1.5 max-h-[180px] overflow-y-auto">
            {automations.map((rule) => (
              <div key={rule.id} className="p-3 rounded-xl border border-slate-850 bg-slate-950/20 text-xs flex justify-between items-center gap-2">
                <div className="space-y-1 flex-1">
                  <div className="flex gap-2 items-center">
                    <span className="text-[9px] px-1.5 py-0.2 rounded font-mono font-bold uppercase bg-slate-900 text-slate-400">
                      IF: {rule.trigger.replace("ON_", "")}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded font-mono font-bold uppercase bg-slate-900 text-orange-400">
                      THEN: {rule.action.replace("ON_", "")}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleToggleAutomation(rule.id)}
                    className={`p-1 rounded text-xs uppercase font-extrabold tracking-widest ${
                      rule.active ? "text-emerald-400" : "text-slate-500"
                    }`}
                  >
                    {rule.active ? "ON" : "OFF"}
                  </button>
                  <button
                    onClick={() => handleDeleteAutomation(rule.id)}
                    className="p-1 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
