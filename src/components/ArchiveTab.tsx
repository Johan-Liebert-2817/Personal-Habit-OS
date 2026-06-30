import React, { useState } from "react";
import { 
  Search, Archive, RotateCcw, Check, Clock, Trash2, Award, Folder, BookOpen, Dumbbell, FileText, Zap, ShieldAlert, CheckSquare 
} from "lucide-react";
import { PPOSDatabase } from "../types";

interface ArchiveTabProps {
  db: PPOSDatabase;
  onUpdateDb: (updatedDb: PPOSDatabase) => void;
}

export default function ArchiveTab({ db, onUpdateDb }: ArchiveTabProps) {
  const [query, setQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("ALL");

  const tasks = db.tasks || [];
  const goals = db.goals || [];
  const projects = db.projects || [];
  const journal = db.journalEntries || [];
  const deepWork = db.deepWorkSessions || [];
  const workouts = db.workoutLogs || [];
  const universal = db.universalObjects || [];

  // Compile all searchable database items
  const allItems: any[] = [];

  tasks.forEach(t => {
    allItems.push({
      id: `task-${t.id}`,
      originalId: t.id,
      title: t.title,
      description: t.description || "",
      type: "TASK",
      status: t.status,
      date: t.dueDate || t.createdAt.split("T")[0],
      meta: `Priority: ${t.priority} | Tags: ${t.tags.join(", ")}`,
      icon: CheckSquare,
      color: "text-orange-400",
      isArchived: t.status === "ARCHIVED" || t.status === "COMPLETED"
    });
  });

  goals.forEach(g => {
    allItems.push({
      id: `goal-${g.id}`,
      originalId: g.id,
      title: g.title,
      description: g.description || "",
      type: "GOAL",
      status: g.status,
      date: g.targetDate,
      meta: `Category: ${g.category} | Progress: ${g.progress}%`,
      icon: Award,
      color: "text-amber-500",
      isArchived: g.status === "ARCHIVED" || g.status === "ACHIEVED"
    });
  });

  projects.forEach(p => {
    allItems.push({
      id: `proj-${p.id}`,
      originalId: p.id,
      title: p.name,
      description: p.description || "",
      type: "PROJECT",
      status: p.status,
      date: p.targetDate || "Active",
      meta: `Status: ${p.status}`,
      icon: Folder,
      color: "text-blue-400",
      isArchived: p.status === "ARCHIVED" || p.status === "COMPLETED"
    });
  });

  journal.forEach(j => {
    allItems.push({
      id: `journ-${j.id}`,
      originalId: j.id,
      title: j.title,
      description: Object.values(j.answers).join(" | "),
      type: "JOURNAL",
      status: "COMPLETED",
      date: j.date,
      meta: `Template: ${j.templateId}`,
      icon: FileText,
      color: "text-pink-400",
      isArchived: true
    });
  });

  deepWork.forEach(d => {
    allItems.push({
      id: `dw-${d.id}`,
      originalId: d.id,
      title: `${d.category} Deep Focus Block`,
      description: d.notes || "",
      type: "DEEP_WORK",
      status: "COMPLETED",
      date: d.date,
      meta: `Duration: ${d.duration}m | Score: ${d.productivityScore}/10 | Distractions: ${d.distractions}`,
      icon: Clock,
      color: "text-teal-400",
      isArchived: true
    });
  });

  workouts.forEach(w => {
    allItems.push({
      id: `workout-${w.id}`,
      originalId: w.id,
      title: w.title,
      description: w.notes || "",
      type: "WORKOUT",
      status: "COMPLETED",
      date: w.date,
      meta: `Type: ${w.type} | Duration: ${w.duration}m | Calories: ${w.caloriesBurned || 0} kcal`,
      icon: Dumbbell,
      color: "text-rose-400",
      isArchived: true
    });
  });

  universal.forEach(u => {
    allItems.push({
      id: `uo-${u.id}`,
      originalId: u.id,
      title: u.title,
      description: u.description || "",
      type: u.type,
      status: u.status,
      date: u.dueDate || u.createdAt.split("T")[0],
      meta: `Universal Object | Priority: ${u.priority} | Tags: ${u.tags.join(", ")}`,
      icon: Zap,
      color: "text-purple-400",
      isArchived: u.status === "ARCHIVED" || u.status === "COMPLETED" || u.status === "ACHIEVED"
    });
  });

  // Filter based on searches
  const filteredItems = allItems.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(query.toLowerCase()) || 
                          item.description.toLowerCase().includes(query.toLowerCase()) ||
                          item.meta.toLowerCase().includes(query.toLowerCase());
    const matchesType = selectedType === "ALL" || item.type === selectedType;
    return matchesSearch && matchesType;
  });

  const handleRestore = (item: any) => {
    // Check type and restore to active
    if (item.type === "TASK") {
      const updatedTasks = tasks.map(t => t.id === item.originalId ? { ...t, status: "IN_PROGRESS" as const } : t);
      onUpdateDb({ ...db, tasks: updatedTasks });
    } else if (item.type === "GOAL") {
      const updatedGoals = goals.map(g => g.id === item.originalId ? { ...g, status: "IN_PROGRESS" as const, progress: 50 } : g);
      onUpdateDb({ ...db, goals: updatedGoals });
    } else if (item.type === "PROJECT") {
      const updatedProjects = projects.map(p => p.id === item.originalId ? { ...p, status: "ACTIVE" as const } : p);
      onUpdateDb({ ...db, projects: updatedProjects });
    } else if (item.id.startsWith("uo-")) {
      const updatedUo = universal.map(u => u.id === item.originalId ? { ...u, status: "IN_PROGRESS" as const } : u);
      onUpdateDb({ ...db, universalObjects: updatedUo });
    }
    alert(`Restored ${item.title} to active stream.`);
  };

  const handleDeletePermanently = (item: any) => {
    if (!window.confirm(`Are you absolutely sure you want to permanently delete: "${item.title}"? This cannot be undone.`)) {
      return;
    }

    if (item.type === "TASK") {
      onUpdateDb({ ...db, tasks: tasks.filter(t => t.id !== item.originalId) });
    } else if (item.type === "GOAL") {
      onUpdateDb({ ...db, goals: goals.filter(g => g.id !== item.originalId) });
    } else if (item.type === "PROJECT") {
      onUpdateDb({ ...db, projects: projects.filter(p => p.id !== item.originalId) });
    } else if (item.type === "JOURNAL") {
      onUpdateDb({ ...db, journalEntries: journal.filter(j => j.id !== item.originalId) });
    } else if (item.type === "DEEP_WORK") {
      onUpdateDb({ ...db, deepWorkSessions: deepWork.filter(d => d.id !== item.originalId) });
    } else if (item.type === "WORKOUT") {
      onUpdateDb({ ...db, workoutLogs: workouts.filter(w => w.id !== item.originalId) });
    } else if (item.id.startsWith("uo-")) {
      onUpdateDb({ ...db, universalObjects: universal.filter(u => u.id !== item.originalId) });
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Bar & Filters */}
      <div className="flex flex-col sm:flex-row items-center gap-3 p-4 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text"
            placeholder="Search entire ledger (tasks, goals, journals, deep work, workouts)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-[#151D35] border border-white/5 rounded-xl outline-none text-white placeholder-gray-500 focus:border-orange-500/50"
          />
        </div>

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="w-full sm:w-44 px-2.5 py-2 text-xs bg-[#151D35] border border-white/5 rounded-xl outline-none text-gray-300 font-bold"
        >
          <option value="ALL">All Categories</option>
          <option value="TASK">Tasks</option>
          <option value="GOAL">Goals</option>
          <option value="PROJECT">Projects</option>
          <option value="JOURNAL">Journal Entries</option>
          <option value="DEEP_WORK">Deep Work</option>
          <option value="WORKOUT">Workouts</option>
        </select>
      </div>

      {/* Results Workspace */}
      <div className="p-5 rounded-2xl border border-[#1C2541] bg-[#0F1424] space-y-4">
        <div className="flex justify-between items-center border-b border-[#1C2541] pb-3">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <Archive className="w-4 h-4 text-orange-400" /> Historical Vault Ledger ({filteredItems.length} records)
          </span>
          <span className="text-[10px] font-mono text-gray-500 font-bold uppercase tracking-widest">
            DURABLE CLOUD SYNC STATE ACTIVE
          </span>
        </div>

        <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-gray-500 italic text-sm">
              No matching archival or completed records found. Try modifying your search query.
            </div>
          ) : (
            filteredItems.map(item => {
              const ItemIcon = item.icon;
              return (
                <div 
                  key={item.id} 
                  className="p-4 bg-white/5 border border-white/5 hover:border-white/10 rounded-xl flex items-start justify-between gap-4 transition-all"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={`p-2 rounded-lg bg-[#151D35] shrink-0 ${item.color}`}>
                      <ItemIcon className="w-4.5 h-4.5" />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-white truncate">{item.title}</span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#151D35] text-gray-400 font-mono border border-white/5 uppercase">
                          {item.type}
                        </span>
                        <span className="text-[9px] text-gray-500">{item.date}</span>
                      </div>
                      {item.description && (
                        <p className="text-[11px] text-gray-400 leading-relaxed line-clamp-2">{item.description}</p>
                      )}
                      <p className="text-[10px] text-gray-500 font-mono">{item.meta}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {/* Only show restore button for restorable types */}
                    {(item.type === "TASK" || item.type === "GOAL" || item.type === "PROJECT" || item.id.startsWith("uo-")) && (
                      <button 
                        onClick={() => handleRestore(item)}
                        className="px-2.5 py-1 bg-white/5 hover:bg-orange-500/20 text-slate-300 hover:text-orange-400 border border-white/5 hover:border-orange-500/30 text-[10px] font-bold rounded-lg transition-all flex items-center gap-1"
                        title="Restore to active view"
                      >
                        <RotateCcw className="w-3 h-3" /> Restore
                      </button>
                    )}
                    <button 
                      onClick={() => handleDeletePermanently(item)}
                      className="p-1.5 rounded-lg bg-slate-950 hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 transition-all border border-transparent"
                      title="Delete permanently"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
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
