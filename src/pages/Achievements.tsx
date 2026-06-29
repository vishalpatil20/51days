import React from 'react';
import { useChallenge } from '../context/ChallengeContext';
import { Card } from '../components/ui/card';
import { Lock, Award, Shield, Compass, Footprints, Dumbbell } from 'lucide-react';

export const Achievements: React.FC = () => {
  const { achievements } = useChallenge();

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  const getIcon = (id: string) => {
    switch (id) {
      case 'lose-2':
      case 'lose-5':
      case 'lose-8':
      case 'lose-10':
        return Shield;
      case 'days-7':
      case 'days-14':
      case 'days-30':
      case 'days-51':
        return Compass;
      case 'gym-20':
        return Dumbbell;
      case 'steps-100k':
      case 'steps-500k':
        return Footprints;
      default:
        return Award;
    }
  };

  const getGradient = (id: string) => {
    if (id.includes('lose')) return 'from-teal-500 to-emerald-600 border-teal-500/30';
    if (id.includes('days')) return 'from-cyan-500 to-blue-600 border-cyan-500/30';
    if (id.includes('gym')) return 'from-purple-500 to-indigo-600 border-purple-500/30';
    return 'from-amber-500 to-orange-600 border-amber-500/30';
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 flex items-center gap-2">
            Achievements <Award className="h-6 w-6 text-cyan-400" />
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Complete milestones to unlock badges. Every accomplishment triggers rewards.
          </p>
        </div>

        <div className="bg-slate-900/60 border border-white/5 rounded-2xl px-4 py-2 text-xs font-semibold text-slate-300">
          Unlocked: <strong className="text-cyan-400">{unlockedCount} / {achievements.length}</strong>
        </div>
      </div>

      {/* Grid of badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {achievements.map((item) => {
          const BadgeIcon = getIcon(item.id);
          const gradient = getGradient(item.id);

          return (
            <Card
              key={item.id}
              className={`p-5 flex flex-col items-center text-center justify-between min-h-[220px] transition-all duration-300 ${
                item.unlocked
                  ? `border-white/10 shadow-[0_0_15px_rgba(6,182,212,0.06)]`
                  : 'opacity-50 border-white/5 bg-slate-950/10'
              }`}
            >
              {/* Badge Icon Block */}
              <div className="relative">
                <div className={`p-4 rounded-full border ${
                  item.unlocked
                    ? `bg-gradient-to-br ${gradient} text-slate-950`
                    : 'bg-slate-900/60 text-slate-600 border-slate-800'
                }`}>
                  <BadgeIcon className="h-7 w-7" />
                </div>
                {!item.unlocked && (
                  <div className="absolute -bottom-1 -right-1 bg-slate-950 border border-white/5 p-1 rounded-full text-slate-500">
                    <Lock className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>

              {/* Title & Desc */}
              <div className="space-y-1 mt-4">
                <h4 className={`text-sm font-bold tracking-tight ${item.unlocked ? 'text-slate-100' : 'text-slate-500'}`}>
                  {item.title}
                </h4>
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Tag Date */}
              {item.unlocked ? (
                <div className="text-[9px] font-bold text-cyan-400 uppercase tracking-widest mt-3 bg-cyan-500/10 px-2 py-0.5 rounded">
                  Unlocked {item.unlockedAt || 'Active'}
                </div>
              ) : (
                <div className="text-[9px] font-bold text-slate-600 uppercase tracking-widest mt-3 bg-slate-900/40 px-2 py-0.5 rounded">
                  Locked
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};
