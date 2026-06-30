// Personal Productivity Operating System - Shared TypeScript Types

export interface Task {
  id: string;
  title: string;
  description?: string;
  projectId?: string;
  status: "TODO" | "IN_PROGRESS" | "COMPLETED" | "ARCHIVED";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  category: "STUDY" | "CODING" | "WORKOUT" | "MEDITATION" | "READING" | "CAREER" | "LIFE" | "OTHER";
  dueDate?: string;
  estimatedTime?: number; // in minutes
  actualTime?: number; // in minutes
  tags: string[];
  subtasks: Subtask[];
  dependencies: string[]; // array of task IDs this task depends on
  createdAt: string;
  completedAt?: string;
  notes?: string;
  lifeAreaId?: string; // Attachment to Life Area
  xpAwarded?: number;
  pointsAwarded?: number;
  coinsAwarded?: number;
  difficulty?: "EASY" | "MEDIUM" | "HARD";
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  color: string;
  icon?: string;
  targetDate?: string;
  status: "ACTIVE" | "COMPLETED" | "ARCHIVED";
  lifeAreaId?: string; // Attachment to Life Area
  milestones?: { id: string; title: string; completed: boolean; dueDate?: string }[];
  riskRating?: "LOW" | "MEDIUM" | "HIGH";
  notes?: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  completed: boolean;
}

export interface SubGoal {
  id: string;
  title: string;
  completed: boolean;
  checklist: ChecklistItem[];
}

export interface CustomField {
  name: string;
  value: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  targetDate: string;
  startDate?: string;
  category: "LEARNING" | "HEALTH" | "CAREER" | "PERSONAL" | string;
  progress: number; // 0 to 100
  status: "IN_PROGRESS" | "ACHIEVED" | "ABANDONED" | "ARCHIVED";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  lifeAreaIds?: string[];
  notes?: string;
  attachments?: string[];
  tags?: string[];
  customFields?: CustomField[];
  subGoals?: SubGoal[];
  dependencies?: string[]; // Goal IDs
  xp?: number;
  points?: number;
  coins?: number;
  difficulty?: "EASY" | "MEDIUM" | "HARD" | "EXPERT";
  estimatedTime?: number; // hours
  bonusPoints?: number;
  penaltyPoints?: number;
}

export interface Habit {
  id: string;
  name: string;
  frequency: "DAILY" | "WEEKLY";
  streak: number;
  lastCompleted?: string; // Date string (YYYY-MM-DD)
  history: { [date: string]: boolean }; // Map of YYYY-MM-DD to completion status
  color: string;
  lifeAreaId?: string; // Attachment to Life Area
  xpAwarded?: number;
  pointsAwarded?: number;
}

export interface DeepWorkSession {
  id: string;
  title: string;
  duration: number; // in minutes
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  productivityScore: number; // 1-10 scale
  focusQuality: number; // 1-10 scale
  distractions: number; // count
  interruptions: string[]; // list of logged interruptions
  category: string; // "STUDY" | "CODING" | "READING" | "RESEARCH" etc.
  energyRating?: number; // 1-10 scale
  moodRating?: number; // 1-10 scale
  breakDuration?: number; // in minutes
  notes?: string;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
  topics: Topic[];
  lifeAreaId?: string; // Attachment to Life Area
}

export interface Topic {
  id: string;
  name: string;
  status: "NOT_STARTED" | "IN_PROGRESS" | "MASTERED" | "REVISION_NEEDED";
  lastStudied?: string;
  notes?: string;
}

export interface Flashcard {
  id: string;
  subjectId: string;
  front: string;
  back: string;
  box: number; // Leitner box 1-5
  nextReviewDate: string; // YYYY-MM-DD
  status: "NEW" | "LEARNING" | "REVIEW" | "MASTERED";
  history: { date: string; response: "EASY" | "MEDIUM" | "HARD" }[];
}

export interface WorkoutLog {
  id: string;
  date: string; // YYYY-MM-DD
  type: "STRENGTH" | "CARDIO" | "STRETCHING" | "MEDITATION" | "HIIT";
  title: string;
  duration: number; // in minutes
  caloriesBurned?: number;
  notes?: string;
  exercises: ExerciseLog[];
  lifeAreaId?: string; // Attachment to Life Area
}

