import React, { useState } from 'react';
import { useChallenge } from '../context/ChallengeContext';
import type { Habits } from '../context/ChallengeContext';
import { formatDateString } from '../utils/defaultData';
import { Card } from '../components/ui/card';
import { CheckSquare, Flame, Trophy, Star } from 'lucide-react';

export const HabitTracker: React.FC = () => {
  const { state, toggleHabit } = useChallenge();
  const [selectedDate, setSelectedDate] = useState(formatDateString(new Date()));

  const todayHabits = state.habits.find(h => h.date === selectedDate) ?? {
    date: selectedDate,
    caloriesUnderGoal: false,
    proteinGoalMet: false,
    steps10k: false,
    workoutDone: false,
    sleep7Plus: false,
    waterGoal: false,
    noJunkFood: true,
    sugarAvoided: true
  };

  const habitsList: { key: keyof Omit<Habits, 'date'>; name: string; description: string; points: number }[] = [
    { key: 'caloriesUnderGoal', name: 'Calories Under Target', description: 'Kept calories below today\'s dynamic limit', points: 15 },
    { key: 'proteinGoalMet', name: 'Protein Goal Met', description: 'Consumed at least 80g of high quality protein', points: 15 },
    { key: 'steps10k', name: 'Steps Goal Met', description: 'Walked the minimum required steps for today\'s phase', points: 10 },
    { key: 'workoutDone', name: 'Workout Completed', description: 'Done strength training or structured cardio session', points: 20 },
    { key: 'sleep7Plus', name: 'Sleep 7+ Hours', description: 'Logged at least 7 hours of restorative sleep', points: 10 },
    { key: 'waterGoal', name: 'Water Target Met', description: 'Drank at least 3 Liters of pure water', points: 10 },
    { key: 'noJunkFood', name: 'Zero Junk Food', description: 'Sourced all meals from clean, unprocessed foods', points: 10 },
    { key: 'sugarAvoided', name: 'Refined Sugar Avoided', description: 'Steered clear of added sugars and sodas', points: 10 },
  ];

  // Point metrics & consistency sums
  let totalEarnedPoints = 0;
  let totalCheckedItems = 0;
  const totalPossibleItems = state.habits.length * habitsList.length;

  state.habits.forEach(h => {
    habitsList.forEach(item => {
      if (h[item.key]) {
        totalEarnedPoints += item.points;
        totalCheckedItems++;
      }
    });
  });

  const consistencyPercentage = totalPossibleItems > 0 
    ? Math.round((totalCheckedItems / totalPossibleItems) * 100) 
    : 0;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 flex items-center gap-2">
            Habit Tracker <CheckSquare className="h-6 w-6 text-cyan-400" />
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Build discipline with your daily checklist. Check off actions to earn points.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="glass-input rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none"
          />
        </div>
      </div>

      {/* Habits Averages */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex items-center space-x-4 py-5">
          <div className="p-3.5 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl text-yellow-400">
            <Star className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Habit Points</div>
            <div className="text-2xl font-black text-slate-100 mt-0.5">{totalEarnedPoints} pts</div>
          </div>
        </Card>

        <Card className="flex items-center space-x-4 py-5">
          <div className="p-3.5 bg-cyan-500/10 border border-cyan-500/20 rounded-2xl text-cyan-400">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Overall Consistency</div>
            <div className="text-2xl font-black text-slate-100 mt-0.5">{consistencyPercentage}%</div>
          </div>
        </Card>

        <Card className="flex items-center space-x-4 py-5">
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Point Multiplier</div>
            <div className="text-2xl font-black text-slate-100 mt-0.5">
              {consistencyPercentage > 85 ? '1.5x Active' : '1.0x (Base)'}
            </div>
          </div>
        </Card>
      </div>

      {/* Habit Checklist List */}
      <Card className="p-6">
        <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
          <div>
            <h3 className="font-bold text-slate-200">Daily Checklist</h3>
            <p className="text-xs text-slate-400 mt-0.5">Checked habits save automatically to your date logs.</p>
          </div>
          <span className="text-xs font-bold text-cyan-400 bg-cyan-500/10 px-2 py-1 rounded">
            Day Log: {selectedDate}
          </span>
        </div>

        <div className="space-y-3">
          {habitsList.map((habit) => {
            const isChecked = !!todayHabits[habit.key];

            return (
              <div
                key={habit.key}
                onClick={() => toggleHabit(selectedDate, habit.key)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group ${
                  isChecked
                    ? 'bg-cyan-500/5 border-cyan-500/20 shadow-[0_0_10px_rgba(6,182,212,0.05)]'
                    : 'bg-slate-900/25 border-white/5 hover:bg-slate-900/40 hover:border-white/10'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div
                    className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${
                      isChecked
                        ? 'bg-cyan-500 border-cyan-500 text-slate-900'
                        : 'border-slate-700 bg-slate-950/40 group-hover:border-cyan-500/50'
                    }`}
                  >
                    {isChecked && (
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                        <path d="M0 11l2-2 5 5L18 3l2 2L7 18z" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <h4 className={`text-sm font-semibold ${isChecked ? 'text-slate-100' : 'text-slate-300'}`}>
                      {habit.name}
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">{habit.description}</p>
                  </div>
                </div>
                
                <span className={`text-xs font-semibold px-2 py-0.5 rounded ${isChecked ? 'text-cyan-400 bg-cyan-500/10' : 'text-slate-500 bg-white/5'}`}>
                  +{habit.points} pts
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
