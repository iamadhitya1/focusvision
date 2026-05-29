import React from 'react';
import { Zap } from 'lucide-react';
import { FREE_DAILY_LIMIT } from '../../hooks/usePro';

const fmt = s => `${Math.floor(s / 60)}m ${s % 60}s`;

export default function DailyUsageBar({ usedSeconds, onUpgradeClick }) {
  const pct = Math.min(100, Math.round((usedSeconds / FREE_DAILY_LIMIT) * 100));
  const remaining = Math.max(0, FREE_DAILY_LIMIT - usedSeconds);
  const isLow = remaining < 5 * 60;
  const color = isLow ? '#ff0000' : '#00ff41';

  return (
    <div className="flex items-center gap-3">
      {/* Bar */}
      <div className="hidden sm:flex items-center gap-2">
        <div className="w-20 h-1.5 bg-zinc-800 relative overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 transition-all"
            style={{ width: `${pct}%`, background: color }}
          />
        </div>
        <span className="text-[10px] uppercase tracking-wider" style={{ color }}>
          {remaining > 0 ? `${fmt(remaining)} left` : 'Limit reached'}
        </span>
      </div>

      {/* Upgrade chip */}
      <button
        onClick={onUpgradeClick}
        className="flex items-center gap-1 px-2.5 py-1 border text-[10px] uppercase tracking-widest font-bold transition-all"
        style={{
          borderColor: color,
          color,
          background: `${color}10`,
        }}
      >
        <Zap className="w-2.5 h-2.5" />
        Pro
      </button>
    </div>
  );
}
