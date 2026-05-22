import React from 'react';
import { AlertTriangle, UserX, Users, Apple, Tv, BellOff } from 'lucide-react';

const CONFIGS = {
  phone:       { icon: AlertTriangle, title: 'Phone Detected',   sub: 'Put it down. Rewrite The Script.' },
  food:        { icon: Apple,         title: 'Food Detected',     sub: 'Eat later. Focus now.' },
  multiPerson: { icon: Users,         title: 'Visitor Detected',  sub: 'Stay on task.' },
  seatEmpty:   { icon: UserX,         title: 'Where Did You Go?', sub: 'Get back to work.' },
  tv:          { icon: Tv,            title: 'TV Detected',       sub: 'Turn it off. Focus.' },
};

export default function AlertOverlay({ show, reason = 'phone', onSnooze }) {
  if (!show) return null;
  const { icon: Icon, title, sub } = CONFIGS[reason] || CONFIGS.phone;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm z-10">
      <div className="text-center space-y-4 px-6">
        <Icon className="w-20 h-20 text-[#ff0000] mx-auto animate-pulse glow-text" />
        <h2 className="text-3xl md:text-5xl font-bold text-[#ff0000] uppercase tracking-wider glow-text">{title}</h2>
        <p className="text-lg text-[#ff0000]/80 uppercase tracking-wide font-mono">{sub}</p>
        <button
          onClick={() => onSnooze(reason)}
          className="mt-4 flex items-center gap-2 mx-auto px-4 py-2 border border-zinc-600 text-zinc-400 hover:border-zinc-400 hover:text-white text-xs uppercase tracking-wider font-mono transition-all"
        >
          <BellOff className="w-3 h-3" />
          Snooze 5 min
        </button>
      </div>
    </div>
  );
}
