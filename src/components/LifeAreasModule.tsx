import React, { useState } from "react";
import { Plus, Trash2, Edit, Save, Archive, Merge, Copy, FolderPlus, Layers, Cpu, Dumbbell, BookOpen, Heart, Landmark } from "lucide-react";
import { PPOSDatabase, LifeArea } from "../types";

interface LifeAreasModuleProps {
  db: PPOSDatabase;
  onUpdateDb: (updatedDb: PPOSDatabase) => void;
}

export default function LifeAreasModule({ db, onUpdateDb }: LifeAreasModuleProps) {
  const [newAreaName, setNewAreaName] = useState("");
  const [newAreaColor, setNewAreaColor] = useState("indigo");
  const [newAreaIcon, setNewAreaIcon] = useState("Cpu");
  
  const [editingAreaId, setEditingAreaId] = useState<string | null>(null);
  const [editingAreaName, setEditingAreaName] = useState("");
  const [editingAreaColor, setEditingAreaColor] = useState("");
  const [editingAreaIcon, setEditingAreaIcon] = useState("");

  const [mergeSourceId, setMergeSourceId] = useState("");
  const [mergeTargetId, setMergeTargetId] = useState("");

  const colorPresets = [
    { value: "indigo", label: "Indigo", classes: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20" },
    { value: "rose", label: "Rose", classes: "text-rose-400 bg-rose-500/10 border-rose-500/20" },
    { value: "amber", label: "Amber", classes: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
    { value: "emerald", label: "Emerald", classes: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
    { value: "cyan", label: "Cyan", classes: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20" },
    { value: "fuchsia", label: "Fuchsia", classes: "text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20" },
    { value: "orange", label: "Orange", classes: "text-orange-400 bg-orange-500/10 border-orange-500/20" }
  ];

  const iconOptions = [
    { name: "Cpu", icon: Cpu },
    { name: "Dumbbell", icon: Dumbbell },
    { name: "BookOpen", icon: BookOpen },
    { name: "Heart", icon: Heart },
    { name: "Landmark", icon: Landmark }
  ];

  const lifeAreas = db.lifeAreas || [];

  const handleCreateArea = () => {
    if (!newAreaName.trim()) return;
    const colorPreset = colorPresets.find(c => c.value === newAreaColor) || colorPresets[0];
    const newArea: LifeArea = {
      id: "area-" + Date.now(),
      name: newAreaName,
      color: colorPreset.classes,
      icon: newAreaIcon,
      status: "ACTIVE"
    };

    onUpdateDb({
      ...db,
      lifeAreas: [...lifeAreas, newArea]
    });
    setNewAreaName("");
  };

  const handleStartEdit = (area: LifeArea) => {
    setEditingAreaId(area.id);
    setEditingAreaName(area.name);
    // Extract base color if possible
    const match = colorPresets.find(c => area.color.includes(c.value));
    setEditingAreaColor(match ? match.value : "indigo");
    setEditingAreaIcon(area.icon || "Cpu");
  };

  const handleSaveEdit = () => {
    if (!editingAreaId || !editingAreaName.trim()) return;
    const colorPreset = colorPresets.find(c => c.value === editingAreaColor) || colorPresets[0];
    
    onUpdateDb({
      ...db,
      lifeAreas: lifeAreas.map(a => 
        a.id === editingAreaId 
          ? { ...a, name: editingAreaName, color: colorPreset.classes, icon: editingAreaIcon } 
          : a
      )
    });

    setEditingAreaId(null);
  };

  const handleToggleArchiveArea = (areaId: string) => {
    onUpdateDb({
      ...db,
      lifeAreas: lifeAreas.map(a => 
        a.id === areaId 
          ? { ...a, status: a.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE" } 
          : a
      )
    });
  };

  const handleDeleteArea = (areaId: string) => {
    onUpdateDb({
      ...db,
      lifeAreas: lifeAreas.filter(a => a.id !== areaId)
    });
  };

  const handleDuplicateArea = (area: LifeArea) => {
    const duplicated: LifeArea = {
      ...area,
      id: "area-" + Date.now(),
      name: `${area.name} (Copy)`
    };

    onUpdateDb({
      ...db,
      lifeAreas: [...lifeAreas, duplicated]
    });
  };

  const handleMergeAreas = () => {
    if (!mergeSourceId || !mergeTargetId || mergeSourceId === mergeTargetId) return;

    // Relink tasks, goals, habits, workouts from source to target
    const updatedTasks = db.tasks.map(t => t.lifeAreaId === mergeSourceId ? { ...t, lifeAreaId: mergeTargetId } : t);
    const updatedGoals = db.goals.map(g => {
      if (g.lifeAreaIds?.includes(mergeSourceId)) {
        const filtered = g.lifeAreaIds.filter(id => id !== mergeSourceId);
        if (!filtered.includes(mergeTargetId)) {
          filtered.push(mergeTargetId);
        }
        return { ...g, lifeAreaIds: filtered };
      }
      return g;
    });
    const updatedHabits = db.habits.map(h => h.lifeAreaId === mergeSourceId ? { ...h, lifeAreaId: mergeTargetId } : h);
    const updatedWorkouts = db.workoutLogs.map(w => w.lifeAreaId === mergeSourceId ? { ...w, lifeAreaId: mergeTargetId } : w);

    // Filter out source area
    const updatedAreas = lifeAreas.filter(a => a.id !== mergeSourceId);

    onUpdateDb({
      ...db,
      tasks: updatedTasks,
      goals: updatedGoals,
      habits: updatedHabits,
      workoutLogs: updatedWorkouts,
      lifeAreas: updatedAreas
    });

    setMergeSourceId("");
    setMergeTargetId("");
    alert("🚀 Successfully merged life areas! All attached resources have been consolidated.");
  };

  // Helper to count attached elements
  const getAttachedCount = (areaId: string) => {
    let count = 0;
    count += db.tasks?.filter(t => t.lifeAreaId === areaId).length || 0;
    count += db.goals?.filter(g => g.lifeAreaIds?.includes(areaId)).length || 0;
    count += db.habits?.filter(h => h.lifeAreaId === areaId).length || 0;
    return count;
  };

  return (
    <div className="space-y-6">
      {/* Dynamic Creation Grid */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md">
        <h3 className="text-sm font-extrabold text-orange-500 uppercase tracking-widest mb-4 flex items-center gap-2">
          <FolderPlus className="w-4 h-4" /> Create Life Area
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">Area Name</label>
            <input
              type="text"
              placeholder="e.g. AI Engineering, SaaS"
              value={newAreaName}
              onChange={(e) => setNewAreaName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none focus:border-orange-500/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">Color Palette</label>
            <select
              value={newAreaColor}
              onChange={(e) => setNewAreaColor(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none focus:border-orange-500/50"
            >
              {colorPresets.map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">Icon Symbol</label>
            <select
              value={newAreaIcon}
              onChange={(e) => setNewAreaIcon(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none focus:border-orange-500/50"
            >
              {iconOptions.map(i => (
                <option key={i.name} value={i.name}>{i.name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleCreateArea}
            className="w-full px-4 py-2 text-xs font-semibold rounded-lg bg-orange-500 text-slate-950 hover:bg-orange-400 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Life Area
          </button>
        </div>
      </div>

      {/* Grid of existing Life Areas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {lifeAreas.map((area) => {
          const isEditing = editingAreaId === area.id;
          const attachedCount = getAttachedCount(area.id);
          
          return (
            <div
              key={area.id}
              className={`p-4 rounded-xl border relative transition-all duration-300 bg-slate-900/30 backdrop-blur-sm ${area.color}`}
            >
              {isEditing ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={editingAreaName}
                    onChange={(e) => setEditingAreaName(e.target.value)}
                    className="w-full px-2 py-1 text-xs rounded bg-slate-950 text-slate-100 outline-none border border-slate-800"
                  />
                  <div className="flex gap-2">
                    <select
                      value={editingAreaColor}
                      onChange={(e) => setEditingAreaColor(e.target.value)}
                      className="flex-1 px-2 py-1 text-[10px] rounded bg-slate-950 text-slate-100 outline-none border border-slate-800"
                    >
                      {colorPresets.map(c => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                    <select
                      value={editingAreaIcon}
                      onChange={(e) => setEditingAreaIcon(e.target.value)}
                      className="flex-1 px-2 py-1 text-[10px] rounded bg-slate-950 text-slate-100 outline-none border border-slate-800"
                    >
                      {iconOptions.map(i => (
                        <option key={i.name} value={i.name}>{i.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-1 justify-end">
                    <button
                      onClick={handleSaveEdit}
                      className="px-2 py-1 text-[10px] font-bold uppercase rounded bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-all flex items-center gap-1"
                    >
                      <Save className="w-3 h-3" /> Save
                    </button>
                    <button
                      onClick={() => setEditingAreaId(null)}
                      className="px-2 py-1 text-[10px] font-bold uppercase rounded bg-slate-800 text-slate-400 hover:bg-slate-700 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <span className="p-1 rounded bg-slate-950/50">
                        {(() => {
                          const IconComp = iconOptions.find(i => i.name === area.icon)?.icon || Cpu;
                          return <IconComp className="w-4 h-4" />;
                        })()}
                      </span>
                      <h4 className="text-sm font-bold tracking-tight text-slate-100">{area.name}</h4>
                    </div>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-950/60 uppercase text-slate-400">
                      {area.status}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 mt-2 font-medium">
                    {attachedCount} connected items (tasks, goals, habits)
                  </p>

                  <div className="flex gap-2 mt-4 justify-end">
                    <button
                      onClick={() => handleStartEdit(area)}
                      className="p-1 rounded hover:bg-slate-950/40 text-slate-400 hover:text-orange-400 transition-all"
                      title="Edit Area"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDuplicateArea(area)}
                      className="p-1 rounded hover:bg-slate-950/40 text-slate-400 hover:text-blue-400 transition-all"
                      title="Duplicate Area"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleToggleArchiveArea(area.id)}
                      className="p-1 rounded hover:bg-slate-950/40 text-slate-400 hover:text-amber-400 transition-all"
                      title={area.status === "ACTIVE" ? "Archive Area" : "Unarchive Area"}
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteArea(area.id)}
                      className="p-1 rounded hover:bg-slate-950/40 text-slate-400 hover:text-rose-400 transition-all"
                      title="Delete Area"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Merge Life Areas Control Panel */}
      {lifeAreas.length >= 2 && (
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md">
          <h3 className="text-sm font-extrabold text-orange-500 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Merge className="w-4 h-4" /> Merge Life Areas (Consolidation Engine)
          </h3>
          <p className="text-xs text-slate-400 mb-4 leading-relaxed">
            Consolidate your environment. Merging will re-route all tasks, habits, and goals from the source area into the target area, then delete the source area safely.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-medium">Source Area (to remove)</label>
              <select
                value={mergeSourceId}
                onChange={(e) => setMergeSourceId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none focus:border-orange-500/50"
              >
                <option value="">-- Choose Source Area --</option>
                {lifeAreas.map(a => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-medium">Target Area (to absorb)</label>
              <select
                value={mergeTargetId}
                onChange={(e) => setMergeTargetId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none focus:border-orange-500/50"
              >
                <option value="">-- Choose Target Area --</option>
                {lifeAreas.map(a => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>

            <button
              onClick={handleMergeAreas}
              disabled={!mergeSourceId || !mergeTargetId || mergeSourceId === mergeTargetId}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-orange-500 text-slate-950 hover:bg-orange-400 transition-all disabled:opacity-30 disabled:hover:bg-orange-500 flex items-center justify-center gap-2"
            >
              <Merge className="w-4 h-4" /> Run Consolidation Merge
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
