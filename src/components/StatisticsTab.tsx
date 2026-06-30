import React, { useState } from "react";
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, LineChart, Line, CartesianGrid, Legend, PieChart, Pie, Cell 
} from "recharts";
import { 
  BarChart2, Activity, Clock, Award, Droplet, Moon, Flame, Dumbbell, BookOpen, Layers, Zap, Calendar 
} from "lucide-react";
import { PPOSDatabase } from "../types";

interface StatisticsTabProps {
  db: PPOSDatabase;
}

export default function StatisticsTab({ db }: StatisticsTabProps) {
  const [timeRange, setTimeRange] = useState<"WEEKLY" | "MONTHLY" | "LIFETIME">("WEEKLY");

  const history = db.history || [];
  const deepWork = db.deepWorkSessions || [];
  const workouts = db.workoutLogs || [];
  const healthMetrics = db.healthMetrics || {};
  const goals = db.goals || [];
  const habits = db.habits || [];

  // 1. Process Daily Deep Work and Study Focus minutes (last 7 days)
  const getDailyFocusData = () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split("T")[0];
      const dayName = date.toLocaleDateString(undefined, { weekday: "short" });

      // Sum deep work sessions for this date
      const dwMins = deepWork
        .filter(s => s.date === dateString)
        .reduce((sum, s) => sum + s.duration, 0);

      // Sum study or coding focus from completed history
      const histMins = history
        .filter(h => h.date === dateString && h.type === "STUDY")
        .reduce((sum, h) => sum + (h.duration || 45), 0);

      data.push({
        name: dayName,
        "Deep Focus (m)": dwMins,
        "Active Study (m)": histMins,
        Total: dwMins + histMins
      });
    }
    return data;
  };

  // 2. Process Water & Step counts over the last 7 days
  const getHealthTrendsData = () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split("T")[0];
      const dayName = date.toLocaleDateString(undefined, { weekday: "short" });

      const metrics = healthMetrics[dateString] || { waterIntake: 0, steps: 0, sleepHours: 0 };

      data.push({
        name: dayName,
        Water: metrics.waterIntake || 0,
        Steps: metrics.steps || 0,
        Sleep: metrics.sleepHours || 0
      });
    }
    return data;
  };

  // 3. Category distribution (Coding vs Study vs Workout vs Meditation vs Reading)
  const getCategoryDistribution = () => {
    const categories: Record<string, number> = {
      CODING: 0,
      STUDY: 0,
      WORKOUT: 0,
      MEDITATION: 0,
      READING: 0
    };

    // Aggregate from deep work
    deepWork.forEach(s => {
      const cat = s.category.toUpperCase();
      if (categories[cat] !== undefined) categories[cat] += s.duration;
      else categories.STUDY += s.duration;
    });

    // Aggregate from workouts
    workouts.forEach(w => {
      categories.WORKOUT += w.duration;
    });

    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  };

  const COLORS = ["#FF6B6B", "#4D96FF", "#6BCB77", "#FFD93D", "#9B5DE5"];

  // Summaries
  const totalFocusMins = deepWork.reduce((sum, s) => sum + s.duration, 0);
  const totalWorkouts = workouts.length;
  const totalCaloriesBurned = workouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0);
  const completedGoalsCount = goals.filter(g => g.status === "ACHIEVED" || g.status === "ARCHIVED").length;
  const averageSleep = Object.values(healthMetrics).length > 0
    ? (Object.values(healthMetrics).reduce((sum, m) => sum + (m.sleepHours || 0), 0) / Object.values(healthMetrics).length).toFixed(1)
    : "8.0";

  return (
    <div className="space-y-6">
      {/* Metrics Grid Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md">
          <div className="flex justify-between items-center text-slate-500 mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider">Cognitive Capacity</span>
            <Clock className="w-4 h-4 text-orange-400" />
          </div>
          <span className="text-2xl font-black text-white">{totalFocusMins}m</span>
          <span className="text-[10px] text-slate-400 block mt-1">Total deep focus hours</span>
        </div>

        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md">
          <div className="flex justify-between items-center text-slate-500 mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider">Metabolic Calories</span>
            <Flame className="w-4 h-4 text-rose-500" />
          </div>
          <span className="text-2xl font-black text-white">{totalCaloriesBurned} kcal</span>
          <span className="text-[10px] text-slate-400 block mt-1">{totalWorkouts} workouts logged</span>
        </div>

        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md">
          <div className="flex justify-between items-center text-slate-500 mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider">Circadian Score</span>
            <Moon className="w-4 h-4 text-indigo-400" />
          </div>
          <span className="text-2xl font-black text-white">{averageSleep} hrs</span>
          <span className="text-[10px] text-slate-400 block mt-1">Average daily sleep</span>
        </div>

        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md">
          <div className="flex justify-between items-center text-slate-500 mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider">Sprints Finished</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <span className="text-2xl font-black text-white">{completedGoalsCount} Goals</span>
          <span className="text-[10px] text-slate-400 block mt-1">Dynamic goals achieved</span>
        </div>
      </div>

      {/* Main Graphs Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Focus Bar Chart */}
        <div className="lg:col-span-2 p-5 rounded-2xl border border-slate-800 bg-slate-900/30 backdrop-blur-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-300 flex items-center gap-1.5">
              <BarChart2 className="w-4 h-4 text-orange-400" /> Executive Focus Output (7 Days)
            </h3>
            <span className="text-[10px] text-slate-500 font-mono font-bold">Metrics: Minutes</span>
          </div>

          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={getDailyFocusData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "#0F172A", border: "1px solid #334155", borderRadius: "8px" }} labelStyle={{ color: "#F1F5F9" }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11, pt: 10 }} />
                <Bar dataKey="Deep Focus (m)" fill="#F97316" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Active Study (m)" fill="#4F46E5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories Pie Chart */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/30 backdrop-blur-sm space-y-4">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-300 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-indigo-400" /> Focus Allocation Mix
          </h3>

          <div className="h-[200px] flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={getCategoryDistribution()}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {getCategoryDistribution().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#0F172A", border: "1px solid #334155", borderRadius: "8px" }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-extrabold">Total Mins</span>
              <span className="text-lg font-black text-slate-200">{totalFocusMins}m</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px] pt-2">
            {getCategoryDistribution().map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-1.5 text-slate-400">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                <span className="font-bold">{entry.name}:</span>
                <span className="text-slate-200 font-mono">{entry.value}m</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Health, Water, Steps Line Chart */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/30 backdrop-blur-sm space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-300 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-emerald-400" /> Biohacking & Physiological Trends (7 Days)
          </h3>
          <span className="text-[10px] text-slate-500 font-mono">Correlation logs</span>
        </div>

        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={getHealthTrendsData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#0F172A", border: "1px solid #334155", borderRadius: "8px" }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="Water" stroke="#3B82F6" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Steps" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Sleep" stroke="#6366F1" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
