import React, { useState } from "react";
import { 
  Plus, Trash2, Folder, CheckSquare, Award, Clock, FileText, Dumbbell, BookOpen, Layers, Zap,
  Search, ChevronDown, ChevronRight, Coins, RefreshCw, Calendar, ArrowUpRight, Shield, Sparkles, Check, RotateCcw
} from "lucide-react";
import { PPOSDatabase, UniversalObject } from "../types";

interface UniversalObjectsModuleProps {
  db: PPOSDatabase;
  onUpdateDb: (updatedDb: PPOSDatabase) => void;
}

export default function UniversalObjectsModule({ db, onUpdateDb }: UniversalObjectsModuleProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("ALL");
  const [filterStatus, setFilterStatus] = useState<string>("ACTIVE");
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({ "uo-1": true, "uo-2": true });

  // Creation Form states
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedParentId, setSelectedParentId] = useState<string>("");
  const [objType, setObjType] = useState<UniversalObject["type"]>("TASK");
  const [objTitle, setObjTitle] = useState("");
  const [objDesc, setObjDesc] = useState("");
  const [objPriority, setObjPriority] = useState<UniversalObject["priority"]>("MEDIUM");
  const [objPoints, setObjPoints] = useState(40);
  const [objXp, setObjXp] = useState(40);
  const [objCoins, setObjCoins] = useState(10);
  const [objTags, setObjTags] = useState("");
  const [objDueDate, setObjDueDate] = useState("");

  const objects = db.universalObjects || [];

  const handleToggleExpand = (id: string) => {
    setExpandedNodes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreateObject = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!objTitle.trim()) return;

    const newObj: UniversalObject = {
      id: "uo-" + Date.now(),
      type: objType,
      title: objTitle,
      description: objDesc || undefined,
      parentId: selectedParentId || undefined,
      points: objPoints,
      xp: objXp,
      coins: objCoins,
      tags: objTags.split(",").map(t => t.trim()).filter(Boolean),
      priority: objPriority,
      status: objType === "HABIT" || objType === "BOOK" ? "IN_PROGRESS" : "TODO",
      progress: objType === "GOAL" || objType === "PROJECT" || objType === "BOOK" ? 0 : undefined,
      streak: objType === "HABIT" ? 0 : undefined,
      dueDate: objDueDate || undefined,
      createdAt: new Date().toISOString()
    };

    const updatedObjects = [...objects, newObj];
    onUpdateDb({
      ...db,
      universalObjects: updatedObjects
    });

    // Reset Form
    setObjTitle("");
    setObjDesc("");
    setObjTags("");
    setObjDueDate("");
    setSelectedParentId("");
    setShowCreateForm(false);
  };

  const handleQuickTemplate = (tplName: string) => {
    let tplObjects: UniversalObject[] = [];
    const timestamp = Date.now();

    if (tplName === "morning_routine") {
      const parentId = `uo-tpl-morning-${timestamp}`;
      tplObjects = [
        {
          id: parentId,
          type: "GOAL",
          title: "Optimize Morning Routine",
          description: "Establish cognitive baseline, cortisol management, and priority setup.",
          points: 150,
          xp: 150,
          coins: 30,
          tags: ["Routine", "Efficiency"],
          priority: "HIGH",
          status: "IN_PROGRESS",
          progress: 0,
          createdAt: new Date().toISOString()
        },
        {
          id: `uo-sub-1-${timestamp}`,
          type: "HABIT",
          title: "Diaphragmatic Breathing (10m)",
          description: "Regulate nervous system tone.",
          points: 20,
          xp: 20,
          coins: 5,
          parentId,
          tags: ["Health", "Morning"],
          priority: "MEDIUM",
          status: "IN_PROGRESS",
          streak: 0,
          createdAt: new Date().toISOString()
        },
        {
          id: `uo-sub-2-${timestamp}`,
          type: "TASK",
          title: "Hydrate & Sunlight exposure",
          description: "Drink 500ml water and view sun for 10 minutes to sync circadian cycles.",
          points: 30,
          xp: 30,
          coins: 5,
          parentId,
          tags: ["Health", "Biohacking"],
          priority: "MEDIUM",
          status: "TODO",
          createdAt: new Date().toISOString()
        },
        {
          id: `uo-sub-3-${timestamp}`,
          type: "TASK",
          title: "Morning Journal Prep",
          description: "Write top 1 target focus and 3 gratitudes.",
          points: 30,
          xp: 30,
          coins: 5,
          parentId,
          tags: ["Mindset", "Journal"],
          priority: "MEDIUM",
          status: "TODO",
          createdAt: new Date().toISOString()
        }
      ];
    } else if (tplName === "coding_sprint") {
      const parentId = `uo-tpl-sprint-${timestamp}`;
      tplObjects = [
        {
          id: parentId,
          type: "PROJECT",
          title: "Fast API Dev Sprint",
          description: "Develop, secure, test, and deploy key backend microservices.",
          points: 250,
          xp: 250,
          coins: 50,
          tags: ["SaaS", "Coding"],
          priority: "HIGH",
          status: "IN_PROGRESS",
          progress: 0,
          createdAt: new Date().toISOString()
        },
        {
          id: `uo-sprint-sub1-${timestamp}`,
          type: "TASK",
          title: "Secure Router Middlewares",
          description: "Protect admin routes against unauthenticated tokens.",
          points: 60,
          xp: 60,
          coins: 15,
          parentId,
          tags: ["Security", "Vulnerability"],
          priority: "HIGH",
          status: "TODO",
          createdAt: new Date().toISOString()
        },
        {
          id: `uo-sprint-sub2-${timestamp}`,
          type: "TASK",
          title: "Benchmark DB Latency profiles",
          description: "Simulate 5k requests on key select statements.",
          points: 80,
          xp: 80,
          coins: 20,
          parentId,
          tags: ["Database", "Optimization"],
          priority: "MEDIUM",
          status: "TODO",
          createdAt: new Date().toISOString()
        }
      ];
    } else if (tplName === "book_reading") {
      tplObjects = [
        {
          id: `uo-book-${timestamp}`,
          type: "BOOK",
          title: "Deep Work (Cal Newport)",
          description: "Mastering distraction-free cognitive focus in a shallow world.",
          points: 120,
          xp: 120,
          coins: 25,
          tags: ["Productivity", "DeepWork"],
          priority: "MEDIUM",
          status: "IN_PROGRESS",
          progress: 10,
          createdAt: new Date().toISOString()
        }
      ];
    }

    onUpdateDb({
      ...db,
      universalObjects: [...objects, ...tplObjects]
    });
  };

  const handleUpdateStatus = (id: string, nextStatus: UniversalObject["status"]) => {
    const updated = objects.map(o => {
      if (o.id !== id) return o;
      
      const isCompleted = nextStatus === "COMPLETED" || nextStatus === "ACHIEVED";
      
      // Trigger Point / XP award immediately!
      if (isCompleted && o.status !== "COMPLETED" && o.status !== "ACHIEVED") {
        const points = o.points || 40;
        const xp = o.xp || 40;
        const coins = o.coins || 10;
        
        // Update database level scores
        setTimeout(() => {
          onUpdateDb({
            ...db,
            pointsTotal: (db.pointsTotal || 0) + points,
            xpTotal: (db.xpTotal || 0) + xp,
            coinsTotal: (db.coinsTotal || 0) + coins,
            history: [
              ...(db.history || []),
              {
                id: `hist-uo-${Date.now()}`,
                title: `Completed: ${o.title}`,
                type: "TASK" as const,
                date: new Date().toISOString().split('T')[0],
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                pointsEarned: points,
                xpEarned: xp,
                coinsEarned: coins,
                notes: `Completed Universal Object of type: ${o.type}`
              }
            ]
          });
        }, 10);
      }

      return {
        ...o,
        status: nextStatus,
        completedAt: isCompleted ? new Date().toISOString() : undefined,
        progress: isCompleted ? 100 : o.progress
      };
    });

    onUpdateDb({ ...db, universalObjects: updated });
  };

  const handleAdjustProgress = (id: string, change: number) => {
    const updated = objects.map(o => {
      if (o.id !== id) return o;
      const currentVal = o.progress || 0;
      const nextVal = Math.min(Math.max(currentVal + change, 0), 100);
      
      let nextStatus = o.status;
      if (nextVal === 100) {
        nextStatus = o.type === "GOAL" ? "ACHIEVED" : "COMPLETED";
      }

      return {
        ...o,
        progress: nextVal,
        status: nextStatus
      };
    });
    onUpdateDb({ ...db, universalObjects: updated });
  };

  const handleTriggerHabit = (id: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const updated = objects.map(o => {
      if (o.id !== id) return o;
      const alreadyDone = o.lastCompleted === todayStr;
      const newStreak = alreadyDone ? Math.max(0, (o.streak || 1) - 1) : (o.streak || 0) + 1;
      
      if (!alreadyDone) {
        // Award points
        const points = o.points || 20;
        const xp = o.xp || 20;
        const coins = o.coins || 5;

        setTimeout(() => {
          onUpdateDb({
            ...db,
            pointsTotal: (db.pointsTotal || 0) + points,
            xpTotal: (db.xpTotal || 0) + xp,
            coinsTotal: (db.coinsTotal || 0) + coins,
            history: [
              ...(db.history || []),
              {
                id: `hist-habit-${Date.now()}`,
                title: `Habit Check-In: ${o.title}`,
                type: "HABIT" as const,
                date: todayStr,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                pointsEarned: points,
                xpEarned: xp,
                coinsEarned: coins
              }
            ]
          });
        }, 10);
      }

      return {
        ...o,
        lastCompleted: alreadyDone ? undefined : todayStr,
        streak: newStreak
      };
    });
    onUpdateDb({ ...db, universalObjects: updated });
  };

  const handleDeleteObject = (id: string) => {
    onUpdateDb({
      ...db,
      universalObjects: objects.filter(o => o.id !== id)
    });
  };

  // Organize objects in a parent-child lookup map
  const roots = objects.filter(o => !o.parentId);
  const childrenMap: Record<string, UniversalObject[]> = {};
  objects.forEach(o => {
    if (o.parentId) {
      if (!childrenMap[o.parentId]) childrenMap[o.parentId] = [];
      childrenMap[o.parentId].push(o);
    }
  });

  // Filter list by searchQuery and type
  const matchesSearch = (o: UniversalObject) => {
    if (searchQuery.trim().length === 0) return true;
    const q = searchQuery.toLowerCase();
    return (
      o.title.toLowerCase().includes(q) ||
      (o.description && o.description.toLowerCase().includes(q)) ||
      o.tags.some(t => t.toLowerCase().includes(q))
    );
  };

  const matchesStatus = (o: UniversalObject) => {
    if (filterStatus === "ALL") return true;
    if (filterStatus === "ACTIVE") return o.status !== "ARCHIVED" && o.status !== "COMPLETED" && o.status !== "ACHIEVED" && o.status !== "ABANDONED";
    if (filterStatus === "COMPLETED") return o.status === "COMPLETED" || o.status === "ACHIEVED";
    return o.status === filterStatus;
  };

  const matchesType = (o: UniversalObject) => {
    if (filterType === "ALL") return true;
    return o.type === filterType;
  };

  // Recursive Tree Node Renderer
  const renderObjectNode = (node: UniversalObject, depth = 0) => {
    const children = childrenMap[node.id] || [];
    const isExpanded = expandedNodes[node.id];
    const hasChildren = children.length > 0;
    
    // Check if this node itself should be hidden based on search (but if children match, we might show parent too)
    const selfMatches = matchesSearch(node) && matchesStatus(node) && matchesType(node);
    
    // For rendering, if we are in search-mode (search query exists), we flattened the view.
    // However, if we are in normal tree mode, we can render recursively.
    if (searchQuery.trim().length > 0 && !selfMatches) {
      // If there's a search, only render if self matches
      return null;
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const habitDoneToday = node.type === "HABIT" && node.lastCompleted === todayStr;

    // Icon assignment
    const IconComponent = 
      node.type === "TASK" ? CheckSquare :
      node.type === "GOAL" ? Award :
      node.type === "PROJECT" ? Folder :
      node.type === "HABIT" ? Zap :
      node.type === "BOOK" ? BookOpen :
      node.type === "WORKOUT" ? Dumbbell :
      node.type === "JOURNAL" ? FileText : Layers;

    const priorityColors = 
      node.priority === "URGENT" ? "text-red-500 bg-red-500/10 border-red-500/20" :
      node.priority === "HIGH" ? "text-orange-500 bg-orange-500/10 border-orange-500/20" :
      node.priority === "MEDIUM" ? "text-amber-500 bg-amber-500/10 border-amber-500/20" :
      "text-slate-400 bg-slate-900/60 border-slate-800";

    return (
      <div key={node.id} className="space-y-2">
        <div 
          className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md hover:border-slate-700 hover:bg-slate-900/60 transition-all gap-3"
          style={{ marginLeft: searchQuery.trim().length > 0 ? 0 : `${depth * 24}px` }}
        >
          {/* Node details */}
          <div className="flex items-start gap-2.5 flex-1 min-w-0">
            {searchQuery.trim().length === 0 && (
              <button 
                onClick={() => handleToggleExpand(node.id)}
                className={`p-1 rounded text-slate-500 hover:text-white hover:bg-slate-800 mt-0.5 ${hasChildren ? "opacity-100" : "opacity-20 cursor-default"}`}
                disabled={!hasChildren}
              >
                {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            )}

            <div className={`p-2 rounded-lg bg-slate-950 text-slate-400 shrink-0 ${node.type === "HABIT" && habitDoneToday ? "text-green-400 bg-green-950/20" : ""}`}>
              <IconComponent className="w-4.5 h-4.5" />
            </div>

            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-100 leading-snug truncate">{node.title}</span>
                <span className={`text-[8px] px-1.5 py-0.2 rounded font-black uppercase tracking-wider ${priorityColors}`}>
                  {node.priority}
                </span>
                <span className="text-[8px] px-1.5 py-0.2 rounded font-mono bg-slate-950 text-slate-500 border border-slate-800 uppercase">
                  {node.type}
                </span>
                {node.tags.map(tag => (
                  <span key={tag} className="text-[9px] text-slate-500">#{tag}</span>
                ))}
              </div>

              {node.description && (
                <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">{node.description}</p>
              )}

              {/* Progress and streak controls */}
              {node.type === "HABIT" ? (
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-[10px] text-orange-400 font-bold flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 fill-orange-500 text-orange-400" /> {node.streak || 0} Day Streak
                  </span>
                  <span className="text-slate-600 font-mono">&bull;</span>
                  <span className="text-[10px] text-slate-500">Last completion: {node.lastCompleted || "Never"}</span>
                </div>
              ) : (node.progress !== undefined) ? (
                <div className="flex items-center gap-3 pt-1">
                  <div className="w-24 h-1.5 bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-orange-500 transition-all" style={{ width: `${node.progress}%` }}></div>
                  </div>
                  <span className="text-[10px] font-bold text-slate-300">{node.progress}% Progress</span>
                  <div className="flex gap-1">
                    <button onClick={() => handleAdjustProgress(node.id, -10)} className="px-1.5 py-0.5 bg-slate-950 hover:bg-slate-800 rounded text-[9px] font-bold text-slate-400">-10%</button>
                    <button onClick={() => handleAdjustProgress(node.id, 10)} className="px-1.5 py-0.5 bg-slate-950 hover:bg-slate-800 rounded text-[9px] font-bold text-slate-400">+10%</button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Node Actions */}
          <div className="flex items-center gap-2 shrink-0 justify-end">
            <div className="flex flex-col text-right pr-2">
              <span className="text-[9px] text-slate-500 uppercase tracking-wider font-extrabold">Scoring Claim</span>
              <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-0.5 justify-end">
                <Coins className="w-3 h-3 text-amber-500" /> +{node.points} PTS
              </span>
            </div>

            <div className="h-6 w-px bg-slate-800"></div>

            {node.type === "HABIT" ? (
              <button 
                onClick={() => handleTriggerHabit(node.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  habitDoneToday 
                    ? "bg-green-500/20 text-green-400 border border-green-500/30" 
                    : "bg-slate-950 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                {habitDoneToday ? "Done Today" : "Log Habit"}
              </button>
            ) : node.status !== "COMPLETED" && node.status !== "ACHIEVED" && node.status !== "ARCHIVED" ? (
              <button 
                onClick={() => handleUpdateStatus(node.id, node.type === "GOAL" ? "ACHIEVED" : "COMPLETED")}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-orange-500 text-slate-950 hover:bg-orange-400 transition-all flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" /> Complete
              </button>
            ) : (
              <button 
                onClick={() => handleUpdateStatus(node.id, "TODO")}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-950 text-slate-500 border border-slate-800 hover:text-slate-300 hover:bg-slate-900 transition-all flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restore
              </button>
            )}

            <button 
              onClick={() => {
                setSelectedParentId(node.id);
                setObjType("TASK");
                setShowCreateForm(true);
              }}
              className="p-1.5 rounded bg-slate-950 text-slate-400 hover:text-orange-400 border border-slate-850 hover:border-orange-500/30 transition-all"
              title="Add nested child"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>

            <button 
              onClick={() => handleDeleteObject(node.id)}
              className="p-1.5 rounded bg-slate-950 text-slate-500 hover:text-red-400 border border-slate-850 hover:border-red-500/30 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Render children recursively */}
        {hasChildren && isExpanded && searchQuery.trim().length === 0 && (
          <div className="space-y-2">
            {children.map(child => renderObjectNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* 1-Click System Templates */}
      <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/30 backdrop-blur-sm">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-orange-500 animate-pulse" /> Fast Scaffold Object Templates
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button 
            onClick={() => handleQuickTemplate("morning_routine")}
            className="p-3 text-left rounded-xl border border-slate-800 bg-slate-950/40 hover:border-orange-500/30 hover:bg-orange-500/5 transition-all space-y-1 group"
          >
            <span className="text-xs font-bold text-slate-200 group-hover:text-orange-400 block">Morning Routine Sprint</span>
            <span className="text-[10px] text-slate-500 block leading-relaxed">Hydration, sunlight, mindset, morning breathing habits.</span>
          </button>
          <button 
            onClick={() => handleQuickTemplate("coding_sprint")}
            className="p-3 text-left rounded-xl border border-slate-800 bg-slate-950/40 hover:border-orange-500/30 hover:bg-orange-500/5 transition-all space-y-1 group"
          >
            <span className="text-xs font-bold text-slate-200 group-hover:text-orange-400 block">Advanced Coding Project</span>
            <span className="text-[10px] text-slate-500 block leading-relaxed">Security routing layers, latency benchmarks, API scaffolding.</span>
          </button>
          <button 
            onClick={() => handleQuickTemplate("book_reading")}
            className="p-3 text-left rounded-xl border border-slate-800 bg-slate-950/40 hover:border-orange-500/30 hover:bg-orange-500/5 transition-all space-y-1 group"
          >
            <span className="text-xs font-bold text-slate-200 group-hover:text-orange-400 block">Socratic Book Tracker</span>
            <span className="text-[10px] text-slate-500 block leading-relaxed">Leitner-styled reading progress metrics on Deep Work.</span>
          </button>
        </div>
      </div>

      {/* Advanced Filter and Control Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl border border-slate-800 bg-slate-900/20">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              placeholder="Full-text query search entire registry..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-xl outline-none text-slate-200 focus:border-orange-500/50 transition-all font-sans"
            />
          </div>

          <select 
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-xl outline-none text-slate-300 font-bold"
          >
            <option value="ALL">All Types</option>
            <option value="TASK">Task objects</option>
            <option value="GOAL">Goal sprint trees</option>
            <option value="PROJECT">Projects</option>
            <option value="HABIT">Daily Habits</option>
            <option value="BOOK">Books</option>
            <option value="WORKOUT">Workouts</option>
          </select>

          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-xl outline-none text-slate-300 font-bold"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active backlog</option>
            <option value="TODO">Todo items</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        <button 
          onClick={() => { setSelectedParentId(""); setShowCreateForm(true); }}
          className="px-4 py-2 bg-orange-500 hover:bg-orange-400 rounded-xl text-slate-950 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all shrink-0 cursor-pointer shadow-lg shadow-orange-500/15"
        >
          <Plus className="w-4 h-4 text-slate-950" /> Add Custom Object
        </button>
      </div>

      {/* Creation Modal Form */}
      {showCreateForm && (
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950/90 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-extrabold text-orange-500 uppercase tracking-widest flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> Instantiate Universal Object Node
            </h3>
            <button 
              onClick={() => setShowCreateForm(false)}
              className="p-1 rounded bg-slate-900 text-slate-400 hover:text-white"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleCreateObject} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Object Node Title</span>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Dockerize local translation proxy"
                  value={objTitle}
                  onChange={(e) => setObjTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-800 rounded-lg outline-none focus:border-orange-500/50"
                />
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Description</span>
                <textarea 
                  placeholder="Explain bounds, inputs, checklist, expected value..."
                  value={objDesc}
                  onChange={(e) => setObjDesc(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-800 rounded-lg outline-none focus:border-orange-500/50 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Object Type</span>
                  <select 
                    value={objType}
                    onChange={(e) => setObjType(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg outline-none"
                  >
                    <option value="TASK">Task (Checkbox)</option>
                    <option value="GOAL">Goal sprint</option>
                    <option value="PROJECT">Project folder</option>
                    <option value="HABIT">Daily Habit</option>
                    <option value="BOOK">Reading Book</option>
                    <option value="WORKOUT">Workout Log</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Priority Rating</span>
                  <select 
                    value={objPriority}
                    onChange={(e) => setObjPriority(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Attach to Parent (Infinite Nesting Hierarchy)</span>
                <select 
                  value={selectedParentId}
                  onChange={(e) => setSelectedParentId(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg outline-none"
                >
                  <option value="">No Parent (Root level node)</option>
                  {objects.map(o => (
                    <option key={o.id} value={o.id}>
                      [{o.type}] {o.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <span className="text-[9px] text-slate-500 uppercase font-bold block">Points Award</span>
                  <input 
                    type="number"
                    value={objPoints}
                    onChange={(e) => setObjPoints(Number(e.target.value))}
                    className="w-full px-2 py-1 text-xs bg-slate-900 border border-slate-800 rounded outline-none"
                  />
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 uppercase font-bold block">XP Award</span>
                  <input 
                    type="number"
                    value={objXp}
                    onChange={(e) => setObjXp(Number(e.target.value))}
                    className="w-full px-2 py-1 text-xs bg-slate-900 border border-slate-800 rounded outline-none"
                  />
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 uppercase font-bold block">Coins Award</span>
                  <input 
                    type="number"
                    value={objCoins}
                    onChange={(e) => setObjCoins(Number(e.target.value))}
                    className="w-full px-2 py-1 text-xs bg-slate-900 border border-slate-800 rounded outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Tags (Comma Sep)</span>
                  <input 
                    type="text"
                    placeholder="AI, RAG, Optimization"
                    value={objTags}
                    onChange={(e) => setObjTags(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg outline-none focus:border-orange-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Target Due Date</span>
                  <input 
                    type="date"
                    value={objDueDate}
                    onChange={(e) => setObjDueDate(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg outline-none focus:border-orange-500/50"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-2.5 bg-orange-500 hover:bg-orange-400 text-slate-950 font-black uppercase text-xs rounded-xl transition-all shadow-md mt-2"
              >
                Instantiate Node
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main registry rendering panel */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/10 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Layers className="w-4 h-4 text-orange-400" /> Active Object Hierarchy Threads
          </h3>
          <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-950/40 px-2 py-1 border border-slate-850 rounded">
            REGISTRY LOG COUNT: {objects.length} OBJECTS
          </span>
        </div>

        <div className="space-y-3.5">
          {roots.length === 0 ? (
            <div className="p-12 text-center text-slate-500 italic text-sm">
              Your universal objects registry is currently clean. Click any quick scaffold template above to boot instantly!
            </div>
          ) : (
            roots.map(root => renderObjectNode(root))
          )}
        </div>
      </div>
    </div>
  );
}
