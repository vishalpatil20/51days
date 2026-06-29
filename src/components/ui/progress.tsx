import React from 'react';

interface ProgressProps {
  value: number; // 0 to 100
  className?: string;
  glow?: boolean;
}

export const Progress: React.FC<ProgressProps> = ({ value, className = '', glow = true }) => {
  const percentage = Math.min(100, Math.max(0, value));
  return (
    <div className={`w-full bg-slate-950/60 rounded-full h-2 overflow-hidden border border-white/5 relative ${className}`}>
      <div
        className={`h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500 ease-out`}
        style={{ width: `${percentage}%` }}
      />
      {glow && percentage > 0 && (
        <div 
          className="absolute top-0 bottom-0 right-0 bg-cyan-400 blur-[4px] rounded-full opacity-60 transition-all duration-500"
          style={{ left: `calc(${percentage}% - 6px)`, width: '6px' }}
        />
      )}
    </div>
  );
};

interface CircularProgressProps {
  value: number; // 0 to 100
  size?: number; // width/height in px
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
  value,
  size = 200,
  strokeWidth = 14,
  label,
  sublabel,
}) => {
  const percentage = Math.min(100, Math.max(0, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        {/* Track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className="stroke-slate-900/60 fill-none"
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className="stroke-cyan-500 fill-none transition-all duration-1000 ease-out"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{
            filter: 'drop-shadow(0px 0px 8px rgba(6, 182, 212, 0.45))',
          }}
        />
      </svg>
      {/* Center Label Overlay */}
      <div className="absolute flex flex-col items-center justify-center text-center">
        {label && <span className="text-3xl font-extrabold text-slate-100 tracking-tight text-glow-cyan">{label}</span>}
        {sublabel && <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">{sublabel}</span>}
      </div>
    </div>
  );
};
