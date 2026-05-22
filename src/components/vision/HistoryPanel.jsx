import React from 'react';
import { X, Trophy, Trash2 } from 'lucide-react';

const fmt = s => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;

export default function HistoryPanel({ onClose }) {
  const raw = localStorage.getItem('fv_history');
  const history = raw ? JSON.parse(raw) : [];

  const clearHistory = () => {
    localStorage.removeItem('fv_history');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-[#0a0a0a] border-2 border-[#00ff41] max-w-lg w-full mx-4 p-6 font-mono max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-[#00ff41] uppercase tracking-wider glow-text">Session History</h2>
          <div className="flex items-center gap-3">
            {history.length > 0 && (
              <button onClick={clearHistory} className="text-zinc-600 hover:text-[#ff0000] transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button onClick={onClose} className="text-zinc-500 hover:text-white"><X className="w-5 h-5" /></button>
          </div>
        </div>

        {history.length === 0 ? (
          <p className="text-zinc-600 text-sm text-center py-8 uppercase tracking-wider">No sessions yet.</p>
        ) : (
          <div className="space-y-3">
            {[...history].reverse().map((s, i) => {
              const scoreColor = s.focusScore >= 80 ? 'text-[#00ff41]' : s.focusScore >= 50 ? 'text-yellow-400' : 'text-[#ff0000]';
              return (
                <div key={i} className="border border-zinc-800 bg-[#171717] p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-zinc-500">{s.date}</span>
                    {s.goal > 0 && (
                      <span className={`text-[10px] uppercase tracking-wider flex items-center gap-1 ${s.goalMet ? 'text-[#00ff41]' : 'text-[#ff0000]'}`}>
                        <Trophy className="w-3 h-3" />
                        {s.goalMet ? `${s.goal}min goal met` : `${s.goal}min goal missed`}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-4 text-sm">
                    <div><span className="text-zinc-500 text-[10px] block uppercase">Duration</span><span className="text-white">{fmt(s.duration)}</span></div>
                    <div><span className="text-zinc-500 text-[10px] block uppercase">Focus</span><span className={scoreColor}>{s.focusScore}%</span></div>
                    <div><span className="text-zinc-500 text-[10px] block uppercase">Distractions</span><span className={s.distractionCount === 0 ? 'text-[#00ff41]' : 'text-[#ff0000]'}>{s.distractionCount}</span></div>
                    <div><span className="text-zinc-500 text-[10px] block uppercase">Best Streak</span><span className="text-[#00ffff]">{fmt(s.longestStreak)}</span></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