export interface ExerciseLog {
  name: string;
  sets: { reps: number; weight: number }[];
}

export interface HealthMetrics {
  waterIntake: number; // in ml
  caloriesConsumed: number;
  weight?: number; // in kg
  sleepHours?: number;
  sleepQuality?: number; // 1-10
  steps?: number;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: string;
  templateId: "MORNING" | "EVENING" | "BRAIN_DUMP" | "DECISION" | "CUSTOM";
  title: string;
  answers: { [prompt: string]: string };
}

export interface LifeArea {
  id: string;
  name: string;
  color: string;
  icon?: string;
  status: "ACTIVE" | "ARCHIVED";
}

export interface TimeBlock {
  id: string;
  title: string;
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  date: string; // YYYY-MM-DD
  color: string;
  lifeAreaId?: string;
  isRecurring?: boolean;
  frequency?: "DAILY" | "WEEKLY";
}

export interface PointRule {
  id: string;
  actionName: string;
  xp: number;
  points: number;
  coins: number;
  difficulty: "EASY" | "MEDIUM" | "HIGH";
  bonusPoints: number;
  penaltyPoints: number;
}

export interface CompletedItemHistory {
  id: string;
  title: string;
  type: "GOAL" | "PROJECT" | "HABIT" | "DEEP_WORK" | "STUDY" | "FITNESS" | "TASK" | "JOURNAL";
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  duration?: number; // in minutes
  pointsEarned: number;
  xpEarned: number;
  coinsEarned?: number;
  category?: string;
  goalId?: string;
  tags?: string[];
  notes?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  unlocked: boolean;
  progressCurrent: number;
  progressTarget: number;
}

export interface AutomationRule {
  id: string;
  trigger: string;
  action: string;
  active: boolean;
}

export interface UniversalObject {
  id: string;
  type: "TASK" | "GOAL" | "PROJECT" | "HABIT" | "BOOK" | "WORKOUT" | "STUDY_SESSION" | "JOURNAL" | "CUSTOM";
  title: string;
  description?: string;
  points?: number;
  xp?: number;
  coins?: number;
  tags: string[];
  lifeAreaId?: string;
  parentId?: string; // For infinite nesting (e.g. Become AI Engineer -> Python -> Loops)
  dueDate?: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  status: "TODO" | "IN_PROGRESS" | "COMPLETED" | "ARCHIVED" | "ACHIEVED" | "ABANDONED";
  progress?: number; // 0-100 for goals, books, projects
  streak?: number; // for habits
  lastCompleted?: string; // YYYY-MM-DD for habits
  history?: { date: string; note: string; value?: number; xpEarned?: number; pointsEarned?: number }[];
  notes?: string;
  checklist?: { id: string; title: string; completed: boolean }[];
  customFields?: { name: string; value: string }[];
  createdAt: string;
  completedAt?: string;
}

export interface PPOSDatabase {
  tasks: Task[];
  projects: Project[];
  goals: Goal[];
  habits: Habit[];
  deepWorkSessions: DeepWorkSession[];
  subjects: Subject[];
  flashcards: Flashcard[];
  workoutLogs: WorkoutLog[];
  healthMetrics: { [date: string]: HealthMetrics }; // keyed by YYYY-MM-DD
  journalEntries: JournalEntry[];
  lifeAreas?: LifeArea[];
  timeBlocks?: TimeBlock[];
  pointRules?: PointRule[];
  history?: CompletedItemHistory[];
  achievements?: Achievement[];
  automations?: AutomationRule[];
  universalObjects?: UniversalObject[];
  pointsTotal?: number;
  xpTotal?: number;
  coinsTotal?: number;
  level?: number;
  advancedMode?: boolean;
  settings: {
    userName: string;
    focusHoursTarget: number;
    studyTargetMinutes: number;
    waterTargetMl: number;
    calorieTarget: number;
    stepTarget: number;
    theme: "DARK_GLASS";
    dashboardBlockOrder: string[];
  };
}
