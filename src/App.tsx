import React, { useState, useEffect, useRef } from "react";
import { 
  Play, Settings, Terminal, BookOpen, Cpu, Award, Zap, 
  Copy, Check, RotateCcw, Info, Layers, Send, Clock, 
  ChevronRight, Plus, Minus, RefreshCw, X, AlertCircle,
  Activity, FileText, Database, Trash2, Dumbbell, Droplet, 
  Brain, Sparkles, BarChart2, CheckSquare, Compass, Heart, Moon, ListPlus, Calendar
} from "lucide-react";

import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, 
  CartesianGrid, LineChart, Line, AreaChart, Area 
} from "recharts";

import { PPOSDatabase, Task, Habit, Subject, Flashcard, WorkoutLog, JournalEntry, Goal } from "./types";
import { DEFAULT_DATABASE } from "./data";
import AgentWorkspaceView from "./components/AgentWorkspaceView";
import LifeAreasModule from "./components/LifeAreasModule";
import GoalSystemModule from "./components/GoalSystemModule";
import DeepWorkTimerModule from "./components/DeepWorkTimerModule";
import TimeBlockingModule from "./components/TimeBlockingModule";
import ProjectKanbanModule from "./components/ProjectKanbanModule";
import AutomationScoringModule from "./components/AutomationScoringModule";
import TimelineReviewModule from "./components/TimelineReviewModule";
import ExportDataModule from "./components/ExportDataModule";
import UniversalObjectsModule from "./components/UniversalObjectsModule";
import StatisticsTab from "./components/StatisticsTab";
import ArchiveTab from "./components/ArchiveTab";
import CommandPalette from "./components/CommandPalette";

