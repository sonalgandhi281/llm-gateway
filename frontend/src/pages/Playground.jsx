import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { gatewayService } from '../services/gatewayService';
import { 
  Send, 
  Copy, 
  Check, 
  KeyRound, 
  Clock, 
  Cpu, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  Eye, 
  EyeOff, 
  SlidersHorizontal,
  Info,
  Loader2
} from 'lucide-react';

const PRESET_MODELS = [
  { id: 'gemini-flash-lite-latest', name: 'Gemini Flash Lite', tag: 'Fast & Recommended' },
  { id: 'gemini-3.5-flash', name: 'Gemini 3.5 Flash', tag: 'Standard' },
  { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash', tag: 'Latest Generation' },
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', tag: 'Legacy' },
];

const SAMPLE_PROMPTS = [
  'Explain Node.js in simple words',
  'Write a JavaScript function to check for balanced brackets',
  'What is the difference between MongoDB and PostgreSQL?',
  'Explain the concept of Virtual API Keys in an LLM Gateway'
];

const InPreContext = React.createContext(false);

function MarkdownCodeBlock({ children, ...props }) {
  const [copied, setCopied] = useState(false);
  const codeChild = React.Children.toArray(children)[0];
  const lang = /language-(\w+)/.exec(codeChild?.props?.className || '')?.[1] || '';
  const rawCode = codeChild?.props?.children ? String(codeChild.props.children).replace(/\n$/, '') : '';

  const handleCopyCode = () => {
    if (rawCode) {
      navigator.clipboard.writeText(rawCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="my-4 rounded-xl overflow-hidden border border-[#262d3d] bg-[#0e1117] text-[#d8dee9] shadow-md">
      <div className="px-4 py-2 bg-[#151921] border-b border-[#242a36] flex items-center justify-between text-[11px] font-mono text-slate-400 select-none">
        <span className="uppercase tracking-wider font-semibold text-slate-300">
          {lang || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center space-x-1.5 text-slate-400 hover:text-slate-100 transition-colors px-2 py-0.5 rounded hover:bg-[#1f2532] cursor-pointer"
          title="Copy code snippet"
        >
          {copied ? (
            <>
              <Check size={12} className="text-emerald-400" />
              <span className="text-[11px] text-emerald-400 font-medium">Copied</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span className="text-[11px]">Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto font-mono text-xs leading-relaxed text-[#d8dee9] selection:bg-indigo-500/35" {...props}>
        <InPreContext.Provider value={true}>
          {children}
        </InPreContext.Provider>
      </pre>
    </div>
  );
}

const markdownComponents = {
  h1: ({ node: _node, ...props }) => (
    <h1 className="text-xl font-bold text-slate-100 mt-6 mb-3 pb-2 border-b border-[#262d3d] tracking-tight" {...props} />
  ),
  h2: ({ node: _node, ...props }) => (
    <h2 className="text-lg font-bold text-slate-100 mt-5 mb-2.5 pb-1 border-b border-[#242a36] tracking-tight" {...props} />
  ),
  h3: ({ node: _node, ...props }) => (
    <h3 className="text-base font-semibold text-slate-100 mt-4 mb-2 tracking-tight" {...props} />
  ),
  h4: ({ node: _node, ...props }) => (
    <h4 className="text-sm font-semibold text-slate-200 mt-3 mb-1.5" {...props} />
  ),
  p: ({ node: _node, ...props }) => (
    <p className="mb-3.5 text-sm leading-relaxed text-slate-300 last:mb-0 break-words" {...props} />
  ),
  strong: ({ node: _node, ...props }) => (
    <strong className="font-semibold text-slate-100" {...props} />
  ),
  em: ({ node: _node, ...props }) => (
    <em className="italic text-slate-300" {...props} />
  ),
  ul: ({ node: _node, ...props }) => (
    <ul className="list-disc list-outside pl-5 mb-3.5 space-y-1.5 text-sm text-slate-300 marker:text-slate-500" {...props} />
  ),
  ol: ({ node: _node, ...props }) => (
    <ol className="list-decimal list-outside pl-5 mb-3.5 space-y-1.5 text-sm text-slate-300 marker:text-slate-500 font-normal" {...props} />
  ),
  li: ({ node: _node, ...props }) => (
    <li className="leading-relaxed pl-1" {...props} />
  ),
  blockquote: ({ node: _node, ...props }) => (
    <blockquote className="border-l-4 border-indigo-400/50 pl-4 py-1.5 my-3.5 bg-[#151a23] rounded-r text-sm text-slate-300 italic" {...props} />
  ),
  hr: ({ node: _node, ...props }) => (
    <hr className="my-6 border-[#262d3d]" {...props} />
  ),
  table: ({ node: _node, ...props }) => (
    <div className="my-4 overflow-x-auto border border-[#262d3d] rounded-lg shadow-xs">
      <table className="min-w-full divide-y divide-[#262d3d] text-xs text-left" {...props} />
    </div>
  ),
  thead: ({ node: _node, ...props }) => (
    <thead className="bg-[#151a23] font-semibold text-slate-200 border-b border-[#262d3d]" {...props} />
  ),
  tbody: ({ node: _node, ...props }) => (
    <tbody className="divide-y divide-[#242a36] bg-[#181d27]" {...props} />
  ),
  tr: ({ node: _node, ...props }) => (
    <tr className="hover:bg-[#1f2532] transition-colors" {...props} />
  ),
  th: ({ node: _node, ...props }) => (
    <th className="px-3.5 py-2.5 text-slate-300 font-medium whitespace-nowrap" {...props} />
  ),
  td: ({ node: _node, ...props }) => (
    <td className="px-3.5 py-2.5 text-slate-300" {...props} />
  ),
  a: ({ node: _node, ...props }) => (
    <a className="text-indigo-300 font-medium underline underline-offset-4 decoration-indigo-400/40 hover:decoration-indigo-300 transition-colors break-all" target="_blank" rel="noopener noreferrer" {...props} />
  ),
  pre: (props) => <MarkdownCodeBlock {...props} />,
  code: ({ node: _node, className, children, ...props }) => {
    return (
      <InPreContext.Consumer>
        {(isInPre) => {
          if (isInPre) {
            return (
              <code className={`${className || ''} font-mono text-xs text-[#d8dee9]`} {...props}>
                {children}
              </code>
            );
          }
          return (
            <code className="bg-[#222938] text-indigo-200 text-[12px] font-mono px-1.5 py-0.5 rounded border border-[#313b50] font-medium break-all" {...props}>
              {children}
            </code>
          );
        }}
      </InPreContext.Consumer>
    );
  }
};

export default function Playground() {
  const [virtualKey, setVirtualKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [model, setModel] = useState('gemini-flash-lite-latest');
  const [prompt, setPrompt] = useState('Explain Node.js in simple words');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(1000);

  const [isLoading, setIsLoading] = useState(false);
  const [responseResult, setResponseResult] = useState(null);
  const [errorResult, setErrorResult] = useState(null);
  const [viewTab, setViewTab] = useState('formatted');
  const [hasCopied, setHasCopied] = useState(false);

  const handleRun = async (e) => {
    if (e) e.preventDefault();
    if (!virtualKey.trim()) {
      setErrorResult({
        status: 401,
        type: 'authentication_error',
        message: 'Virtual API key is required. Enter your virtual key starting with gw_live_'
      });
      return;
    }
    if (!prompt.trim()) {
      setErrorResult({
        status: 400,
        type: 'invalid_request_error',
        message: 'Prompt content cannot be empty'
      });
      return;
    }

    setIsLoading(true);
    setErrorResult(null);
    setResponseResult(null);
    setHasCopied(false);

    try {
      const result = await gatewayService.chatCompletion({
        virtualKey: virtualKey.trim(),
        model,
        messages: [{ role: 'user', content: prompt.trim() }],
        temperature,
        maxTokens
      });
      setResponseResult(result);
    } catch (err) {
      setErrorResult(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleRun();
    }
  };

  const assistantMessage = responseResult?.choices?.[0]?.message?.content || responseResult?.choices?.[0]?.text || '';
  const usageStats = responseResult?.usage || {};
  const durationMs = responseResult?._clientDurationMs || 0;

  const handleCopy = () => {
    const textToCopy = viewTab === 'formatted' 
      ? assistantMessage 
      : JSON.stringify(responseResult, null, 2);
    
    if (textToCopy) {
      navigator.clipboard.writeText(textToCopy);
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-[#242a36]">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-100 tracking-tight">API Playground</h1>
            <span className="text-[11px] font-mono font-medium px-2 py-0.5 bg-[#1f2532] text-indigo-300 rounded border border-[#313a4d]">
              POST /v1/chat/completions
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Test virtual API keys, models, and real-time completions against the OpenAI-compatible gateway proxy.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Link
            to="/keys"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-slate-50 bg-[#181d27] hover:bg-[#1f2532] border border-[#2d3546] rounded-lg shadow-xs transition-colors"
          >
            <KeyRound size={13} className="text-slate-400" />
            <span>Manage Virtual Keys</span>
          </Link>
        </div>
      </div>

      {/* Main 2-Column Responsive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Request Configuration Panel */}
        <div className="lg:col-span-5 bg-[#181d27] border border-[#262d3d] rounded-xl shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 bg-[#151a23] border-b border-[#262d3d] flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <SlidersHorizontal size={14} className="text-indigo-300" />
              <span className="text-xs font-semibold text-slate-200 tracking-wide uppercase">
                Request Configuration
              </span>
            </div>
            <Link
              to="/keys"
              className="text-[11px] font-medium text-slate-400 hover:text-indigo-300 transition-colors"
            >
              Get Virtual Key →
            </Link>
          </div>

          <form onSubmit={handleRun} className="p-5 space-y-4">
            {/* Virtual API Key */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-200">
                  Virtual API Key
                </label>
                <span className="text-[10px] text-slate-500 font-mono">
                  Bearer Token
                </span>
              </div>
              <div className="relative">
                <div className="absolute left-3 top-2.5 text-slate-500 pointer-events-none">
                  <KeyRound size={15} />
                </div>
                <input
                  type={showKey ? 'text' : 'password'}
                  value={virtualKey}
                  onChange={(e) => setVirtualKey(e.target.value)}
                  disabled={isLoading}
                  placeholder="gw_live_xxxxxxxxxxxxxxxxxxxxxxxx"
                  className="w-full pl-9 pr-9 py-2 bg-[#131720] border border-[#2d3546] rounded-lg text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-2.5 top-2.5 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                  tabIndex={-1}
                  title={showKey ? 'Hide virtual key' : 'Show virtual key'}
                >
                  {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <span className="text-[10px] text-slate-500 mt-1.5 block">
                Dispatched as <code className="font-mono bg-[#222938] px-1 py-0.5 rounded text-slate-300">Authorization: Bearer gw_live_*</code>
              </span>
            </div>

            {/* Model Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                Model
              </label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                disabled={isLoading}
                className="w-full px-3 py-2 bg-[#131720] border border-[#2d3546] rounded-lg text-xs text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 cursor-pointer disabled:opacity-60 transition-all"
              >
                {PRESET_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.id}) — {m.tag}
                  </option>
                ))}
              </select>
            </div>

            {/* Temperature & Max Output Tokens */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-200">
                    Temperature
                  </label>
                  <span className="font-mono text-xs px-2 py-0.5 bg-[#222938] text-slate-200 rounded font-semibold border border-[#313b50]">
                    {temperature}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  disabled={isLoading}
                  className="w-full accent-indigo-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                  <span>0.0 (Deterministic)</span>
                  <span>2.0 (Creative)</span>
                </div>
              </div>

              <div>
                <div className="flex items-center space-x-1.5 mb-1.5">
                  <label className="text-xs font-semibold text-slate-200">
                    Max Output Tokens
                  </label>
                  <div className="relative group flex items-center">
                    <Info size={13} className="text-slate-500 hover:text-slate-300 cursor-help" />
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 hidden group-hover:flex flex-col items-center z-30 pointer-events-none">
                      <div className="bg-[#222938] border border-[#313b50] text-slate-100 text-[11px] rounded-md px-2.5 py-1.5 w-48 text-center shadow-lg leading-tight">
                        Controls the maximum generated response length for the assistant.
                      </div>
                      <div className="w-2 h-2 bg-[#222938] border-r border-b border-[#313b50] rotate-45 -mt-1" />
                    </div>
                  </div>
                </div>
                <input
                  type="number"
                  min="1"
                  max="8192"
                  value={maxTokens}
                  onChange={(e) => setMaxTokens(parseInt(e.target.value, 10) || 1000)}
                  disabled={isLoading}
                  className="w-full px-3 py-2 bg-[#131720] border border-[#2d3546] rounded-lg text-xs font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 disabled:opacity-60 transition-all"
                />
                <span className="text-[10px] text-slate-500 mt-1 block font-mono">
                  Range: 1 – 8,192 tokens
                </span>
              </div>
            </div>

            {/* User Prompt */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-200">
                  User Prompt
                </label>
                <span className="text-[10px] text-slate-500 font-mono">
                  ⌘ + Enter to execute
                </span>
              </div>
              <textarea
                rows={5}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                placeholder="Ask anything or enter an instruction..."
                className="w-full p-3.5 bg-[#131720] border border-[#2d3546] rounded-lg text-sm font-sans text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all resize-y min-h-[130px] leading-relaxed disabled:opacity-60"
              />
            </div>

            {/* Quick Sample Prompts */}
            <div>
              <span className="text-[11px] text-slate-400 font-medium block mb-2">
                Quick Sample Prompts:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_PROMPTS.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPrompt(p)}
                    disabled={isLoading}
                    className="text-[11px] px-2.5 py-1 bg-[#1f2532] hover:bg-[#262e3e] border border-[#2d3546] rounded-md text-slate-300 hover:text-slate-100 transition-colors text-left cursor-pointer disabled:opacity-50"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Run Completion Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 px-4 bg-indigo-500/90 hover:bg-indigo-500 text-slate-50 text-xs font-semibold rounded-lg transition-all flex items-center justify-center space-x-2 disabled:opacity-50 shadow-xs cursor-pointer active:scale-[0.99]"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={15} className="animate-spin text-indigo-100" />
                    <span>Generating response...</span>
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    <span>Run Completion</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Response Panel */}
        <div className="lg:col-span-7 bg-[#181d27] border border-[#262d3d] rounded-xl shadow-xs overflow-hidden flex flex-col min-h-[580px]">
          {/* Header Bar with Tabs and Copy Button */}
          <div className="p-3.5 bg-[#151a23] border-b border-[#262d3d] flex items-center justify-between">
            <div className="inline-flex items-center p-0.5 bg-[#11151c] rounded-lg border border-[#262d3d]">
              <button
                type="button"
                onClick={() => setViewTab('formatted')}
                className={`px-3 py-1.5 text-xs rounded-md transition-all cursor-pointer ${
                  viewTab === 'formatted'
                    ? 'bg-[#222938] text-slate-100 shadow-xs font-semibold border border-[#313b50]'
                    : 'text-slate-400 hover:text-slate-200 font-medium border border-transparent'
                }`}
              >
                Formatted Output
              </button>
              <button
                type="button"
                onClick={() => setViewTab('raw')}
                className={`px-3 py-1.5 text-xs rounded-md transition-all cursor-pointer ${
                  viewTab === 'raw'
                    ? 'bg-[#222938] text-slate-100 shadow-xs font-semibold border border-[#313b50]'
                    : 'text-slate-400 hover:text-slate-200 font-medium border border-transparent'
                }`}
              >
                Raw JSON
              </button>
            </div>

            {(responseResult || assistantMessage) && (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-slate-100 bg-[#1f2532] hover:bg-[#262e3e] border border-[#313a4d] rounded-lg shadow-xs transition-colors cursor-pointer"
                title="Copy entire response"
              >
                {hasCopied ? (
                  <>
                    <Check size={13} className="text-emerald-400" />
                    <span className="text-emerald-300 font-medium">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} />
                    <span>Copy Response</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Response Statistics Bar */}
          {responseResult && (
            <div className="px-5 py-2.5 bg-[#151a23]/60 border-b border-[#242a36] flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-mono text-slate-400">
              <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 bg-emerald-500/12 text-emerald-300 border border-emerald-500/25 rounded-md font-semibold text-[11px]">
                <CheckCircle2 size={13} />
                <span>200 OK</span>
              </span>
              <span className="flex items-center space-x-1">
                <Clock size={12} className="text-slate-500" />
                <span>Latency: <strong className="text-slate-200 font-semibold">{durationMs}ms</strong></span>
              </span>
              <span>Prompt: <strong className="text-slate-200 font-semibold">{usageStats.prompt_tokens ?? 0}</strong></span>
              <span>Completion: <strong className="text-slate-200 font-semibold">{usageStats.completion_tokens ?? 0}</strong></span>
              <span className="flex items-center space-x-1">
                <Cpu size={12} className="text-slate-500" />
                <span>Total: <strong className="text-slate-200 font-semibold">{usageStats.total_tokens ?? 0}</strong> tokens</span>
              </span>
            </div>
          )}

          {/* Response Content View */}
          <div className="p-6 flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="h-full flex flex-col items-center justify-center py-20 text-center px-4">
                <div className="w-12 h-12 rounded-xl bg-[#1f2532] border border-[#2d3546] flex items-center justify-center text-indigo-300 mb-3.5 shadow-xs">
                  <Loader2 size={24} className="animate-spin" />
                </div>
                <h3 className="text-sm font-semibold text-slate-200">
                  Generating response...
                </h3>
                <p className="text-xs text-slate-400 max-w-xs mt-1.5 leading-relaxed">
                  Streaming through Gateway proxy & logging token quota.
                </p>
              </div>
            ) : errorResult ? (
              <div className="p-4 bg-rose-500/10 border border-rose-500/25 rounded-xl text-rose-200 space-y-2.5">
                <div className="flex items-center space-x-2 font-semibold text-xs text-rose-300">
                  <XCircle size={16} className="text-rose-400 shrink-0" />
                  <span>HTTP {errorResult.status} {errorResult.type ? `(${errorResult.type})` : 'Error'}</span>
                </div>
                <p className="text-xs font-mono leading-relaxed bg-[#141720]/70 p-2.5 rounded-lg border border-rose-500/20 text-rose-200">
                  {errorResult.message}
                </p>
                {errorResult.details && (
                  <div className="pt-1">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-300 block mb-1">
                      Error Details:
                    </span>
                    <pre className="text-[11px] bg-[#0e1117] p-3 rounded-lg overflow-x-auto font-mono text-rose-200 border border-rose-500/20">
                      {JSON.stringify(errorResult.details, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            ) : responseResult ? (
              viewTab === 'formatted' ? (
                <div className="max-w-none text-slate-200 font-sans">
                  {assistantMessage ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                      {assistantMessage}
                    </ReactMarkdown>
                  ) : (
                    <div className="text-xs text-slate-500 italic">
                      No text content returned in choice message. Switch to Raw JSON to inspect full payload.
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl overflow-hidden border border-[#262d3d] bg-[#0e1117] text-[#d8dee9] shadow-xs">
                  <div className="px-4 py-2 bg-[#151921] border-b border-[#242a36] flex items-center justify-between text-[11px] font-mono text-slate-400 select-none">
                    <span className="uppercase tracking-wider font-semibold text-slate-300">
                      application/json
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {JSON.stringify(responseResult).length} bytes
                    </span>
                  </div>
                  <pre className="p-4 overflow-x-auto font-mono text-xs leading-relaxed text-[#d8dee9] selection:bg-indigo-500/35">
                    {JSON.stringify(responseResult, null, 2)}
                  </pre>
                </div>
              )
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-20 text-center px-4">
                <div className="w-12 h-12 rounded-xl bg-[#1f2532] border border-[#2d3546] flex items-center justify-center text-slate-400 mb-3.5 shadow-xs">
                  <Sparkles size={22} className="text-indigo-300/80" />
                </div>
                <h3 className="text-sm font-semibold text-slate-200">
                  Your AI response will appear here
                </h3>
                <p className="text-xs text-slate-400 max-w-sm mt-1.5 leading-relaxed">
                  Configure your request parameters on the left, enter a prompt, and click <strong className="text-slate-200">Run Completion</strong> to execute a real-time request through the LLM Gateway.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
