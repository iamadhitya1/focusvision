import React from 'react';
import { Clock, Target, AlertTriangle, TrendingUp, Zap } from 'lucide-react';

const fmt = s => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;

function Stat({ icon: Icon, label, value, color = 'text-[#00ff41]' }) {
  return (
    <div className="flex flex-col items-center gap-1 px-4 py-3 border border-zinc-800 bg-[#171717] min-w-[110px]">
      <Icon className={`w-4 h-4 ${color}`} />
      <span className={`text-lg font-bold font-mono ${color}`}>{value}</span>
      <span className="text-[10px] text-zinc-500 uppercase tracking-wider text-center">{label}</span>
    </div>
  );
}

export default function SessionStats({ sessionSeconds, distractedSeconds, distractionCount, focusScore, longestStreakSeconds, sessionGoal }) {
  const scoreColor = focusScore >= 80 ? 'text-[#00ff41]' : focusScore >= 50 ? 'text-yellow-400' : 'text-[#ff0000]';
  const goalSeconds = sessionGoal * 60;
  const goalPct = sessionGoal > 0 ? Math.min((sessionSeconds / goalSeconds) * 100, 100) : 0;
  const remaining = sessionGoal > 0 ? Math.max(goalSeconds - sessionSeconds, 0) : 0;

  return (
    <div className="space-y-3">
      {/* Goal progress bar */}
      {sessionGoal > 0 && (
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-zinc-500 uppercase tracking-wider">
            <span>Goal: {sessionGoal} min</span>
            <span>{goalPct >= 100 ? '✓ Goal Reached!' : `${fmt(remaining)} remaining`}</span>
          </div>
          <div className="w-full h-1.5 bg-zinc-800">
            <div
              className="h-full transition-all duration-1000"
              style={{ width: `${goalPct}%`, backgroundColor: goalPct >= 100 ? '#00ff41' : '#00ffff' }}
            />
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3 justify-center">
        <Stat icon={Clock} label="Session Time" value={fmt(sessionSeconds)} />
        <Stat icon={Target} label="Focus Score" value={`${focusScore}%`} color={scoreColor} />
        <Stat icon={AlertTriangle} label="Distractions" value={distractionCount} color={distractionCount === 0 ? 'text-[#00ff41]' : 'text-[#ff0000]'} />
        <Stat icon={TrendingUp} label="Distracted" value={fmt(distractedSeconds)} color={distractedSeconds === 0 ? 'text-[#00ff41]' : 'text-yellow-400'} />
        <Stat icon={Zap} label="Best Streak" value={fmt(longestStreakSeconds)} color="text-[#00ffff]" />
      </div>
    </div>
  );
}
