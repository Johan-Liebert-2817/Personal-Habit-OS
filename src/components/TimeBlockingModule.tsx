import React, { useState } from "react";
import { Plus, Trash2, Calendar, Clock, AlertTriangle, Sparkles, Star, Zap } from "lucide-react";
import { PPOSDatabase, TimeBlock } from "../types";

interface TimeBlockingModuleProps {
  db: PPOSDatabase;
  onUpdateDb: (updatedDb: PPOSDatabase) => void;
}

export default function TimeBlockingModule({ db, onUpdateDb }: TimeBlockingModuleProps) {
  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("11:00");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [color, setColor] = useState("indigo");
  const [lifeAreaId, setLifeAreaId] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState<"DAILY" | "WEEKLY">("DAILY");

  const lifeAreas = db.lifeAreas || [];
  const timeBlocks = db.timeBlocks || [];

  const colorOptions = [
    { value: "indigo", classes: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30" },
    { value: "rose", classes: "bg-rose-500/20 text-rose-400 border-rose-500/30" },
    { value: "amber", classes: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
    { value: "emerald", classes: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
    { value: "orange", classes: "bg-orange-500/20 text-orange-400 border-orange-500/30" }
  ];

  // Helper check for conflicts
  const checkConflicts = (newStart: string, newEnd: string, checkDate: string) => {
    return timeBlocks.some(block => {
      if (block.date !== checkDate) return false;
      // Convert HH:MM to minutes
      const bStart = parseInt(block.startTime.split(":")[0]) * 60 + parseInt(block.startTime.split(":")[1]);
      const bEnd = parseInt(block.endTime.split(":")[0]) * 60 + parseInt(block.endTime.split(":")[1]);
      const nStart = parseInt(newStart.split(":")[0]) * 60 + parseInt(newStart.split(":")[1]);
      const nEnd = parseInt(newEnd.split(":")[0]) * 60 + parseInt(newEnd.split(":")[1]);

      // Overlap calculation
      return (nStart < bEnd && nEnd > bStart);
    });
  };

  const handleCreateBlock = () => {
    if (!title.trim()) return;

    const hasConflict = checkConflicts(startTime, endTime, date);
    if (hasConflict) {
      const confirmForce = window.confirm("⚠️ Conflict detected: You have an overlapping time block scheduled! Force schedule this anyway?");
      if (!confirmForce) return;
    }

    const colorConfig = colorOptions.find(c => c.value === color) || colorOptions[0];
    const newBlock: TimeBlock = {
      id: "block-" + Date.now(),
      title,
      startTime,
      endTime,
      date,
      color: colorConfig.classes,
      lifeAreaId: lifeAreaId || undefined,
      isRecurring,
      frequency: isRecurring ? frequency : undefined
    };

    onUpdateDb({
      ...db,
      timeBlocks: [...timeBlocks, newBlock]
    });

    setTitle("");
  };

  const handleDeleteBlock = (blockId: string) => {
    onUpdateDb({
      ...db,
      timeBlocks: timeBlocks.filter(b => b.id !== blockId)
    });
  };

  const handleApplyPresetSchedules = () => {
    const today = new Date().toISOString().split('T')[0];
    const presets: TimeBlock[] = [
      {
        id: "block-pre-1",
        title: "Deep Work Block: Core SaaS Development",
        startTime: "09:00",
        endTime: "11:30",
        date: today,
        color: "bg-orange-500/20 text-orange-400 border-orange-500/30",
        lifeAreaId: "area-ai"
      },
      {
        id: "block-pre-2",
        title: "Active Recall: AI Systems Syllabus Review",
        startTime: "13:30",
        endTime: "15:00",
        date: today,
        color: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
        lifeAreaId: "area-read"
      },
      {
        id: "block-pre-3",
        title: "Active Strength Workout: Upper Body",
        startTime: "17:30",
        endTime: "18:30",
        date: today,
        color: "bg-rose-500/20 text-rose-400 border-rose-500/30",
        lifeAreaId: "area-fit"
      }
    ];

    onUpdateDb({
      ...db,
      timeBlocks: [...timeBlocks, ...presets]
    });

    alert("📅 Pre-loaded typical High-ROI developer day template into your timeline!");
  };

  return (
    <div className="space-y-6">
      {/* Creation form */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md">
        <h3 className="text-sm font-extrabold text-orange-500 uppercase tracking-widest mb-4 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Calendar className="w-4 h-4" /> Schedule Focus Block Planner
          </span>
          <button
            onClick={handleApplyPresetSchedules}
            className="px-3 py-1 text-[10px] font-bold uppercase rounded bg-orange-500 text-slate-950 hover:bg-orange-400 transition-all"
          >
            Load Peak Performance Day Template
          </button>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs text-slate-400 font-medium">Activity Title</label>
            <input
              type="text"
              placeholder="e.g. Code Compiler Boilerplate"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">Schedule Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">Color Identity</label>
            <select
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none"
            >
              <option value="indigo">Indigo (Learning)</option>
              <option value="rose">Rose (Fitness)</option>
              <option value="amber">Amber (Deep Work)</option>
              <option value="emerald">Emerald (Health)</option>
              <option value="orange">Orange (Coding)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end mt-4">
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">Start Time</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">End Time</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-medium">Life Area Connection</label>
            <select
              value={lifeAreaId}
              onChange={(e) => setLifeAreaId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-slate-950/80 text-slate-100 outline-none"
            >
              <option value="">-- No Life Area Connection --</option>
              {lifeAreas.map(a => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleCreateBlock}
            className="w-full px-4 py-2 text-xs font-semibold rounded-lg bg-orange-500 text-slate-950 hover:bg-orange-400 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" /> Block out Time
          </button>
        </div>

        {/* Recurring flag */}
        <div className="mt-4 flex items-center gap-4 text-xs border-t border-slate-800/60 pt-4">
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-400">
            <input
              type="checkbox"
              checked={isRecurring}
              onChange={(e) => setIsRecurring(e.target.checked)}
              className="accent-orange-500 rounded"
            />
            <span>Recurring Schedule Block</span>
          </label>

          {isRecurring && (
            <div className="flex items-center gap-2">
              <span className="text-slate-500">Frequency:</span>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as any)}
                className="px-2 py-0.5 text-[11px] rounded bg-slate-950 border border-slate-850 text-slate-300"
              >
                <option value="DAILY">Daily Block</option>
                <option value="WEEKLY">Weekly Block</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Structured planner timeline view */}
      <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
        <div className="p-5 rounded-2xl border border-slate-800/80 bg-slate-900/35 backdrop-blur-md">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-orange-500" /> Active Timeline Blocks
          </h4>

          {timeBlocks.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm">
              Your planner calendar is empty. Allocate high-ROI blocks to prevent cognitive fragmentation!
            </div>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
              {[...timeBlocks]
                .sort((a, b) => a.startTime.localeCompare(b.startTime))
                .map((block) => {
                  return (
                    <div
                      key={block.id}
                      className={`p-3 rounded-xl border flex items-center justify-between transition-all duration-300 ${block.color}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="p-1.5 rounded bg-slate-950/60 text-xs font-mono font-bold tracking-tight">
                          {block.startTime} - {block.endTime}
                        </span>
                        <div>
                          <h5 className="text-xs font-extrabold text-slate-100">{block.title}</h5>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-medium text-slate-400 flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {block.date}
                            </span>
                            {block.isRecurring && (
                              <span className="text-[9px] font-black px-1 py-0.2 rounded bg-indigo-500/10 text-indigo-400 uppercase">
                                RECURRING: {block.frequency}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteBlock(block.id)}
                        className="p-1 rounded hover:bg-slate-950/40 text-slate-500 hover:text-rose-400 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
