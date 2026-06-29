import React from 'react';
import { useChallenge } from '../context/ChallengeContext';
import { Card } from '../components/ui/card';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { BarChart3, TrendingDown, Flame, Footprints, Calendar } from 'lucide-react';

export const Analytics: React.FC = () => {
  const { state } = useChallenge();

  const sortedLogs = [...state.dailyLogs].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Formulate data
  const data = sortedLogs.map((log) => {
    const d = Math.floor((new Date(log.date).getTime() - new Date(state.stats.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return {
      name: `Day ${d}`,
      weight: log.morningWeight,
      calories: log.caloriesConsumed,
      protein: log.proteinConsumed,
      steps: log.steps,
      sleep: log.sleepHours,
      water: log.waterIntake,
    };
  });

  // Calculate averages
  const validWeightLogs = sortedLogs.filter(l => l.morningWeight !== null);
  const avgWeight = validWeightLogs.length > 0 
    ? Math.round((validWeightLogs.reduce((s, l) => s + (l.morningWeight as number), 0) / validWeightLogs.length) * 10) / 10 
    : 103;

  const avgCalories = sortedLogs.length > 0
    ? Math.round(sortedLogs.reduce((s, l) => s + l.caloriesConsumed, 0) / sortedLogs.length)
    : 0;

  const avgProtein = sortedLogs.length > 0
    ? Math.round(sortedLogs.reduce((s, l) => s + l.proteinConsumed, 0) / sortedLogs.length)
    : 0;

  const avgSteps = sortedLogs.length > 0
    ? Math.round(sortedLogs.reduce((s, l) => s + l.steps, 0) / sortedLogs.length)
    : 0;

  const avgSleep = sortedLogs.length > 0
    ? Math.round((sortedLogs.reduce((s, l) => s + l.sleepHours, 0) / sortedLogs.length) * 10) / 10
    : 0;

  const avgWater = sortedLogs.length > 0
    ? Math.round((sortedLogs.reduce((s, l) => s + l.waterIntake, 0) / sortedLogs.length) * 10) / 10
    : 0;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100 flex items-center gap-2">
          Deep Analytics <BarChart3 className="h-6 w-6 text-cyan-400" />
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Perform analytical deep-dives into your biometrics, calorie/protein trends, and habits data.
        </p>
      </div>

      {/* Averages Summary Grid */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <div className="bg-[#0d1324]/50 border border-white/5 p-4 rounded-2xl text-center">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Avg Weight</div>
          <div className="text-lg font-black text-slate-200 mt-1">{avgWeight} kg</div>
        </div>
        <div className="bg-[#0d1324]/50 border border-white/5 p-4 rounded-2xl text-center">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Avg Calories</div>
          <div className="text-lg font-black text-slate-200 mt-1">{avgCalories} kcal</div>
        </div>
        <div className="bg-[#0d1324]/50 border border-white/5 p-4 rounded-2xl text-center">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Avg Protein</div>
          <div className="text-lg font-black text-slate-200 mt-1">{avgProtein}g</div>
        </div>
        <div className="bg-[#0d1324]/50 border border-white/5 p-4 rounded-2xl text-center">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Avg Steps</div>
          <div className="text-lg font-black text-slate-200 mt-1">{avgSteps.toLocaleString()}</div>
        </div>
        <div className="bg-[#0d1324]/50 border border-white/5 p-4 rounded-2xl text-center">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Avg Sleep</div>
          <div className="text-lg font-black text-slate-200 mt-1">{avgSleep} hrs</div>
        </div>
        <div className="bg-[#0d1324]/50 border border-white/5 p-4 rounded-2xl text-center">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Avg Water</div>
          <div className="text-lg font-black text-slate-200 mt-1">{avgWater} L</div>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-2xl text-slate-500 italic">
          No data recorded. Daily check-in submissions will reveal charts.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Chart 1: Weight Trend */}
          <Card className="p-4.5">
            <h4 className="text-sm font-bold text-slate-300 mb-4 uppercase tracking-widest flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-cyan-400" /> Weight Trend Line
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={10} tickLine={false} />
                  <YAxis domain={['dataMin - 1', 'dataMax + 1']} stroke="rgba(255,255,255,0.4)" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'rgba(13,19,36,0.9)', border: '1px solid rgba(255,255,255,0.1)' }} />
                  <Line type="monotone" dataKey="weight" stroke="#06b6d4" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Chart 2: Calories & Protein */}
          <Card className="p-4.5">
            <h4 className="text-sm font-bold text-slate-300 mb-4 uppercase tracking-widest flex items-center gap-2">
              <Flame className="h-4 w-4 text-orange-400" /> Calorie & Protein Trends
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={10} tickLine={false} />
                  <YAxis yAxisId="left" stroke="rgba(255,255,255,0.4)" fontSize={10} tickLine={false} />
                  <YAxis yAxisId="right" orientation="right" stroke="rgba(255,255,255,0.4)" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'rgba(13,19,36,0.9)', border: '1px solid rgba(255,255,255,0.1)' }} />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '10px' }} />
                  <Line yAxisId="left" type="monotone" name="Calories (kcal)" dataKey="calories" stroke="#f59e0b" strokeWidth={2} dot={false} />
                  <Line yAxisId="right" type="monotone" name="Protein (g)" dataKey="protein" stroke="#a855f7" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Chart 3: Steps Trend */}
          <Card className="p-4.5">
            <h4 className="text-sm font-bold text-slate-300 mb-4 uppercase tracking-widest flex items-center gap-2">
              <Footprints className="h-4 w-4 text-yellow-400" /> Step Consistency
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={10} tickLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.4)" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'rgba(13,19,36,0.9)', border: '1px solid rgba(255,255,255,0.1)' }} />
                  <Bar dataKey="steps" fill="rgba(245, 158, 11, 0.45)" stroke="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Chart 4: Sleep & Water */}
          <Card className="p-4.5">
            <h4 className="text-sm font-bold text-slate-300 mb-4 uppercase tracking-widest flex items-center gap-2">
              <Calendar className="h-4 w-4 text-sky-400" /> Sleep & Water Hydration
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={10} tickLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.4)" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'rgba(13,19,36,0.9)', border: '1px solid rgba(255,255,255,0.1)' }} />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '10px' }} />
                  <Line type="monotone" name="Sleep (hrs)" dataKey="sleep" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  <Line type="monotone" name="Water (L)" dataKey="water" stroke="#06b6d4" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
