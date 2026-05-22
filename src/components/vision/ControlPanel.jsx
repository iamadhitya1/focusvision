import React from 'react';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff, Power, PowerOff, Phone, Apple, Tv, Users, UserX } from 'lucide-react';

const GOALS = [0, 15, 25, 45, 60];
const DISTRACTION_OPTS = [
  { key: 'phone',       label: 'Phone',   icon: Phone },
  { key: 'food',        label: 'Food',    icon: Apple },
  { key: 'tv',          label: 'TV',      icon: Tv },
  { key: 'multiPerson', label: 'Visitor', icon: Users },
  { key: 'seatEmpty',   label: 'Seat',    icon: UserX },
];

export default function ControlPanel({ isActive, ghostMode, sessionGoal, enabledDistractions, onToggleActive, onToggleGhost, onSetGoal, onToggleDistraction }) {
  return (
    <div className="space-y-4">
      {/* Goal selector — only when inactive */}
      {!isActive && (
        <div className="space-y-2">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider text-center">Focus Goal</p>
          <div className="flex gap-2 justify-center flex-wrap">
            {GOALS.map(g => (
              <button
                key={g}
                onClick={() => onSetGoal(g)}
                className={`px-4 py-1.5 border text-xs font-mono uppercase tracking-wider transition-all ${
                  sessionGoal === g
                    ? 'border-[#00ff41] text-[#00ff41] bg-[#00ff41]/10'
                    : 'border-zinc-700 text-zinc-500 hover:border-zinc-400'
                }`}
              >
                {g === 0 ? 'No Goal' : `${g} min`}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Distraction toggles — only when inactive */}
      {!isActive && (
        <div className="space-y-2">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider text-center">Detect Distractions</p>
          <div className="flex gap-2 justify-center flex-wrap">
            {DISTRACTION_OPTS.map(({ key, label, icon: Icon }) => {
              const enabled = enabledDistractions[key];
              return (
                <button
                  key={key}
                  onClick={() => onToggleDistraction(key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 border text-xs font-mono uppercase tracking-wider transition-all ${
                    enabled
                      ? 'border-[#00ff41] text-[#00ff41] bg-[#00ff41]/10'
                      : 'border-zinc-800 text-zinc-600'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main controls */}
      <div className="flex flex-wrap gap-3 items-center justify-center">
        <Button
          onClick={onToggleActive}
          className={`font-mono uppercase tracking-wider text-xs px-6 py-3 border-2 ${
            isActive
              ? 'bg-[#ff0000] border-[#ff0000] hover:bg-[#cc0000] text-white shadow-[0_0_20px_rgba(255,0,0,0.5)]'
              : 'bg-[#00ff41] border-[#00ff41] hover:bg-[#00cc33] text-[#0a0a0a] shadow-[0_0_20px_rgba(0,255,65,0.5)]'
          }`}
        >
          {isActive ? <><PowerOff className="w-4 h-4 mr-2" />End Session</> : <><Power className="w-4 h-4 mr-2" />Start Session</>}
        </Button>

        {isActive && (
          <Button
            onClick={onToggleGhost}
            className={`font-mono uppercase tracking-wider text-xs px-6 py-3 border-2 ${
              ghostMode
                ? 'bg-[#171717] border-[#00ffff] text-[#00ffff] shadow-[0_0_20px_rgba(0,255,255,0.3)]'
                : 'bg-transparent border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {ghostMode ? <><EyeOff className="w-4 h-4 mr-2" />Ghost: ON</> : <><Eye className="w-4 h-4 mr-2" />Ghost: OFF</>}
          </Button>
        )}
      </div>
    </div>
  );
}
