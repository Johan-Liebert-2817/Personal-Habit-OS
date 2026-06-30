import React, { useState, useEffect, useRef } from "react";
import { Search, Sparkles, Terminal, FileText, CheckSquare, Plus, Clock, BookOpen, Dumbbell, ShieldAlert, Award, Layers } from "lucide-react";
import { PPOSDatabase, Goal, Task, Project } from "../types";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  db: PPOSDatabase;
  onAddTask: (title: string, priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT") => void;
  onStartDeepWork: (minutes: number, category: string) => void;
  onNavigate: (tab: any) => void;
}

export default function CommandPalette({
  isOpen,
  onClose,
  db,
  onAddTask,
  onStartDeepWork,
  onNavigate
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Handle keyboard events globally
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isOpen) {
        if (e.key === "Escape") {
          onClose();
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          setActiveIndex(prev => Math.min(prev + 1, filteredItems.length - 1));
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setActiveIndex(prev => Math.max(prev - 1, 0));
        } else if (e.key === "Enter") {
          e.preventDefault();
          if (filteredItems[activeIndex]) {
            handleSelectItem(filteredItems[activeIndex]);
          }
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, query, activeIndex]);

  // Command items
  const staticCommands = [
    { id: "nav-dash", label: "Navigate to Dashboard / Home", type: "navigation", icon: Sparkles, action: () => onNavigate("dashboard") },
    { id: "nav-uo", label: "Navigate to Universal Object System", type: "navigation", icon: Layers, action: () => onNavigate("universal-objects") },
    { id: "nav-stats", label: "Navigate to Statistics & Graphs", type: "navigation", icon: Terminal, action: () => onNavigate("statistics") },
    { id: "nav-archive", label: "Navigate to Vault Archive & Global Search", type: "navigation", icon: ShieldAlert, action: () => onNavigate("archive") },
    { id: "nav-tasks", label: "Navigate to Task Manager & Kanban", type: "navigation", icon: CheckSquare, action: () => onNavigate("tasks") },
    { id: "nav-study", label: "Navigate to Study & Academy", type: "navigation", icon: BookOpen, action: () => onNavigate("study") },
    { id: "nav-fitness", label: "Navigate to Fitness & Health", type: "navigation", icon: Dumbbell, action: () => onNavigate("fitness") },
    { id: "nav-journal", label: "Navigate to Journal & Logs", type: "navigation", icon: FileText, action: () => onNavigate("journal") },
    { id: "start-focus-120", label: "Start 120m Cognitive Deep Block (High Leverage)", type: "action", icon: Clock, action: () => onStartDeepWork(120, "CODING") },
    { id: "start-focus-90", label: "Start 90m Focus Block", type: "action", icon: Clock, action: () => onStartDeepWork(90, "RESEARCH") },
    { id: "start-focus-50", label: "Start 50m Focus Block", type: "action", icon: Clock, action: () => onStartDeepWork(50, "STUDY") },
    { id: "start-focus-25", label: "Start 25m Focus Block (Pomodoro)", type: "action", icon: Clock, action: () => onStartDeepWork(25, "CODING") },
    { id: "create-quick-task", label: `Create Quick Task: "${query}"`, type: "action", icon: Plus, isQueryDependent: true, action: (q: string) => onAddTask(q, "MEDIUM") },
  ];

  // Dynamic searches in DB
  const dynamicItems: any[] = [];
  
  if (db.tasks) {
    db.tasks.slice(0, 5).forEach((t: Task) => {
      dynamicItems.push({
        id: `task-${t.id}`,
        label: `Task: ${t.title} [${t.priority}]`,
        type: "task",
        icon: CheckSquare,
        action: () => {
          onNavigate("tasks");
          onClose();
        }
      });
    });
  }

  if (db.goals) {
    db.goals.slice(0, 5).forEach((g: Goal) => {
      dynamicItems.push({
        id: `goal-${g.id}`,
        label: `Goal: ${g.title} (${g.progress}% Complete)`,
        type: "goal",
        icon: Award,
        action: () => {
          onNavigate("dashboard");
          onClose();
        }
      });
    });
  }

  if (db.projects) {
    db.projects.slice(0, 5).forEach((p: Project) => {
      dynamicItems.push({
        id: `proj-${p.id}`,
        label: `Project: ${p.name} (${p.status})`,
        type: "project",
        icon: Terminal,
        action: () => {
          onNavigate("tasks");
          onClose();
        }
      });
    });
  }

  const allItems = [...staticCommands, ...dynamicItems];

  const filteredItems = allItems.filter(item => {
    if (item.isQueryDependent) {
      return query.trim().length > 0;
    }
    return item.label.toLowerCase().includes(query.toLowerCase());
  });

  const handleSelectItem = (item: any) => {
    if (item.isQueryDependent) {
      item.action(query);
    } else {
      item.action();
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-24 px-4 bg-slate-950/80 backdrop-blur-md">
      <div 
        id="command-palette-container"
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/95 shadow-2xl shadow-black/50"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-800">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 outline-none text-base font-sans"
            placeholder="Search tasks, goals, projects, or type command... (Esc to exit)"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
          />
          <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-0.5 rounded border border-slate-700 bg-slate-800 px-1.5 font-mono text-[10px] font-medium text-slate-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-[350px] overflow-y-auto p-2">
          {filteredItems.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-sm">
              No matching commands or database resources found.
            </div>
          ) : (
            <div className="space-y-1">
              <div className="px-2 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Matching Commands & Operations ({filteredItems.length})
              </div>
              {filteredItems.map((item, index) => {
                const Icon = item.icon;
                const isActive = index === activeIndex;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectItem(item)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left text-sm transition-all duration-150 ${
                      isActive 
                        ? "bg-orange-500/20 text-orange-400 border border-orange-500/30 font-medium" 
                        : "text-slate-300 hover:bg-slate-800/50 border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? "text-orange-400" : "text-slate-400"}`} />
                      <span>{item.label}</span>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-500 font-mono uppercase">
                      {item.type}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-2 border-t border-slate-800 bg-slate-950/40 text-[10px] text-slate-500">
          <div className="flex gap-3">
            <span>↑↓ to navigate</span>
            <span>↵ to select</span>
          </div>
          <div>Personal OS Commando Console v2.0</div>
        </div>
      </div>
    </div>
  );
}
