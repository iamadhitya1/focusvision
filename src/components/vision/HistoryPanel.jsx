import React from 'react';
import { X, Trophy, Trash2, Lock } from 'lucide-react';

const fmt = s => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;

const FREE_HISTORY_LIMIT = 7;

export default function HistoryPanel({ onClose, onUpgrade, userId, isPro }) {
  const key = userId ? `fv_history_${userId}` : 'fv_history';
  const raw = localStorage.getItem(key);
  const history = raw ? JSON.parse(raw) : [];

  // Free users see only the 7 most recent; Pro users see all
  const visibleHistory = isPro ? history : history.slice(-FREE_HISTORY_LIMIT);
  const hiddenCount = isPro ? 0 : Math.max(0, history.length - FREE_HISTORY_LIMIT);
  const reversed = [...visibleHistory].reverse();

  const clearHistory = () => {
    localStorage.removeItem(key);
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
          <>
            <div className="space-y-3">
              {reversed.map((s, i) => {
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

            {/* Pro upsell — hidden sessions */}
            {!isPro && hiddenCount > 0 && (
              <div className="mt-4 border border-zinc-800 bg-[#171717] p-4 text-center">
                <Lock className="w-4 h-4 text-zinc-600 mx-auto mb-2" />
                <p className="text-zinc-500 text-xs uppercase tracking-wider mb-3">
                  {hiddenCount} older session{hiddenCount > 1 ? 's' : ''} hidden — Pro unlocks full 90-day history
                </p>
                <button
                  onClick={onUpgrade}
                  className="px-4 py-1.5 border border-[#00ff41]/50 text-[#00ff41] hover:bg-[#00ff41]/10 text-[10px] uppercase tracking-wider transition-all"
                >
                  Upgrade to Pro
                </button>
              </div>
            )}

            {!isPro && hiddenCount === 0 && history.length >= FREE_HISTORY_LIMIT && (
              <div className="mt-4 border border-zinc-800 bg-[#171717] p-4 text-center">
                <p className="text-zinc-600 text-[10px] uppercase tracking-wider mb-2">
                  Showing last {FREE_HISTORY_LIMIT} sessions. Pro unlocks full 90-day history.
                </p>
                <button
                  onClick={onUpgrade}
                  className="px-4 py-1.5 border border-[#00ff41]/50 text-[#00ff41] hover:bg-[#00ff41]/10 text-[10px] uppercase tracking-wider transition-all"
                >
                  Upgrade to Pro
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
