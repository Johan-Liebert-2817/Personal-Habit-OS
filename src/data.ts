import { PPOSDatabase } from "./types";

export const DEFAULT_DATABASE: PPOSDatabase = {
  tasks: [
    {
      id: "task-1",
      title: "Design a local audio translation model pipeline",
      description: "Map out the architecture to translate voice inputs to text using lightweight local CPU libraries and Google Gemini API.",
      status: "IN_PROGRESS",
      priority: "HIGH",
      category: "STUDY",
      dueDate: new Date().toISOString().split('T')[0],
      estimatedTime: 120,
      actualTime: 45,
      tags: ["AI", "Gemini", "Audio"],
      subtasks: [
        { id: "sub-1-1", title: "Review @google/genai SDK instructions", completed: true },
        { id: "sub-1-2", title: "Benchmark latency of local TTS alternatives", completed: false },
        { id: "sub-1-3", title: "Create Express proxy endpoint /api/translate-audio", completed: false }
      ],
      dependencies: [],
      createdAt: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: "task-2",
      title: "Optimize local vector DB indexes for CPU execution",
      description: "Analyze HNSW parameter bounds (M, efConstruction) to optimize search latency on low RAM hardware without GPU support.",
      status: "TODO",
      priority: "HIGH",
      category: "CODING",
      dueDate: new Date(Date.now() + 172800000).toISOString().split('T')[0],
      estimatedTime: 180,
      actualTime: 0,
      tags: ["VectorDB", "CPU", "Optimization"],
      subtasks: [
        { id: "sub-2-1", title: "Research HNSW latency profiles under low cache bounds", completed: false },
        { id: "sub-2-2", title: "Set up test index with 10k mock embeddings", completed: false }
      ],
      dependencies: [],
      createdAt: new Date().toISOString()
    },
    {
      id: "task-3",
      title: "Configure local n8n webhook listener",
      description: "Boot n8n locally on port 5678 and create an active webhook trigger connecting to our Express server.",
      status: "COMPLETED",
      priority: "MEDIUM",
      category: "CODING",
      dueDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      estimatedTime: 60,
      actualTime: 50,
      tags: ["n8n", "Webhook", "Local"],
      subtasks: [
        { id: "sub-3-1", title: "Install n8n globally via npm", completed: true },
        { id: "sub-3-2", title: "Connect basic Webhook node", completed: true }
      ],
      dependencies: [],
      createdAt: new Date(Date.now() - 172800000).toISOString(),
      completedAt: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: "task-4",
      title: "Active recall study on Transformer attention mechanisms",
      description: "Explain multi-head self-attention mathematically from scratch using a whiteboard or text template.",
      status: "TODO",
      priority: "MEDIUM",
      category: "STUDY",
      dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      estimatedTime: 90,
      actualTime: 0,
      tags: ["Transformers", "Math", "Attention"],
      subtasks: [
        { id: "sub-4-1", title: "Draft Q, K, V dot-product formulas", completed: false },
        { id: "sub-4-2", title: "Answer active recall flashcards in Leitner box 1", completed: false }
      ],
      dependencies: [],
      createdAt: new Date().toISOString()
    }
  ],
  projects: [
    {
      id: "proj-1",
      name: "Personal AI OS Core",
      description: "Integrating 7 intelligent agents, persistent database state, and local n8n automation flow pipelines.",
      color: "from-orange-500 to-amber-600",
      icon: "Cpu",
      targetDate: new Date(Date.now() + 2592000000).toISOString().split('T')[0],
      status: "ACTIVE"
    },
    {
      id: "proj-2",
      name: "Junior AI Engineering Syllabus",
      description: "Mastering neural networks, agentic RAG, tool validation, and building production-ready SaaS platforms.",
      color: "from-indigo-500 to-violet-600",
      icon: "BookOpen",
      targetDate: new Date(Date.now() + 5184000000).toISOString().split('T')[0],
      status: "ACTIVE"
    }
  ],
  goals: [
    {
      id: "goal-1",
      title: "Master AI Agent Architectures",
      description: "Able to build fully autonomous multi-agent loops that write tests, fix compiler errors, and deploy Boilers.",
      targetDate: new Date(Date.now() + 2592000000).toISOString().split('T')[0],
      category: "LEARNING",
      progress: 45,
      status: "IN_PROGRESS",
      priority: "HIGH"
    },
    {
      id: "goal-2",
      title: "Build & Deploy a Commercial SaaS App",
      description: "Bootstrapping a serverless API or local automation tool that achieves profitable recurring value.",
      targetDate: new Date(Date.now() + 7776000000).toISOString().split('T')[0],
      category: "CAREER",
      progress: 15,
      status: "IN_PROGRESS",
      priority: "MEDIUM"
    }
  ],
  habits: [
    {
      id: "habit-1",
      name: "AI Study & Scaffold Coding",
      frequency: "DAILY",
      streak: 7,
      lastCompleted: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      color: "bg-orange-500",
      history: {
        [new Date(Date.now() - 86400000).toISOString().split('T')[0]]: true,
        [new Date(Date.now() - 172800000).toISOString().split('T')[0]]: true,
        [new Date(Date.now() - 2592000000).toISOString().split('T')[0]]: true
      }
    },
    {
      id: "habit-2",
      name: "2 Hours Active Deep Work",
      frequency: "DAILY",
      streak: 3,
      lastCompleted: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      color: "bg-pink-500",
      history: {
        [new Date(Date.now() - 86400000).toISOString().split('T')[0]]: true,
        [new Date(Date.now() - 172800000).toISOString().split('T')[0]]: true
      }
    },
    {
      id: "habit-3",
      name: "3 Liters Water Intake",
      frequency: "DAILY",
      streak: 1,
      lastCompleted: "",
      color: "bg-blue-500",
      history: {}
    },
    {
      id: "habit-4",
      name: "Strength Training or Recovery",
      frequency: "DAILY",
      streak: 0,
      lastCompleted: "",
      color: "bg-emerald-500",
      history: {}
    }
  ],
  deepWorkSessions: [
    {
      id: "sess-1",
      title: "Configured multi-agent backend controller REST endpoints",
      duration: 120,
      date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      time: "10:30",
      productivityScore: 9,
      focusQuality: 8,
      distractions: 2,
      interruptions: ["Phone vibration notification", "Doorbell courier delivery"],
      category: "CODING"
    },
    {
      id: "sess-2",
      title: "Studied vector search databases & memory storage hierarchies",
      duration: 90,
      date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
      time: "14:00",
      productivityScore: 8,
      focusQuality: 9,
      distractions: 1,
      interruptions: ["Self-distraction to check tech blogs"],
      category: "STUDY"
    }
  ],
  subjects: [
    {
      id: "subj-1",
      name: "AI Engineering & Agents",
      color: "indigo",
      topics: [
        { id: "top-1-1", name: "Gemini Structured JSON Outputs", status: "MASTERED", lastStudied: new Date(Date.now() - 86400000).toISOString(), notes: "Learned that the gemini SDK uses JSON schema parameters explicitly inside model options." },
        { id: "top-1-2", name: "Vector Database Embedding Optimization", status: "IN_PROGRESS", lastStudied: new Date().toISOString(), notes: "Researching distance metrics. Cosine similarity is excellent for standard texts." },
        { id: "top-1-3", name: "Autonomous Agent Evaluator Loops", status: "NOT_STARTED" }
      ]
    },
    {
      id: "subj-2",
      name: "Computer Engineering & Systems",
      color: "emerald",
      topics: [
        { id: "top-2-1", name: "Host Hardware RAM & Thread Constraints", status: "MASTERED", lastStudied: new Date(Date.now() - 172800000).toISOString() },
        { id: "top-2-2", name: "TCP/IP Sockets & Webhook Routing", status: "IN_PROGRESS" }
      ]
    }
  ],
  flashcards: [
    {
      id: "fc-1",
      subjectId: "subj-1",
      front: "What is Active Recall?",
      back: "A learning practice where you actively stimulate memory retrieval instead of passive re-reading. For example, answering questions without looking at notes, forcing neural connections to strengthen.",
      box: 3,
      nextReviewDate: new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0],
      status: "REVIEW",
      history: []
    },
    {
      id: "fc-2",
      subjectId: "subj-1",
      front: "Explain the Leitner Flashcard system.",
      back: "A spaced repetition system utilizing numbered card boxes (1 to 5). Cards start in Box 1. On correct answers, they move to the next higher Box. On incorrect answers, they return to Box 1. Boxes with higher numbers are reviewed less frequently (e.g., Box 1: daily, Box 2: every 3 days, Box 3: weekly, etc.).",
      box: 2,
      nextReviewDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      status: "LEARNING",
      history: []
    },
    {
      id: "fc-3",
      subjectId: "subj-1",
      front: "How do vector databases handle semantic queries?",
      back: "They convert unstructured texts into high-dimensional numerical vectors using embedding models, store them, and calculate proximity matching (e.g. Cosine distance, Dot product, Euclidean distance) to find files matching semantic context.",
      box: 1,
      nextReviewDate: new Date().toISOString().split('T')[0],
      status: "NEW",
      history: []
    }
  ],
  workoutLogs: [
    {
      id: "work-1",
      date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      type: "STRENGTH",
      title: "Upper Body Hypertrophy (CPU Leverage Strength)",
      duration: 45,
      caloriesBurned: 320,
      notes: "Felt strong! Focused on posture and shoulder stability.",
      exercises: [
        { name: "Push Ups", sets: [{ reps: 15, weight: 0 }, { reps: 15, weight: 0 }, { reps: 12, weight: 0 }] },
        { name: "Dumbbell Overhead Press", sets: [{ reps: 10, weight: 15 }, { reps: 10, weight: 15 }, { reps: 8, weight: 15 }] },
        { name: "Dumbbell Rows", sets: [{ reps: 12, weight: 20 }, { reps: 12, weight: 20 }, { reps: 10, weight: 20 }] }
      ]
    },
    {
      id: "work-2",
      date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
      type: "CARDIO",
      title: "Calm Cardio Trail Run",
      duration: 30,
      caloriesBurned: 380,
      notes: "Easy pace cardio, fresh air, kept heart rate around 145 bpm.",
      exercises: []
    }
  ],
  healthMetrics: {
    [new Date(Date.now() - 86400000).toISOString().split('T')[0]]: {
      waterIntake: 2500,
      caloriesConsumed: 2200,
      weight: 72.5,
      sleepHours: 7.5,
      sleepQuality: 8,
      steps: 8500
    },
    [new Date().toISOString().split('T')[0]]: {
      waterIntake: 750, // dynamic today
      caloriesConsumed: 600,
      weight: 72.4,
      sleepHours: 8.0,
      sleepQuality: 9,
      steps: 2200
    }
  },
  journalEntries: [
    {
      id: "journ-1",
      date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      templateId: "MORNING",
      title: "Morning Focus Prep (Day of High Output)",
      answers: {
        "What are you grateful for today?": "1. Opportunity to build software tools. 2. CPU-only hardware which forces me to learn optimization. 3. Good health and clarity.",
        "What is the single most important task today?": "Completing the multi-agent REST pipeline on local Express server.",
        "How will you make today successful?": "Avoiding distraction tabs and staying locked in for two 90-minute blocks."
      }
    }
  ],
  settings: {
    userName: "Nikhil Kamble",
    focusHoursTarget: 12,
    studyTargetMinutes: 90,
    waterTargetMl: 3000,
    calorieTarget: 2500,
    stepTarget: 10000,
    theme: "DARK_GLASS",
    dashboardBlockOrder: ["recommendation", "status", "timer", "habits", "tasks", "fitness", "notes", "calendar"]
  },
  pointRules: [
    { id: "rule-1", actionName: "Complete Study Session", points: 100, xp: 100, coins: 25, difficulty: "MEDIUM", bonusPoints: 10, penaltyPoints: 0 },
    { id: "rule-2", actionName: "Log Workout Session", points: 60, xp: 60, coins: 15, difficulty: "MEDIUM", bonusPoints: 5, penaltyPoints: 0 },
    { id: "rule-3", actionName: "Complete Meditation Routine", points: 40, xp: 40, coins: 10, difficulty: "EASY", bonusPoints: 0, penaltyPoints: 0 },
    { id: "rule-4", actionName: "Read 1 Book Chapter", points: 30, xp: 30, coins: 5, difficulty: "EASY", bonusPoints: 0, penaltyPoints: 0 },
    { id: "rule-5", actionName: "Missed Scheduled Workout", points: 0, xp: 0, coins: 0, difficulty: "MEDIUM", bonusPoints: 0, penaltyPoints: 20 },
    { id: "rule-6", actionName: "Late Sleep / Disrupted Rest", points: 0, xp: 0, coins: 0, difficulty: "EASY", bonusPoints: 0, penaltyPoints: 15 }
  ],
  universalObjects: [
    {
      id: "uo-1",
      type: "GOAL",
      title: "Become AI Engineer",
      description: "Comprehensive pathway to build agentic workflows, LLM deployments, and cognitive pipelines.",
      points: 500,
      xp: 500,
      coins: 100,
      tags: ["AI", "Career", "Strategic"],
      priority: "URGENT",
      status: "IN_PROGRESS",
      progress: 35,
      notes: "High leverage master goal for 2026.",
      createdAt: new Date().toISOString()
    },
    {
      id: "uo-2",
      type: "PROJECT",
      title: "Python Masterclass",
      description: "Master advanced Python constructs, asynchronous modules, and fast decorators.",
      points: 200,
      xp: 200,
      coins: 40,
      tags: ["Python", "Backend"],
      parentId: "uo-1",
      priority: "HIGH",
      status: "IN_PROGRESS",
      progress: 50,
      notes: "Sub-project under Become AI Engineer.",
      createdAt: new Date().toISOString()
    },
    {
      id: "uo-3",
      type: "TASK",
      title: "Variable Dynamics",
      description: "Understand variables scopes, local vs global lookup times in Python VMs.",
      points: 50,
      xp: 50,
      coins: 10,
      tags: ["Python", "Core"],
      parentId: "uo-2",
      priority: "MEDIUM",
      status: "COMPLETED",
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString()
    },
    {
      id: "uo-4",
      type: "TASK",
      title: "Loops & List Comprehensions",
      description: "Verify bytecode loop performance optimization tricks.",
      points: 50,
      xp: 50,
      coins: 10,
      tags: ["Python", "Performance"],
      parentId: "uo-2",
      priority: "MEDIUM",
      status: "IN_PROGRESS",
      createdAt: new Date().toISOString()
    },
    {
      id: "uo-5",
      type: "TASK",
      title: "Mini CLI RAG Project",
      description: "Build a single-file python script that embeds text and retrieves matches using dot-product.",
      points: 100,
      xp: 100,
      coins: 20,
      tags: ["RAG", "Python"],
      parentId: "uo-2",
      priority: "HIGH",
      status: "TODO",
      createdAt: new Date().toISOString()
    },
    {
      id: "uo-6",
      type: "GOAL",
      title: "Machine Learning Foundations",
      description: "Understand linear algebra, gradient descents, cost formulations, and logistic fits.",
      points: 250,
      xp: 250,
      coins: 50,
      tags: ["ML", "Math"],
      parentId: "uo-1",
      priority: "HIGH",
      status: "TODO",
      progress: 0,
      createdAt: new Date().toISOString()
    },
    {
      id: "uo-7",
      type: "GOAL",
      title: "Deep Learning Networks",
      description: "Grasp backpropagation, multi-layer perceptrons, convolutions, and transformers.",
      points: 300,
      xp: 300,
      coins: 60,
      tags: ["DeepLearning", "NeuralNet"],
      parentId: "uo-1",
      priority: "HIGH",
      status: "TODO",
      progress: 0,
      createdAt: new Date().toISOString()
    },
    {
      id: "uo-8",
      type: "BOOK",
      title: "Atomic Habits",
      description: "Continuous self-optimization and habit aggregation structures.",
      points: 50,
      xp: 50,
      coins: 10,
      tags: ["SelfHelp", "Psychology"],
      priority: "LOW",
      status: "IN_PROGRESS",
      progress: 45,
      notes: "Daily reading routine tracker.",
      createdAt: new Date().toISOString()
    },
    {
      id: "uo-9",
      type: "HABIT",
      title: "Diaphragmatic Breathing",
      description: "10 minutes morning breathing loop to regulate cortisol and enhance memory.",
      points: 20,
      xp: 20,
      coins: 5,
      tags: ["Health", "Focus"],
      priority: "MEDIUM",
      status: "IN_PROGRESS",
      streak: 12,
      createdAt: new Date().toISOString()
    }
  ]
};
