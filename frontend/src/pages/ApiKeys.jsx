import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAdmin } from '../context/AdminContext';
import { keyService } from '../services/keyService';
import { 
  KeyRound, 
  Plus, 
  Copy, 
  Check, 
  AlertTriangle, 
  RefreshCw, 
  Search, 
  ShieldAlert, 
  Sliders, 
  X, 
  Trash2, 
  Clock,
  Layers,
  Ban
} from 'lucide-react';

export default function ApiKeys() {
  const { adminSecret, isConfigured } = useAdmin();
  const [keys, setKeys] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formLimit, setFormLimit] = useState(100);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createError, setCreateError] = useState(null);

  const [newKeyData, setNewKeyData] = useState(null);
  const [hasCopied, setHasCopied] = useState(false);

  const [keyToDeactivate, setKeyToDeactivate] = useState(null);
  const [isDeactivating, setIsDeactivating] = useState(false);

  const fetchKeys = useCallback(async () => {
    if (!adminSecret) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await keyService.listKeys();
      setKeys(data.keys || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch virtual keys');
    } finally {
      setIsLoading(false);
    }
  }, [adminSecret]);

  useEffect(() => {
    if (adminSecret) {
      fetchKeys();
    }
  }, [adminSecret, fetchKeys]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!formName.trim()) {
      setCreateError('Key name is required');
      return;
    }
    const limitNum = Number(formLimit);
    if (!limitNum || limitNum <= 0) {
      setCreateError('Request limit must be at least 1');
      return;
    }

    setIsSubmitting(true);
    setCreateError(null);
    try {
      const res = await keyService.createKey({
        name: formName.trim(),
        requestLimit: limitNum
      });
      setIsCreateOpen(false);
      setFormName('');
      setFormLimit(100);
      setNewKeyData(res);
      setHasCopied(false);
      await fetchKeys();
    } catch (err) {
      setCreateError(err.message || 'Failed to create virtual key');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyRawKey = () => {
    if (newKeyData?.apiKey) {
      navigator.clipboard.writeText(newKeyData.apiKey);
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2500);
    }
  };

  const handleDeactivate = async () => {
    if (!keyToDeactivate) return;
    setIsDeactivating(true);
    try {
      await keyService.deactivateKey(keyToDeactivate._id);
      setKeyToDeactivate(null);
      await fetchKeys();
    } catch (err) {
      alert(`Error deactivating key: ${err.message}`);
    } finally {
      setIsDeactivating(false);
    }
  };

  const filteredKeys = keys.filter(
    (k) =>
      k.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      k.keyPrefix.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalKeys = keys.length;
  const activeKeys = keys.filter((k) => k.status === 'active').length;
  const totalBudget = keys.reduce((acc, k) => acc + (k.requestLimit || 0), 0);
  const totalUsed = keys.reduce((acc, k) => acc + (k.requestsUsed || 0), 0);

  if (!isConfigured) {
    return (
      <div className="bg-[#181d27] border border-[#262d3d] rounded-lg p-10 text-center shadow-xs max-w-xl mx-auto my-12">
        <div className="w-12 h-12 rounded-full bg-[#222938] flex items-center justify-center mx-auto mb-4 border border-[#313b50] text-indigo-300">
          <ShieldAlert size={24} />
        </div>
        <h2 className="text-base font-bold text-slate-100">Admin Secret Required</h2>
        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto leading-relaxed">
          Virtual API key management is protected by the backend. Please configure your <code className="font-mono bg-[#222938] text-slate-200 px-1 py-0.5 rounded text-[11px]">ADMIN_SECRET</code> in Settings to view and issue keys.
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
          <h2 className="text-xl font-bold text-slate-100 tracking-tight">Virtual API Keys</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Issue and govern client keys with atomic request budgets and one-way SHA-256 storage.
          </p>
        </div>
        <div className="flex items-center space-x-2.5">
          <button
            onClick={fetchKeys}
            disabled={isLoading}
            className="p-2 border border-[#313a4d] rounded-md bg-[#181d27] hover:bg-[#1f2532] text-slate-300 transition-colors"
            title="Refresh List"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => {
              setCreateError(null);
              setIsCreateOpen(true);
            }}
            className="inline-flex items-center space-x-2 bg-indigo-500/90 hover:bg-indigo-500 text-slate-50 text-xs font-medium px-3.5 py-2 rounded-md transition-colors shadow-xs"
          >
            <Plus size={14} strokeWidth={2.5} />
            <span>Create Virtual Key</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 bg-[#181d27] border border-[#262d3d] rounded-lg">
          <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider block">Total Keys</span>
          <span className="text-xl font-bold font-mono text-slate-100 mt-1 block">{totalKeys}</span>
        </div>
        <div className="p-3.5 bg-[#181d27] border border-[#262d3d] rounded-lg">
          <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider block">Active Keys</span>
          <span className="text-xl font-bold font-mono text-emerald-400 mt-1 block">{activeKeys}</span>
        </div>
        <div className="p-3.5 bg-[#181d27] border border-[#262d3d] rounded-lg">
          <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider block">Total Budget</span>
          <span className="text-xl font-bold font-mono text-slate-100 mt-1 block">{totalBudget}</span>
        </div>
        <div className="p-3.5 bg-[#181d27] border border-[#262d3d] rounded-lg">
          <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider block">Requests Used</span>
          <span className="text-xl font-bold font-mono text-slate-100 mt-1 block">{totalUsed}</span>
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search size={14} className="absolute left-3 top-3 text-slate-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by key name or prefix..."
          className="w-full pl-9 pr-4 py-2 bg-[#151a23] border border-[#2d3546] rounded-md text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
        />
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/25 rounded-lg text-xs text-rose-300 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchKeys} className="underline font-medium hover:text-rose-200 ml-3">
            Retry
          </button>
        </div>
      )}

      <div className="bg-[#181d27] border border-[#262d3d] rounded-lg shadow-xs overflow-hidden">
        {isLoading && keys.length === 0 ? (
          <div className="p-12 text-center">
            <RefreshCw size={24} className="animate-spin text-slate-500 mx-auto mb-2" />
            <span className="text-xs text-slate-400">Loading virtual keys from database...</span>
          </div>
        ) : filteredKeys.length === 0 ? (
          <div className="p-12 text-center">
            <KeyRound size={32} className="text-slate-600 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-slate-200">
              {searchQuery ? 'No matching keys found' : 'No virtual keys yet'}
            </h3>
            <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">
              {searchQuery
                ? 'Try adjusting your search query.'
                : 'Create your first virtual API key to grant client access with a request budget.'}
            </p>
            {!searchQuery && (
              <button
                onClick={() => setIsCreateOpen(true)}
                className="mt-4 inline-flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-500/90 hover:bg-indigo-500 text-slate-50 text-xs font-medium rounded-md transition-colors"
              >
                <Plus size={14} />
                <span>Create Key</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#151a23] border-b border-[#262d3d] text-slate-400 uppercase tracking-wider font-medium text-[10px]">
                <tr>
                  <th className="py-3 px-5">Client / Name</th>
                  <th className="py-3 px-4">Prefix</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 w-56">Budget Usage</th>
                  <th className="py-3 px-4">Created</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#242a36] text-slate-200">
                {filteredKeys.map((k) => {
                  const used = k.requestsUsed || 0;
                  const limit = k.requestLimit || 1;
                  const pct = Math.min(100, Math.round((used / limit) * 100));
                  const remaining = Math.max(0, limit - used);
                  const isRevoked = k.status !== 'active';

                  return (
                    <tr key={k._id} className="hover:bg-[#1f2532] transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-slate-100 text-xs">{k.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">{k._id}</div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-300">
                        <span className="bg-[#222938] px-1.5 py-0.5 rounded border border-[#313b50]">
                          {k.keyPrefix}...
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {isRevoked ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-500/12 text-slate-400 border border-slate-600/30">
                            <Ban size={10} />
                            <span>Revoked</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/12 text-emerald-300 border border-emerald-500/25">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                            <span>Active</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-between text-[11px] mb-1 font-mono">
                          <span className="font-semibold text-slate-200">{used} / {limit} reqs</span>
                          <span className="text-slate-500 text-[10px]">{remaining} left</span>
                        </div>
                        <div className="w-full bg-[#242b3a] h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              pct >= 100
                                ? 'bg-rose-400/90'
                                : pct >= 80
                                ? 'bg-amber-400/90'
                                : 'bg-indigo-400/90'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                        {new Date(k.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        {isRevoked ? (
                          <span className="text-[11px] text-slate-500 italic">Deactivated</span>
                        ) : (
                          <button
                            onClick={() => setKeyToDeactivate(k)}
                            className="text-xs text-rose-400 hover:text-rose-300 font-medium px-2 py-1 rounded hover:bg-rose-500/12 transition-colors"
                          >
                            Deactivate
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-[#181d27] rounded-lg border border-[#2d3546] shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between p-5 border-b border-[#242a36]">
              <div className="flex items-center space-x-2">
                <KeyRound size={18} className="text-indigo-300" />
                <h3 className="text-sm font-bold text-slate-100">Create Virtual API Key</h3>
              </div>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="text-slate-500 hover:text-slate-300 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4">
              {createError && (
                <div className="p-3 bg-rose-500/12 border border-rose-500/25 text-xs text-rose-300 rounded-md">
                  {createError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Key Name / Client Identifier
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g., Mobile App Client, Rahul, Production Partner"
                  className="w-full px-3 py-2 bg-[#131720] border border-[#2d3546] rounded-md text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Request Budget Limit
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formLimit}
                  onChange={(e) => setFormLimit(e.target.value)}
                  placeholder="100"
                  className="w-full px-3 py-2 bg-[#131720] border border-[#2d3546] rounded-md text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Total requests this key is allowed to make before returning HTTP 429.
                </span>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-[#242a36]">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-3.5 py-2 border border-[#313a4d] bg-[#1f2532] rounded-md text-xs text-slate-300 hover:bg-[#262e3e] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-indigo-500/90 hover:bg-indigo-500 text-slate-50 text-xs font-medium rounded-md transition-colors flex items-center space-x-1.5 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <span>Generate Key</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {newKeyData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4">
          <div className="bg-[#181d27] rounded-lg border border-[#2d3546] shadow-2xl max-w-lg w-full p-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500/12 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0">
                <KeyRound size={20} />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-bold text-slate-100">Virtual API Key Generated</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Created for <strong className="text-slate-200">{newKeyData.key?.name}</strong> with a budget of {newKeyData.key?.requestLimit} requests.
                </p>
              </div>
            </div>

            <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/25 rounded-md text-xs text-amber-200 flex items-start space-x-2">
              <AlertTriangle size={16} className="text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-amber-100">Important:</strong> Save this raw key now. For security, only its SHA-256 hash is saved in MongoDB. It will <strong>never</strong> be displayed again.
              </span>
            </div>

            <div className="mt-4 p-3 bg-[#11151c] border border-[#2d3546] rounded-md flex items-center justify-between">
              <code className="text-xs font-mono text-emerald-300 break-all select-all font-semibold">
                {newKeyData.apiKey}
              </code>
              <button
                onClick={handleCopyRawKey}
                className="ml-3 px-3 py-1.5 bg-indigo-500/90 hover:bg-indigo-500 text-slate-50 text-xs font-medium rounded transition-colors flex items-center space-x-1 shrink-0"
              >
                {hasCopied ? (
                  <>
                    <Check size={14} className="text-emerald-200" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setNewKeyData(null)}
                className="px-4 py-2 bg-[#1f2532] hover:bg-[#262e3e] border border-[#313a4d] text-slate-100 text-xs font-medium rounded-md transition-colors"
              >
                I have saved this key
              </button>
            </div>
          </div>
        </div>
      )}

      {keyToDeactivate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-[#181d27] rounded-lg border border-[#2d3546] shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-full bg-rose-500/12 border border-rose-500/25 flex items-center justify-center text-rose-400 shrink-0">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Deactivate Virtual Key</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Are you sure you want to deactivate <strong className="text-slate-200">{keyToDeactivate.name}</strong> ({keyToDeactivate.keyPrefix}...)?
                </p>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Any API requests using this key will immediately receive HTTP 403 Forbidden errors.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end space-x-2 pt-3 border-t border-[#242a36]">
              <button
                type="button"
                onClick={() => setKeyToDeactivate(null)}
                className="px-3.5 py-2 border border-[#313a4d] bg-[#1f2532] rounded-md text-xs text-slate-300 hover:bg-[#262e3e] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeactivate}
                disabled={isDeactivating}
                className="px-4 py-2 bg-rose-600/90 hover:bg-rose-600 text-rose-50 text-xs font-medium rounded-md transition-colors flex items-center space-x-1.5 disabled:opacity-50"
              >
                {isDeactivating ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    <span>Deactivating...</span>
                  </>
                ) : (
                  <span>Yes, Deactivate Key</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
