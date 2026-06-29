import React from 'react';
import { useChallenge } from '../context/ChallengeContext';
import { StatCard } from '../components/StatCard';
import { CircularProgress } from '../components/ui/progress';
import { Card } from '../components/ui/card';
import { formatDateString } from '../utils/defaultData';
import {
  TrendingDown,
  Target,
  Flame,
  Utensils,
  Sparkles,
  User,
  Droplet,
  Dumbbell,
  Footprints,
  Award
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const {
    state,
    currentDay,
    calorieTarget,
    stepTarget,
    weightLost,
    weightRemaining,
    bmi,
    todayProgress
  } = useChallenge();

  const todayStr = formatDateString(new Date());
  const todayLog = state.dailyLogs.find(l => l.date === todayStr);

  const currentWeight = todayLog?.morningWeight ?? 
    ([...state.dailyLogs]
      .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .find(l => l.morningWeight !== null)?.morningWeight ?? state.stats.startingWeight);

  const caloriesToday = todayLog?.caloriesConsumed ?? 0;
  const caloriesRemaining = Math.max(0, calorieTarget - caloriesToday);
  const proteinToday = todayLog?.proteinConsumed ?? 0;
  const waterToday = todayLog?.waterIntake ?? 0;
  const stepsToday = todayLog?.steps ?? 0;
  const gymDone = todayLog?.gymDone ?? false;

  // Streak calculation
  let streak = 0;
  const sortedLogs = [...state.dailyLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  for (let i = 0; i < sortedLogs.length; i++) {
    const log = sortedLogs[i];
    // A log counts for streak if user logged at least calories or steps or weight
    if (log.caloriesConsumed > 0 || log.steps > 0 || log.morningWeight !== null) {
      streak++;
    } else {
      break;
    }
  }

  // BMR & TDEE burned estimate
  const bmr = 10 * currentWeight + 6.25 * state.stats.height - 5 * state.stats.age + 5;
  const tdee = Math.round(bmr * 1.35); // Base activity TDEE
  const extraBurnFromSteps = Math.round(stepsToday * 0.04);
  const extraBurnFromGym = Math.round((todayLog?.workoutDuration ?? 0) * 6.5);
  const totalBurnedToday = tdee + extraBurnFromSteps + extraBurnFromGym;

  const challengePercent = Math.round((currentDay / 51) * 100);
  const daysRemaining = 51 - currentDay;

  return (
    <div className="space-y-8">
      {/* Top Banner section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 flex items-center gap-2">
            Progress Overview <Sparkles className="h-6 w-6 text-cyan-400 fill-cyan-500/10" />
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Track weight loss progress, targets, and stats for your strict 51-day transformation challenge.
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-slate-900/60 border border-white/5 rounded-2xl px-4 py-2 text-xs font-semibold text-slate-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>Diet: {state.stats.diet}</span>
        </div>
      </div>

      {/* Main Highlights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Challenge Completion Circular Progress */}
        <Card className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-900/40 via-cyan-950/10 to-blue-950/5 relative overflow-hidden min-h-[300px]">
          <div className="absolute top-4 left-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Challenge Completion</div>
          <CircularProgress
            value={challengePercent}
            size={190}
            label={`Day ${currentDay}`}
            sublabel="of 51 Days"
          />
          <div className="flex items-center space-x-6 mt-6 border-t border-white/5 pt-4 w-full justify-center">
            <div className="flex flex-col items-center">
              <span className="text-xs text-slate-400 font-medium">Days Remaining</span>
              <span className="text-lg font-bold text-slate-200 mt-0.5">{daysRemaining}</span>
            </div>
            <div className="h-8 w-px bg-white/5" />
            <div className="flex flex-col items-center">
              <span className="text-xs text-slate-400 font-medium">Completion</span>
              <span className="text-lg font-bold text-cyan-400 mt-0.5">{challengePercent}%</span>
            </div>
          </div>
        </Card>

        {/* Quick Targets Details */}
        <Card className="col-span-1 lg:col-span-2 flex flex-col justify-between py-6">
          <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-6">
            <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Dynamic Target Indicators</h4>
            <span className="text-xs font-semibold text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-lg">Auto-calculated</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="flex flex-col bg-slate-950/30 p-4 rounded-2xl border border-white/5">
              <span className="text-xs text-slate-400 font-semibold tracking-wider uppercase">Calorie Target</span>
              <span className="text-xl font-bold text-slate-200 mt-1">{calorieTarget} kcal</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Based on Day {currentDay}</span>
            </div>
            <div className="flex flex-col bg-slate-950/30 p-4 rounded-2xl border border-white/5">
              <span className="text-xs text-slate-400 font-semibold tracking-wider uppercase">Protein Goal</span>
              <span className="text-xl font-bold text-slate-200 mt-1">{state.stats.proteinGoal}g/day</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Lean muscle hold</span>
            </div>
            <div className="flex flex-col bg-slate-950/30 p-4 rounded-2xl border border-white/5">
              <span className="text-xs text-slate-400 font-semibold tracking-wider uppercase">Steps Target</span>
              <span className="text-xl font-bold text-slate-200 mt-1">{stepTarget}</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Daily activity</span>
            </div>
            <div className="flex flex-col bg-slate-950/30 p-4 rounded-2xl border border-white/5">
              <span className="text-xs text-slate-400 font-semibold tracking-wider uppercase">Calories Burned</span>
              <span className="text-xl font-bold text-emerald-400 mt-1">~{totalBurnedToday} kcal</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Est. TDEE + exercise</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6 border-t border-white/5 pt-6">
            <div className="text-center">
              <div className="text-xs text-slate-400">Starting Weight</div>
              <div className="text-lg font-bold text-slate-200 mt-0.5">{state.stats.startingWeight} kg</div>
            </div>
            <div className="text-center border-x border-white/5">
              <div className="text-xs text-slate-400">Current Weight</div>
              <div className="text-lg font-bold text-cyan-400 mt-0.5">{currentWeight} kg</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-slate-400">Goal Weight</div>
              <div className="text-lg font-bold text-slate-200 mt-0.5">{state.stats.goalWeight} kg</div>
            </div>
          </div>
        </Card>
      </div>

      {/* 10 Core Metric Cards */}
      <div>
        <h3 className="text-lg font-bold text-slate-300 uppercase tracking-widest mb-4">Core Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <StatCard title="Current Weight" value={`${currentWeight} kg`} subValue={`BMI: ${bmi}`} icon={User} />
          <StatCard title="Target Weight" value={`${state.stats.goalWeight} kg`} subValue={`${weightRemaining} kg remaining`} icon={Target} iconColor="text-blue-400 bg-blue-500/10 border-blue-500/20" />
          <StatCard title="Weight Lost" value={`${weightLost} kg`} subValue="From starting 103" icon={TrendingDown} iconColor="text-emerald-400 bg-emerald-500/10 border-emerald-500/20" />
          <StatCard title="Calories Today" value={`${caloriesToday} kcal`} subValue={`Limit: ${calorieTarget}`} icon={Utensils} iconColor="text-amber-400 bg-amber-500/10 border-amber-500/20" />
          <StatCard title="Calories Left" value={`${caloriesRemaining} kcal`} subValue="To eat remaining" icon={Flame} iconColor="text-orange-400 bg-orange-500/10 border-orange-500/20" glow={caloriesRemaining > 0} />
          <StatCard title="Protein Today" value={`${proteinToday}g`} subValue={`Goal: ${state.stats.proteinGoal}g`} icon={Award} iconColor="text-purple-400 bg-purple-500/10 border-purple-500/20" />
          <StatCard title="Water Today" value={`${waterToday} L`} subValue={`Goal: ${state.stats.waterGoal} L`} icon={Droplet} iconColor="text-sky-400 bg-sky-500/10 border-sky-500/20" />
          <StatCard title="Gym Status" value={gymDone ? 'Logged' : 'Rest / Open'} subValue={gymDone ? 'Completed today' : 'No workout logged'} icon={Dumbbell} iconColor={gymDone ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" : "text-slate-400 bg-slate-500/10 border-slate-500/20"} />
          <StatCard title="Steps Today" value={stepsToday.toLocaleString()} subValue={`Target: ${stepTarget}`} icon={Footprints} iconColor="text-yellow-400 bg-yellow-500/10 border-yellow-500/20" />
          <StatCard title="Current Streak" value={`${streak} Days`} subValue="Unbroken logs" icon={Flame} iconColor="text-red-400 bg-red-500/10 border-red-500/20" />
        </div>
      </div>

      {/* Today's Checklist Progress Bar */}
      <Card className="p-6 bg-slate-900/40">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h4 className="font-bold text-slate-200">Today's Habits Progress</h4>
            <p className="text-xs text-slate-400 mt-0.5">Complete habits in the Habits tab to fill this progress bar.</p>
          </div>
          <span className="text-2xl font-black text-cyan-400 text-glow-cyan">{todayProgress}%</span>
        </div>
        <div className="mt-4 bg-slate-950/60 rounded-full h-3 border border-white/5 relative overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all duration-500"
            style={{ width: `${todayProgress}%` }}
          />
        </div>
      </Card>
    </div>
  );
};
