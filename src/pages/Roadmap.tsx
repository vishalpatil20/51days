import React, { useState } from 'react';
import { useChallenge } from '../context/ChallengeContext';
import { formatDateString } from '../utils/defaultData';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Map, Activity } from 'lucide-react';

export const Roadmap: React.FC = () => {
  const { state, currentDay } = useChallenge();
  const [selectedReviewDay, setSelectedReviewDay] = useState<number | null>(null);

  const start = new Date(state.stats.startDate);

  // Define the milestone targets
  const milestones = [
    { dayNum: 0, targetWeight: 103.0, label: 'Starting Mark' },
    { dayNum: 10, targetWeight: 100.5, label: 'Phase 1 Milestone' },
    { dayNum: 20, targetWeight: 98.5, label: 'Phase 2 Milestone' },
    { dayNum: 30, targetWeight: 96.5, label: 'Phase 3 Milestone' },
    { dayNum: 40, targetWeight: 94.5, label: 'Phase 4 Milestone' },
    { dayNum: 50, targetWeight: 92.5, label: 'Final Push Milestone' },
    { dayNum: 51, targetWeight: 91.0, label: 'Stretch Target Goal' },
  ];

  // Helper to extract actual weight on target challenge day
  const getActualWeight = (dayNum: number): number | null => {
    if (dayNum === 0) return state.stats.startingWeight;

    const targetDate = new Date(start);
    targetDate.setDate(start.getDate() + (dayNum - 1));
    const targetDateStr = formatDateString(targetDate);
    const log = state.dailyLogs.find(l => l.date === targetDateStr);
    
    if (log && log.morningWeight !== null) {
      return log.morningWeight;
    }

    // Fallback: If no exact log, see if we can find the closest weight log before that day
    const pastLogs = state.dailyLogs
      .filter(l => new Date(l.date) <= targetDate && l.morningWeight !== null)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return pastLogs.length > 0 ? pastLogs[0].morningWeight : null;
  };

  // Status mapping
  const getMilestoneStatus = (target: number, actual: number | null, isFuture: boolean) => {
    if (isFuture || actual === null) return { text: 'Pending', color: 'text-slate-500 bg-white/5 border-white/5' };

    const diff = actual - target;
    if (diff <= 0) {
      return { text: 'On Track (Green)', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' };
    }
    if (diff <= 1.0) {
      return { text: 'Warning (Yellow)', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' };
    }
    return { text: 'Behind (Red)', color: 'text-red-400 bg-red-500/10 border-red-500/20' };
  };

  // 10-day period calculator averages
  const calculatePeriodReview = (phaseEndDay: number) => {
    const startOffset = phaseEndDay === 51 ? 41 : phaseEndDay - 9;
    const endOffset = phaseEndDay;

    const periodLogs = [];
    const habitsList: string[] = ['caloriesUnderGoal', 'proteinGoalMet', 'steps10k', 'workoutDone', 'sleep7Plus', 'waterGoal', 'noJunkFood', 'sugarAvoided'];
    let checkedHabitCount = 0;

    for (let d = startOffset; d <= endOffset; d++) {
      const targetDate = new Date(start);
      targetDate.setDate(start.getDate() + (d - 1));
      const targetDateStr = formatDateString(targetDate);
      const log = state.dailyLogs.find(l => l.date === targetDateStr);
      if (log) periodLogs.push(log);

      const hLog = state.habits.find(h => h.date === targetDateStr);
      if (hLog) {
        habitsList.forEach(k => {
          if ((hLog as any)[k]) checkedHabitCount++;
        });
      }
    }

    const logCount = Math.max(1, periodLogs.length);
    const avgCal = Math.round(periodLogs.reduce((sum, l) => sum + l.caloriesConsumed, 0) / logCount);
    const avgProt = Math.round(periodLogs.reduce((sum, l) => sum + l.proteinConsumed, 0) / logCount);
    const avgSteps = Math.round(periodLogs.reduce((sum, l) => sum + l.steps, 0) / logCount);
    const avgSleep = Math.round((periodLogs.reduce((sum, l) => sum + l.sleepHours, 0) / logCount) * 10) / 10;
    const gymDoneCount = periodLogs.filter(l => l.gymDone).length;

    const totalPossibleHabits = logCount * habitsList.length;
    const habitPercent = Math.round((checkedHabitCount / totalPossibleHabits) * 100);

    const actualWt = getActualWeight(phaseEndDay);
    const targetWt = milestones.find(m => m.dayNum === phaseEndDay)?.targetWeight ?? 91;
    const wtDiff = actualWt !== null ? Math.round((actualWt - targetWt) * 10) / 10 : null;

    // AI Motivational text generator
    let summaryText = "";
    if (actualWt === null) {
      summaryText = "Data pending for this phase review. Stay consistent with your morning weight logging and daily habits checklist!";
    } else {
      const diffVal = wtDiff ?? 0;
      if (diffVal <= 0) {
        summaryText = `Phenomenal performance! You completed Phase ${phaseEndDay / 10} at ${actualWt} kg, beating your milestone target of ${targetWt} kg. Your adherence to targets was clean, averaging ${avgSteps.toLocaleString()} steps and completing ${gymDoneCount} gym sessions. Keep your momentum going!`;
      } else if (diffVal <= 1.0) {
        summaryText = `Good effort! You landed at ${actualWt} kg, slightly above your milestone target of ${targetWt} kg (+${diffVal} kg). Your protein averages (${avgProt}g) look good. Increase your steps slightly during the next phase to boost caloric deficits and cross the threshold.`;
      } else {
        summaryText = `Keep pushing! You hit ${actualWt} kg, which is ${diffVal} kg above target. Your habits consistency is at ${habitPercent}%. Make sure to stay under your dynamic calorie limit (${avgCal} kcal avg) and minimize junk food to get back on track. You got this!`;
      }
    }

    return {
      expectedWeight: targetWt,
      actualWeight: actualWt,
      difference: wtDiff,
      avgCalories: avgCal,
      avgProtein: avgProt,
      avgSteps,
      avgSleep,
      gymSessions: gymDoneCount,
      progressPercent: habitPercent,
      summaryText,
      totalDays: logCount
    };
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100 flex items-center gap-2">
          51-Day Roadmap <Map className="h-6 w-6 text-cyan-400" />
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Review weight targets by phase and toggle 10-day progress reports.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Milestone Timeline Card */}
        <Card className="col-span-1 lg:col-span-2 p-6 space-y-6">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest border-b border-white/5 pb-2.5">
            Milestone Timeline Path
          </h3>
          
          <div className="relative border-l border-white/10 pl-6 ml-2 space-y-6">
            {milestones.map((m) => {
              const actual = getActualWeight(m.dayNum);
              const isFuture = currentDay < m.dayNum;
              const status = getMilestoneStatus(m.targetWeight, actual, isFuture);
              const diff = actual !== null ? Math.round((actual - m.targetWeight) * 10) / 10 : null;

              return (
                <div key={m.dayNum} className="relative group">
                  {/* Timeline dot */}
                  <div className={`absolute -left-[31px] top-1.5 h-4 w-4 rounded-full border-2 transition-all ${
                    isFuture 
                      ? 'bg-slate-900 border-slate-700' 
                      : (status.text.includes('Green') ? 'bg-emerald-500 border-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.4)]' : (status.text.includes('Yellow') ? 'bg-yellow-500 border-yellow-400 shadow-[0_0_8px_rgba(245,158,11,0.4)]' : 'bg-red-500 border-red-400 shadow-[0_0_8px_rgba(239,68,68,0.4)]'))
                  }`} />

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 p-3 bg-slate-950/20 border border-white/5 rounded-2xl group-hover:border-white/10 transition-all">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-bold text-slate-200">Day {m.dayNum}</span>
                        <span className="text-xs text-slate-400 font-semibold">— {m.label}</span>
                      </div>
                      <div className="flex items-center space-x-4 text-xs mt-1">
                        <span className="text-slate-400">Target: <strong className="text-slate-300">{m.targetWeight} kg</strong></span>
                        {actual !== null && (
                          <span className="text-slate-400">Actual: <strong className="text-slate-300">{actual} kg</strong></span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2.5">
                      {actual !== null && m.dayNum > 0 && (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          diff !== null && diff <= 0 ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'
                        }`}>
                          {diff !== null && diff > 0 ? `+${diff} kg` : `${diff} kg`}
                        </span>
                      )}
                      
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border uppercase tracking-wider ${status.color}`}>
                        {status.text.split(' ')[0]}
                      </span>

                      {m.dayNum > 0 && m.dayNum <= 50 && !isFuture && (
                        <Button
                          size="sm"
                          variant="glass"
                          onClick={() => setSelectedReviewDay(m.dayNum)}
                        >
                          Review
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* 10-day reviews details */}
        <Card className="h-fit">
          <div className="flex items-center justify-between border-b border-white/5 pb-2.5 mb-4">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest">
              10-Day Review Summary
            </h3>
            <Activity className="h-4.5 w-4.5 text-cyan-400" />
          </div>

          {selectedReviewDay === null ? (
            <div className="text-center py-10 text-xs text-slate-500 italic">
              Click "Review" on any completed milestone to view dynamic phase statistics.
            </div>
          ) : (() => {
            const review = calculatePeriodReview(selectedReviewDay);
            return (
              <div className="space-y-4 text-xs animate-fadeIn">
                <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/5">
                  <span className="font-bold text-slate-200">Phase Day {selectedReviewDay - 9} - {selectedReviewDay}</span>
                  <span className="font-semibold text-cyan-400">{review.totalDays} Days Tracked</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-950/40 p-2.5 rounded-lg border border-white/5">
                    <span className="text-slate-400 uppercase tracking-wider block font-semibold text-[9px]">Expected weight</span>
                    <strong className="text-slate-200 text-sm mt-0.5 block">{review.expectedWeight} kg</strong>
                  </div>
                  <div className="bg-slate-950/40 p-2.5 rounded-lg border border-white/5">
                    <span className="text-slate-400 uppercase tracking-wider block font-semibold text-[9px]">Actual weight</span>
                    <strong className="text-slate-200 text-sm mt-0.5 block">{review.actualWeight ?? 'Pending'} kg</strong>
                  </div>
                </div>

                <div className="space-y-2 border-t border-white/5 pt-3">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Average Calories</span>
                    <span className="font-bold text-slate-200">{review.avgCalories} kcal</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Average Protein</span>
                    <span className="font-bold text-slate-200">{review.avgProtein}g</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Average Steps</span>
                    <span className="font-bold text-slate-200">{review.avgSteps.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Average Sleep</span>
                    <span className="font-bold text-slate-200">{review.avgSleep} hrs</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Gym Days Finished</span>
                    <span className="font-bold text-cyan-400">{review.gymSessions} session(s)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Habits Compliance</span>
                    <span className="font-bold text-emerald-400">{review.progressPercent}%</span>
                  </div>
                </div>

                <div className="bg-cyan-500/5 border border-cyan-500/10 p-3.5 rounded-xl text-slate-300 leading-relaxed italic">
                  {review.summaryText}
                </div>
              </div>
            );
          })()}
        </Card>
      </div>
    </div>
  );
};
