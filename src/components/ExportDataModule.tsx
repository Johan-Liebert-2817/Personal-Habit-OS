import React, { useState } from "react";
import { Download, Upload, RotateCcw, FileText, FileSpreadsheet, HardDrive, Check, Award, Copy } from "lucide-react";
import { PPOSDatabase } from "../types";

interface ExportDataModuleProps {
  db: PPOSDatabase;
  onUpdateDb: (updatedDb: PPOSDatabase) => void;
}

export default function ExportDataModule({ db, onUpdateDb }: ExportDataModuleProps) {
  const [copiedMd, setCopiedMd] = useState(false);

  // Download entire database as JSON file
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(db, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `ppos_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Upload/Restore database from JSON file
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const files = e.target.files;
    if (!files || files.length === 0) return;

    fileReader.readAsText(files[0], "UTF-8");
    fileReader.onload = (event) => {
      try {
        const parsedData = JSON.parse(event.target?.result as string);
        if (parsedData && (parsedData.tasks || parsedData.goals)) {
          onUpdateDb(parsedData);
          alert("🚀 System Database successfully restored and hot-swapped!");
        } else {
          alert("⚠️ Invalid backup file format verified.");
        }
      } catch (err) {
        alert("⚠️ Fatal error parsing import JSON structure.");
      }
    };
  };

  // Manual fast snapshot backup to browser LocalStorage
  const handleCreateBrowserSnapshot = () => {
    localStorage.setItem("ppos_db_snapshot", JSON.stringify(db));
    alert("💾 Standard Local Storage snapshot saved safely to current browser memory sandbox!");
  };

  const handleRestoreBrowserSnapshot = () => {
    const raw = localStorage.getItem("ppos_db_snapshot");
    if (!raw) {
      alert("⚠️ No saved browser memory snapshot detected inside Local Storage.");
      return;
    }
    const parsed = JSON.parse(raw);
    onUpdateDb(parsed);
    alert("🔄 Successfully restored from local browser memory snapshot!");
  };

  // Export current active sprints as beautifully formatted Markdown report
  const handleExportMarkdown = () => {
    const goals = db.goals || [];
    const tasks = db.tasks || [];
    
    let md = `# Personal Operating System (PPOS) Sprint Performance Report\n`;
    md += `Generated on: ${new Date().toLocaleString()}\n\n`;
    
    md += `## 🏆 SCOREBOARD METRICS\n`;
    md += `- Total Points Earned: ${db.pointsTotal || 0} PTS\n`;
    md += `- XP Leveling: ${db.xpTotal || 0} XP\n`;
    md += `- Vault Coins: ${db.coinsTotal || 0} COINS\n\n`;

    md += `## 🎯 ACTIVE SPRINTS & GOALS\n`;
    if (goals.length === 0) {
      md += `No active goal sprints tracked currently.\n`;
    } else {
      goals.forEach((g, i) => {
        md += `### ${i + 1}. ${g.title} (${g.status})\n`;
        md += `- **Priority**: ${g.priority} | **Difficulty**: ${g.difficulty || "MEDIUM"}\n`;
        md += `- **Overall Progress**: ${g.progress}%\n`;
        if (g.description) md += `- **Description**: ${g.description}\n`;
        md += `\n`;
      });
    }

    md += `\n## 📋 HIGH-PRIORITY BACKLOG\n`;
    const todoTasks = tasks.filter(t => t.status !== "COMPLETED");
    if (todoTasks.length === 0) {
      md += `Backlog empty! Clear skies ahead.\n`;
    } else {
      todoTasks.forEach((t, i) => {
        md += `- [ ] **${t.title}** (${t.priority}) - ${t.category} [Est: ${t.estimatedTime}m]\n`;
      });
    }

    navigator.clipboard.writeText(md);
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2000);
    alert("📋 Beautiful markdown report copied successfully! Paste this directly into Obsidian, Notion, or mail.");
  };

  // Generate CSV of Tasks
  const handleExportTasksCSV = () => {
    const tasks = db.tasks || [];
    if (tasks.length === 0) {
      alert("No tasks to export!");
      return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Title,Status,Priority,Category,EstimatedTime,CompletedAt\n";
    
    tasks.forEach(t => {
      const escapedTitle = t.title.replace(/"/g, '""');
      csvContent += `"${t.id}","${escapedTitle}","${t.status}","${t.priority}","${t.category}",${t.estimatedTime},"${t.completedAt || ""}"\n`;
    });

    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", encodeURI(csvContent));
    downloadAnchor.setAttribute("download", `ppos_tasks_export_${Date.now()}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Backups and Database Ownership */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md space-y-4">
          <h3 className="text-sm font-extrabold text-orange-500 uppercase tracking-widest flex items-center gap-2">
            <HardDrive className="w-4 h-4" /> Data Ownership & Local Backups
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Everything belongs to you. We guarantee offline-first absolute ownership. Export direct JSON dumps, hot-swap database files, or restore snapshots instantly.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={handleExportJSON}
              className="px-4 py-3 text-xs font-bold rounded-xl bg-orange-500 text-slate-950 hover:bg-orange-400 transition-all flex flex-col items-center justify-center gap-1.5"
            >
              <Download className="w-5 h-5" />
              <span>Export JSON Database</span>
            </button>

            <label className="px-4 py-3 text-xs font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer text-center">
              <Upload className="w-5 h-5 text-orange-400" />
              <span>Restore JSON Backup</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportJSON}
                className="hidden"
              />
            </label>
          </div>

          <div className="border-t border-slate-800/60 pt-4 space-y-3">
            <span className="text-xs font-bold text-slate-300 block">Fast Browser Memory Snapshots</span>
            <div className="flex gap-2">
              <button
                onClick={handleCreateBrowserSnapshot}
                className="flex-1 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-850 transition-all"
              >
                Create Snap Storage
              </button>
              <button
                onClick={handleRestoreBrowserSnapshot}
                className="flex-1 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-850 transition-all flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restore Snap Storage
              </button>
            </div>
          </div>
        </div>

        {/* Professional Reports and printable formats */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md space-y-4">
          <h3 className="text-sm font-extrabold text-orange-500 uppercase tracking-widest flex items-center gap-2">
            <FileText className="w-4 h-4" /> Professional Export Reports
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Format sprint parameters, backlog statistics, and scores into highly professional layouts suitable for printing, Obsidian, Notion, or sheets.
          </p>

          <div className="space-y-3 pt-2">
            <button
              onClick={handleExportMarkdown}
              className="w-full px-4 py-3 text-xs font-bold rounded-xl bg-slate-800 hover:bg-orange-500/10 text-slate-300 hover:text-orange-400 border border-slate-750 hover:border-orange-500/20 transition-all flex items-center gap-2"
            >
              <FileText className="w-5 h-5 text-orange-500" />
              <div className="text-left flex-1">
                <span className="block font-bold">Copy Obsidian / Notion Markdown</span>
                <span className="block text-[10px] text-slate-500 font-medium">Pre-compiled markdown summary of metrics, active goals, and backlog.</span>
              </div>
              {copiedMd ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-500" />}
            </button>

            <button
              onClick={handleExportTasksCSV}
              className="w-full px-4 py-3 text-xs font-bold rounded-xl bg-slate-800 hover:bg-orange-500/10 text-slate-300 hover:text-orange-400 border border-slate-750 hover:border-orange-500/20 transition-all flex items-center gap-2"
            >
              <FileSpreadsheet className="w-5 h-5 text-emerald-500" />
              <div className="text-left flex-1">
                <span className="block font-bold">Export Backlog Tasks CSV</span>
                <span className="block text-[10px] text-slate-500 font-medium">Export raw dataset file containing ID, Priority, status, category, durations.</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
