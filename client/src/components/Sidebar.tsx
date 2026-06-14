import React from 'react';
import { LogOut, TrendingUp, BarChart2, Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ConnectionBadge from './ConnectionBadge';
import type { ConnectionStatus } from '../types';

interface Props {
  connectionStatus: ConnectionStatus;
  onLogout: () => void;
}

export default function Sidebar({ connectionStatus, onLogout }: Props) {
  const { user } = useAuth();
  const initials = user?.email.slice(0, 2).toUpperCase() ?? 'U';

  return (
    <aside className="fixed inset-y-0 left-0 w-64 flex flex-col bg-slate-900/98 backdrop-blur-xl border-r border-slate-800/80 z-40">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-800/60">
        <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center shadow-glow-brand flex-shrink-0">
          <TrendingUp size={17} className="text-white" />
        </div>
        <div>
          <p className="text-white font-bold text-[15px] leading-tight">StockPulse</p>
          <p className="text-slate-500 text-[10px] font-medium">Real-Time Trading</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <button
          id="nav-dashboard"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm font-medium"
        >
          <BarChart2 size={16} />
          Dashboard
        </button>

        <div className="mt-4 px-3 py-3 rounded-xl bg-slate-800/40 border border-slate-700/30">
          <div className="flex items-center gap-2 mb-2">
            <Activity size={13} className="text-slate-500" />
            <span className="text-xs text-slate-500 font-medium">Market Activity</span>
          </div>
          <p className="text-xs text-slate-400">
            Prices update every{' '}
            <span className="text-emerald-400 font-semibold">1 second</span>{' '}
            via WebSocket
          </p>
        </div>
      </nav>

      <div className="px-5 py-3 border-t border-slate-800/60">
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-600 font-medium">Socket</span>
          <ConnectionBadge status={connectionStatus} />
        </div>
      </div>

      <div className="px-4 py-4 border-t border-slate-800/60">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0 select-none">
            {initials}
          </div>
          <div className="min-w-0">
            <p
              id="user-email-display"
              className="text-white text-sm font-semibold truncate leading-tight"
              title={user?.email}
            >
              {user?.email}
            </p>
            <p className="text-slate-500 text-xs">Trader</p>
          </div>
        </div>

        <button
          id="logout-button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-red-500/15 text-slate-400 hover:text-red-400 border border-slate-700/50 hover:border-red-500/25 text-sm font-medium transition-all duration-200 active:scale-95"
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
