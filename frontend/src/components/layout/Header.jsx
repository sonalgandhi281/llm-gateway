import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, RefreshCw } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';

const titleMap = {
  '/': 'Overview Dashboard',
  '/keys': 'Virtual API Keys',
  '/usage': 'Usage & Spend Analytics',
  '/playground': 'API Playground',
  '/settings': 'Gateway Settings',
};

export default function Header({ onRefresh, isRefreshing }) {
  const location = useLocation();
  const currentTitle = titleMap[location.pathname] || 'Dashboard';
  const { isConfigured, authStatus } = useAdmin();

  return (
    <header className="h-16 bg-[#151921]/90 backdrop-blur-md border-b border-[#242a36] px-8 flex items-center justify-between sticky top-0 z-20">
      <div>
        <h1 className="text-lg font-semibold text-slate-100 tracking-tight">
          {currentTitle}
        </h1>
      </div>

      <div className="flex items-center space-x-3">
        {isConfigured && authStatus === 'verified' ? (
          <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-emerald-500/12 border border-emerald-500/25 rounded-full text-xs text-emerald-300">
            <ShieldCheck size={14} className="text-emerald-400" />
            <span className="font-medium font-mono text-[11px]">Admin Key Active</span>
          </div>
        ) : isConfigured && authStatus === 'invalid' ? (
          <Link
            to="/settings"
            className="flex items-center space-x-1.5 px-2.5 py-1 bg-rose-500/12 border border-rose-500/25 rounded-full text-xs text-rose-300 hover:bg-rose-500/20 transition-colors"
          >
            <ShieldAlert size={14} className="text-rose-400" />
            <span className="font-medium text-[11px]">Invalid Admin Secret</span>
          </Link>
        ) : (
          <Link
            to="/settings"
            className="flex items-center space-x-1.5 px-2.5 py-1 bg-amber-500/12 border border-amber-500/25 rounded-full text-xs text-amber-300 hover:bg-amber-500/20 transition-colors"
          >
            <ShieldAlert size={14} className="text-amber-400" />
            <span className="font-medium text-[11px]">Set Admin Secret</span>
          </Link>
        )}

        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-[#1f2532] transition-colors border border-transparent hover:border-[#2d3546]"
            title="Refresh Data"
          >
            <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
          </button>
        )}
      </div>
    </header>
  );
}
