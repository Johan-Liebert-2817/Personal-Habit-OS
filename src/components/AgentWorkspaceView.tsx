import React, { useState } from "react";
import { 
  Play, Clock, Plus, Minus, Info, Terminal, Cpu, Users, 
  ChevronRight, Copy, Check, X, Layers, RefreshCw
} from "lucide-react";

interface AgentWorkspaceViewProps {
  customTask: string;
  setCustomTask: (val: string) => void;
  focusHours: number;
  setFocusHours: (val: number) => void;
  executeOSWorkflow: (task: string, hours: number) => void;
  isLoading: boolean;
  executionResult: any;
  executionLogs: string[];
  isLiveGemini: boolean | null;
  activeAgentIndex: number | null;
  setActiveAgentIndex: (idx: number | null) => void;
  nodes: any[];
  selectedNodeId: string;
  setSelectedNodeId: (id: string) => void;
  zoomLevel: number;
  setZoomLevel: (fn: (prev: number) => number) => void;
  handleCopyWorkflow: (workflow: string) => void;
  TASK_PRESETS: Array<{ title: string; hours: number; tag: string }>;
}

export default function AgentWorkspaceView({
  customTask,
  setCustomTask,
  focusHours,
  setFocusHours,
  executeOSWorkflow,
  isLoading,
  executionResult,
  executionLogs,
  isLiveGemini,
  activeAgentIndex,
  setActiveAgentIndex,
  nodes,
  selectedNodeId,
  setSelectedNodeId,
  zoomLevel,
  setZoomLevel,
  handleCopyWorkflow,
  TASK_PRESETS
}: AgentWorkspaceViewProps) {
  const [isCopied, setIsCopied] = useState(false);

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Left side node builder palette */}
      <aside className="w-76 bg-white border-r border-gray-200 flex flex-col justify-between shrink-0">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50">
          <h3 className="text-sm font-bold flex items-center gap-2 text-gray-900">
            <Layers className="w-4 h-4 text-orange-500" />
            n8n Node Blueprint Selector
          </h3>
          <p className="text-xs text-gray-500 mt-1">Configure your personal multi-agent orchestrator modules.</p>
        </div>

        {/* Node palette list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div>
            <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 mb-2">Triggers</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-2.5 rounded-xl border border-gray-200 hover:border-blue-300 hover:bg-blue-50/20 cursor-grab transition-all">
                <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center text-white text-xs font-extrabold">WEB</div>
                <div className="flex-1">
                  <span className="text-xs font-bold block text-gray-800">On Webhook Trigger</span>
                  <span className="text-[10px] text-gray-400">Listens on local port 3000 endpoint</span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-2.5 rounded-xl border border-gray-200 hover:border-blue-300 hover:bg-blue-50/20 cursor-grab opacity-65 transition-all">
                <div className="w-8 h-8 rounded-lg bg-blue-400 flex items-center justify-center text-white text-xs font-extrabold">SCH</div>
                <div className="flex-1">
                  <span className="text-xs font-bold block text-gray-600">On Scheduler Interval</span>
                  <span className="text-[10px] text-gray-400">Triggers every day at 09:00 AM</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 mb-2">AI Agent Blocks</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-2.5 rounded-xl border border-orange-200 bg-orange-50/10 hover:border-orange-300 cursor-grab transition-all">
                <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white text-xs font-extrabold">MGR</div>
                <div className="flex-1">
                  <span className="text-xs font-bold block text-gray-800">1. Manager Agent</span>
                  <span className="text-[10px] text-gray-500 tracking-tight">Main system coordination broker</span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-2.5 rounded-xl border border-purple-200 bg-purple-50/10 hover:border-purple-300 cursor-grab transition-all">
                <div className="w-8 h-8 rounded-lg bg-purple-500 flex items-center justify-center text-white text-xs font-extrabold">AI</div>
                <div className="flex-1">
                  <span className="text-xs font-bold block text-gray-800">2. Learning Agent</span>
                  <span className="text-[10px] text-gray-500 tracking-tight">Daily AI roadmap curriculums</span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-2.5 rounded-xl border border-green-200 bg-green-50/10 hover:border-green-300 cursor-grab transition-all">
                <div className="w-8 h-8 rounded-lg bg-green-500 flex items-center justify-center text-white text-xs font-extrabold">AG</div>
                <div className="flex-1">
                  <span className="text-xs font-bold block text-gray-800">3. Research Agent</span>
                  <span className="text-[10px] text-gray-500 tracking-tight">Framework and tool harvester</span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-2.5 rounded-xl border border-indigo-200 bg-indigo-50/10 hover:border-indigo-300 cursor-grab transition-all">
                <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white text-xs font-extrabold">COD</div>
                <div className="flex-1">
                  <span className="text-xs font-bold block text-gray-800">5. Coding Agent</span>
                  <span className="text-[10px] text-gray-500 tracking-tight">Production code generators</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 mb-2">Deliverable Actions</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-2.5 rounded-xl border border-sky-200 bg-sky-50/10 hover:border-sky-300 cursor-grab transition-all">
                <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center text-white text-xs font-extrabold">BOT</div>
                <div className="flex-1">
                  <span className="text-xs font-bold block text-gray-800">Telegram Bot Node</span>
                  <span className="text-[10px] text-gray-500">Post outputs to mobile channels</span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-2.5 rounded-xl border border-gray-200 hover:border-gray-300 cursor-grab opacity-60 transition-all">
                <div className="w-8 h-8 rounded-lg bg-gray-500 flex items-center justify-center text-white text-xs font-extrabold">SQL</div>
                <div className="flex-1">
                  <span className="text-xs font-bold block text-gray-600">Local Storage SQLite</span>
                  <span className="text-[10px] text-gray-400">Stores historical progress schemas</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Status footer inside left bar */}
        <div className="p-4 border-t border-gray-100 bg-gray-50">
          <div className="p-3 bg-white rounded-xl border border-gray-200 shadow-2xs">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] text-gray-400 uppercase font-extrabold">Local Hardware Thread</span>
              <span className="text-[10px] text-green-600 font-mono font-bold uppercase">Online</span>
            </div>
            <div className="flex items-center gap-2 mt-1.5">
              <div className="flex-1 bg-gray-150 h-2 rounded-full overflow-hidden">
                <div className="bg-orange-500 h-full w-[14%] transition-all"></div>
              </div>
              <span className="text-[10px] font-bold text-gray-600">14% RAM</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Middle section containing flow run configuration AND n8n interactive canvas */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Task configuration input */}
        <div className="p-5 bg-white border-b border-gray-200 shrink-0 shadow-3xs">
          <div className="flex items-end justify-between gap-4">
            <div className="flex-1 space-y-2">
              <label className="text-xs font-bold text-gray-700 block uppercase tracking-wider">Set Multi-Agent Coordination Goal</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={customTask}
                  onChange={(e) => setCustomTask(e.target.value)}
                  placeholder="What do you want to learn or build today?"
                  className="w-full bg-gray-55 border border-gray-200 rounded-xl py-3 pl-4 pr-32 text-sm focus:outline-none focus:border-orange-500 transition-all placeholder:text-gray-400 text-gray-800 font-medium"
                />
                <div className="absolute right-2 top-1.5 flex items-center gap-1.5 bg-white border border-gray-200 rounded-lg p-1 shadow-2xs">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                  <input 
                    type="number"
                    value={focusHours}
                    onChange={(e) => setFocusHours(Number(e.target.value))}
                    className="w-8 font-bold text-xs bg-transparent border-none text-center focus:outline-none text-gray-900"
                  />
                  <span className="text-[10px] font-bold text-gray-400 pr-1 select-none">HRS</span>
                </div>
              </div>
            </div>

            <button 
              onClick={() => executeOSWorkflow(customTask, focusHours)}
              disabled={isLoading || !customTask.trim()}
              className="h-11 px-6 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold tracking-wide flex items-center gap-2.5 shadow-md active:scale-98 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
              ) : (
                <Play className="w-4 h-4 fill-white text-white" />
              )}
              Execute Workflow
            </button>
          </div>

          {/* Templates presets list */}
          <div className="flex items-center gap-2.5 mt-3 pt-3 border-t border-gray-100/90 overflow-x-auto">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400">Presets:</span>
            {TASK_PRESETS.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setCustomTask(preset.title);
                  setFocusHours(preset.hours);
                }}
                className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200/85 border border-gray-200/70 rounded-lg text-[11px] font-semibold text-gray-600 hover:text-gray-900 transition-all text-left whitespace-nowrap"
              >
                {preset.title.length > 40 ? `${preset.title.substring(0, 38)}...` : preset.title}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Canvas Grid (Simulated visual n8n) */}
        <div className="flex-1 bg-[#F9FAFB] relative overflow-hidden flex flex-col border-b border-gray-200">
          {/* Radial Grid Pattern */}
          <div className="absolute inset-0 select-none pointer-events-none" style={{ backgroundImage: "radial-gradient(#E2E8F0 1.5px, transparent 1.5px)", backgroundSize: "24px 24px" }}></div>

          {/* Canvas controls */}
          <div className="absolute top-4 left-4 z-10 flex bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden p-1 gap-1">
            <button onClick={() => setZoomLevel(prev => Math.min(150, prev + 10))} className="p-1.5 hover:bg-gray-50 rounded text-gray-600"><Plus className="w-3.5 h-3.5" /></button>
            <span className="px-2 py-1 text-[10px] font-bold text-gray-500 flex items-center justify-center">{zoomLevel}%</span>
            <button onClick={() => setZoomLevel(prev => Math.max(50, prev - 10))} className="p-1.5 hover:bg-gray-50 rounded text-gray-600"><Minus className="w-3.5 h-3.5" /></button>
          </div>

          {/* Active node selector explanation */}
          <div className="absolute top-4 right-4 z-10 bg-white/95 border border-gray-200 rounded-xl px-3 py-1.5 text-[11px] font-semibold text-gray-500 shadow-sm flex items-center gap-2 backdrop-blur-sm">
            <Info className="w-3.5 h-3.5 text-blue-500" />
            <span>Click on any node to view configuration properties</span>
          </div>

          {/* Wires container (SVG paths connecting nodes) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ transform: `scale(${zoomLevel/100})`, transformOrigin: "top left" }}>
            <path d="M 120 180 C 200 180, 200 180, 280 180" stroke="#CBD5E1" strokeWidth="2.5" fill="none" strokeDasharray="5,5" />
            
            {/* Split routes from Manager to individual agents */}
            <path d="M 370 180 C 430 180, 410 80, 490 80" stroke="#6366F1" strokeWidth="2" strokeDasharray={isLoading ? "5,5" : "0"} fill="none" />
            <path d="M 370 180 C 430 180, 410 180, 490 180" stroke="#10B981" strokeWidth="2" strokeDasharray={isLoading ? "5,5" : "0"} fill="none" />
            <path d="M 370 180 C 430 180, 410 280, 490 280" stroke="#4F46E5" strokeWidth="2" strokeDasharray={isLoading ? "5,5" : "0"} fill="none" />

            {/* Consolidate from agents to Output Telegram bot */}
            <path d="M 580 80 C 650 80, 650 180, 720 180" stroke="#A855F7" strokeWidth="2" fill="none" />
            <path d="M 580 180 C 650 180, 650 180, 720 180" stroke="#22C55E" strokeWidth="2" fill="none" />
            <path d="M 580 280 C 650 280, 650 180, 720 180" stroke="#3B82F6" strokeWidth="2" fill="none" />
          </svg>

          {/* Nodes rendering as custom React absolute blocks */}
          <div className="absolute inset-0 transition-transform duration-100" style={{ transform: `scale(${zoomLevel/100})`, transformOrigin: "top left" }}>
            {nodes.map((node) => (
              <div
                key={node.id}
                onClick={() => setSelectedNodeId(node.id)}
                style={{ left: node.x, top: node.y }}
                className={`absolute w-52 bg-white rounded-2xl p-3.5 border shadow-sm hover:shadow-md cursor-pointer transition-all ${selectedNodeId === node.id ? "border-orange-500 border-2 scale-102 ring-4 ring-orange-500/10" : "border-gray-200"}`}
              >
                <div className="flex items-center gap-2.5 mb-1.5">
                  <div className={`w-7 h-7 rounded-lg ${node.color} flex items-center justify-center text-white text-[10px] font-black`}>
                    {node.icon}
                  </div>
                  <div className="flex-1">
                    <span className="font-extrabold text-xs text-gray-800 block truncate">{node.name}</span>
                    <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">{node.type}</span>
                  </div>
                </div>
                <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed border-t border-gray-50 pt-2">{node.desc}</p>
              </div>
            ))}
          </div>

          {/* Node property inspector bottom panel */}
          {selectedNodeId && (
            <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl border border-gray-200/90 p-4 shadow-lg z-10">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl ${nodes.find(n => n.id === selectedNodeId)?.color || "bg-gray-55"} flex items-center justify-center text-white font-heavy text-xs`}>
                    {nodes.find(n => n.id === selectedNodeId)?.icon}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">{nodes.find(n => n.id === selectedNodeId)?.name}</h4>
                    <span className="text-[10px] text-gray-400 font-semibold uppercase">{nodes.find(n => n.id === selectedNodeId)?.type} node parameters</span>
                  </div>
                </div>
                <button onClick={() => setSelectedNodeId("")} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3 border-t border-gray-100 pt-3">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block mb-1">Target Endpoint / Agent Instructions</span>
                  <code className="text-[10px] font-mono text-gray-600 bg-gray-50 px-1.5 py-1 rounded block truncate">
                    {selectedNodeId === "webhook" ? "POST /api/v1/trigger" : 
                     selectedNodeId === "manager" ? "SYS_INSTRUCT: Evaluate input goal, trigger parallel agent nodes" :
                     selectedNodeId === "learning" ? "PROMPT: Formulate high-ROI daily AI Engineering Roadmap path" :
                     selectedNodeId === "research" ? "PROMPT: Find lightweight local CPU code libraries" :
                     selectedNodeId === "coding" ? "PROMPT: Generate production-ready typescript bootstrap" :
                     "POST https://api.telegram.org/bot<token>/sendMessage"}
                  </code>
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block mb-1">Trigger Execution Mode</span>
                  <span className="text-xs font-semibold text-gray-700 bg-gray-50 px-2 py-0.5 rounded inline-block">
                    {selectedNodeId === "webhook" ? "Async Webhook Call" : "Automated LLM Chain Task Execution"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block mb-1">Memory Pipeline Routing</span>
                  <span className="text-xs text-gray-600 font-medium font-mono">Auto-references node input $json.body.task</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Console log footer (Timeline of workflow execution) */}
        <div className="h-44 bg-gray-900 text-white flex flex-col shrink-0 font-mono text-[11px] p-4 relative">
          <div className="flex items-center justify-between border-b border-gray-800 pb-2 mb-2">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-orange-500 animate-pulse" />
              <span className="font-bold text-gray-300">Live Orchestration Timeline</span>
            </div>
            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">stdout / stderr log output</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-gray-800">
            {executionLogs.map((log, index) => (
              <div key={index} className="text-gray-300 opacity-95 flex items-start gap-1">
                <span className="text-orange-500 select-none">&gt;</span>
                <span>{log}</span>
              </div>
            ))}
            {isLoading && (
              <div className="text-orange-400 animate-pulse flex items-center gap-2">
                <span>&gt; Querying Gemini API on Express controller... Creating cascading blueprint outputs...</span>
              </div>
            )}
            {executionLogs.length === 0 && !isLoading && (
              <div className="text-gray-500 italic">No executing logs running yet. Click "Execute Workflow" above to dispatch.</div>
            )}
          </div>
        </div>
      </div>

      {/* Right panel: Live agent output results */}
      <aside className="w-84 border-l border-gray-200 bg-white flex flex-col shrink-0 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50">
          <h3 className="text-xs font-extrabold flex items-center justify-between text-gray-800 tracking-wider uppercase">
            <span>Step-by-Step Deliverables</span>
            {isLiveGemini !== null && (
              <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold font-mono tracking-normal leading-none ${isLiveGemini ? "bg-green-100 text-green-700 border border-green-200" : "bg-orange-100 text-orange-700 border border-orange-200"}`}>
                {isLiveGemini ? "LIVE GEMINI API" : "SIMULATED RUN"}
              </span>
            )}
          </h3>
        </div>

        {!executionResult && !isLoading && (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-gray-400">
            <Cpu className="w-10 h-10 mb-3 text-gray-300 stroke-1.5 animate-bounce" />
            <span className="text-xs font-bold text-gray-700">Unified Execution Awaiting Trigger</span>
            <p className="text-[11px] text-gray-400 mt-1 max-w-[200px] leading-relaxed">Type your goal in the center window and press Execute to populate agent deliverables.</p>
          </div>
        )}

        {isLoading && (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-gray-400">
            <RefreshCw className="w-8 h-8 mb-3 text-orange-500 animate-spin" />
            <span className="text-xs font-bold text-gray-700">Cascading State Pipeline Active</span>
            <p className="text-[11px] text-gray-400 mt-1 max-w-[200px] leading-relaxed">Processing 7 highly specific agent schemas using Gemini models. Writing learning matrices, tools catalogs, and scaffold code.</p>
          </div>
        )}

        {/* Execution result blocks list */}
        {executionResult && !isLoading && (
          <div className="flex-1 flex flex-col overflow-hidden">
            
            {/* Grid agent tab choices */}
            <div className="grid grid-cols-4 border-b border-gray-100 bg-gray-50 p-1 gap-1 shrink-0">
              {executionResult.agent_logs.map((log: any, idx: number) => {
                const shortName = log.agent_name.replace(/^\d+\.\s*/, "").split(" ")[0];
                return (
                  <button
                    key={idx}
                    onClick={() => setActiveAgentIndex(idx)}
                    className={`py-1.5 px-0.5 rounded-lg text-[9px] font-extrabold transition-all border ${activeAgentIndex === idx ? "bg-white text-gray-900 shadow-3xs border-gray-200" : "text-gray-500 hover:text-gray-800 border-transparent"}`}
                  >
                    {shortName}
                  </button>
                );
              })}
            </div>

            {/* Active selected agent content container */}
            {activeAgentIndex !== null && (
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                
                {/* Agent Header Profile Card */}
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-gray-900 block truncate max-w-[130px]">
                      {executionResult.agent_logs[activeAgentIndex].agent_name}
                    </span>
                    <span className="font-mono text-[9px] font-bold text-green-600 bg-green-50 border border-green-200 px-1 py-0.5 rounded shrink-0">
                      {executionResult.agent_logs[activeAgentIndex].status}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1 pt-1.5 border-t border-gray-200 text-[10px] text-gray-500">
                    <Users className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span className="font-medium text-gray-700 italic truncate">{executionResult.agent_logs[activeAgentIndex].role}</span>
                  </div>
                  <p className="text-[10.5px] italic text-gray-600 leading-relaxed mt-2 bg-white p-2 rounded-lg border border-gray-100">
                    &ldquo;{executionResult.agent_logs[activeAgentIndex].thought}&rdquo;
                  </p>
                </div>

                {/* Code or markdown content */}
                <div className="prose prose-xs max-w-none text-xs leading-relaxed text-gray-800">
                  <div className="whitespace-pre-line text-xs font-medium space-y-2">
                    {executionResult.agent_logs[activeAgentIndex].output.split("\n").map((line: string, lIdx: number) => {
                      if (line.startsWith("###")) {
                        return <h3 key={lIdx} className="text-xs font-extrabold text-gray-900 pt-2 border-b border-gray-100 pb-1 uppercase tracking-wider">{line.replace("###", "")}</h3>;
                      }
                      if (line.startsWith("-")) {
                        return <div key={lIdx} className="flex items-start gap-2 pl-1 my-1"><ChevronRight className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" /><span>{line.replace("-", "")}</span></div>;
                      }
                      if (line.startsWith("```")) {
                        return null;
                      }
                      return <p key={lIdx} className="text-gray-700 leading-relaxed my-1.5">{line}</p>;
                    })}

                    {executionResult.agent_logs[activeAgentIndex].output.includes("```") && (
                      <div className="mt-3 bg-gray-900 rounded-xl p-3 text-white font-mono text-[10.5px] relative group overflow-x-auto shadow-md">
                        <div className="absolute right-2 top-2">
                          <button
                            onClick={() => {
                              const codeMatch = executionResult.agent_logs[activeAgentIndex].output.match(/```ts(?:[\s\S]*?)```|```typescript(?:[\s\S]*?)```/);
                              let codeToCopy = executionResult.agent_logs[activeAgentIndex].output;
                              if (codeMatch) {
                                codeToCopy = codeMatch[0].replace(/```ts|```typescript|```/g, "");
                              }
                              navigator.clipboard.writeText(codeToCopy);
                              setIsCopied(true);
                              setTimeout(() => setIsCopied(false), 2000);
                            }}
                            className="p-1 px-2 rounded bg-gray-800 hover:bg-gray-700 hover:text-white transition-all text-[9.5px] font-sans font-bold flex items-center gap-1 border border-gray-750"
                          >
                            {isCopied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3 text-gray-400" />}
                            {isCopied ? "Copied" : "Copy Code"}
                          </button>
                        </div>
                        <pre className="text-gray-300 leading-relaxed pr-6 mt-4">
                          {executionResult.agent_logs[activeAgentIndex].output.replace(/```ts|```typescript|```/g, "")}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* n8n Copy Workflow JSON bottom bar */}
            <div className="p-4 border-t border-gray-200 bg-gray-50/50 mt-auto shrink-0">
              <button 
                onClick={() => handleCopyWorkflow(executionResult.suggested_n8n_workflow)}
                className="w-full py-2.5 bg-gray-900 hover:bg-black text-white text-xs font-bold rounded-xl shadow transition-all flex items-center justify-center gap-2"
              >
                {isCopied ? (
                  <>
                    <Check className="w-4 h-4 text-green-400" />
                    Copied n8n Blueprint JSON!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-gray-400" />
                    Copy n8n Workflow JSON
                  </>
                )}
              </button>
              <span className="text-[10px] text-gray-400 text-center block mt-1.5 font-medium">Ready to import directly to desktop n8n dashboard</span>
              <div className="mt-2 bg-gray-100 border border-gray-200 p-2.5 rounded-xl text-[9.5px] text-gray-500 font-mono space-y-1">
                <p className="font-bold text-gray-700">🔗 Real 7-Agent REST endpoints exposed:</p>
                <p>Trigger agents independently in n8n:</p>
                <ul className="text-gray-650 list-disc list-inside space-y-0.5">
                  <li>POST <span className="text-blue-600 font-semibold">/api/agents/manager</span></li>
                  <li>POST <span className="text-blue-600 font-semibold">/api/agents/learning</span></li>
                  <li>POST <span className="text-blue-600 font-semibold">/api/agents/research</span></li>
                  <li>POST <span className="text-blue-600 font-semibold">/api/agents/project</span></li>
                  <li>POST <span className="text-blue-600 font-semibold">/api/agents/coding</span></li>
                  <li>POST <span className="text-blue-600 font-semibold">/api/agents/career</span></li>
                  <li>POST <span className="text-blue-600 font-semibold">/api/agents/productivity</span></li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
