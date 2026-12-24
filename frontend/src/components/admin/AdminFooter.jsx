import { getApiBase } from '../../services/apiConfig.js';
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const APP_VERSION = '0.2.0';
const GIT_COMMIT = 'local-build';

export default function AdminFooter() {
  const [apiStatus, setApiStatus] = useState('checking');
  const [dbStatus, setDbStatus] = useState('checking');
  const [dbLatency, setDbLatency] = useState(null);
  const [dbInfo, setDbInfo] = useState(null);
  const [latencyHistory, setLatencyHistory] = useState([]);
  const [lastChecked, setLastChecked] = useState(null);
  const [lastCheckedAgo, setLastCheckedAgo] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [clock, setClock] = useState(new Date());
  const [detailOpen, setDetailOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const user = JSON.parse(localStorage.getItem('ytgi_user') || '{}');
  const refreshRef = useRef(null);

  // Live clock
  useEffect(() => {
    const interval = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Update "X seconds ago"
  useEffect(() => {
    const interval = setInterval(() => {
      if (lastChecked) {
        setLastCheckedAgo(Math.floor((Date.now() - lastChecked.getTime()) / 1000));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [lastChecked]);

  const checkHealth = async (manual = false) => {
    if (manual) setRefreshing(true);
    const base = getApiBase();

    // API health
    try {
      const t0 = Date.now();
      const res = await fetch(`${base}/health`);
      const apiLatency = Date.now() - t0;
      setApiStatus(res.ok ? 'online' : 'degraded');
      // Add to latency history (API latency as proxy)
      setLatencyHistory((prev) => [...prev.slice(-29), apiLatency]);
    } catch {
      setApiStatus('offline');
      setLatencyHistory((prev) => [...prev.slice(-29), null]);
    }

    // DB health
    try {
      const t0 = Date.now();
      const res = await fetch(`${base}/health/db`);
      const latency = Date.now() - t0;
      setDbLatency(latency);
      const data = await res.json();
      if (res.ok && data.status === 'ok') {
        setDbStatus('online');
        setDbInfo(data);
      } else {
        setDbStatus('degraded');
      }
    } catch {
      setDbStatus('offline');
      setDbLatency(null);
    }

    setLastChecked(new Date());
    setLastCheckedAgo(0);
    if (manual) setTimeout(() => setRefreshing(false), 500);
  };

  // Initial check + auto-refresh
  useEffect(() => {
    checkHealth();
    refreshRef.current = setInterval(() => {
      if (autoRefresh) checkHealth();
    }, 30000);
    return () => clearInterval(refreshRef.current);
  }, [autoRefresh]);

  const statusDot = (status) => {
    const colors = {
      online: 'bg-emerald-500 shadow-emerald-500/50',
      degraded: 'bg-amber-500 shadow-amber-500/50',
      offline: 'bg-rose-500 shadow-rose-500/50',
      checking: 'bg-slate-400 animate-pulse',
    };
    return colors[status] || colors.checking;
  };

  const statusText = (status) => {
    const labels = {
      online: 'Online',
      degraded: 'Degraded',
      offline: 'Offline',
      checking: 'Checking...',
    };
    return labels[status] || 'Unknown';
  };

  const latencyColor = (latency) => {
    if (latency === null || latency === undefined) return 'text-slate-500';
    if (latency < 100) return 'text-emerald-600 dark:text-emerald-400';
    if (latency < 300) return 'text-amber-600 dark:text-amber-400';
    return 'text-rose-600 dark:text-rose-400';
  };

  const formatAgo = () => {
    if (!lastChecked) return 'never';
    if (lastCheckedAgo < 5) return 'just now';
    if (lastCheckedAgo < 60) return `${lastCheckedAgo}s ago`;
    return `${Math.floor(lastCheckedAgo / 60)}m ago`;
  };

  // Sparkline for latency
  const renderSparkline = () => {
    const points = latencyHistory.filter((v) => v !== null).slice(-30);
    if (points.length < 2) return null;
    const max = Math.max(...points, 1);
    const min = Math.min(...points, 0);
    const range = max - min || 1;
    const path = points
      .map((v, i) => {
        const x = (i / (points.length - 1)) * 100;
        const y = 20 - ((v - min) / range) * 18;
        return `${x},${y}`;
      })
      .join(' ');
    return (
      <svg viewBox="0 0 100 20" className="w-20 h-5" preserveAspectRatio="none">
        <polyline points={path} fill="none" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  };

  const copyDebugInfo = () => {
    const debugInfo = {
      timestamp: new Date().toISOString(),
      version: APP_VERSION,
      commit: GIT_COMMIT,
      api: apiStatus,
      db: dbStatus,
      dbLatency,
      dbTables: dbInfo?.table_count,
      user: user.email,
      userAgent: navigator.userAgent,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
    navigator.clipboard.writeText(JSON.stringify(debugInfo, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const env = import.meta.env.MODE || 'development';
  const envColors = {
    development: 'bg-amber-500',
    production: 'bg-emerald-500',
    test: 'bg-violet-500',
  };

  return (
    <>
      <footer className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 px-3 lg:px-6 py-2.5">
        <div className="flex items-center justify-between gap-3 flex-wrap text-xs">
          {/* LEFT: system status */}
          <div className="flex items-center gap-3 flex-wrap">
            {/* API */}
            <button
              onClick={() => setDetailOpen(true)}
              className="flex items-center gap-1.5 group"
              title="API status — click for details"
            >
              <span className={`w-2 h-2 rounded-full ${statusDot(apiStatus)} shadow-lg`} />
              <span className="text-slate-600 dark:text-slate-400 group-hover:text-sky-600 transition-colors">
                API <strong className="text-slate-900 dark:text-white">{statusText(apiStatus)}</strong>
              </span>
            </button>

            {/* DB */}
            <button
              onClick={() => setDetailOpen(true)}
              className="flex items-center gap-1.5 group"
              title="Database status — click for details"
            >
              <span className={`w-2 h-2 rounded-full ${statusDot(dbStatus)} shadow-lg`} />
              <span className="text-slate-600 dark:text-slate-400 group-hover:text-sky-600 transition-colors">
                DB <strong className="text-slate-900 dark:text-white">{statusText(dbStatus)}</strong>
                {dbLatency !== null && (
                  <span className={`ml-1 font-mono ${latencyColor(dbLatency)}`}>({dbLatency}ms)</span>
                )}
              </span>
            </button>

            {/* Sparkline */}
            {latencyHistory.length > 2 && (
              <div className="hidden md:block" title="API latency (last 30 checks)">
                {renderSparkline()}
              </div>
            )}

            {/* Refresh */}
            <button
              onClick={() => checkHealth(true)}
              disabled={refreshing}
              className="text-slate-500 hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400 transition-colors inline-flex items-center gap-1 disabled:opacity-50"
              title="Refresh status now"
            >
              <i className={`icon-refresh-cw !text-[12px] ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{refreshing ? 'Checking...' : 'Refresh'}</span>
            </button>

            {/* Auto-refresh toggle */}
            <label className="flex items-center gap-1.5 cursor-pointer hidden md:flex" title="Auto-check every 30s">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="w-3 h-3 rounded border-slate-300 text-sky-600"
              />
              <span className="text-slate-500 dark:text-slate-400">Auto</span>
            </label>

            {/* Last checked */}
            <span className="text-slate-400 dark:text-slate-500 hidden lg:inline">
              {formatAgo()}
            </span>
          </div>

          {/* RIGHT: metadata + actions */}
          <div className="flex items-center gap-3 flex-wrap">
            {/* Environment badge */}
            <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold text-white uppercase tracking-wide ${envColors[env] || envColors.development}`}>
              {env}
            </span>

            {/* Version */}
            <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">
              v<strong className="text-slate-700 dark:text-slate-300">{APP_VERSION}</strong>
            </span>

            {/* Local clock */}
            <span className="text-slate-500 dark:text-slate-400 hidden md:inline font-mono">
              {clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>

            {/* Timezone */}
            <span className="text-slate-400 dark:text-slate-500 hidden xl:inline" title="Your timezone">
              {Intl.DateTimeFormat().resolvedOptions().timeZone}
            </span>

            {/* User */}
            <span className="text-slate-500 dark:text-slate-400 hidden lg:inline">
              {user.email?.split('@')[0]}
            </span>

            {/* Shortcuts hint */}
            <button
              onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: '?' }))}
              className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-500 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
              title="Keyboard shortcuts"
            >
              <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-[10px] font-mono border border-slate-200 dark:border-slate-600">?</kbd>
              <span className="hidden sm:inline">Shortcuts</span>
            </button>

            {/* Public site */}
            <Link
              to="/"
              className="text-sky-600 dark:text-sky-400 hover:underline font-medium inline-flex items-center gap-1"
            >
              <i className="icon-external-link !text-[11px]" />
              <span className="hidden sm:inline">Public Site</span>
            </Link>

            {/* Copyright */}
            <span className="text-slate-400 dark:text-slate-500 hidden xl:inline">
              © {new Date().getFullYear()} YTGI
            </span>
          </div>
        </div>
      </footer>

      {/* Detail modal */}
      {detailOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setDetailOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 dark:border-slate-700">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">System Status</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Live health and diagnostics</p>
              </div>
              <button onClick={() => setDetailOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
                <i className="icon-x !text-[18px]" />
              </button>
            </div>

            <div className="p-6 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3">
                  <div className="text-[10px] text-slate-500 uppercase font-semibold mb-1">API</div>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${statusDot(apiStatus)}`} />
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">{statusText(apiStatus)}</span>
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3">
                  <div className="text-[10px] text-slate-500 uppercase font-semibold mb-1">Database</div>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${statusDot(dbStatus)}`} />
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">{statusText(dbStatus)}</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3 space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">DB latency</span>
                  <span className={`font-mono font-semibold ${latencyColor(dbLatency)}`}>
                    {dbLatency !== null ? `${dbLatency}ms` : '—'}
                  </span>
                </div>
                {dbInfo?.table_count && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Tables</span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white">{dbInfo.table_count}</span>
                  </div>
                )}
                {dbInfo?.db && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Database</span>
                    <span className="font-mono text-slate-900 dark:text-white">{dbInfo.db}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Version</span>
                  <span className="font-mono text-slate-900 dark:text-white">{APP_VERSION}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Environment</span>
                  <span className="font-mono text-slate-900 dark:text-white">{env}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Last checked</span>
                  <span className="text-slate-900 dark:text-white">{formatAgo()}</span>
                </div>
              </div>

              <button
                onClick={copyDebugInfo}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-sky-500 text-white text-sm font-semibold hover:bg-sky-600 transition"
              >
                <i className={`icon-${copied ? 'check' : 'copy'} !text-[16px]`} />
                {copied ? 'Copied to clipboard' : 'Copy debug info'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}