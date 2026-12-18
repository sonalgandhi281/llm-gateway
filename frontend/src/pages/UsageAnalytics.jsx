import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAdmin } from '../context/AdminContext';
import { usageService } from '../services/usageService';
import { keyService } from '../services/keyService';
import { 
  BarChart3, 
  Activity, 
  Layers, 
  Coins, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  RefreshCw, 
  Filter, 
  ShieldAlert, 
  Sliders, 
  ArrowUpRight,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid, 
  AreaChart, 
  Area 
} from 'recharts';

export default function UsageAnalytics() {
  const { adminSecret, isConfigured } = useAdmin();

  const [selectedKeyId, setSelectedKeyId] = useState('all');
  const [keyList, setKeyList] = useState([]);
  const [usageData, setUsageData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadKeyOptions = useCallback(async () => {
    if (!adminSecret) return;
    try {
      const res = await keyService.listKeys();
      setKeyList(res.keys || []);
    } catch {

    }
  }, [adminSecret]);

  const fetchUsage = useCallback(async () => {
    if (!adminSecret) return;
    setIsLoading(true);
    setError(null);
    try {
      if (selectedKeyId === 'all') {
        const res = await usageService.getOverallUsage(100);
        setUsageData(res);
      } else {
        const res = await usageService.getKeyUsage(selectedKeyId, 100);
        setUsageData(res);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch usage analytics');
    } finally {
      setIsLoading(false);
    }
  }, [adminSecret, selectedKeyId]);

  useEffect(() => {
    if (adminSecret) {
      loadKeyOptions();
      fetchUsage();
    }
  }, [adminSecret, loadKeyOptions, fetchUsage]);

  const summary = usageData?.summary || {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    totalInputTokens: 0,
    totalOutputTokens: 0,
    totalTokens: 0,
    estimatedTotalSpendInr: 0
  };

  const recentRequests = usageData?.recentRequests || [];
  const selectedKeyInfo = usageData?.key || keyList.find((k) => k._id === selectedKeyId);

  const chartData = useMemo(() => {
    return [...recentRequests]
      .reverse()
      .map((item, idx) => ({
        index: idx + 1,
        time: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        inputTokens: item.inputTokens || 0,
        outputTokens: item.outputTokens || 0,
        totalTokens: item.totalTokens || 0,
        duration: item.durationMs || 0,
        cost: item.estimatedCostInr || 0,
        status: item.requestStatus
      }));
  }, [recentRequests]);

  const successRate = summary.totalRequests > 0
    ? Math.round((summary.successfulRequests / summary.totalRequests) * 100)
    : 100;

  if (!isConfigured) {
    return (
      <div className="bg-[#181d27] border border-[#262d3d] rounded-lg p-10 text-center shadow-xs max-w-xl mx-auto my-12">
        <div className="w-12 h-12 rounded-full bg-[#222938] flex items-center justify-center mx-auto mb-4 border border-[#313b50] text-indigo-300">
          <ShieldAlert size={24} />
        </div>
        <h2 className="text-base font-bold text-slate-100">Admin Secret Required</h2>
        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto leading-relaxed">
          Usage analytics and token spend reports are protected. Configure your <code className="font-mono bg-[#222938] text-slate-200 px-1 py-0.5 rounded text-[11px]">ADMIN_SECRET</code> in Settings to inspect metrics.
        </p>
        <Link
          to="/settings"
          className="inline-flex items-center space-x-2 mt-5 px-4 py-2 bg-indigo-500/90 hover:bg-indigo-500 text-slate-50 text-xs font-medium rounded-md transition-colors"
        >
          <Sliders size={14} />
          <span>Open Settings</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 tracking-tight">Usage & Spend Analytics</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Real-time gateway consumption telemetry, token counts, and cost metrics in INR.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <div className="flex items-center space-x-2 bg-[#181d27] border border-[#2d3546] rounded-md px-3 py-1.5 shadow-xs">
            <Filter size={13} className="text-slate-500 shrink-0" />
            <select
              value={selectedKeyId}
              onChange={(e) => setSelectedKeyId(e.target.value)}
              className="bg-transparent text-xs text-slate-200 font-medium focus:outline-none cursor-pointer pr-1"
            >
              <option value="all">All Virtual Keys (Global Gateway)</option>
              {keyList.map((k) => (
                <option key={k._id} value={k._id}>
                  {k.name} ({k.keyPrefix}...)
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={fetchUsage}
            disabled={isLoading}
            className="p-2 border border-[#313a4d] rounded-md bg-[#181d27] hover:bg-[#1f2532] text-slate-300 transition-colors shadow-xs"
            title="Refresh Metrics"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="p-3.5 bg-[#151a23] border border-[#262d3d] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center space-x-2">
          <span className="font-semibold text-slate-200">Current Scope:</span>
          {selectedKeyId === 'all' ? (
            <span className="px-2 py-0.5 bg-indigo-500/15 border border-indigo-400/25 text-indigo-200 rounded text-[11px] font-mono">
              Global Gateway Telemetry (All Keys)
            </span>
          ) : (
            <span className="px-2 py-0.5 bg-[#1f2532] border border-[#313a4d] text-slate-200 rounded text-[11px] font-mono font-medium">
              Virtual Key: {selectedKeyInfo?.name || selectedKeyId} ({selectedKeyInfo?.keyPrefix}...)
            </span>
          )}
        </div>
        <div className="text-[11px] text-slate-400">
          Showing developer calls through <code className="font-mono text-slate-300">/v1/chat/completions</code>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/25 rounded-lg text-xs text-rose-300 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchUsage} className="underline font-medium hover:text-rose-200 ml-3">
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 bg-[#181d27] border border-[#262d3d] rounded-lg shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Total Requests</span>
            <Activity size={16} className="text-slate-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-100 mt-2">
            {summary.totalRequests}
          </div>
          <div className="flex items-center space-x-2 text-[11px] mt-1 text-slate-400">
            <span className="text-emerald-400 font-medium">{summary.successfulRequests} success</span>
            <span>•</span>
            <span className={summary.failedRequests > 0 ? 'text-rose-400 font-medium' : 'text-slate-500'}>
              {summary.failedRequests} failed
            </span>
          </div>
        </div>

        <div className="p-5 bg-[#181d27] border border-[#262d3d] rounded-lg shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Total Tokens</span>
            <Cpu size={16} className="text-slate-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-100 mt-2">
            {summary.totalTokens.toLocaleString()}
          </div>
          <div className="flex items-center space-x-1.5 text-[11px] text-slate-400 mt-1">
            <span>{summary.totalInputTokens.toLocaleString()} in</span>
            <span>/</span>
            <span>{summary.totalOutputTokens.toLocaleString()} out</span>
          </div>
        </div>

        <div className="p-5 bg-[#181d27] border border-[#262d3d] rounded-lg shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Estimated Spend</span>
            <Coins size={16} className="text-slate-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-100 mt-2">
            ₹{summary.estimatedTotalSpendInr.toFixed(4)}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            Official Gemini rate (83.50 INR/USD)
          </div>
        </div>

        <div className="p-5 bg-[#181d27] border border-[#262d3d] rounded-lg shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Success Rate</span>
            <TrendingUp size={16} className="text-slate-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-100 mt-2">
            {successRate}%
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {summary.successfulRequests} of {summary.totalRequests} resolved 200 OK
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[#181d27] border border-[#262d3d] rounded-lg p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
                Token Consumption by Request
              </h3>
              <span className="text-[11px] text-slate-500">Input (prompt) vs Output (completion) tokens</span>
            </div>
            <div className="flex items-center space-x-3 text-[11px]">
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#475569]"></span>
                <span className="text-slate-400">Input</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#818cf8]"></span>
                <span className="text-slate-200 font-medium">Output</span>
              </span>
            </div>
          </div>

          <div className="h-60 w-full">
            {chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No request activity recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#242a36" />
                  <XAxis dataKey="index" tickLine={false} tick={{ fontSize: 10, fill: '#7c8799' }} axisLine={{ stroke: '#262d3d' }} />
                  <YAxis tickLine={false} tick={{ fontSize: 10, fill: '#7c8799' }} axisLine={{ stroke: '#262d3d' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1d2330', borderColor: '#313a4d', borderRadius: '6px', color: '#e2e8f0', fontSize: '11px' }}
                    itemStyle={{ color: '#e2e8f0' }}
                    cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                  />
                  <Bar dataKey="inputTokens" name="Input Tokens" fill="#475569" radius={[2, 2, 0, 0]} stackId="a" />
                  <Bar dataKey="outputTokens" name="Output Tokens" fill="#818cf8" radius={[2, 2, 0, 0]} stackId="a" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-[#181d27] border border-[#262d3d] rounded-lg p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
                Gateway & Provider Latency
              </h3>
              <span className="text-[11px] text-slate-500">Duration in milliseconds (ms) per request</span>
            </div>
            <Clock size={16} className="text-slate-500" />
          </div>

          <div className="h-60 w-full">
            {chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No latency data recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#242a36" />
                  <XAxis dataKey="index" tickLine={false} tick={{ fontSize: 10, fill: '#7c8799' }} axisLine={{ stroke: '#262d3d' }} />
                  <YAxis tickLine={false} tick={{ fontSize: 10, fill: '#7c8799' }} axisLine={{ stroke: '#262d3d' }} unit="ms" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1d2330', borderColor: '#313a4d', borderRadius: '6px', color: '#e2e8f0', fontSize: '11px' }}
                    itemStyle={{ color: '#e2e8f0' }}
                  />
                  <Area type="monotone" dataKey="duration" name="Duration (ms)" stroke="#7dd3fc" fill="rgba(125, 211, 252, 0.14)" strokeWidth={1.75} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="bg-[#181d27] border border-[#262d3d] rounded-lg shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#262d3d] flex items-center justify-between bg-[#151a23]">
          <div>
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Recent Gateway Requests ({recentRequests.length})
            </h3>
            <span className="text-[11px] text-slate-500">Chronological telemetry audit log</span>
          </div>
        </div>

        {recentRequests.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            No request records recorded for this scope.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#151a23] border-b border-[#262d3d] text-slate-400 uppercase tracking-wider font-medium text-[10px]">
                <tr>
                  <th className="py-2.5 px-4">Timestamp</th>
                  <th className="py-2.5 px-4">Client / Key</th>
                  <th className="py-2.5 px-4">Model & Provider</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Tokens (In / Out)</th>
                  <th className="py-2.5 px-4">Cost (INR)</th>
                  <th className="py-2.5 px-4 text-right">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#242a36] text-slate-200">
                {recentRequests.map((item) => {
                  const keyName = item.keyId?.name || selectedKeyInfo?.name || 'Developer Key';
                  const keyPrefix = item.keyId?.keyPrefix || selectedKeyInfo?.keyPrefix || 'gw_live';
                  const isSuccess = item.requestStatus === 'success';

                  return (
                    <tr key={item._id} className="hover:bg-[#1f2532] transition-colors">
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                        {new Date(item.timestamp).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit'
                        })}
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-100">{keyName}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{keyPrefix}...</div>
                      </td>

                      <td className="py-3 px-4 font-mono text-[11px]">
                        <span className="text-slate-200">{item.model}</span>
                        <span className="text-slate-500 text-[10px] block font-sans capitalize">{item.provider}</span>
                      </td>

                      <td className="py-3 px-4">
                        {isSuccess ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/12 text-emerald-300 border border-emerald-500/25">
                            <CheckCircle2 size={10} />
                            <span>{item.httpStatus} OK</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-rose-500/12 text-rose-300 border border-rose-500/25" title={item.errorDetails || 'Request failed'}>
                            <XCircle size={10} />
                            <span>{item.httpStatus || 500} Error</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 font-mono text-[11px]">
                        <span className="font-semibold text-slate-100">{item.totalTokens}</span>
                        <span className="text-[10px] text-slate-500 block">
                          {item.inputTokens} in / {item.outputTokens} out
                        </span>
                      </td>

                      <td className="py-3 px-4 font-mono text-[11px] text-slate-200">
                        {item.estimatedCostInr !== null && item.estimatedCostInr !== undefined
                          ? `₹${Number(item.estimatedCostInr).toFixed(5)}`
                          : <span className="text-slate-500 italic">--</span>}
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-[11px] text-slate-400">
                        {item.durationMs}ms
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
