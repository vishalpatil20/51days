import React from 'react';
import { useChallenge } from '../context/ChallengeContext';
import { Card } from '../components/ui/card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { Sparkles, TrendingDown } from 'lucide-react';

export const WeightTracker: React.FC = () => {
  const { state, currentDay, weightLost, weightRemaining } = useChallenge();

  // Extract weight logs
  const weightLogs = [...state.dailyLogs]
    .filter(log => log.morningWeight !== null)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Formulate data for charts
  const chartData = weightLogs.map((log, idx) => {
    // Calculate simple moving average of weight (weekly average)
    let sum = 0;
    let count = 0;
    for (let i = Math.max(0, idx - 6); i <= idx; i++) {
      if (weightLogs[i].morningWeight !== null) {
        sum += weightLogs[i].morningWeight as number;
        count++;
      }
    }
    const weeklyAvg = count > 0 ? Math.round((sum / count) * 10) / 10 : null;

    // Challenge day count
    const d = Math.floor((new Date(log.date).getTime() - new Date(state.stats.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1;

    return {
      date: log.date,
      displayDay: `Day ${d}`,
      weight: log.morningWeight,
      weeklyAverage: weeklyAvg,
      targetRoadmap: Math.round((103 - (d * 0.235)) * 10) / 10 // target slope matching 103 down to 91 in 51 days (approx -0.235 kg per day)
    };
  });

  const latestWeight = weightLogs.length > 0 ? (weightLogs[weightLogs.length - 1].morningWeight ?? 103) : 103;

  // Trend computations
  // Calculate average weekly weight loss over the logs
  let weeklyLossRate = 0.5; // Default safe estimate (0.5 kg per week)
  if (weightLogs.length >= 5) {
    const firstWeight = weightLogs[0].morningWeight ?? 103;
    const lastWeight = weightLogs[weightLogs.length - 1].morningWeight ?? 103;
    const daysDiff = Math.max(1, (new Date(weightLogs[weightLogs.length - 1].date).getTime() - new Date(weightLogs[0].date).getTime()) / (1000 * 60 * 60 * 24));
    weeklyLossRate = Math.round(((firstWeight - lastWeight) / daysDiff) * 7 * 100) / 100;
  }

  const daysRemaining = Math.max(0, 51 - currentDay);
  const projectedFinishWeight = Math.max(70, Math.round((latestWeight - (weeklyLossRate / 7) * daysRemaining) * 10) / 10);
  const projectedDay51Weight = projectedFinishWeight;

  const currentTrendText = weeklyLossRate > 0 
    ? `${weeklyLossRate} kg/week loss` 
    : `${Math.abs(weeklyLossRate)} kg/week gain`;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100 flex items-center gap-2">
          Weight Tracker & Projections <TrendingDown className="h-6 w-6 text-cyan-400" />
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Monitor your daily weight records, review milestone markers, and inspect algorithmic fat-loss trends.
        </p>
      </div>

      {/* Projection widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex flex-col justify-between py-5">
          <div className="flex flex-col space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              Current Trend <Sparkles className="h-3 w-3 text-cyan-400" />
            </span>
            <span className="text-2xl font-black text-slate-100 mt-1">{currentTrendText}</span>
            <span className="text-xs text-slate-500 mt-0.5">Calculated over historical entries</span>
          </div>
        </Card>

        <Card className="flex flex-col justify-between py-5">
          <div className="flex flex-col space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Est. Day 51 Weight</span>
            <span className={`text-2xl font-black mt-1 ${projectedDay51Weight <= state.stats.goalWeight ? 'text-emerald-400' : 'text-cyan-400'}`}>
              {projectedDay51Weight} kg
            </span>
            <span className="text-xs text-slate-500 mt-0.5">Target: {state.stats.goalWeight} kg (Stretch goal)</span>
          </div>
        </Card>

        <Card className="flex flex-col justify-between py-5">
          <div className="flex flex-col space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Weight Details</span>
            <span className="text-2xl font-black text-slate-100 mt-1">{weightLost} kg Lost</span>
            <span className="text-xs text-slate-500 mt-0.5">{weightRemaining} kg Remaining to goal</span>
          </div>
        </Card>
      </div>

      {/* Line Chart */}
      <Card className="p-6 bg-[#0d1324]/50 border border-white/5">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-bold text-slate-200 text-base">Weight Progress Path</h3>
            <p className="text-xs text-slate-400 mt-0.5">Daily morning entries vs weekly moving averages and challenge target line.</p>
          </div>
          <div className="flex items-center space-x-4 text-xs font-semibold text-slate-400">
            <div className="flex items-center space-x-1">
              <span className="h-2 w-2 rounded-full bg-cyan-400" />
              <span>Weight</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              <span>7-Day Average</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="h-2 w-2 rounded-full bg-slate-700" />
              <span>Target Line</span>
            </div>
          </div>
        </div>

        <div className="h-80 w-full">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-500 italic">
              No weight data logged. Go to "Daily Check-in" or use the Quick Add panels to log your weight.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis 
                  dataKey="displayDay" 
                  stroke="rgba(255,255,255,0.4)" 
                  fontSize={10} 
                  tickLine={false}
                />
                <YAxis 
                  domain={['dataMin - 1', 'dataMax + 1']} 
                  stroke="rgba(255,255,255,0.4)" 
                  fontSize={10} 
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(13, 19, 36, 0.9)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
                  }}
                  itemStyle={{ color: '#22d3ee' }}
                />
                <ReferenceLine y={state.stats.goalWeight} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Goal Weight', position: 'top', fill: '#ef4444', fontSize: 10 }} />
                
                <Line
                  name="Morning Weight"
                  type="monotone"
                  dataKey="weight"
                  stroke="#06b6d4"
                  strokeWidth={2.5}
                  dot={{ r: 4, stroke: '#06b6d4', strokeWidth: 1, fill: '#060913' }}
                  activeDot={{ r: 6, fill: '#22d3ee' }}
                />
                <Line
                  name="7-Day Avg"
                  type="monotone"
                  dataKey="weeklyAverage"
                  stroke="#6366f1"
                  strokeWidth={1.5}
                  dot={false}
                />
                <Line
                  name="Target Slope"
                  type="monotone"
                  dataKey="targetRoadmap"
                  stroke="rgba(255,255,255,0.15)"
                  strokeWidth={1}
                  strokeDasharray="4 4"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>
    </div>
  );
};
