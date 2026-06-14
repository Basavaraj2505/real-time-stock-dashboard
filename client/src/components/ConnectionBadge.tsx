import React from 'react';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import type { ConnectionStatus } from '../types';

interface Props {
  status: ConnectionStatus;
}

const STATUS_CONFIG = {
  connected: {
    icon: <Wifi size={11} />,
    label: 'Live',
    cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    dot: 'bg-emerald-400',
    dotAnim: '',
  },
  disconnected: {
    icon: <WifiOff size={11} />,
    label: 'Offline',
    cls: 'bg-red-500/15 text-red-400 border-red-500/25',
    dot: 'bg-red-400',
    dotAnim: '',
  },
  reconnecting: {
    icon: <RefreshCw size={11} className="animate-spin" />,
    label: 'Reconnecting',
    cls: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
    dot: 'bg-amber-400',
    dotAnim: 'animate-pulse',
  },
} as const;

export default function ConnectionBadge({ status }: Props) {
  const { icon, label, cls, dot, dotAnim } = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium transition-all duration-300 ${cls}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot} ${dotAnim}`} />
      {icon}
      {label}
    </span>
  );
}
