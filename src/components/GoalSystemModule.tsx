import React, { useState } from "react";
import { 
  Plus, Trash2, Edit, Save, Award, CheckSquare, Clock, ListTodo, AlertTriangle, 
  ChevronDown, ChevronUp, Star, Eye, ShieldCheck, Check, RotateCcw, Copy, LayoutTemplate, Coins, Sparkles
} from "lucide-react";
import { PPOSDatabase, Goal, SubGoal, ChecklistItem, CustomField } from "../types";

interface GoalSystemModuleProps {
  db: PPOSDatabase;
  onUpdateDb: (updatedDb: PPOSDatabase) => void;
  onAwardPoints: (points: number, xp: number, coins: number, activityName: string) => void;
}

export default function GoalSystemModule({ db, onUpdateDb, onAwardPoints }: GoalSystemModuleProps) {
  // Navigation for active vs archived goals
  const [viewMode, setViewMode] = useState<"ACTIVE" | "ARCHIVED">("ACTIVE");

  // Form states for creating a goal
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("LEARNING");
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "URGENT">("MEDIUM");
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [targetDate, setTargetDate] = useState(new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0]);
  const [notes, setNotes] = useState("");
  const [selectedLifeAreas, setSelectedLifeAreas] = useState<string[]>([]);
  const [tags, setTags] = useState("");
  const [difficulty, setDifficulty] = useState<"EASY" | "MEDIUM" | "HARD" | "EXPERT">("MEDIUM");

  // Custom fields
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [newFieldName, setNewFieldName] = useState("");
  const [newFieldValue, setNewFieldValue] = useState("");

  // Point scoring for this goal
  const [pointsValue, setPointsValue] = useState(100);
  const [xpValue, setXpValue] = useState(100);
  const [coinsValue, setCoinsValue] = useState(25);

  // Subgoal / Milestone creation inside form
  const [tempSubGoals, setTempSubGoals] = useState<{ title: string; checklist: string[] }[]>([]);
  const [newSubGoalTitle, setNewSubGoalTitle] = useState("");

  // Goal templates database
  const templates = [
    {
      name: "AI & Coding Mastery Goal",
      category: "LEARNING",
      priority: "HIGH",
      tags: "AI, React, Coding, SaaS",
      difficulty: "HARD",
      points: 200,
      xp: 200,
      coins: 50,
      customFields: [{ name: "Target GitHub Contribs", value: "100" }, { name: "IDE Setup", value: "Cursor/Vim" }],
      subGoals: [
        { title: "Boilerplate & Backend Setup", checklist: ["Configure Express routes", "Setup TypeScript schema", "Link database connection"] },
        { title: "Core AI API Integration", checklist: ["Secure Gemini API key", "Test streaming prompt generation", "Create robust fallback structures"] }
      ]
    },
    {
      name: "Fitness Champion Goal",
      category: "HEALTH",
      priority: "MEDIUM",
      tags: "Fitness, Health, Gym",
      difficulty: "MEDIUM",
      points: 120,
      xp: 120,
      coins: 30,
      customFields: [{ name: "Target Weight (kg)", value: "75" }, { name: "Daily Calorie Target", value: "2400" }],
      subGoals: [
        { title: "Establish Weekly Routine", checklist: ["Block 4 strength workouts", "Prep meals for active days", "Log daily steps"] }
      ]
    },
    {
      name: "Financial Independence Goal",
      category: "PERSONAL",
      priority: "HIGH",
      tags: "Finance, Savings, Budget",
      difficulty: "HARD",
      points: 250,
      xp: 250,
      coins: 100,
      customFields: [{ name: "Emergency Fund Goal", value: "₹100,000" }, { name: "Monthly Savings Rate", value: "40%" }],
      subGoals: [
        { title: "Account Audits & Cleanup", checklist: ["Cancel unused subscriptions", "Set up automated transfers to index funds"] }
      ]
    }
  ];

  const lifeAreas = db.lifeAreas || [];
  const goals = db.goals || [];

  const handleApplyTemplate = (tpl: typeof templates[0]) => {
    setTitle(tpl.name);
    setCategory(tpl.category);
    setPriority(tpl.priority as any);
    setTags(tpl.tags);
    setDifficulty(tpl.difficulty as any);
    setPointsValue(tpl.points);
    setXpValue(tpl.xp);
    setCoinsValue(tpl.coins);
    setCustomFields(tpl.customFields);
    setTempSubGoals(tpl.subGoals.map(sg => ({ title: sg.title, checklist: sg.checklist })));
  };

  const handleAddCustomField = () => {
    if (!newFieldName.trim() || !newFieldValue.trim()) return;
    setCustomFields([...customFields, { name: newFieldName, value: newFieldValue }]);
    setNewFieldName("");
    setNewFieldValue("");
  };

  const handleRemoveCustomField = (index: number) => {
    setCustomFields(customFields.filter((_, i) => i !== index));
  };

  const handleAddTempSubGoal = () => {
    if (!newSubGoalTitle.trim()) return;
    setTempSubGoals([...tempSubGoals, { title: newSubGoalTitle, checklist: [] }]);
    setNewSubGoalTitle("");
  };

  const handleAddTempChecklistItem = (subGoalIndex: number, itemTitle: string) => {
    if (!itemTitle.trim()) return;
    const updated = [...tempSubGoals];
    updated[subGoalIndex].checklist.push(itemTitle);
    setTempSubGoals(updated);
  };

  const handleCreateGoal = () => {
    if (!title.trim()) return;

    // Convert temp subgoals to DB types
    const subGoalsDb: SubGoal[] = tempSubGoals.map((sg, sgIdx) => ({
      id: `sg-${Date.now()}-${sgIdx}`,
      title: sg.title,
      completed: false,
      checklist: sg.checklist.map((c, cIdx) => ({
        id: `cli-${Date.now()}-${sgIdx}-${cIdx}`,
        title: c,
        completed: false
      }))
    }));

    const newGoal: Goal = {
      id: "goal-" + Date.now(),
      title,
      description,
      targetDate,
      startDate,
      category,
      progress: 0,
      status: "IN_PROGRESS",
      priority,
      lifeAreaIds: selectedLifeAreas,
      notes,
      tags: tags.split(",").map(t => t.trim()).filter(Boolean),
      customFields,
      subGoals: subGoalsDb,
      xp: xpValue,
      points: pointsValue,
      coins: coinsValue,
      difficulty
    };

    onUpdateDb({
      ...db,
      goals: [...goals, newGoal]
    });

    // Reset fields
    setTitle("");
    setDescription("");
    setNotes("");
    setTags("");
    setCustomFields([]);
    setTempSubGoals([]);
    setSelectedLifeAreas([]);
  };

  // Toggle checklist item inside existing goals
  const handleToggleChecklist = (goalId: string, subGoalId: string, itemId: string) => {
    const updatedGoals = goals.map(g => {
      if (g.id !== goalId) return g;
      
      const subGoals = g.subGoals || [];
      const updatedSubGoals = subGoals.map(sg => {
        if (sg.id !== subGoalId) return sg;
        
        const updatedChecklist = sg.checklist.map(item => {
          if (item.id !== itemId) return item;
          const targetStatus = !item.completed;
          
          // Apply automatic points / xp award triggers if completed
          if (targetStatus) {
            onAwardPoints(5, 5, 2, `Checklist: ${item.title}`);
          }
          
          return { ...item, completed: targetStatus };
        });

        const allChecklistCompleted = updatedChecklist.every(item => item.completed);
        return { ...sg, checklist: updatedChecklist, completed: allChecklistCompleted };
      });

      // Recalculate goal progress
      const totalChecklistItems = updatedSubGoals.flatMap(sg => sg.checklist).length;
      const completedChecklistItems = updatedSubGoals.flatMap(sg => sg.checklist).filter(c => c.completed).length;
      const progress = totalChecklistItems > 0 ? Math.round((completedChecklistItems / totalChecklistItems) * 100) : 0;

      return { ...g, subGoals: updatedSubGoals, progress };
    });

    onUpdateDb({ ...db, goals: updatedGoals });
  };

  const handleMarkGoalCompleted = (goal: Goal) => {
    // Award huge bonus points, level up, and archive
    onAwardPoints(goal.points || 150, goal.xp || 150, goal.coins || 30, `✓ Milestone Cleared: ${goal.title}`);
    
    // Auto-create CompletedItemHistory record
    const historyItem = {
      id: `hist-${Date.now()}`,
      title: goal.title,
      type: "GOAL" as const,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      pointsEarned: goal.points || 150,
      xpEarned: goal.xp || 150,
      coinsEarned: goal.coins || 30,
      category: goal.category,
      notes: goal.notes || "Completed dynamic goal sprint with flying colors."
    };

    const updatedGoals = goals.map(g => 
      g.id === goal.id 
        ? { ...g, status: "ARCHIVED" as const, progress: 100 } 
        : g
    );

    const updatedHistory = [...(db.history || []), historyItem];

    // Trigger Achievements update check
    const updatedAchievements = (db.achievements || []).map(ach => {
      if (ach.id === "ach-4") { // Bookworm / logging goals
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
      goals: updatedGoals,
      history: updatedHistory,
      achievements: updatedAchievements
    });

    alert(`🎉 Congratulations! You achieved: "${goal.title}" and earned +${goal.points || 150} points! Moving to Archive.`);
  };

  const handleDeleteGoal = (goalId: string) => {
    onUpdateDb({
      ...db,
      goals: goals.filter(g => g.id !== goalId)
    });
  };

  // Drag-and-drop or simple re-ordering (bump up / down)
  const handleShiftGoalOrder = (index: number, direction: "UP" | "DOWN") => {
    const updated = [...goals];
    const targetIdx = direction === "UP" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= updated.length) return;
    
    // Swap
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;

    onUpdateDb({ ...db, goals: updated });
  };

  const filteredGoals = goals.filter(g => viewMode === "ACTIVE" ? g.status !== "ARCHIVED" : g.status === "ARCHIVED");

  return (
    <div className="space-y-6">
      {/* Template Quick Loader */}
      <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/30 backdrop-blur-sm">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <LayoutTemplate className="w-3.5 h-3.5 text-orange-500" /> Pre-configured Goal Templates
        </h4>
        <div className="flex flex-wrap gap-2">
          {templates.map(tpl => (
            <button
              key={tpl.name}
              onClick={() => handleApplyTemplate(tpl)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-orange-500/20 text-slate-300 hover:text-orange-400 border border-slate-700 hover:border-orange-500/30 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-orange-500" /> {tpl.name}
            </button>
          ))}
        </div>
      </div>

      {/* Goal Creation Accordion Form */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md space-y-4">
        <h3 className="text-sm font-extrabold text-orange-500 uppercase tracking-widest flex items-center gap-2">
          <Award className="w-4 h-4" /> Create Advanced Dynamic Goal
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-medium">Goal Title</label>
              <input
                type="text"
                placeholder="e.g. Save ₹500,000, Build SaaS"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none focus:border-orange-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-medium">Description</label>
              <textarea
                placeholder="Write target milestones, expected ROI..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none focus:border-orange-500/50 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-medium">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none"
                >
                  <option value="LEARNING">Learning</option>
                  <option value="HEALTH">Health</option>
                  <option value="CAREER">Career</option>
                  <option value="PERSONAL">Personal</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-medium">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-medium">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-medium">Deadline Target</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-medium">Attach to Life Areas</label>
              <div className="flex flex-wrap gap-1.5">
                {lifeAreas.map(area => {
                  const isSelected = selectedLifeAreas.includes(area.id);
                  return (
                    <button
                      key={area.id}
                      onClick={() => {
                        setSelectedLifeAreas(prev => 
                          isSelected ? prev.filter(id => id !== area.id) : [...prev, area.id]
                        );
                      }}
                      className={`px-2 py-1 rounded text-[10px] font-bold uppercase border transition-all ${
                        isSelected 
                          ? "bg-orange-500/20 text-orange-400 border-orange-500/30" 
                          : "bg-slate-950/50 text-slate-500 border-slate-800/80"
                      }`}
                    >
                      {area.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {/* Custom fields generator */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-medium">Custom Field Values</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Field (e.g. Budget)"
                  value={newFieldName}
                  onChange={(e) => setNewFieldName(e.target.value)}
                  className="w-1/2 px-2 py-1.5 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none"
                />
                <input
                  type="text"
                  placeholder="Value (e.g. ₹5k)"
                  value={newFieldValue}
                  onChange={(e) => setNewFieldValue(e.target.value)}
                  className="w-1/2 px-2 py-1.5 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none"
                />
                <button
                  onClick={handleAddCustomField}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {customFields.map((f, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-slate-850 border border-slate-800 text-[10px] text-slate-300 flex items-center gap-1">
                    {f.name}: {f.value}
                    <button onClick={() => handleRemoveCustomField(i)} className="text-slate-500 hover:text-rose-400">
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Custom Points config */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-medium">Custom Reward Scoring</label>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500">XP Reward</span>
                  <input
                    type="number"
                    value={xpValue}
                    onChange={(e) => setXpValue(Number(e.target.value))}
                    className="w-full px-2 py-1 text-xs rounded bg-slate-950 text-slate-100 border border-slate-800"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500">Points Reward</span>
                  <input
                    type="number"
                    value={pointsValue}
                    onChange={(e) => setPointsValue(Number(e.target.value))}
                    className="w-full px-2 py-1 text-xs rounded bg-slate-950 text-slate-100 border border-slate-800"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500">Coins Reward</span>
                  <input
                    type="number"
                    value={coinsValue}
                    onChange={(e) => setCoinsValue(Number(e.target.value))}
                    className="w-full px-2 py-1 text-xs rounded bg-slate-950 text-slate-100 border border-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* Unlimited Subgoals inside creation form */}
            <div className="p-3.5 rounded-xl border border-slate-800/85 bg-slate-950/40 space-y-3">
              <span className="text-xs font-bold text-slate-300 block">Draft Sub-Goals & Milestones</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Set up initial boilerplate"
                  value={newSubGoalTitle}
                  onChange={(e) => setNewSubGoalTitle(e.target.value)}
                  className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-800 bg-slate-950 text-slate-100"
                />
                <button
                  onClick={handleAddTempSubGoal}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-orange-500 text-slate-950"
                >
                  Add Milestone
                </button>
              </div>

              <div className="space-y-2 max-h-[140px] overflow-y-auto">
                {tempSubGoals.map((sg, sgIdx) => (
                  <div key={sgIdx} className="p-2 rounded bg-slate-900/60 border border-slate-850 text-xs">
                    <div className="font-bold text-slate-200 flex justify-between items-center">
                      <span>{sgIdx + 1}. {sg.title}</span>
                      <button 
                        onClick={() => setTempSubGoals(tempSubGoals.filter((_, i) => i !== sgIdx))}
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    {/* Tiny checklist adder */}
                    <form onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      const input = form.elements.namedItem("cliTitle") as HTMLInputElement;
                      handleAddTempChecklistItem(sgIdx, input.value);
                      input.value = "";
                    }} className="flex gap-1.5 mt-2">
                      <input
                        name="cliTitle"
                        type="text"
                        placeholder="Add checklist item..."
                        className="flex-1 px-1.5 py-0.5 text-[10px] rounded bg-slate-950 text-slate-300 border border-slate-850"
                      />
                      <button className="px-2 py-0.5 text-[10px] bg-slate-800 text-slate-300 rounded">
                        Add
                      </button>
                    </form>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {sg.checklist.map((item, itemIdx) => (
                        <span key={itemIdx} className="px-1.5 py-0.5 rounded bg-slate-950 text-[9px] text-slate-400">
                          ☐ {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handleCreateGoal}
          className="w-full py-2.5 text-xs font-bold rounded-xl bg-orange-500 text-slate-950 hover:bg-orange-400 transition-all uppercase tracking-wider flex items-center justify-center gap-2"
        >
          <Award className="w-4 h-4" /> Create and Sync Goal Structure
        </button>
      </div>

      {/* Goal List section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode("ACTIVE")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg border uppercase tracking-wider transition-all ${
                viewMode === "ACTIVE" 
                  ? "bg-orange-500/20 text-orange-400 border-orange-500/30" 
                  : "bg-transparent text-slate-500 border-transparent hover:text-slate-300"
              }`}
            >
              Active Sprints ({goals.filter(g => g.status !== "ARCHIVED").length})
            </button>
            <button
              onClick={() => setViewMode("ARCHIVED")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg border uppercase tracking-wider transition-all ${
                viewMode === "ARCHIVED" 
                  ? "bg-orange-500/20 text-orange-400 border-orange-500/30" 
                  : "bg-transparent text-slate-500 border-transparent hover:text-slate-300"
              }`}
            >
              Archived Archives ({goals.filter(g => g.status === "ARCHIVED").length})
            </button>
          </div>
        </div>

        {filteredGoals.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-slate-800 bg-slate-900/10 text-slate-500 text-sm">
            No goals found inside current selection. Click templates above to load instantly!
          </div>
        ) : (
          <div className="space-y-4">
            {filteredGoals.map((goal, index) => {
              const subGoals = goal.subGoals || [];
              const totalTasks = subGoals.flatMap(sg => sg.checklist).length;
              const completedTasks = subGoals.flatMap(sg => sg.checklist).filter(c => c.completed).length;
              const remainingTasks = totalTasks - completedTasks;

              return (
                <div
                  key={goal.id}
                  className="p-5 rounded-2xl border border-slate-800/80 bg-slate-900/35 backdrop-blur-md relative overflow-hidden"
                >
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-extrabold tracking-widest uppercase ${
                          goal.priority === "URGENT" ? "bg-rose-500/20 text-rose-400" :
                          goal.priority === "HIGH" ? "bg-orange-500/20 text-orange-400" :
                          "bg-slate-800 text-slate-400"
                        }`}>
                          {goal.priority}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase bg-slate-950/60 text-slate-400">
                          {goal.category}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded font-mono bg-indigo-500/10 text-indigo-400">
                          DIFFICULTY: {goal.difficulty || "MEDIUM"}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-slate-100 mt-1">{goal.title}</h4>
                      {goal.description && <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">{goal.description}</p>}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Simple ordering arrows */}
                      <button 
                        onClick={() => handleShiftGoalOrder(index, "UP")}
                        disabled={index === 0}
                        className="p-1 rounded bg-slate-950 text-slate-500 hover:text-orange-500 disabled:opacity-30"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleShiftGoalOrder(index, "DOWN")}
                        disabled={index === goals.length - 1}
                        className="p-1 rounded bg-slate-950 text-slate-500 hover:text-orange-500 disabled:opacity-30"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteGoal(goal.id)}
                        className="p-1.5 rounded-lg bg-slate-950 hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Goal custom metrics & custom fields */}
                  {((goal.customFields && goal.customFields.length > 0) || goal.tags) && (
                    <div className="flex flex-wrap gap-2 mt-3 items-center">
                      {goal.customFields?.map((f, i) => (
                        <span key={i} className="px-2 py-0.5 text-[9px] font-semibold uppercase rounded bg-slate-800 text-slate-300">
                          {f.name}: {f.value}
                        </span>
                      ))}
                      {goal.tags?.map((t, i) => (
                        <span key={i} className="px-1.5 py-0.5 text-[9px] font-semibold text-slate-500">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Goal progress section */}
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4 items-center bg-slate-950/40 p-3.5 rounded-xl border border-slate-850">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Overall Progress</span>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-orange-500 transition-all duration-300" style={{ width: `${goal.progress}%` }} />
                        </div>
                        <span className="text-xs font-bold text-slate-200">{goal.progress}%</span>
                      </div>
                    </div>

                    <div className="text-center">
                      <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Tasks Done / Total</span>
                      <span className="text-sm font-black text-slate-200">{completedTasks} / {totalTasks}</span>
                    </div>

                    <div className="text-center">
                      <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Rewards</span>
                      <span className="text-xs font-bold text-emerald-400 flex items-center justify-center gap-1">
                        <Coins className="w-3.5 h-3.5 text-amber-500" /> +{goal.points} PTS / +{goal.xp} XP
                      </span>
                    </div>

                    <div>
                      {goal.status !== "ARCHIVED" ? (
                        <button
                          onClick={() => handleMarkGoalCompleted(goal)}
                          disabled={goal.progress < 100}
                          className="w-full py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all disabled:opacity-40 disabled:hover:bg-slate-800 bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                        >
                          <ShieldCheck className="w-4 h-4" /> ✓ Goal Completed
                        </button>
                      ) : (
                        <div className="text-center text-xs font-bold text-slate-500 uppercase">
                          ✓ Completed & Archived
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Sub-goals checklist rendering */}
                  {subGoals.length > 0 && (
                    <div className="mt-5 space-y-3.5">
                      <span className="text-xs font-extrabold text-slate-300 block uppercase tracking-wider">Sprint Milestones & Checklist Items</span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {subGoals.map((sg) => (
                          <div key={sg.id} className="p-3 rounded-xl border border-slate-800 bg-slate-950/20">
                            <h5 className="text-xs font-extrabold text-slate-200 border-b border-slate-850 pb-1.5 mb-2 flex items-center gap-1.5">
                              <Star className={`w-3 h-3 ${sg.completed ? "text-amber-400 fill-amber-400" : "text-slate-500"}`} />
                              {sg.title}
                            </h5>
                            <div className="space-y-1.5">
                              {sg.checklist.map((item) => (
                                <button
                                  key={item.id}
                                  onClick={() => handleToggleChecklist(goal.id, sg.id, item.id)}
                                  className="w-full flex items-start gap-2 text-left text-xs transition-all hover:text-slate-200 text-slate-400 group"
                                >
                                  <span className={`p-0.5 rounded border transition-all ${
                                    item.completed 
                                      ? "bg-orange-500/20 text-orange-400 border-orange-500/50" 
                                      : "bg-transparent text-slate-600 border-slate-700 group-hover:border-slate-500"
                                  }`}>
                                    <Check className={`w-2.5 h-2.5 ${item.completed ? "opacity-100" : "opacity-0"}`} />
                                  </span>
                                  <span className={item.completed ? "line-through text-slate-500" : "text-slate-300"}>
                                    {item.title}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
