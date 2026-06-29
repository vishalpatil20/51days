import React from 'react';
import { Card } from './ui/card';

interface StatCardProps {
  title: string;
  value: string | number;
  subValue?: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor?: string;
  glow?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subValue,
  icon: Icon,
  iconColor = 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  glow = false,
}) => {
  return (
    <Card className={`relative overflow-hidden group ${glow ? 'shadow-[0_0_20px_rgba(6,182,212,0.15)] border-cyan-500/20' : ''}`}>
      {glow && (
        <div className="absolute -right-4 -top-4 w-24 h-24 bg-cyan-500/10 rounded-full blur-2xl group-hover:bg-cyan-500/15 transition-all" />
      )}
      <div className="flex items-center justify-between">
        <div className="flex flex-col space-y-1">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{title}</span>
          <span className="text-2xl font-extrabold text-slate-100 tracking-tight mt-1">{value}</span>
          {subValue && <span className="text-xs text-slate-400 mt-0.5">{subValue}</span>}
        </div>
        <div className={`p-3 rounded-2xl border ${iconColor} transition-transform group-hover:scale-105 duration-300`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
};