export default function App() {
  // Navigation tabs (expanded with universal objects, statistics, and archive)
  const [currentTab, setCurrentTab] = useState<
    "dashboard" | "tasks" | "study" | "fitness" | "journal" | "analytics" | "n8n" | "sandbox" | "telegram" | "life-areas" | "goals" | "deep-work" | "time-blocking" | "kanban" | "automation-scoring" | "timeline-review" | "export-data" | "universal-objects" | "statistics" | "archive"
  >("dashboard");
  
  // Command Palette Open state
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Database State (Consolidated Full-Stack PPOS local DB)
  const [db, setDb] = useState<PPOSDatabase>(DEFAULT_DATABASE);
  const [isLoadingDb, setIsLoadingDb] = useState(true);

  // Gemini AI Recommendation state
  const [aiRecommendation, setAiRecommendation] = useState<string>("");
  const [isRecommendLoading, setIsRecommendLoading] = useState(false);

  // Deep Work Timer states
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(1500); // 25 mins initial
  const [timerPreset, setTimerPreset] = useState<number>(25); // minutes
  const [timerCategory, setTimerCategory] = useState<string>("CODING");
  const [timerTitle, setTimerTitle] = useState("");
  const [timerInterruptionInput, setTimerInterruptionInput] = useState("");
  const [timerLoggedInterruptions, setTimerLoggedInterruptions] = useState<string[]>([]);
  const [focusQuality, setFocusQuality] = useState(8);
  const [productivityScore, setProductivityScore] = useState(8);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Spaced Repetition Flashcards Review states
  const [activeReviewCard, setActiveReviewCard] = useState<Flashcard | null>(null);
  const [showFlashcardAnswer, setShowFlashcardAnswer] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("all");
  const [newFlashcardFront, setNewFlashcardFront] = useState("");
  const [newFlashcardBack, setNewFlashcardBack] = useState("");
  const [newFlashcardSubject, setNewFlashcardSubject] = useState("subj-1");

  // Task Manager states
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "URGENT">("MEDIUM");
  const [newTaskCategory, setNewTaskCategory] = useState<"STUDY" | "CODING" | "WORKOUT" | "MEDITATION" | "READING" | "CAREER" | "LIFE" | "OTHER">("CODING");
  const [newTaskDueDate, setNewTaskDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [newTaskEstTime, setNewTaskEstTime] = useState(60);
  const [newTaskTagsString, setNewTaskTagsString] = useState("");
  const [newTaskProjectId, setNewTaskProjectId] = useState("");

  // Fitness states
  const [newWorkoutTitle, setNewWorkoutTitle] = useState("");
  const [newWorkoutType, setNewWorkoutType] = useState<"STRENGTH" | "CARDIO" | "STRETCHING" | "MEDITATION" | "HIIT">("STRENGTH");
  const [newWorkoutDuration, setNewWorkoutDuration] = useState(30);
  const [newWorkoutCalories, setNewWorkoutCalories] = useState(250);
  const [newWorkoutNotes, setNewWorkoutNotes] = useState("");

  // Journaling states
  const [activeJournalTemplate, setActiveJournalTemplate] = useState<"MORNING" | "EVENING" | "BRAIN_DUMP" | "DECISION" | "CUSTOM">("MORNING");
  const [journalAnswers, setJournalAnswers] = useState<{ [prompt: string]: string }>({});

  // -------------------------
  // EXTRACTED n8n STAGE 4-5 STATES (Backward compatibility)
  // -------------------------
  const [customTask, setCustomTask] = useState("Build an auto-summarization system for research papers");
  const [focusHours, setFocusHours] = useState(10);
  const [isLoadingAgents, setIsLoadingAgents] = useState(false);
  const [activeAgentIndex, setActiveAgentIndex] = useState<number | null>(null);
  const [executionResult, setExecutionResult] = useState<any>(null);
  const [executionLogs, setExecutionLogs] = useState<string[]>([]);
  const [isLiveGemini, setIsLiveGemini] = useState<boolean | null>(null);
  const [nodes, setNodes] = useState<any[]>([
    { id: "webhook", name: "On Webhook", type: "trigger", icon: "WEB", color: "bg-blue-500", x: 60, y: 160, desc: "Listening on /api/v1/support" },
    { id: "manager", name: "Manager Agent", type: "router", icon: "MGR", color: "bg-orange-500", x: 280, y: 160, desc: "Orchestrating instructions..." },
    { id: "learning", name: "Learning Agent", type: "agent", icon: "AI", color: "bg-purple-500", x: 490, y: 60, desc: "Daily Engineering Roadmap" },
    { id: "research", name: "Research Agent", type: "agent", icon: "AG", color: "bg-green-500", x: 490, y: 160, desc: "Framework/API Harvester" },
    { id: "coding", name: "Coding Agent", type: "agent", icon: "COD", color: "bg-indigo-500", x: 490, y: 260, desc: "Generating scaffold code." },
    { id: "telegram", name: "Telegram Sender", type: "action", icon: "BOT", color: "bg-sky-500", x: 720, y: 160, desc: "In-chat deliverables" }
  ]);
  const [selectedNodeId, setSelectedNodeId] = useState<string>("manager");
  const [zoomLevel, setZoomLevel] = useState(100);

  // Telegram simulation states
  const [telegramMessages, setTelegramMessages] = useState<any[]>([
    { sender: "system", text: "🤖 Personal Operating System bot active. Welcome, Nikhil Kamble. Ready to expand your daily output to 48 hours?", time: "09:00 AM" },
    { sender: "user", text: "/start", time: "09:01 AM" },
    { sender: "system", text: "System Online!\nHardware: Windows 11 CPU Only\nAgents Available:\n- Learning Agent 📘\n- Research Agent 🔍\n- Project Agent 🎯\n- Coding Agent 💻\n- Career Agent 💼\n- Productivity Agent ⚡\n- Manager Agent 🧠\n\nRun /task <your task> to kick off a multi-agent generation loop.", time: "09:01 AM" }
  ]);
  const [telInput, setTelInput] = useState("");
  const [isTelTyping, setIsTelTyping] = useState(false);

  // Tool Sandbox States
  const [selectedTool, setSelectedTool] = useState<"code_sandbox" | "file_scanner" | "web_navigator" | "memory_sqlite">("code_sandbox");
  const [sandboxCommand, setSandboxCommand] = useState("console.log('Booting sandboxed runtime...');\n\nconst multiplier = 4.8;\nconst focusHours = 10;\n\nconsole.log('Effective engineering capacity check:', focusHours * multiplier, 'hours!');");
  const [sandboxArgs, setSandboxArgs] = useState("");
  const [sandboxStdout, setSandboxStdout] = useState("");
  const [sandboxStderr, setSandboxStderr] = useState("");
  const [isSandboxRunning, setIsSandboxRunning] = useState(false);

  // Task presets for quick trials
  const TASK_PRESETS = [
    { title: "Build an auto-summarization system for research papers", hours: 10, tag: "AI Engineering" },
    { title: "Deploy a local WhatsApp classification router", hours: 8, tag: "n8n Automation" },
    { title: "Set up full-stack Express boilerplate with authentication", hours: 12, tag: "Backend Development" },
    { title: "Optimize local vector DB indexes for CPU execution", hours: 6, tag: "Performance Optimization" }
  ];

  // -------------------------
  // LIFE CYCLE / PERSISTENCE
  // -------------------------
  useEffect(() => {
    const loadDbState = async () => {
      try {
        const response = await fetch('/api/ppos');
        if (response.ok) {
          const fetchedDb = await response.json();
          setDb(fetchedDb);
        } else {
          console.warn("Express backend response failed, utilizing offline default seed states.");
        }
      } catch (err) {
        console.error("Failed to fetch persistent state. Operating in localized memory thread.", err);
      } finally {
        setIsLoadingDb(false);
      }
    };
    loadDbState();
  }, []);

  // Global Cmd+K / Ctrl+K listener for Command Palette
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  // Trigger recommendation immediately when DB is fully loaded
  useEffect(() => {
    if (!isLoadingDb) {
      handleGetAiRecommendation();
    }
  }, [isLoadingDb]);

  const saveDbState = async (updatedDb: PPOSDatabase) => {
    setDb(updatedDb);
    try {
      await fetch('/api/ppos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedDb)
      });
    } catch (err) {
      console.error("Local file system backup synchronization failure:", err);
    }
  };

  const handleAwardPoints = (points: number, xp: number, coins: number, activityName: string) => {
    const updatedDb = {
      ...db,
      pointsTotal: (db.pointsTotal || 0) + points,
      xpTotal: (db.xpTotal || 0) + xp,
      coinsTotal: (db.coinsTotal || 0) + coins,
      history: [
        ...(db.history || []),
        {
          id: `hist-auto-${Date.now()}`,
          title: activityName,
          type: "TASK" as const,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          pointsEarned: points,
          xpEarned: xp,
          coinsEarned: coins,
          notes: "Auto-calculated and synchronized reward curves."
        }
      ]
    };
    saveDbState(updatedDb);
  };

  const handleGetAiRecommendation = async () => {
    setIsRecommendLoading(true);
    try {
      const response = await fetch('/api/ppos/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tasks: db.tasks,
          habits: db.habits,
          subjects: db.subjects,
          healthMetrics: db.healthMetrics
        })
      });
      if (response.ok) {
        const data = await response.json();
        setAiRecommendation(data.recommendation);
      }
    } catch (err) {
      console.error("Could not populate AI recommendations.", err);
      setAiRecommendation("### 💡 AI OS Co-Pilot Diagnostic\n- **Status**: Live connection failed.\n- **Fallback Suggestion**: Complete your high-priority active tasks: **Design a local audio translation model pipeline**.");
    } finally {
      setIsRecommendLoading(false);
    }
  };

  // -------------------------
  // DEEP WORK TIMER COMPONENT LOGIC
  // -------------------------
  useEffect(() => {
    if (isTimerRunning) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            handleCompleteTimerSession();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isTimerRunning, timerSeconds]);

  const toggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const resetTimer = (mins: number = 25) => {
    setIsTimerRunning(false);
    setTimerPreset(mins);
    setTimerSeconds(mins * 60);
  };

  const handleCompleteTimerSession = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setIsTimerRunning(false);

    // Save completed session into DB
    const newSession = {
      id: "sess-" + Date.now(),
      title: timerTitle.trim() || `Completed ${timerPreset}m ${timerCategory} Deep Work block`,
      duration: timerPreset,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      productivityScore: productivityScore,
      focusQuality: focusQuality,
      distractions: timerLoggedInterruptions.length,
      interruptions: [...timerLoggedInterruptions],
      category: timerCategory
    };

    const updatedDb = {
      ...db,
      deepWorkSessions: [newSession, ...db.deepWorkSessions]
    };

    // Auto-credit completed focus hours metrics
    const todayStr = new Date().toISOString().split('T')[0];
    const todayHealth = updatedDb.healthMetrics[todayStr] || { waterIntake: 0, caloriesConsumed: 0 };
    // Let's increment today's steps or leave it as is
    updatedDb.healthMetrics[todayStr] = {
      ...todayHealth
    };

    saveDbState(updatedDb);
    alert(`🎉 Phenomenal! Locked in ${timerPreset} minutes of deep focus. Block committed to persistent ledger.`);
    
    // Reset timer parameters
    setTimerTitle("");
    setTimerLoggedInterruptions([]);
    setTimerSeconds(timerPreset * 60);
  };

  const handleLogInterruption = () => {
    if (!timerInterruptionInput.trim()) return;
    setTimerLoggedInterruptions([...timerLoggedInterruptions, timerInterruptionInput.trim()]);
    setTimerInterruptionInput("");
  };

  // -------------------------
  // TASK ENGINE LOGIC
  // -------------------------
  const handleToggleTaskStatus = (taskId: string) => {
    const updatedTasks = db.tasks.map((task) => {
      if (task.id === taskId) {
        const nextStatus = task.status === "COMPLETED" ? "IN_PROGRESS" : "COMPLETED";
        return {
          ...task,
          status: nextStatus as "TODO" | "IN_PROGRESS" | "COMPLETED",
          completedAt: nextStatus === "COMPLETED" ? new Date().toISOString() : undefined
        };
      }
      return task;
    });

    saveDbState({ ...db, tasks: updatedTasks });
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    const updatedTasks = db.tasks.map((task) => {
      if (task.id === taskId) {
        const updatedSub = task.subtasks.map((st) => {
          if (st.id === subtaskId) {
            return { ...st, completed: !st.completed };
          }
          return st;
        });
        return { ...task, subtasks: updatedSub };
      }
      return task;
    });

    saveDbState({ ...db, tasks: updatedTasks });
  };

  const handleDeleteTask = (taskId: string) => {
    const updatedTasks = db.tasks.filter(t => t.id !== taskId);
    saveDbState({ ...db, tasks: updatedTasks });
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const tags = newTaskTagsString.split(",").map(t => t.trim()).filter(Boolean);
    const newTask: Task = {
      id: "task-" + Date.now(),
      title: newTaskTitle.trim(),
      description: newTaskDesc.trim() || undefined,
      status: "TODO",
      priority: newTaskPriority,
      category: newTaskCategory,
      dueDate: newTaskDueDate || undefined,
      estimatedTime: newTaskEstTime,
      actualTime: 0,
      tags: tags,
      subtasks: [],
      dependencies: [],
      createdAt: new Date().toISOString()
    };

    saveDbState({
      ...db,
      tasks: [newTask, ...db.tasks]
    });

    // Reset task form inputs
    setNewTaskTitle("");
    setNewTaskDesc("");
    setNewTaskTagsString("");
  };

  // -------------------------
  // ACTIVE STUDY / FLASHCARDS LEITNER SYSTEM
  // -------------------------
  const startFlashcardReview = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    // Find flashcards whose nextReviewDate is <= today
    const cardsDue = db.flashcards.filter((card) => {
      if (selectedSubjectId !== "all" && card.subjectId !== selectedSubjectId) return false;
      return card.nextReviewDate <= todayStr;
    });

    if (cardsDue.length > 0) {
      // Pick the card with the lowest box value (highest priority recall first)
      const sorted = [...cardsDue].sort((a, b) => a.box - b.box);
      setActiveReviewCard(sorted[0]);
      setShowFlashcardAnswer(false);
    } else {
      setActiveReviewCard(null);
      // Fallback: Pick any random card to study
      const anyAvailable = db.flashcards.filter(c => selectedSubjectId === "all" || c.subjectId === selectedSubjectId);
      if (anyAvailable.length > 0) {
        const randomCard = anyAvailable[Math.floor(Math.random() * anyAvailable.length)];
        setActiveReviewCard(randomCard);
        setShowFlashcardAnswer(false);
      }
    }
  };

  const handleGradeFlashcard = (grade: "EASY" | "MEDIUM" | "HARD") => {
    if (!activeReviewCard) return;

    let nextBox = activeReviewCard.box;
    let nextReviewDate = new Date();

    if (grade === "EASY") {
      // Move up a Leitner Box (cap at Box 5)
      nextBox = Math.min(5, nextBox + 1);
    } else if (grade === "HARD") {
      // Return back to Box 1 for intense active review
      nextBox = 1;
    }

    // Assign spaced recall delays based on box numbers
    // Box 1: daily (+1 day)
    // Box 2: every 2 days (+2 days)
    // Box 3: weekly (+5 days)
    // Box 4: bi-weekly (+10 days)
    // Box 5: monthly (+25 days)
    const daysToAdd = nextBox === 1 ? 1 : nextBox === 2 ? 2 : nextBox === 3 ? 5 : nextBox === 4 ? 10 : 25;
    nextReviewDate.setDate(nextReviewDate.getDate() + daysToAdd);

    const updatedFlashcards = db.flashcards.map((card) => {
      if (card.id === activeReviewCard.id) {
        return {
          ...card,
          box: nextBox,
          nextReviewDate: nextReviewDate.toISOString().split('T')[0],
          status: nextBox === 5 ? "MASTERED" as const : "REVIEW" as const,
          history: [...card.history, { date: new Date().toISOString().split('T')[0], response: grade }]
        };
      }
      return card;
    });

    saveDbState({
      ...db,
      flashcards: updatedFlashcards
    });

    // Pick the next review card
    setTimeout(() => {
      startFlashcardReview();
    }, 100);
  };

  const handleCreateFlashcard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFlashcardFront.trim() || !newFlashcardBack.trim()) return;

    const newCard: Flashcard = {
      id: "fc-" + Date.now(),
      subjectId: newFlashcardSubject,
      front: newFlashcardFront.trim(),
      back: newFlashcardBack.trim(),
      box: 1,
      nextReviewDate: new Date().toISOString().split('T')[0],
      status: "NEW",
      history: []
    };

    saveDbState({
      ...db,
      flashcards: [newCard, ...db.flashcards]
    });

    setNewFlashcardFront("");
    setNewFlashcardBack("");
    alert("Flashcard successfully loaded into Leitner spacing Box 1.");
  };

  const handleAddStudyTopic = (subjectId: string, topicName: string) => {
    if (!topicName.trim()) return;

    const updatedSubjects = db.subjects.map((sub) => {
      if (sub.id === subjectId) {
        const newTopic = {
          id: "top-" + Date.now(),
          name: topicName,
          status: "NOT_STARTED" as const
        };
        return {
          ...sub,
          topics: [...sub.topics, newTopic]
        };
      }
      return sub;
    });

    saveDbState({ ...db, subjects: updatedSubjects });
  };

  const handleToggleTopicStatus = (subjectId: string, topicId: string) => {
    const updatedSubjects = db.subjects.map((sub) => {
      if (sub.id === subjectId) {
        const updatedTopics = sub.topics.map((top) => {
          if (top.id === topicId) {
            const nextStatus = top.status === "NOT_STARTED" ? "IN_PROGRESS" : 
                             top.status === "IN_PROGRESS" ? "MASTERED" : 
                             "NOT_STARTED";
            return {
              ...top,
              status: nextStatus as any,
              lastStudied: nextStatus === "MASTERED" ? new Date().toISOString() : top.lastStudied
            };
          }
          return top;
        });
        return { ...sub, topics: updatedTopics };
      }
      return sub;
    });

    saveDbState({ ...db, subjects: updatedSubjects });
  };

  // -------------------------
  // FITNESS & HEALTH METRICS LOGGERS
  // -------------------------
  const handleModifyHealthMetric = (type: "water" | "steps" | "calories" | "sleep", delta: number) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const todayMetrics = db.healthMetrics[todayStr] || { waterIntake: 0, caloriesConsumed: 0, steps: 0, sleepHours: 8 };

    const updatedMetrics = { ...db.healthMetrics };
    if (type === "water") {
      updatedMetrics[todayStr] = {
        ...todayMetrics,
        waterIntake: Math.max(0, (todayMetrics.waterIntake || 0) + delta)
      };
    } else if (type === "steps") {
      updatedMetrics[todayStr] = {
        ...todayMetrics,
        steps: Math.max(0, (todayMetrics.steps || 0) + delta)
      };
    } else if (type === "calories") {
      updatedMetrics[todayStr] = {
        ...todayMetrics,
        caloriesConsumed: Math.max(0, (todayMetrics.caloriesConsumed || 0) + delta)
      };
    } else if (type === "sleep") {
      updatedMetrics[todayStr] = {
        ...todayMetrics,
        sleepHours: Math.max(0, (todayMetrics.sleepHours || 0) + delta)
      };
    }

    saveDbState({ ...db, healthMetrics: updatedMetrics });
  };

  const handleLogWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkoutTitle.trim()) return;

    const newWorkout: WorkoutLog = {
      id: "work-" + Date.now(),
      date: new Date().toISOString().split('T')[0],
      type: newWorkoutType,
      title: newWorkoutTitle.trim(),
      duration: newWorkoutDuration,
      caloriesBurned: newWorkoutCalories,
      notes: newWorkoutNotes.trim() || undefined,
      exercises: []
    };

    saveDbState({
      ...db,
      workoutLogs: [newWorkout, ...db.workoutLogs]
    });

    setNewWorkoutTitle("");
    setNewWorkoutNotes("");
  };

  // -------------------------
  // JOURNAL LOGIC
  // -------------------------
  const handleCreateJournalEntry = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newEntry: JournalEntry = {
      id: "journ-" + Date.now(),
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toISOString(),
      templateId: activeJournalTemplate,
      title: `${activeJournalTemplate.replace("_", " ")} Reflection`,
      answers: { ...journalAnswers }
    };

    saveDbState({
      ...db,
      journalEntries: [newEntry, ...db.journalEntries]
    });

    setJournalAnswers({});
    alert("Reflection captured securely on persistent JSON storage thread.");
  };

  const handleQuickPresetAnswer = (prompt: string, text: string) => {
    setJournalAnswers({
      ...journalAnswers,
      [prompt]: text
    });
  };

  // -------------------------
  // EXTRACTED BACKWARD COMPATIBLE AGENT FLOWS
  // -------------------------
  const executeOSWorkflow = async (taskString: string, hours: number) => {
    setIsLoadingAgents(true);
    setExecutionLogs([]);
    setActiveAgentIndex(null);

    const stages = [
      { log: "Initializing Manager orchestrator loop...", delay: 200 },
      { log: "Connecting Local Memory: Loaded ppos_db.json safely on thread...", delay: 400 },
      { log: "Querying Gemini API server endpoints...", delay: 800 },
      { log: "Manager Agent: Task parsed successfully. Mapping dependencies...", delay: 1400 },
      { log: "Learning Agent: Calculating high-ROI topics on student context...", delay: 1800 },
      { log: "Research Agent: Harvesting lightweight local toolchains...", delay: 2200 },
      { log: "Coding Agent: Generating optimized Typescript scaffold boilerplate...", delay: 3000 },
      { log: "Consolidating final outputs inside n8n JSON compiler...", delay: 3800 }
    ];

    stages.forEach((stage) => {
      setTimeout(() => {
        setExecutionLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${stage.log}`]);
      }, stage.delay);
    });

    try {
      const response = await fetch('/api/run-agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: taskString, focusHours: hours })
      });
      const data = await response.json();
      
      setTimeout(() => {
        setExecutionResult(data);
        setIsLiveGemini(data.live);
        setIsLoadingAgents(false);
        setActiveAgentIndex(0); 
      }, 4000);

    } catch (err) {
      console.error("Pipeline failure: ", err);
      setTimeout(() => {
        setIsLoadingAgents(false);
      }, 4000);
    }
  };

  const handleCopyWorkflow = () => {
    const workflow = {
      name: "Personal AI OS Orchestrator",
      nodes: nodes.map(n => ({
        id: n.id,
        type: `n8n-nodes-base.${n.type === 'trigger' ? 'webhook' : 'httpRequest'}`,
        parameters: {
          path: n.id === 'webhook' ? 'v1/support' : undefined,
          url: n.id !== 'webhook' ? `http://localhost:3000/api/agents/${n.id}` : undefined
        }
      }))
    };
    navigator.clipboard.writeText(JSON.stringify(workflow, null, 2));
    alert("🚀 n8n JSON pipeline blueprint copied to system clipboard! Paste directly into n8n workflows canvas.");
  };

  // Sandbox simulation execution
  const executeSandboxTool = async () => {
    setIsSandboxRunning(true);
    setSandboxStdout("");
    setSandboxStderr("");
    try {
      const response = await fetch('/api/tools/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool: selectedTool, command: sandboxCommand, args: sandboxArgs })
      });
      const data = await response.json();
      if (data.status === 'success') {
        setSandboxStdout(data.stdout || "Success (void output)");
      } else {
        setSandboxStderr(data.stderr || "Error during transaction execution");
      }
    } catch (err: any) {
      setSandboxStderr("Sandbox Connection Interrupted: " + err.message);
    } finally {
      setIsSandboxRunning(false);
    }
  };

  // Telegram bot simulation sending
  const handleTelegramSend = async () => {
    if (!telInput.trim()) return;
    const userMsg = telInput;
    setTelegramMessages(prev => [...prev, { sender: "user", text: userMsg, time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }]);
    setTelInput("");
    setIsTelTyping(true);

    try {
      const response = await fetch('/api/run-agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: userMsg, focusHours: 10 })
      });
      const data = await response.json();
      
      setIsTelTyping(false);
      const textResponse = `🤖 *Manager Agent*: Coordination successfully complete!\n\n*Overall Goal*: ${data.manager_summary}\n\n*Key Highlights Generated*:\n` +
        data.agent_logs.map((log: any) => `*${log.agent_name}*: ${log.thought}`).join("\n\n") + 
        `\n\n_Type_ /workflow _to receive the fully valid n8n JSON file directly into Telegram instructions._`;

      setTelegramMessages(prev => [...prev, { sender: "system", text: textResponse, time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }]);
    } catch (err) {
      setIsTelTyping(false);
      setTelegramMessages(prev => [...prev, { sender: "system", text: "⚠️ Gemini pipeline offline. Using simulated co-pilot routing.", time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }]);
    }
  };

  // Helpers
  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTodayMetric = (type: "water" | "steps" | "calories" | "sleep") => {
    const todayStr = new Date().toISOString().split('T')[0];
    const today = db.healthMetrics[todayStr] || { waterIntake: 0, caloriesConsumed: 0, steps: 0, sleepHours: 8 };
    if (type === "water") return today.waterIntake || 0;
    if (type === "steps") return today.steps || 0;
    if (type === "calories") return today.caloriesConsumed || 0;
    if (type === "sleep") return today.sleepHours || 0;
    return 0;
  };

  // Render components
  return (
    <div className="min-h-screen bg-[#090C15] text-gray-100 flex font-sans antialiased">
      
      {/* LEFT SIDE NAVIGATION RAIL */}
      <nav className="w-64 bg-[#0F1424] border-r border-[#1C2541] flex flex-col justify-between shrink-0">
        <div>
          {/* App Brand Header */}
          <div className="p-6 border-b border-[#1C2541] flex items-center gap-3 bg-gradient-to-r from-[#11182C] to-[#0F1424]">
            <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/10">
              <Cpu className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold text-white tracking-wide uppercase">PPOS Co-Pilot</h1>
              <span className="text-[10px] font-bold text-gray-500">Nikhil Kamble &bull; Windows 11</span>
            </div>
          </div>

          {/* Navigation items list */}
          <div className="p-4 space-y-1.5">
            <button 
              onClick={() => setCurrentTab("dashboard")} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${currentTab === "dashboard" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <Compass className="w-4 h-4" />
              Overview Dashboard
            </button>
            <button 
              onClick={() => setCurrentTab("universal-objects")} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${currentTab === "universal-objects" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <Layers className="w-4 h-4 text-purple-400 animate-pulse" />
              Universal Object System
            </button>
            <button 
              onClick={() => setCurrentTab("tasks")} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${currentTab === "tasks" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <CheckSquare className="w-4 h-4" />
              Task & Project Ledger
            </button>
            <button 
              onClick={() => { setCurrentTab("study"); startFlashcardReview(); }} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${currentTab === "study" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <BookOpen className="w-4 h-4" />
              Syllabus Study Recall
            </button>
            <button 
              onClick={() => setCurrentTab("fitness")} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${currentTab === "fitness" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <Dumbbell className="w-4 h-4" />
              Fitness & Bio Logs
            </button>
            <button 
              onClick={() => setCurrentTab("journal")} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${currentTab === "journal" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <FileText className="w-4 h-4" />
              Mindful Reflection
            </button>
            <button 
              onClick={() => setCurrentTab("analytics")} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${currentTab === "analytics" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <BarChart2 className="w-4 h-4" />
              Unified Bio Analytics
            </button>
            <button 
              onClick={() => setCurrentTab("statistics")} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${currentTab === "statistics" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <BarChart2 className="w-4 h-4 text-pink-400 animate-pulse" />
              Detailed Core Statistics
            </button>

            <div className="h-px bg-[#1C2541] my-2"></div>
            <span className="text-[9px] font-black tracking-widest uppercase text-gray-500 block px-4 py-1">Sprints & Organizers</span>

            <button 
              onClick={() => setCurrentTab("life-areas")} 
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${currentTab === "life-areas" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <Layers className="w-4 h-4 text-orange-400" />
              Life Area Categories
            </button>
            <button 
              onClick={() => setCurrentTab("goals")} 
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${currentTab === "goals" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <Award className="w-4 h-4 text-amber-500" />
              Advanced Goals Sprints
            </button>
            <button 
              onClick={() => setCurrentTab("deep-work")} 
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${currentTab === "deep-work" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <Clock className="w-4 h-4 text-rose-500" />
              Deep Focus Chamber
            </button>
            <button 
              onClick={() => setCurrentTab("time-blocking")} 
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${currentTab === "time-blocking" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <Calendar className="w-4 h-4 text-indigo-400" />
              Focus Block Planner
            </button>
            <button 
              onClick={() => setCurrentTab("kanban")} 
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${currentTab === "kanban" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <Layers className="w-4 h-4 text-blue-400" />
              Project Kanban Hub
            </button>
            <button 
              onClick={() => setCurrentTab("automation-scoring")} 
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${currentTab === "automation-scoring" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <Zap className="w-4 h-4 text-amber-400" />
              Automation & Scoring
            </button>
            <button 
              onClick={() => setCurrentTab("timeline-review")} 
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${currentTab === "timeline-review" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <Activity className="w-4 h-4 text-emerald-400" />
              Timeline & Review
            </button>
            <button 
              onClick={() => setCurrentTab("export-data")} 
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${currentTab === "export-data" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <Database className="w-4 h-4 text-teal-400" />
              Data Ownership Vault
            </button>
            <button 
              onClick={() => setCurrentTab("archive")} 
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${currentTab === "archive" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <AlertCircle className="w-4 h-4 text-rose-400 animate-pulse" />
              Vault Archive & Search
            </button>
            <div className="h-px bg-[#1C2541] my-4"></div>
            <button 
              onClick={() => setCurrentTab("n8n")} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${currentTab === "n8n" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <Layers className="w-4 h-4" />
              n8n Flow Workspace
            </button>
            <button 
              onClick={() => setCurrentTab("sandbox")} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${currentTab === "sandbox" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <Terminal className="w-4 h-4" />
              Tool Execution VM
            </button>
            <button 
              onClick={() => setCurrentTab("telegram")} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${currentTab === "telegram" ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <Send className="w-4 h-4" />
              Telegram Mobile Bot
            </button>
          </div>
        </div>

        {/* Footer info (Host system logs link) */}
        <div className="p-4 border-t border-[#1C2541] bg-[#0A0D1A]">
          <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-3.5 h-3.5 text-orange-500" />
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Local DB Thread</span>
            </div>
            <span className="text-[9px] px-1.5 py-0.5 bg-green-500/10 border border-green-500/30 text-green-400 font-bold uppercase rounded">Synced</span>
          </div>
        </div>
      </nav>

      {/* MAIN CONTAINER WINDOW */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#070913] relative overflow-hidden">
        {/* Background ambient lighting */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/5 rounded-full filter blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/5 rounded-full filter blur-3xl pointer-events-none"></div>

        {/* Loading overlay for entire PPOS system */}
        {isLoadingDb && (
          <div className="absolute inset-0 bg-[#070913] z-50 flex flex-col items-center justify-center">
            <RefreshCw className="w-10 h-10 text-orange-500 animate-spin mb-3" />
            <span className="text-sm font-bold text-gray-300">Synchronizing Local State Ledgers...</span>
            <p className="text-xs text-gray-500 mt-1">Booting personal sqlite storage threads & memory mapping layers.</p>
          </div>
        )}

        {/* Dynamic header of the workspace */}
        <header className="h-16 border-b border-[#1C2541] flex items-center justify-between px-8 bg-[#0C1122]/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-extrabold text-white uppercase tracking-wider">
              {currentTab === "dashboard" ? "Core Executive Operating System" :
               currentTab === "universal-objects" ? "Unified Universal Object System" :
               currentTab === "statistics" ? "Core Activity Analytics & Statistics" :
               currentTab === "archive" ? "Vault Historical Archive & Deep Search" :
               currentTab === "tasks" ? "Active Task & Backlog Syllabus Ledger" :
               currentTab === "study" ? "Spaced Repetition Active Recall Module" :
               currentTab === "fitness" ? "Physiological Logging & Habit Matrices" :
               currentTab === "journal" ? "Mindful Reflection Repository" :
               currentTab === "analytics" ? "Physiological & Cognitive Analytics" :
               currentTab === "n8n" ? "n8n Visual Multi-Agent Pipeline" :
               currentTab === "sandbox" ? "Intelligent Sandbox VM Evaluator" :
               currentTab === "telegram" ? "Telegram Mobilizer Console" :
               currentTab === "life-areas" ? "Dynamic Custom Category Sprints" :
               currentTab === "goals" ? "Strategic Goals & Sub-Goal Trees" :
               currentTab === "deep-work" ? "Deep Work Focus Chamber" :
               currentTab === "time-blocking" ? "Fluid Focus Block Planner" :
               currentTab === "kanban" ? "Agile Kanban Project boards" :
               currentTab === "automation-scoring" ? "Scoring Rules & Achievements" :
               currentTab === "timeline-review" ? "Chronological Progress Feed" :
               "Secure Data Ownership Vault"}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-semibold text-gray-400 font-mono">Date today: {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
        </header>

        {/* Dynamic body of selected tab view */}
        <div className="flex-1 overflow-y-auto p-8">
          
          {/* TAB 1: EXECUTIVE DASHBOARD */}
          {currentTab === "dashboard" && (
            <div className="space-y-6">
              
              {/* Co-Pilot Top Welcome Row */}
              <div className="flex flex-col md:flex-row gap-6 items-stretch">
                
                {/* Real-time Status Card block */}
                <div className="w-full md:w-1/3 p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl flex flex-col justify-between shadow-xl">
                  <div>
                    <span className="text-[10px] font-extrabold text-orange-500 uppercase tracking-wider block mb-1">Executive Focus Block</span>
                    <h3 className="text-lg font-bold text-white mb-2">Welcome Back, Nikhil!</h3>
                    <p className="text-xs text-gray-400 leading-relaxed">Let's compress your 24-hour capacity limit. Keep distraction tabs to zero and execute your high priority topic items.</p>
                  </div>
                  <div className="mt-6 pt-6 border-t border-[#1C2541] grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] text-gray-400 block font-bold uppercase tracking-wider">Focus Target</span>
                      <span className="text-base font-black text-white">{db.settings.focusHoursTarget} Hrs</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400 block font-bold uppercase tracking-wider">Active Streak</span>
                      <span className="text-base font-black text-white">{db.habits.find(h => h.id === "habit-1")?.streak || 5} Days</span>
                    </div>
                  </div>
                </div>

                {/* Intelligent AI Co-Pilot Recommendation (Gemini API) */}
                <div className="flex-1 p-6 bg-gradient-to-br from-[#131A35] to-[#0F1424] border border-[#242F53] rounded-2xl flex flex-col justify-between relative shadow-xl overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full filter blur-2xl group-hover:bg-orange-500/15 transition-all"></div>
                  
                  <div className="relative">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-orange-400" />
                        <span className="text-xs font-bold text-white uppercase tracking-wider">AI Co-Pilot Recommendation</span>
                      </div>
                      <button 
                        onClick={handleGetAiRecommendation}
                        disabled={isRecommendLoading}
                        className="p-1.5 px-3 bg-orange-500 hover:bg-orange-600 rounded-lg text-[10px] font-extrabold tracking-wide uppercase text-white flex items-center gap-1.5 active:scale-95 transition-all"
                      >
                        <RefreshCw className={`w-3 h-3 ${isRecommendLoading ? 'animate-spin' : ''}`} />
                        {isRecommendLoading ? "Updating" : "Get Advice"}
                      </button>
                    </div>

                    <div className="text-xs leading-relaxed text-gray-300 whitespace-pre-line prose prose-xs max-h-48 overflow-y-auto">
                      {aiRecommendation ? (
                        aiRecommendation.split("\n").map((line, idx) => {
                          if (line.startsWith("###") || line.startsWith("##")) {
                            return <h3 key={idx} className="text-xs font-bold text-white pt-1 pb-0.5 uppercase tracking-wide border-b border-white/5">{line.replace(/###|##/g, "")}</h3>;
                          }
                          if (line.startsWith("-")) {
                            return <div key={idx} className="flex items-start gap-1.5 py-0.5"><ChevronRight className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" /><span>{line.replace("-", "")}</span></div>;
                          }
                          return <p key={idx} className="text-gray-300 my-0.5">{line}</p>;
                        })
                      ) : (
                        <div className="italic text-gray-400">Loading dynamic AI suggestions... Integrating model matrices.</div>
                      )}
                    </div>
                  </div>

                  <div className="text-[9.5px] text-gray-500 border-t border-white/5 pt-3 mt-3 flex items-center justify-between">
                    <span>Engine: Google Gemini 3.5 Flash Model API &bull; Server Side Proxy</span>
                    <span className="font-mono text-orange-400">Context: Tasks, Habits & Syllabus active logs</span>
                  </div>
                </div>
              </div>

              {/* Middle Row: Deep Work Countdown Timer & Dynamic Health Widgets */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* 1. Deep Work Focus Counter */}
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl flex flex-col justify-between shadow-xl">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-extrabold text-orange-500 uppercase tracking-wider block">Cognitive Focus Timer</span>
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{timerCategory} Mode</span>
                    </div>

                    {/* Dynamic counting text */}
                    <div className="flex flex-col items-center py-4">
                      <span className={`text-5xl font-black font-mono tracking-tight text-white ${isTimerRunning ? 'animate-pulse text-orange-400' : ''}`}>
                        {formatTime(timerSeconds)}
                      </span>
                      <div className="flex items-center gap-1.5 mt-2 bg-white/5 border border-white/5 rounded-full px-2.5 py-1 text-[10px] text-gray-400">
                        <Clock className="w-3 h-3 text-orange-400" />
                        <span>Duration: {timerPreset} Minutes</span>
                      </div>
                    </div>

                    {/* Presets buttons */}
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      <button onClick={() => resetTimer(25)} className="py-1 bg-white/5 hover:bg-white/10 rounded-lg text-[10px] font-bold">25 Min</button>
                      <button onClick={() => resetTimer(50)} className="py-1 bg-white/5 hover:bg-white/10 rounded-lg text-[10px] font-bold">50 Min</button>
                      <button onClick={() => resetTimer(90)} className="py-1 bg-white/5 hover:bg-white/10 rounded-lg text-[10px] font-bold">90 Min</button>
                    </div>

                    <div className="mt-4 space-y-2">
                      <input 
                        type="text" 
                        placeholder="What are you focusing on?"
                        value={timerTitle}
                        onChange={(e) => setTimerTitle(e.target.value)}
                        className="w-full bg-[#1A2238] border border-white/5 rounded-lg p-2 text-[11px] focus:outline-none focus:border-orange-500"
                      />
                      <div className="flex gap-2">
                        <select 
                          value={timerCategory}
                          onChange={(e) => setTimerCategory(e.target.value)}
                          className="flex-1 bg-[#1A2238] border border-white/5 rounded-lg p-2 text-[11px]"
                        >
                          <option value="CODING">Coding Block</option>
                          <option value="STUDY">Active Study</option>
                          <option value="RESEARCH">AI Research</option>
                          <option value="MEDITATION">Meditation</option>
                        </select>
                        <button 
                          onClick={toggleTimer} 
                          className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold text-white transition-all ${isTimerRunning ? 'bg-red-500 hover:bg-red-600' : 'bg-orange-500 hover:bg-orange-600'}`}
                        >
                          {isTimerRunning ? "Pause" : "Start"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Physiological loggers (Today's metrics) */}
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl flex flex-col justify-between shadow-xl">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-extrabold text-orange-500 uppercase tracking-wider block">Physiological Loggers</span>
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Today's metrics</span>
                    </div>

                    <div className="space-y-3.5">
                      {/* Water intake log */}
                      <div className="flex items-center justify-between p-2.5 bg-white/5 rounded-xl border border-white/5">
                        <div className="flex items-center gap-2.5">
                          <Droplet className="w-4 h-4 text-blue-400" />
                          <div>
                            <span className="text-xs font-bold block text-gray-200">Water Logged</span>
                            <span className="text-[10px] text-gray-400">{getTodayMetric("water")} ml / {db.settings.waterTargetMl} ml</span>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => handleModifyHealthMetric("water", 250)} className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded text-[10px] font-extrabold">+250ml</button>
                          <button onClick={() => handleModifyHealthMetric("water", 500)} className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded text-[10px] font-extrabold">+500ml</button>
                        </div>
                      </div>

                      {/* Daily steps tracker */}
                      <div className="flex items-center justify-between p-2.5 bg-white/5 rounded-xl border border-white/5">
                        <div className="flex items-center gap-2.5">
                          <Activity className="w-4 h-4 text-emerald-400" />
                          <div>
                            <span className="text-xs font-bold block text-gray-200">Daily Steps</span>
                            <span className="text-[10px] text-gray-400">{getTodayMetric("steps")} steps / {db.settings.stepTarget}</span>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => handleModifyHealthMetric("steps", 1000)} className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded text-[10px] font-extrabold">+1k steps</button>
                        </div>
                      </div>

                      {/* Sleep logged */}
                      <div className="flex items-center justify-between p-2.5 bg-white/5 rounded-xl border border-white/5">
                        <div className="flex items-center gap-2.5">
                          <Moon className="w-4 h-4 text-indigo-400" />
                          <div>
                            <span className="text-xs font-bold block text-gray-200">Sleep Logged</span>
                            <span className="text-[10px] text-gray-400">{getTodayMetric("sleep")} hours rest</span>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => handleModifyHealthMetric("sleep", 0.5)} className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded text-[10px] font-extrabold">+0.5h</button>
                          <button onClick={() => handleModifyHealthMetric("sleep", -0.5)} className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded text-[10px] font-extrabold">-0.5h</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Spaced Repetition Flashcards Mini Box */}
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl flex flex-col justify-between shadow-xl">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-extrabold text-orange-500 uppercase tracking-wider block">Spaced Spacing (Leitner)</span>
                      <span className="text-[9px] px-1.5 py-0.5 bg-orange-500/10 border border-orange-500/30 text-orange-400 rounded font-bold uppercase tracking-wider">Active</span>
                    </div>

                    <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                      <span className="text-[10px] text-gray-400 block mb-1 uppercase tracking-wider font-extrabold">Active Card Backlog</span>
                      <div className="flex justify-between items-center mt-1.5">
                        <div>
                          <span className="text-2xl font-black text-white">
                            {db.flashcards.filter(c => c.box === 1).length}
                          </span>
                          <span className="text-[9px] text-gray-500 block uppercase font-bold mt-0.5">Box 1 (Daily)</span>
                        </div>
                        <div>
                          <span className="text-2xl font-black text-white">
                            {db.flashcards.filter(c => c.box === 2 || c.box === 3).length}
                          </span>
                          <span className="text-[9px] text-gray-500 block uppercase font-bold mt-0.5">Box 2-3 (Weekly)</span>
                        </div>
                        <div>
                          <span className="text-2xl font-black text-white">
                            {db.flashcards.filter(c => c.box === 4 || c.box === 5).length}
                          </span>
                          <span className="text-[9px] text-gray-500 block uppercase font-bold mt-0.5">Box 4-5 (Master)</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-white/5">
                      <button 
                        onClick={() => { setCurrentTab("study"); startFlashcardReview(); }}
                        className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-lg transition-all text-center flex items-center justify-center gap-2"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Start Active Recall Session
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Row: Habit Checklist and High Priority Tasks Shortcut */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Daily Habit Checklist */}
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#1C2541]">
                    <span className="text-[10px] font-extrabold text-orange-500 uppercase tracking-wider block">Daily Habit Matrix</span>
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Streaks active</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {db.habits.map((habit) => {
                      const todayStr = new Date().toISOString().split('T')[0];
                      const completedToday = habit.lastCompleted === todayStr;
                      return (
                        <div key={habit.id} className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-1.5 h-8 rounded-full ${habit.color}`}></div>
                            <div>
                              <span className="text-xs font-bold text-white block">{habit.name}</span>
                              <span className="text-[10px] text-gray-400">Streak: {habit.streak} days</span>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              const updatedHabits = db.habits.map((h) => {
                                if (h.id === habit.id) {
                                  const alreadyCompleted = h.lastCompleted === todayStr;
                                  return {
                                    ...h,
                                    lastCompleted: alreadyCompleted ? "" : todayStr,
                                    streak: alreadyCompleted ? Math.max(0, h.streak - 1) : h.streak + 1
                                  };
                                }
                                return h;
                              });
                              saveDbState({ ...db, habits: updatedHabits });
                            }}
                            className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-all ${completedToday ? 'bg-green-500 border-green-500 text-white' : 'border-white/15 hover:border-white/30 text-gray-400'}`}
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* High Priority Active Tasks List */}
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#1C2541]">
                    <span className="text-[10px] font-extrabold text-orange-500 uppercase tracking-wider block">Active High-Priority Backlog</span>
                    <button onClick={() => setCurrentTab("tasks")} className="text-[10px] font-bold text-orange-400 hover:text-orange-500 transition-all uppercase tracking-wider">Manage all</button>
                  </div>

                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {db.tasks.filter(t => t.status !== "COMPLETED").slice(0, 3).map((task) => (
                      <div key={task.id} className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => handleToggleTaskStatus(task.id)}
                            className="w-5 h-5 rounded-lg border border-white/20 hover:border-orange-500 flex items-center justify-center text-orange-500 text-xs transition-all"
                          >
                            {task.status === "COMPLETED" && <Check className="w-3.5 h-3.5" />}
                          </button>
                          <div>
                            <span className="text-xs font-bold text-white block leading-snug">{task.title}</span>
                            <span className="text-[10px] text-gray-400 font-mono">Category: {task.category} &bull; Priority: {task.priority}</span>
                          </div>
                        </div>
                        <span className="text-[9px] px-2 py-0.5 bg-red-500/10 border border-red-500/30 text-red-400 font-bold uppercase rounded">High</span>
                      </div>
                    ))}
                    {db.tasks.filter(t => t.status !== "COMPLETED").length === 0 && (
                      <p className="text-xs text-gray-500 italic py-4">Congratulations! No high priority tasks left on your ledger thread.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TASKS & PROJECTS */}
          {currentTab === "tasks" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Column: List of Tasks */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Active Tasks list */}
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                  <h3 className="text-xs font-extrabold text-orange-500 uppercase tracking-wider mb-4 pb-3 border-b border-[#1C2541]">Ongoing Backlog Tasks</h3>
                  
                  <div className="space-y-3.5">
                    {db.tasks.map((task) => (
                      <div key={task.id} className="p-4 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-all">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <button 
                              onClick={() => handleToggleTaskStatus(task.id)}
                              className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${task.status === "COMPLETED" ? "bg-orange-500 border-orange-500 text-white" : "border-white/20 hover:border-orange-500 text-orange-500"}`}
                            >
                              {task.status === "COMPLETED" && <Check className="w-4 h-4" />}
                            </button>
                            <div>
                              <span className={`text-xs font-bold block leading-snug ${task.status === "COMPLETED" ? 'line-through text-gray-500' : 'text-white'}`}>
                                {task.title}
                              </span>
                              {task.description && <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">{task.description}</p>}
                              
                              <div className="flex flex-wrap gap-2 mt-2">
                                <span className="text-[9px] font-bold text-orange-400 bg-orange-500/10 border border-orange-500/30 px-1.5 py-0.5 rounded uppercase">{task.category}</span>
                                <span className="text-[9px] font-mono text-gray-400 bg-white/5 px-1.5 py-0.5 rounded">Est: {task.estimatedTime}m</span>
                                {task.dueDate && <span className="text-[9px] font-mono text-gray-400 bg-white/5 px-1.5 py-0.5 rounded">Due: {task.dueDate}</span>}
                                {task.tags.map((tag, tIdx) => (
                                  <span key={tIdx} className="text-[9px] text-gray-400 bg-white/5 px-1.5 py-0.5 rounded font-semibold">#{tag}</span>
                                ))}
                              </div>
                            </div>
                          </div>

                          <button onClick={() => handleDeleteTask(task.id)} className="text-gray-500 hover:text-red-400 p-1 rounded-lg transition-all"><Trash2 className="w-4 h-4" /></button>
                        </div>

                        {/* Subtasks rendering (if any) */}
                        {task.subtasks && task.subtasks.length > 0 && (
                          <div className="mt-4 pl-9 space-y-2 border-t border-white/5 pt-3">
                            <span className="text-[10px] text-gray-400 font-extrabold uppercase block tracking-wider">Subtask breakdown:</span>
                            {task.subtasks.map((st) => (
                              <label key={st.id} className="flex items-center gap-2.5 text-[11px] font-semibold text-gray-300 cursor-pointer">
                                <input 
                                  type="checkbox" 
                                  checked={st.completed}
                                  onChange={() => handleToggleSubtask(task.id, st.id)}
                                  className="rounded border-white/20 text-orange-500 focus:ring-0 focus:ring-offset-0 bg-[#1A2238] w-3.5 h-3.5"
                                />
                                <span className={st.completed ? "line-through text-gray-500" : ""}>{st.title}</span>
                              </label>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                    {db.tasks.length === 0 && (
                      <p className="text-xs text-gray-500 italic py-6 text-center">No tasks mapped on your active registry. Write one on the right drawer.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Add Task and Project ledger summary */}
              <div className="space-y-6">
                
                {/* Create Task Form drawer */}
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                  <h3 className="text-xs font-extrabold text-orange-500 uppercase tracking-wider mb-4 pb-3 border-b border-[#1C2541]">Draft New Task Blueprint</h3>
                  
                  <form onSubmit={handleCreateTask} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Task title</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Define actionable output goal..."
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        className="w-full bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-orange-500 text-white font-medium"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Description / notes</label>
                      <textarea 
                        placeholder="Context or criteria..."
                        value={newTaskDesc}
                        onChange={(e) => setNewTaskDesc(e.target.value)}
                        className="w-full h-20 bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-orange-500 text-white font-medium resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Priority</label>
                        <select 
                          value={newTaskPriority}
                          onChange={(e) => setNewTaskPriority(e.target.value as any)}
                          className="w-full bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none text-white font-medium"
                        >
                          <option value="LOW">Low priority</option>
                          <option value="MEDIUM">Medium priority</option>
                          <option value="HIGH">High priority</option>
                          <option value="URGENT">Urgent priority</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Category</label>
                        <select 
                          value={newTaskCategory}
                          onChange={(e) => setNewTaskCategory(e.target.value as any)}
                          className="w-full bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none text-white font-medium"
                        >
                          <option value="CODING">Coding Block</option>
                          <option value="STUDY">Active Study</option>
                          <option value="WORKOUT">Workout Gym</option>
                          <option value="MEDITATION">Meditation</option>
                          <option value="READING">Reading</option>
                          <option value="LIFE">Personal Life</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Due Date</label>
                        <input 
                          type="date" 
                          value={newTaskDueDate}
                          onChange={(e) => setNewTaskDueDate(e.target.value)}
                          className="w-full bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none text-white font-medium"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Estimated time (mins)</label>
                        <input 
                          type="number" 
                          value={newTaskEstTime}
                          onChange={(e) => setNewTaskEstTime(Number(e.target.value))}
                          className="w-full bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none text-white font-medium"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Tags (comma-separated)</label>
                      <input 
                        type="text" 
                        placeholder="AI, n8n, compiler"
                        value={newTaskTagsString}
                        onChange={(e) => setNewTaskTagsString(e.target.value)}
                        className="w-full bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-orange-500 text-white font-medium"
                      />
                    </div>

                    <button 
                      type="submit" 
                      className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl tracking-wider uppercase transition-all shadow-md active:scale-98"
                    >
                      Commit Task Blueprint
                    </button>
                  </form>
                </div>

                {/* Active Projects List */}
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                  <h3 className="text-xs font-extrabold text-orange-500 uppercase tracking-wider mb-4 pb-3 border-b border-[#1C2541]">Milestone Portfolios</h3>
                  
                  <div className="space-y-3">
                    {db.projects.map((proj) => (
                      <div key={proj.id} className="p-3.5 bg-white/5 rounded-xl border border-white/5">
                        <span className="text-[10px] font-extrabold text-gray-500 uppercase block tracking-wider">Project ID: {proj.id}</span>
                        <h4 className="text-xs font-bold text-white mt-1">{proj.name}</h4>
                        <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">{proj.description}</p>
                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5 text-[10px] text-gray-400">
                          <span>Target: {proj.targetDate}</span>
                          <span className="font-bold text-green-400 uppercase">{proj.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: STUDY / RECALL METHOD CHAPTERS */}
          {currentTab === "study" && (
            <div className="space-y-6">
              
              {/* Leitner Box Review Panel Header */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                
                {/* Active flashcard flip reviewer */}
                <div className="lg:col-span-2 p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl relative min-h-84 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4 border-b border-[#1C2541] pb-3">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-orange-500" />
                        <span className="text-xs font-bold text-white uppercase tracking-wider">Active Recall Flashcard Loop (Leitner)</span>
                      </div>
                      {activeReviewCard && (
                        <span className="text-[10px] font-mono px-2 py-0.5 bg-orange-500/10 border border-orange-500/30 text-orange-400 rounded font-heavy uppercase">
                          BOX {activeReviewCard.box} / 5
                        </span>
                      )}
                    </div>

                    {activeReviewCard ? (
                      <div className="flex-1 flex flex-col justify-center items-center py-6">
                        
                        {/* Interactive Flip Card UI */}
                        <div className="w-full max-w-md bg-white/5 border border-white/5 hover:border-white/10 p-6 rounded-2xl text-center shadow-lg transition-all min-h-40 flex flex-col justify-center items-center">
                          <span className="text-[9px] font-extrabold uppercase tracking-widest text-orange-400 mb-2 block">
                            {showFlashcardAnswer ? "RECALL RETRIEVAL ANSWER" : "PROMPT QUESTION"}
                          </span>
                          <p className="text-sm font-bold leading-relaxed text-white">
                            {showFlashcardAnswer ? activeReviewCard.back : activeReviewCard.front}
                          </p>
                        </div>

                        {/* Flip control action */}
                        <div className="mt-6">
                          {!showFlashcardAnswer ? (
                            <button 
                              onClick={() => setShowFlashcardAnswer(true)}
                              className="px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold rounded-lg shadow uppercase transition-all active:scale-95"
                            >
                              Flip to View Answer
                            </button>
                          ) : (
                            <div className="space-y-3 text-center">
                              <span className="text-[10px] text-gray-400 font-extrabold block uppercase tracking-wider">How was your active memory recall?</span>
                              <div className="flex gap-3 justify-center">
                                <button 
                                  onClick={() => handleGradeFlashcard("HARD")}
                                  className="px-4 py-2 bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-red-400 text-xs font-bold rounded-lg transition-all"
                                >
                                  Hard (Reset to Box 1)
                                </button>
                                <button 
                                  onClick={() => handleGradeFlashcard("MEDIUM")}
                                  className="px-4 py-2 bg-yellow-500/10 border border-yellow-500/30 hover:bg-yellow-500/20 text-yellow-400 text-xs font-bold rounded-lg transition-all"
                                >
                                  Medium (Retain)
                                </button>
                                <button 
                                  onClick={() => handleGradeFlashcard("EASY")}
                                  className="px-4 py-2 bg-green-500/10 border border-green-500/30 hover:bg-green-500/20 text-green-400 text-xs font-bold rounded-lg transition-all"
                                >
                                  Easy (Advance Box +1)
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12 flex flex-col justify-center items-center text-gray-500">
                        <Award className="w-12 h-12 text-gray-400 mb-3 animate-bounce" />
                        <span className="text-xs font-bold text-gray-300">All due flashcards are fully consolidated!</span>
                        <p className="text-[11px] text-gray-500 mt-1 max-w-[280px]">Excellent memory retrieval index today. No spacing logs left to review.</p>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-white/5 pt-3.5 mt-6 flex items-center justify-between text-[10px] text-gray-500">
                    <span>Algorithm: Leitner Box progression spacing ratios</span>
                    <span className="font-semibold text-orange-400">Completed reviews are stored server-side</span>
                  </div>
                </div>

                {/* Right drawer: Create Flashcard */}
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                  <h3 className="text-xs font-extrabold text-orange-500 uppercase tracking-wider mb-4 pb-3 border-b border-[#1C2541]">Draft New Flashcard</h3>
                  
                  <form onSubmit={handleCreateFlashcard} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Front (Question / Prompt)</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. What is attention mechanism?"
                        value={newFlashcardFront}
                        onChange={(e) => setNewFlashcardFront(e.target.value)}
                        className="w-full bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-orange-500 text-white font-medium"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Back (Answering Definition)</label>
                      <textarea 
                        required
                        placeholder="Provide clear, concise mathematical explanation..."
                        value={newFlashcardBack}
                        onChange={(e) => setNewFlashcardBack(e.target.value)}
                        className="w-full h-24 bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-orange-500 text-white font-medium resize-none"
                      />
                    </div>

                    <button 
                      type="submit" 
                      className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl uppercase tracking-wider transition-all"
                    >
                      Commit Flashcard Box 1
                    </button>
                  </form>
                </div>
              </div>

              {/* Study syllabus subject tracking topics list */}
              <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                <h3 className="text-xs font-extrabold text-orange-500 uppercase tracking-wider mb-6 pb-3 border-b border-[#1C2541]">Syllabus Chapter Checklist</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {db.subjects.map((sub) => (
                    <div key={sub.id} className="p-4 bg-white/5 rounded-xl border border-white/5">
                      <h4 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-2 mb-3">
                        <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                        {sub.name}
                      </h4>
                      
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {sub.topics.map((topic) => (
                          <div key={topic.id} className="p-2.5 bg-white/5 rounded-lg border border-white/5 flex items-center justify-between">
                            <div>
                              <span className="text-xs font-bold text-gray-200 block">{topic.name}</span>
                              {topic.notes && <p className="text-[10px] text-gray-400 mt-0.5">{topic.notes}</p>}
                            </div>
                            <button
                              onClick={() => handleToggleTopicStatus(sub.id, topic.id)}
                              className={`text-[9px] px-2 py-1 rounded font-bold uppercase transition-all ${
                                topic.status === "MASTERED" ? "bg-green-500/10 text-green-400 border border-green-500/30" :
                                topic.status === "IN_PROGRESS" ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/30" :
                                "bg-white/5 text-gray-400 border border-white/10"
                              }`}
                            >
                              {topic.status}
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Add topic form inside syllabus box */}
                      <div className="mt-4 pt-3.5 border-t border-white/5">
                        <input 
                          type="text" 
                          placeholder="Log new chapter topic..."
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleAddStudyTopic(sub.id, e.currentTarget.value);
                              e.currentTarget.value = "";
                            }
                          }}
                          className="w-full bg-[#1A2238] border border-white/5 rounded-lg p-2 text-[11px] focus:outline-none focus:border-orange-500 text-white"
                        />
                        <span className="text-[9px] text-gray-500 block mt-1">Press Enter to log topic to syllabus indices</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: FITNESS & BIO LOGS */}
          {currentTab === "fitness" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Column: Form and Workout logging */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Daily physiological modification actions */}
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                  <h3 className="text-xs font-extrabold text-orange-500 uppercase tracking-wider mb-4 pb-3 border-b border-[#1C2541]">Physiological Increment Triggers</h3>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <button onClick={() => handleModifyHealthMetric("water", 250)} className="p-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl transition-all flex flex-col items-center justify-center text-center gap-1.5 active:scale-95">
                      <Droplet className="w-5 h-5 text-blue-400" />
                      <span className="text-[10px] font-extrabold uppercase tracking-wide text-gray-300">+250ml Water</span>
                    </button>
                    <button onClick={() => handleModifyHealthMetric("water", 500)} className="p-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl transition-all flex flex-col items-center justify-center text-center gap-1.5 active:scale-95">
                      <Droplet className="w-5 h-5 text-blue-500 animate-pulse" />
                      <span className="text-[10px] font-extrabold uppercase tracking-wide text-gray-300">+500ml Water</span>
                    </button>
                    <button onClick={() => handleModifyHealthMetric("steps", 1000)} className="p-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl transition-all flex flex-col items-center justify-center text-center gap-1.5 active:scale-95">
                      <Activity className="w-5 h-5 text-emerald-400" />
                      <span className="text-[10px] font-extrabold uppercase tracking-wide text-gray-300">+1000 Steps</span>
                    </button>
                    <button onClick={() => handleModifyHealthMetric("steps", 2500)} className="p-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl transition-all flex flex-col items-center justify-center text-center gap-1.5 active:scale-95">
                      <Activity className="w-5 h-5 text-emerald-500" />
                      <span className="text-[10px] font-extrabold uppercase tracking-wide text-gray-300">+2500 Steps</span>
                    </button>
                  </div>
                </div>

                {/* Workout logs table */}
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                  <h3 className="text-xs font-extrabold text-orange-500 uppercase tracking-wider mb-4 pb-3 border-b border-[#1C2541]">Strength and Cardio Logs</h3>
                  
                  <div className="space-y-3 max-h-84 overflow-y-auto">
                    {db.workoutLogs.map((log) => (
                      <div key={log.id} className="p-4 bg-white/5 rounded-xl border border-white/5 flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold shrink-0">
                            <Dumbbell className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-white block">{log.title}</span>
                            <span className="text-[10px] text-gray-400 font-mono">Type: {log.type} &bull; Date: {log.date} &bull; Burned: {log.caloriesBurned || 0} kcal</span>
                            {log.notes && <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">{log.notes}</p>}
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-gray-500 font-bold">{log.duration} Min</span>
                      </div>
                    ))}
                    {db.workoutLogs.length === 0 && (
                      <p className="text-xs text-gray-500 italic py-6 text-center">No workouts logged on active bio threads. Post one on the right form.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Log new workouts */}
              <div className="space-y-6">
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                  <h3 className="text-xs font-extrabold text-orange-500 uppercase tracking-wider mb-4 pb-3 border-b border-[#1C2541]">Draft Workout log</h3>
                  
                  <form onSubmit={handleLogWorkout} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Workout Title</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. Upper Body Strength"
                        value={newWorkoutTitle}
                        onChange={(e) => setNewWorkoutTitle(e.target.value)}
                        className="w-full bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-orange-500 text-white font-medium"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Workout Type</label>
                      <select 
                        value={newWorkoutType}
                        onChange={(e) => setNewWorkoutType(e.target.value as any)}
                        className="w-full bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none text-white font-medium"
                      >
                        <option value="STRENGTH">Strength Gym</option>
                        <option value="CARDIO">Cardio Run</option>
                        <option value="STRETCHING">Stretching Yoga</option>
                        <option value="MEDITATION">Meditation Zen</option>
                        <option value="HIIT">HIIT Training</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Duration (mins)</label>
                        <input 
                          type="number" 
                          value={newWorkoutDuration}
                          onChange={(e) => setNewWorkoutDuration(Number(e.target.value))}
                          className="w-full bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none text-white font-medium"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Calories burned</label>
                        <input 
                          type="number" 
                          value={newWorkoutCalories}
                          onChange={(e) => setNewWorkoutCalories(Number(e.target.value))}
                          className="w-full bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none text-white font-medium"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Workout Notes / criteria</label>
                      <textarea 
                        placeholder="Describe posture, weights lifted or details..."
                        value={newWorkoutNotes}
                        onChange={(e) => setNewWorkoutNotes(e.target.value)}
                        className="w-full h-20 bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-orange-500 text-white font-medium resize-none"
                      />
                    </div>

                    <button 
                      type="submit" 
                      className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl uppercase tracking-wider transition-all"
                    >
                      Commit Workout Log
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: MINDFUL JOURNAL REFLECTION */}
          {currentTab === "journal" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Column: Form and Prompt Questions */}
              <div className="lg:col-span-2 space-y-6">
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#1C2541]">
                    <span className="text-xs font-extrabold text-orange-500 uppercase tracking-wider">Mindful Journaling Form</span>
                    <select 
                      value={activeJournalTemplate}
                      onChange={(e) => {
                        setActiveJournalTemplate(e.target.value as any);
                        setJournalAnswers({});
                      }}
                      className="bg-[#1A2238] border border-white/5 rounded-lg p-1.5 text-xs text-white"
                    >
                      <option value="MORNING">Morning focus prep</option>
                      <option value="EVENING">Evening winds reflection</option>
                      <option value="BRAIN_DUMP">Syllabus Brain Dump</option>
                    </select>
                  </div>

                  <form onSubmit={handleCreateJournalEntry} className="space-y-6">
                    {activeJournalTemplate === "MORNING" && (
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-300 block">1. What are you grateful for today?</label>
                          <textarea 
                            value={journalAnswers["What are you grateful for today?"] || ""}
                            onChange={(e) => handleQuickPresetAnswer("What are you grateful for today?", e.target.value)}
                            required
                            placeholder="Three specific items..."
                            className="w-full h-20 bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-orange-500 text-white"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-300 block">2. What is the single most important task today?</label>
                          <textarea 
                            value={journalAnswers["What is the single most important task today?"] || ""}
                            onChange={(e) => handleQuickPresetAnswer("What is the single most important task today?", e.target.value)}
                            required
                            placeholder="Primary critical success path..."
                            className="w-full h-20 bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-orange-500 text-white"
                          />
                        </div>
                      </div>
                    )}

                    {activeJournalTemplate === "EVENING" && (
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-300 block">1. What wins did you secure today?</label>
                          <textarea 
                            value={journalAnswers["What wins did you secure today?"] || ""}
                            onChange={(e) => handleQuickPresetAnswer("What wins did you secure today?", e.target.value)}
                            required
                            placeholder="Outline 3 major completions..."
                            className="w-full h-20 bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-orange-500 text-white"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-300 block">2. What did you learn or how can you improve tomorrow?</label>
                          <textarea 
                            value={journalAnswers["What did you learn or how can you improve tomorrow?"] || ""}
                            onChange={(e) => handleQuickPresetAnswer("What did you learn or how can you improve tomorrow?", e.target.value)}
                            required
                            placeholder="Feedback loops and gap analysis..."
                            className="w-full h-20 bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-orange-500 text-white"
                          />
                        </div>
                      </div>
                    )}

                    {activeJournalTemplate === "BRAIN_DUMP" && (
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-300 block">Dump your unstructured thoughts:</label>
                          <textarea 
                            value={journalAnswers["Brain Dump Content"] || ""}
                            onChange={(e) => handleQuickPresetAnswer("Brain Dump Content", e.target.value)}
                            required
                            placeholder="Write anything cluttering your cognitive capacity..."
                            className="w-full h-36 bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-orange-500 text-white"
                          />
                        </div>
                      </div>
                    )}

                    <button 
                      type="submit" 
                      className="py-3 px-6 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl uppercase tracking-wider transition-all shadow-md"
                    >
                      Commit Reflection Entry
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column: History listings */}
              <div className="space-y-6">
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                  <h3 className="text-xs font-extrabold text-orange-500 uppercase tracking-wider mb-4 pb-3 border-b border-[#1C2541]">Reflection Log Archive</h3>
                  
                  <div className="space-y-3.5 max-h-96 overflow-y-auto pr-1">
                    {db.journalEntries.map((entry) => (
                      <div key={entry.id} className="p-4 bg-white/5 rounded-xl border border-white/5">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[10px] font-extrabold text-orange-400 uppercase tracking-wider">{entry.templateId} Entry</span>
                          <span className="text-[10px] font-mono text-gray-500">{entry.date}</span>
                        </div>
                        <h4 className="text-xs font-bold text-white">{entry.title}</h4>
                        <div className="mt-2.5 pt-2 border-t border-white/5 space-y-2 text-[11px] text-gray-300 leading-relaxed">
                          {Object.entries(entry.answers).map(([q, ans], ansIdx) => (
                            <div key={ansIdx}>
                              <span className="text-[10px] text-gray-500 block font-bold">{q}</span>
                              <p className="mt-0.5">{ans}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                    {db.journalEntries.length === 0 && (
                      <p className="text-xs text-gray-500 italic py-6 text-center">No reflection logs logged on active directories.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: UNIFIED PHYSICAL & COGNITIVE ANALYTICS (Charts) */}
          {currentTab === "analytics" && (
            <div className="space-y-6">
              
              {/* Core analytics description */}
              <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-extrabold text-orange-500 uppercase tracking-wider block mb-1">PPOS Executive Dashboard</span>
                  <h3 className="text-lg font-bold text-white">Physiological & Cognitive Analytics</h3>
                  <p className="text-xs text-gray-400 leading-relaxed mt-1">Cross-reference physical logs (water, steps, calories) vs cognitive outcomes (focus hours, recall progression) in beautiful layouts.</p>
                </div>
                <Database className="w-10 h-10 text-orange-500 stroke-1.5 animate-pulse shrink-0" />
              </div>

              {/* Grid of beautiful charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 1. Deep Work focused category trends */}
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                  <span className="text-[10px] font-extrabold text-orange-500 uppercase tracking-wider block mb-2">Cognitive Allocation Hours</span>
                  <div className="h-64 mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={db.deepWorkSessions}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#242F53" />
                        <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} />
                        <YAxis stroke="#94A3B8" fontSize={10} />
                        <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#475569', color: '#fff' }} />
                        <Bar dataKey="duration" fill="#F97316" name="Focus Duration (Mins)" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 2. Spaced Repetition card boxes distribution */}
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                  <span className="text-[10px] font-extrabold text-orange-500 uppercase tracking-wider block mb-2">Leitner spacing card box indices</span>
                  <div className="h-64 mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'Box 1', count: db.flashcards.filter(c => c.box === 1).length, fill: '#EF4444' },
                        { name: 'Box 2', count: db.flashcards.filter(c => c.box === 2).length, fill: '#F59E0B' },
                        { name: 'Box 3', count: db.flashcards.filter(c => c.box === 3).length, fill: '#3B82F6' },
                        { name: 'Box 4', count: db.flashcards.filter(c => c.box === 4).length, fill: '#10B981' },
                        { name: 'Box 5', count: db.flashcards.filter(c => c.box === 5).length, fill: '#8B5CF6' }
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#242F53" />
                        <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} />
                        <YAxis stroke="#94A3B8" fontSize={10} />
                        <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#475569', color: '#fff' }} />
                        <Bar dataKey="count" fill="#F97316" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 3. Physiological daily steps tracking area */}
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                  <span className="text-[10px] font-extrabold text-orange-500 uppercase tracking-wider block mb-2">Physiological Log: Steps history</span>
                  <div className="h-64 mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={Object.entries(db.healthMetrics).map(([date, met]) => ({ date, steps: (met as any).steps || 0 }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#242F53" />
                        <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} />
                        <YAxis stroke="#94A3B8" fontSize={10} />
                        <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#475569', color: '#fff' }} />
                        <Area type="monotone" dataKey="steps" stroke="#10B981" fillOpacity={0.2} fill="#10B981" name="Steps logged" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 4. Daily sleep tracker logs */}
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                  <span className="text-[10px] font-extrabold text-orange-500 uppercase tracking-wider block mb-2">Physiological Log: Rest duration history</span>
                  <div className="h-64 mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={Object.entries(db.healthMetrics).map(([date, met]) => ({ date, sleepHours: (met as any).sleepHours || 8 }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#242F53" />
                        <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} />
                        <YAxis stroke="#94A3B8" fontSize={10} />
                        <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#475569', color: '#fff' }} />
                        <Line type="monotone" dataKey="sleepHours" stroke="#6366F1" strokeWidth={3.5} name="Sleep Hours" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: n8n MULTI AGENT WORKSPACE CANVAS */}
          {currentTab === "n8n" && (
            <div className="h-[calc(100vh-13rem)] -m-8 relative flex flex-col bg-[#070913]">
              <AgentWorkspaceView 
                customTask={customTask}
                setCustomTask={setCustomTask}
                focusHours={focusHours}
                setFocusHours={setFocusHours}
                executeOSWorkflow={executeOSWorkflow}
                isLoading={isLoadingAgents}
                executionResult={executionResult}
                executionLogs={executionLogs}
                isLiveGemini={isLiveGemini}
                activeAgentIndex={activeAgentIndex}
                setActiveAgentIndex={setActiveAgentIndex}
                nodes={nodes}
                selectedNodeId={selectedNodeId}
                setSelectedNodeId={setSelectedNodeId}
                zoomLevel={zoomLevel}
                setZoomLevel={setZoomLevel}
                handleCopyWorkflow={handleCopyWorkflow}
                TASK_PRESETS={TASK_PRESETS}
              />
            </div>
          )}

          {/* TAB 8: TOOL SANDBOX RUNTIME */}
          {currentTab === "sandbox" && (
            <div className="space-y-6">
              <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                <span className="text-[10px] font-extrabold text-orange-500 uppercase tracking-wider block mb-1">Sandbox VM Controller</span>
                <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Execute Typescript VM and Local File Scans</h3>
                <p className="text-xs text-gray-400 leading-relaxed mt-1">Audit, test, or trigger code blocks within an ephemeral isolated system sandbox thread.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                
                {/* Left Form: code input */}
                <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                  <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#1C2541]">
                    <span className="text-xs font-bold text-white">Interactive parameters</span>
                    <select 
                      value={selectedTool}
                      onChange={(e) => setSelectedTool(e.target.value as any)}
                      className="bg-[#1A2238] border border-white/5 rounded-lg p-1.5 text-xs text-white"
                    >
                      <option value="code_sandbox">Code Evaluation VM</option>
                      <option value="file_scanner">Directory scanner</option>
                    </select>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Script Body / command input</label>
                      <textarea 
                        value={sandboxCommand}
                        onChange={(e) => setSandboxCommand(e.target.value)}
                        className="w-full h-44 bg-[#0A0D1A] border border-white/5 rounded-xl p-3.5 text-xs font-mono focus:outline-none focus:border-orange-500 text-green-400 resize-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Arguments (Optional filter patterns)</label>
                      <input 
                        type="text" 
                        value={sandboxArgs}
                        onChange={(e) => setSandboxArgs(e.target.value)}
                        placeholder="e.g. text/string regex filters"
                        className="w-full bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-orange-500 text-white font-medium"
                      />
                    </div>

                    <button 
                      onClick={executeSandboxTool}
                      disabled={isSandboxRunning}
                      className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                    >
                      {isSandboxRunning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-white" />}
                      Execute Sandbox Thread
                    </button>
                  </div>
                </div>

                {/* Right Form: outputs terminal */}
                <div className="p-6 bg-gray-950 rounded-2xl border border-white/5 font-mono text-[11px] text-gray-200 h-96 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-500 block mb-3 border-b border-white/5 pb-2">stdout Console Output</span>
                    {sandboxStdout && <pre className="text-green-400 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto">{sandboxStdout}</pre>}
                    {sandboxStderr && <pre className="text-red-400 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto">{sandboxStderr}</pre>}
                    {!sandboxStdout && !sandboxStderr && <p className="text-gray-500 italic">No executing outputs yet. Click "Execute Sandbox" on the left to run.</p>}
                  </div>

                  <div className="text-[9.5px] text-gray-600 border-t border-white/5 pt-3.5 uppercase font-heavy tracking-wider">
                    Isolated Node VM &bull; Local File Scan Layer
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: TELEGRAM MOBILE console */}
          {currentTab === "telegram" && (
            <div className="space-y-6">
              <div className="p-6 bg-[#0F1424] border border-[#1C2541] rounded-2xl shadow-xl">
                <span className="text-[10px] font-extrabold text-orange-500 uppercase tracking-wider block mb-1">Mobile Bot Console</span>
                <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Mobile Telegram Integration Simulator</h3>
                <p className="text-xs text-gray-400 leading-relaxed mt-1">Simulate Nikhil's actual mobile bot webhook endpoints, routing cascading inputs from Telegram to our local agents.</p>
              </div>

              <div className="max-w-xl mx-auto bg-[#0A0D1A] rounded-2xl border border-white/10 overflow-hidden flex flex-col h-112 shadow-2xl">
                {/* Chat window body */}
                <div className="flex-1 p-6 overflow-y-auto space-y-4">
                  {telegramMessages.map((msg, index) => (
                    <div key={index} className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}>
                      <div className={`p-3.5 rounded-2xl max-w-sm text-xs leading-relaxed ${msg.sender === "user" ? "bg-orange-500 text-white rounded-tr-none shadow-md" : "bg-[#1C2541] text-gray-200 rounded-tl-none border border-white/5"}`}>
                        <div className="whitespace-pre-line">{msg.text}</div>
                      </div>
                      <span className="text-[9px] text-gray-500 font-mono mt-1 px-1">{msg.time}</span>
                    </div>
                  ))}
                  {isTelTyping && (
                    <div className="flex items-center gap-1.5 text-orange-400 text-[10px] font-mono font-bold animate-pulse">
                      <span>⚡ Personal AI Agent is compiling roadmap schemas...</span>
                    </div>
                  )}
                </div>

                {/* Input window footer */}
                <div className="p-4 border-t border-white/5 bg-[#0F1424] flex items-center gap-3">
                  <input 
                    type="text" 
                    value={telInput}
                    onChange={(e) => setTelInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleTelegramSend();
                    }}
                    placeholder="Type /task or ask about your goals..."
                    className="flex-1 bg-[#1A2238] border border-white/5 rounded-xl p-3 text-xs focus:outline-none focus:border-orange-500 text-white"
                  />
                  <button 
                    onClick={handleTelegramSend}
                    className="p-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl shadow transition-all active:scale-95"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* NEW MODULE 1: LIFE AREA CATEGORIES */}
          {currentTab === "life-areas" && (
            <LifeAreasModule db={db} onUpdateDb={saveDbState} />
          )}

          {/* NEW MODULE 2: GOALS SPRINTS */}
          {currentTab === "goals" && (
            <GoalSystemModule db={db} onUpdateDb={saveDbState} onAwardPoints={handleAwardPoints} />
          )}

          {/* NEW MODULE 3: DEEP FOCUS TIMER */}
          {currentTab === "deep-work" && (
            <DeepWorkTimerModule db={db} onUpdateDb={saveDbState} onAwardPoints={handleAwardPoints} />
          )}

          {/* NEW MODULE 4: FOCUS BLOCK PLANNER */}
          {currentTab === "time-blocking" && (
            <TimeBlockingModule db={db} onUpdateDb={saveDbState} />
          )}

          {/* NEW MODULE 5: KANBAN PROJECT BOARDS */}
          {currentTab === "kanban" && (
            <ProjectKanbanModule db={db} onUpdateDb={saveDbState} />
          )}

          {/* NEW MODULE 6: AUTOMATION & SCORING */}
          {currentTab === "automation-scoring" && (
            <AutomationScoringModule db={db} onUpdateDb={saveDbState} />
          )}

          {/* NEW MODULE 7: TIMELINE & REVIEW */}
          {currentTab === "timeline-review" && (
            <TimelineReviewModule db={db} onUpdateDb={saveDbState} />
          )}

          {/* NEW MODULE 8: DATA EXPORT & OWNERSHIP VAULT */}
          {currentTab === "export-data" && (
            <ExportDataModule db={db} onUpdateDb={saveDbState} />
          )}

          {/* UNIFIED UNIVERSAL OBJECTS SYSTEM */}
          {currentTab === "universal-objects" && (
            <UniversalObjectsModule db={db} onUpdateDb={saveDbState} />
          )}

          {/* DETAILED STATISTICS & RECHARTS ANALYSIS */}
          {currentTab === "statistics" && (
            <StatisticsTab db={db} />
          )}

          {/* VAULT ARCHIVE & GLOBAL SEARCH */}
          {currentTab === "archive" && (
            <ArchiveTab db={db} onUpdateDb={saveDbState} />
          )}

        </div>
      </main>

      {/* GLOBAL COMMAND PALETTE CENTER */}
      <CommandPalette 
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        db={db}
        onAddTask={(title, priority) => {
          const newTask: Task = {
            id: "task-" + Date.now(),
            title,
            description: "Quick task instantiated via Command Palette",
            priority,
            category: "CODING",
            status: "IN_PROGRESS",
            dueDate: new Date().toISOString().split('T')[0],
            estimatedTime: 60,
            tags: ["CommandPalette"],
            subtasks: [],
            dependencies: [],
            createdAt: new Date().toISOString()
          };
          saveDbState({
            ...db,
            tasks: [...(db.tasks || []), newTask]
          });
        }}
        onStartDeepWork={(minutes, category) => {
          setTimerPreset(minutes);
          setTimerSeconds(minutes * 60);
          setTimerCategory(category);
          setCurrentTab("deep-work");
          setIsTimerRunning(true);
        }}
        onNavigate={(tab) => {
          setCurrentTab(tab);
          setIsCommandPaletteOpen(false);
        }}
      />
    </div>
  );
}
