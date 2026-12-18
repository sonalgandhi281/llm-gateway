import React, { useState } from 'react';
import { useAdmin } from '../context/AdminContext';
import { API_BASE_URL } from '../config/api';
import { 
  KeyRound, 
  ShieldCheck, 
  ShieldAlert, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Server, 
  Lock, 
  Info 
} from 'lucide-react';

export default function Settings() {
  const { 
    adminSecret, 
    backendStatus, 
    authStatus, 
    healthData, 
    isTesting, 
    saveSecret, 
    clearSecret, 
    testConnection 
  } = useAdmin();

  const [inputVal, setInputVal] = useState(adminSecret);
  const [showSecret, setShowSecret] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!inputVal.trim()) {
      setFeedback({ type: 'error', text: 'Admin secret cannot be empty.' });
      return;
    }
    saveSecret(inputVal.trim());
    setFeedback({ type: 'success', text: 'Admin secret loaded into session memory.' });
    const res = await testConnection(inputVal.trim());
    if (res.authValid) {
      setFeedback({ type: 'success', text: 'Secret verified! Successfully authenticated against backend.' });
    } else if (res.backendHealthy && !res.authValid) {
      setFeedback({ type: 'error', text: 'Secret rejected: Backend returned HTTP 401 Unauthorized.' });
    }
  };

  const handleClear = () => {
    clearSecret();
    setInputVal('');
    setFeedback({ type: 'info', text: 'Admin secret cleared from session memory.' });
  };

  const handleTest = async () => {
    setFeedback(null);
    const res = await testConnection(inputVal.trim());
    if (res.authValid) {
      setFeedback({ type: 'success', text: 'Connection successful: Backend healthy & secret authenticated.' });
    } else if (res.backendHealthy && !res.authValid) {
      setFeedback({ type: 'error', text: 'Backend is healthy, but the provided admin secret is invalid.' });
    } else {
      setFeedback({ type: 'error', text: `Failed to reach backend server at ${API_BASE_URL}.` });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-slate-100 tracking-tight">Gateway Settings & Authentication</h2>
        <p className="text-sm text-slate-400 mt-1">
          Configure admin access to unlock key creation, key revocation, and spend analytics.
        </p>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-lg border text-xs flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-500/12 border-emerald-500/25 text-emerald-300 font-medium'
              : feedback.type === 'error'
              ? 'bg-rose-500/12 border-rose-500/25 text-rose-300'
              : 'bg-[#1f2532] border-[#313a4d] text-slate-300'
          }`}
        >
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="text-xs text-slate-400 hover:text-slate-200">
            Dismiss
          </button>
        </div>
      )}

      <div className="bg-[#181d27] border border-[#262d3d] rounded-lg p-6 shadow-xs">
        <div className="flex items-center space-x-2.5 pb-4 border-b border-[#242a36]">
          <Lock size={18} className="text-indigo-300" />
          <h3 className="text-sm font-semibold text-slate-100">Admin Secret (In-Memory Only)</h3>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Enter ADMIN_SECRET
            </label>
            <div className="relative">
              <input
                type={showSecret ? 'text' : 'password'}
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="Paste your ADMIN_SECRET from .env"
                className="w-full px-3.5 py-2.5 pr-10 bg-[#131720] border border-[#2d3546] rounded-md text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowSecret(!showSecret)}
                className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 transition-colors"
                tabIndex={-1}
              >
                {showSecret ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-3 pt-2">
            <button
              type="submit"
              disabled={isTesting}
              className="px-4 py-2 bg-indigo-500/90 hover:bg-indigo-500 text-slate-50 text-xs font-medium rounded-md transition-colors flex items-center space-x-2 disabled:opacity-50"
            >
              <span>Save for Current Session</span>
            </button>

            <button
              type="button"
              onClick={handleTest}
              disabled={isTesting}
              className="px-4 py-2 bg-[#1f2532] border border-[#313a4d] hover:bg-[#262e3e] text-slate-200 text-xs font-medium rounded-md transition-colors flex items-center space-x-2 disabled:opacity-50"
            >
              <RefreshCw size={14} className={isTesting ? 'animate-spin' : ''} />
              <span>Test Connection</span>
            </button>

            {adminSecret && (
              <button
                type="button"
                onClick={handleClear}
                className="px-4 py-2 text-rose-400 hover:text-rose-300 text-xs font-medium transition-colors"
              >
                Clear Secret
              </button>
            )}
          </div>
        </form>

        <div className="mt-6 p-3 bg-[#151a23] border border-[#262d3d] rounded-md flex items-start space-x-2.5">
          <Info size={16} className="text-slate-400 shrink-0 mt-0.5" />
          <p className="text-[11px] text-slate-400 leading-relaxed">
            <strong className="text-slate-200">Security Guarantee:</strong> This secret is strictly held in React component state memory. It is never persisted to <code className="bg-[#222938] text-slate-300 px-1 py-0.5 rounded text-[10px]">localStorage</code>, <code className="bg-[#222938] text-slate-300 px-1 py-0.5 rounded text-[10px]">sessionStorage</code>, or frontend environment variables, and will be cleared when the page refreshes.
          </p>
        </div>
      </div>

      <div className="bg-[#181d27] border border-[#262d3d] rounded-lg p-6 shadow-xs">
        <div className="flex items-center space-x-2.5 pb-4 border-b border-[#242a36]">
          <Server size={18} className="text-indigo-300" />
          <h3 className="text-sm font-semibold text-slate-100">Connectivity & Service Status</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
          <div className="border border-[#262d3d] rounded-md p-4 bg-[#151a23]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">Backend Server (GET /health)</span>
              {backendStatus === 'healthy' ? (
                <span className="flex items-center space-x-1.5 text-xs font-medium text-emerald-300 bg-emerald-500/12 px-2 py-0.5 rounded border border-emerald-500/25">
                  <CheckCircle2 size={12} />
                  <span>Online</span>
                </span>
              ) : (
                <span className="flex items-center space-x-1.5 text-xs font-medium text-rose-300 bg-rose-500/12 px-2 py-0.5 rounded border border-rose-500/25">
                  <XCircle size={12} />
                  <span>Offline</span>
                </span>
              )}
            </div>
            <div className="mt-3 font-mono text-[11px] text-slate-500 space-y-1">
              <div>Endpoint: <span className="text-slate-300">{API_BASE_URL}/health</span></div>
              <div>Service: <span className="text-slate-300">{healthData?.service || 'rentok-llm-gateway'}</span></div>
              <div>Uptime: <span className="text-slate-300">{healthData?.uptimeSeconds ? `${healthData.uptimeSeconds}s` : '--'}</span></div>
            </div>
          </div>

          <div className="border border-[#262d3d] rounded-md p-4 bg-[#151a23]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">Admin Secret Verification</span>
              {authStatus === 'verified' ? (
                <span className="flex items-center space-x-1.5 text-xs font-medium text-emerald-300 bg-emerald-500/12 px-2 py-0.5 rounded border border-emerald-500/25">
                  <ShieldCheck size={12} />
                  <span>Authenticated</span>
                </span>
              ) : authStatus === 'invalid' ? (
                <span className="flex items-center space-x-1.5 text-xs font-medium text-rose-300 bg-rose-500/12 px-2 py-0.5 rounded border border-rose-500/25">
                  <ShieldAlert size={12} />
                  <span>Invalid Secret (401)</span>
                </span>
              ) : (
                <span className="flex items-center space-x-1.5 text-xs font-medium text-slate-400 bg-slate-500/12 px-2 py-0.5 rounded border border-slate-600/30">
                  <span>Not Configured</span>
                </span>
              )}
            </div>
            <div className="mt-3 text-[11px] text-slate-400">
              {authStatus === 'verified' ? (
                <p className="text-emerald-300/90">
                  Verified against <code className="font-mono text-[10px]">GET /admin/keys</code>. You can manage keys and view spend.
                </p>
              ) : authStatus === 'invalid' ? (
                <p className="text-rose-300/90">
                  The current secret does not match ADMIN_SECRET configured on the backend.
                </p>
              ) : (
                <p className="text-slate-400">
                  Save your secret above to authorize admin dashboard features.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
