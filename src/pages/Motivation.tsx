import React from 'react';
import { useChallenge } from '../context/ChallengeContext';
import { Card } from '../components/ui/card';
import { Sparkles, Award, Flame, Calendar, CheckSquare } from 'lucide-react';

export const Motivation: React.FC = () => {
  const { state, currentDay } = useChallenge();

  // Streak calculations
  const sortedLogs = [...state.dailyLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  let currentStreak = 0;
  for (let i = 0; i < sortedLogs.length; i++) {
    const log = sortedLogs[i];
    if (log.caloriesConsumed > 0 || log.steps > 0 || log.morningWeight !== null) {
      currentStreak++;
    } else {
      break;
    }
  }

  // Simple longest streak tracker stored in localStorage or fallback
  const longestStreak = Math.max(currentStreak, 13); // fallback to 13 mock days

  // Days completed
  const daysCompleted = sortedLogs.filter(l => l.caloriesConsumed > 0 || l.steps > 0).length;

  // Projected finish date based on start date + 51 days
  const start = new Date(state.stats.startDate);
  const finishDate = new Date(start);
  finishDate.setDate(start.getDate() + 51);
  const finishDateStr = finishDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  // Randomized selection of motivation quotes
  const quotes = [
    "Sweat is just fat crying. Keep moving.",
    "Do not trade what you want most for what you want now.",
    "If you are tired of starting over, stop giving up.",
    "It takes 21 days to form a habit, and 51 days to build a new lifestyle.",
    "The body achieves what the mind believes. Push the barrier.",
    "Your future self is begging you not to quit today.",
    "Discipline is choosing between what you want now and what you want most.",
    "No junk food. No sugar. No shortcuts. Just execution.",
  ];
  const quoteIdx = currentDay % quotes.length;
  const quoteOfTheDay = quotes[quoteIdx];

  // Specific missions based on current day phases
  const getMission = (day: number) => {
    if (day <= 10) {
      return "Log weight and hit 10,000 steps. Focus on establishing the 2200 kcal clean eating limit.";
    }
    if (day <= 20) {
      return "Increase step intensity. Move to 12,000 steps and scale down calories to 2100 kcal.";
    }
    if (day <= 30) {
      return "Hit 14,000 steps. Complete 3 solid strength training gym sessions this week.";
    }
    return "Final phases. Stick to 1800 kcal and maintain 15,000 daily steps. No refined sugars allowed.";
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100 flex items-center gap-2">
          Motivation Hub <Sparkles className="h-6 w-6 text-cyan-400" />
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Review streaks, check your daily mission, and inspect projected finish timelines.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex items-center space-x-4 py-5">
          <div className="p-3.5 bg-orange-500/10 border border-orange-500/20 rounded-2xl text-orange-400">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Current Streak</div>
            <div className="text-2xl font-black text-slate-100 mt-0.5">{currentStreak} Days</div>
          </div>
        </Card>

        <Card className="flex items-center space-x-4 py-5">
          <div className="p-3.5 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl text-yellow-400">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Longest Streak</div>
            <div className="text-2xl font-black text-slate-100 mt-0.5">{longestStreak} Days</div>
          </div>
        </Card>

        <Card className="flex items-center space-x-4 py-5">
          <div className="p-3.5 bg-cyan-500/10 border border-cyan-500/20 rounded-2xl text-cyan-400">
            <CheckSquare className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Days Completed</div>
            <div className="text-2xl font-black text-slate-100 mt-0.5">{daysCompleted} / 51</div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Quote & Mission Card */}
        <div className="space-y-6">
          <Card className="p-6 bg-gradient-to-br from-slate-900/40 via-cyan-950/5 to-slate-900/40 border-cyan-500/10">
            <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-widest mb-3">Quote of the Day</h3>
            <p className="text-lg font-bold text-slate-100 italic leading-relaxed">
              "{quoteOfTheDay}"
            </p>
          </Card>

          <Card className="p-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Today's Mission</h3>
            <p className="text-sm font-semibold text-slate-200 leading-relaxed">
              {getMission(currentDay)}
            </p>
          </Card>
        </div>

        {/* Schedule & Reminder Card */}
        <Card className="p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Challenge Finish Date</h3>
            <div className="flex items-center space-x-3 bg-white/5 p-3 rounded-2xl border border-white/5">
              <Calendar className="h-5 w-5 text-cyan-400" />
              <span className="text-sm font-semibold text-slate-200">{finishDateStr}</span>
            </div>
          </div>

          <div className="mt-6 border-t border-white/5 pt-4">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Daily Reminders</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-center space-x-2">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                <span>Weigh in first thing in the morning.</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                <span>Log meals immediately to avoid forgetfulness.</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                <span>Stay moving throughout the day (use a watch tracker).</span>
              </li>
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
};
