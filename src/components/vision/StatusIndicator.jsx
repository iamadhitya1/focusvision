import React from 'react';
import { Shield, AlertTriangle, Activity, Users, UserX, Apple, Tv } from 'lucide-react';

const ALERT_STATUS = {
  phone:       { icon: AlertTriangle, label: 'Phone Detected' },
  food:        { icon: Apple,         label: 'Food Detected' },
  multiPerson: { icon: Users,         label: 'Visitor Detected' },
  seatEmpty:   { icon: UserX,         label: 'Seat Empty' },
  tv:          { icon: Tv,            label: 'TV Detected' },
};

export default function StatusIndicator({ isActive, alertType }) {
  if (!isActive) return (
    <div className="flex items-center gap-2 text-zinc-600">
      <Activity className="w-4 h-4" />
      <span className="text-xs uppercase tracking-wider">SYSTEM OFFLINE</span>
    </div>
  );

  if (alertType) {
    const { icon: Icon, label } = ALERT_STATUS[alertType] || ALERT_STATUS.phone;
    return (
      <div className="flex items-center gap-2 text-[#ff0000] glow-text">
        <Icon className="w-4 h-4 animate-pulse" />
        <span className="text-xs uppercase tracking-wider font-bold">{label}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-[#00ff41] glow-text">
      <Shield className="w-4 h-4" />
      <span className="text-xs uppercase tracking-wider">FOCUS LOCKED</span>
    </div>
  );
}
