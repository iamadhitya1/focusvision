import React from 'react';
import { Trophy, X, AlertTriangle, Clock, Target, Zap, TrendingUp, Phone, Tv, Apple, Users, UserX } from 'lucide-react';

const fmt = s => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;

const BREAKDOWN_LABELS = {
  phone: { label: 'Phone', icon: Phone },
  food: { label: 'Food', icon: Apple },
  tv: { label: 'TV / Remote', icon: Tv },
  multiPerson: { label: 'Visitor', icon: Users },
  seatEmpty: { label: 'Left Seat', icon: UserX },
};

export default function SessionSummary({ session, onClose, onViewHistory }) {
  if (!session) return null;
  const { duration, focusScore, distractionCount, distractedSeconds, longestStreak, goal, goalMet, breakdown } = session;
  const scoreColor = focusScore >= 80 ? '#00ff41' : focusScore >= 50 ? '#facc15' : '#ff0000';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-[#0a0a0a] border-2 border-[#00ff41] max-w-lg w-full mx-4 p-6 font-mono max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-[#00ff41] uppercase tracking-wider glow-text">Session Report</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        {/* Goal banner */}
        {goal > 0 && (
          <div className={`flex items-center gap-3 p-3 mb-5 border ${goalMet ? 'border-[#00ff41] text-[#00ff41]' : 'border-[#ff0000] text-[#ff0000]'}`}>
            <Trophy className="w-5 h-5" />
            <span className="text-sm uppercase tracking-wider font-bold">
              {goalMet ? `Goal Met — ${goal} min focus achieved!` : `Goal Missed — Target was ${goal} min`}
            </span>
          </div>
        )}

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {[
            { icon: Clock, label: 'Duration', value: fmt(duration) },
            { icon: Target, label: 'Focus Score', value: `${focusScore}%`, color: scoreColor },
            { icon: AlertTriangle, label: 'Distractions', value: distractionCount, color: distractionCount === 0 ? '#00ff41' : '#ff0000' },
            { icon: TrendingUp, label: 'Time Distracted', value: fmt(distractedSeconds), color: distractedSeconds === 0 ? '#00ff41' : '#facc15' },
            { icon: Zap, label: 'Best Streak', value: fmt(longestStreak), color: '#00ffff' },
          ].map(({ icon: Icon, label, value, color = '#00ff41' }) => (
            <div key={label} className="border border-zinc-800 bg-[#171717] p-3 flex items-center gap-3">
              <Icon className="w-4 h-4" style={{ color }} />
              <div>
                <div className="text-[10px] text-zinc-500 uppercase tracking-wider">{label}</div>
                <div className="font-bold text-sm" style={{ color }}>{value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Distraction breakdown */}
        {distractionCount > 0 && (
          <div className="mb-5">
            <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-2">Distraction Breakdown</div>
            <div className="space-y-1">
              {Object.entries(breakdown).filter(([,v]) => v > 0).map(([key, count]) => {
                const { label, icon: Icon } = BREAKDOWN_LABELS[key];
                return (
                  <div key={key} className="flex items-center justify-between text-sm border border-zinc-800 px-3 py-2">
                    <div className="flex items-center gap-2 text-zinc-300">
                      <Icon className="w-3 h-3 text-[#ff0000]" />
                      <span>{label}</span>
                    </div>
                    <span className="text-[#ff0000] font-bold">{count}x</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <button onClick={onViewHistory} className="flex-1 py-2 border border-zinc-700 text-zinc-400 hover:border-[#00ff41] hover:text-[#00ff41] text-xs uppercase tracking-wider transition-all">
            View History
          </button>
          <button onClick={onClose} className="flex-1 py-2 bg-[#00ff41] text-[#0a0a0a] font-bold text-xs uppercase tracking-wider hover:bg-[#00cc33] transition-all">
            New Session
          </button>
        </div>
      </div>
    </div>
  );
}
