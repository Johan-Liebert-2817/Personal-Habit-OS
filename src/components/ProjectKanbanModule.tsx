import React, { useState } from "react";
import { Plus, Trash2, Edit, CheckSquare, Layers, AlertCircle, Calendar, Sparkles, FolderArchive } from "lucide-react";
import { PPOSDatabase, Project, Task } from "../types";

interface ProjectKanbanModuleProps {
  db: PPOSDatabase;
  onUpdateDb: (updatedDb: PPOSDatabase) => void;
}

export default function ProjectKanbanModule({ db, onUpdateDb }: ProjectKanbanModuleProps) {
  const [newProjName, setNewProjName] = useState("");
  const [newProjDesc, setNewProjDesc] = useState("");
  const [newProjColor, setNewProjColor] = useState("indigo");
  const [newProjIcon, setNewProjIcon] = useState("Cpu");
  const [newProjTargetDate, setNewProjTargetDate] = useState("");
  const [riskRating, setRiskRating] = useState<"LOW" | "MEDIUM" | "HIGH">("LOW");
  
  // Active viewing project state
  const [selectedProjectId, setSelectedProjectId] = useState<string>("all");

  const projects = db.projects || [];
  const tasks = db.tasks || [];

  const handleCreateProject = () => {
    if (!newProjName.trim()) return;

    const newProject: Project = {
      id: "proj-" + Date.now(),
      name: newProjName,
      description: newProjDesc,
      color: `from-${newProjColor}-500 to-${newProjColor}-600`,
      icon: newProjIcon,
      targetDate: newProjTargetDate || undefined,
      status: "ACTIVE",
      riskRating
    };

    onUpdateDb({
      ...db,
      projects: [...projects, newProject]
    });

    setNewProjName("");
    setNewProjDesc("");
  };

  const handleDeleteProject = (projId: string) => {
    onUpdateDb({
      ...db,
      projects: projects.filter(p => p.id !== projId),
      // Set parent tasks back to global
      tasks: tasks.map(t => t.projectId === projId ? { ...t, projectId: undefined } : t)
    });
  };

  const handleToggleArchiveProject = (projId: string) => {
    onUpdateDb({
      ...db,
      projects: projects.map(p => 
        p.id === projId 
          ? { ...p, status: p.status === "ACTIVE" ? "ARCHIVED" as const : "ACTIVE" as const } 
          : p
      )
    });
  };

  // Status transitions for Kanban drag-and-drop simulated clicking
  const handleTransitionTaskStatus = (taskId: string, newStatus: Task["status"]) => {
    const updatedTasks = tasks.map(t => 
      t.id === taskId 
        ? { ...t, status: newStatus, completedAt: newStatus === "COMPLETED" ? new Date().toISOString() : undefined } 
        : t
    );
    onUpdateDb({ ...db, tasks: updatedTasks });
  };

  const activeProjects = projects.filter(p => p.status === "ACTIVE");
  const filteredTasks = selectedProjectId === "all" 
    ? tasks 
    : tasks.filter(t => t.projectId === selectedProjectId);

  const columns: { id: Task["status"]; title: string; color: string }[] = [
    { id: "TODO", title: "Planned (Backlog)", color: "text-slate-400 bg-slate-900/40" },
    { id: "IN_PROGRESS", title: "Active Sprint", color: "text-amber-400 bg-amber-500/5" },
    { id: "COMPLETED", title: "Completed", color: "text-emerald-400 bg-emerald-500/5" }
  ];

  return (
    <div className="space-y-6">
      {/* Create project dialog */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md">
        <h3 className="text-sm font-extrabold text-orange-500 uppercase tracking-widest mb-4 flex items-center gap-2">
          <Layers className="w-4 h-4" /> Bootstrap New Core Project
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-3 md:col-span-2">
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-medium">Project Name</label>
              <input
                type="text"
                placeholder="e.g. n8n Telegram Broker Harness"
                value={newProjName}
                onChange={(e) => setNewProjName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-medium">Core Scope Statement</label>
              <textarea
                placeholder="Core deliverables, risk factors, dependencies..."
                value={newProjDesc}
                onChange={(e) => setNewProjDesc(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none resize-none"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-medium">Color Brand</label>
                <select
                  value={newProjColor}
                  onChange={(e) => setNewProjColor(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none"
                >
                  <option value="indigo">Indigo</option>
                  <option value="rose">Rose</option>
                  <option value="amber">Amber</option>
                  <option value="emerald">Emerald</option>
                  <option value="sky">Sky</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-medium">Risk Level</label>
                <select
                  value={riskRating}
                  onChange={(e) => setRiskRating(e.target.value as any)}
                  className="w-full px-2 py-1.5 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none"
                >
                  <option value="LOW">Low Risk</option>
                  <option value="MEDIUM">Medium Risk</option>
                  <option value="HIGH">High Threat</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-medium">Target Deadline</label>
              <input
                type="date"
                value={newProjTargetDate}
                onChange={(e) => setNewProjTargetDate(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none"
              />
            </div>

            <button
              onClick={handleCreateProject}
              className="w-full py-2 text-xs font-bold rounded-lg bg-orange-500 text-slate-950 hover:bg-orange-400 transition-all flex items-center justify-center gap-1.5 uppercase"
            >
              <Plus className="w-4 h-4" /> Build Project Hub
            </button>
          </div>
        </div>
      </div>

      {/* Project selector dropdown and meta counts */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-950/40 p-3.5 rounded-xl border border-slate-800/60">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400 uppercase">View Scope:</span>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="px-3 py-1 text-xs rounded-lg bg-slate-900 text-slate-200 border border-slate-800 outline-none"
          >
            <option value="all">Global Workspace (All Tasks)</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name} ({p.status})</option>
            ))}
          </select>
        </div>

        {selectedProjectId !== "all" && (() => {
          const currentProj = projects.find(p => p.id === selectedProjectId);
          if (!currentProj) return null;
          return (
            <div className="flex gap-2 items-center text-xs">
              <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                currentProj.riskRating === "HIGH" ? "bg-rose-500/10 text-rose-400" : "bg-slate-800 text-slate-400"
              }`}>
                RISK THREAT: {currentProj.riskRating || "LOW"}
              </span>
              <button
                onClick={() => handleToggleArchiveProject(currentProj.id)}
                className="px-2 py-1 text-[10px] bg-slate-800 text-slate-300 hover:bg-slate-700 rounded transition-all flex items-center gap-1"
              >
                <FolderArchive className="w-3.5 h-3.5" /> Toggle Archive
              </button>
              <button
                onClick={() => handleDeleteProject(currentProj.id)}
                className="px-2 py-1 text-[10px] bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 rounded transition-all"
              >
                Delete
              </button>
            </div>
          );
        })()}
      </div>

      {/* Kanban Board Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {columns.map(col => {
          const colTasks = filteredTasks.filter(t => t.status === col.id);
          return (
            <div
              key={col.id}
              className={`p-4 rounded-2xl border border-slate-800/80 ${col.color} min-h-[350px] space-y-3.5`}
            >
              <div className="flex justify-between items-center border-b border-slate-800/80 pb-2.5">
                <h4 className="text-xs font-black tracking-widest uppercase text-slate-300">
                  {col.title} ({colTasks.length})
                </h4>
              </div>

              <div className="space-y-3 overflow-y-auto max-h-[500px] pr-1">
                {colTasks.length === 0 ? (
                  <p className="text-[11px] text-slate-500 text-center py-8">
                    Workspace empty inside this phase.
                  </p>
                ) : (
                  colTasks.map(task => (
                    <div
                      key={task.id}
                      className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/70 space-y-2 group hover:border-orange-500/30 transition-all"
                    >
                      <div className="flex justify-between items-start gap-1">
                        <span className={`text-[8px] font-black tracking-widest px-1 py-0.2 rounded uppercase ${
                          task.priority === "URGENT" ? "bg-rose-500/20 text-rose-400" :
                          task.priority === "HIGH" ? "bg-orange-500/20 text-orange-400" :
                          "bg-slate-800 text-slate-400"
                        }`}>
                          {task.priority}
                        </span>

                        {/* Fast transition buttons */}
                        <div className="flex gap-1">
                          {col.id !== "TODO" && (
                            <button
                              onClick={() => handleTransitionTaskStatus(task.id, "TODO")}
                              className="text-[9px] px-1 bg-slate-900 text-slate-400 hover:text-orange-400 rounded"
                              title="Move to Todo"
                            >
                              ←
                            </button>
                          )}
                          {col.id !== "IN_PROGRESS" && (
                            <button
                              onClick={() => handleTransitionTaskStatus(task.id, "IN_PROGRESS")}
                              className="text-[9px] px-1 bg-slate-900 text-slate-400 hover:text-orange-400 rounded"
                              title="Move to Progress"
                            >
                              {col.id === "TODO" ? "→" : "←"}
                            </button>
                          )}
                          {col.id !== "COMPLETED" && (
                            <button
                              onClick={() => handleTransitionTaskStatus(task.id, "COMPLETED")}
                              className="text-[9px] px-1 bg-slate-900 text-slate-400 hover:text-orange-400 rounded"
                              title="Complete"
                            >
                              →
                            </button>
                          )}
                        </div>
                      </div>

                      <h5 className="text-xs font-bold text-slate-100 leading-snug">{task.title}</h5>
                      {task.description && (
                        <p className="text-[11px] text-slate-400 leading-normal line-clamp-2">
                          {task.description}
                        </p>
                      )}

                      <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 border-t border-slate-900 pt-2 mt-2">
                        <span>EST: {task.estimatedTime}m</span>
                        <span className="uppercase text-orange-500">{task.category}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
