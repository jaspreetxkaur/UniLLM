import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Check, Copy, Cpu, KeyRound, Plus, Terminal } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useWorkspace } from '../../context/WorkspaceContext.jsx';
import { useRealtime } from '../../context/RealtimeContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { analyticsService } from '../../services/analyticsService.js';
import { gatewayService } from '../../services/gatewayService.js';
import { LatencyAreaChart, ProviderSpendDonut } from '../../components/charts/TelemetryCharts.jsx';
import { ErrorBanner, LoadingSpinner } from '../../components/common/States.jsx';

export default function OverviewPage() {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const { subscribe } = useRealtime();
  const { toast } = useToast();

  const [range, setRange] = useState('30d');
  const [scopeAllOrgs, setScopeAllOrgs] = useState(false);
  const [overview, setOverview] = useState(null);
  const [budget, setBudget] = useState(null);
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const loadDashboard = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');
      try {
        const wsFilter = scopeAllOrgs ? null : activeWorkspace?.id || null;
        const [ovRes, budRes, keysRes] = await Promise.all([
          analyticsService.getOverview(range, wsFilter, signal),
          analyticsService.getBudget(signal),
          gatewayService.listKeys(activeWorkspace?.id || null, signal)
        ]);
        setOverview(ovRes?.overview || null);
        setBudget(budRes?.budget || null);
        setKeys(keysRes?.keys || []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to load dashboard telemetry.');
        }
      } finally {
        setLoading(false);
      }
    },
    [range, activeWorkspace?.id, scopeAllOrgs]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadDashboard(controller.signal);
    return () => controller.abort();
  }, [loadDashboard]);

  useEffect(() => {
    const unsubReq = subscribe('gateway:request', () => {
      loadDashboard();
    });
    const unsubBudget = subscribe('budget:updated', () => {
      loadDashboard();
    });
    return () => {
      unsubReq();
      unsubBudget();
    };
  }, [subscribe, loadDashboard]);

  const handleCopyKey = async (k) => {
    const val = k.keySecret || k.keyPrefix;
    if (!val) return;
    await navigator.clipboard.writeText(val);
    setCopiedId(k.id);
    toast.success('API key copied to clipboard.');
    setTimeout(() => setCopiedId(null), 1800);
  };

  const formatTokens = (n = 0) => {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
    return String(n);
  };

  const remainingBudget = budget?.remainingBudgetUsd ?? 100;
  const totalSpend = overview?.totalSpend ?? 0;
  const totalRequests = overview?.totalRequests ?? 0;
  const totalTokens = overview?.totalTokens ?? 0;
  const avgLatency = overview?.averageLatency ?? 0;

  return (
    <div className="flex flex-col gap-6 animate-fade-in-up font-sans text-[#F2EFE8]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[rgba(242,239,232,0.08)]">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3">
            <h1 className="text-xl md:text-2xl font-bold text-[#F2EFE8] tracking-tight">Dashboard</h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium bg-[#42D6A4]/10 text-[#42D6A4] border border-[#42D6A4]/20">
              <span className="w-1.5 h-1.5 rounded-full bg-[#42D6A4]" /> Live Telemetry
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#A6A39C]">
            <span className="text-[#F2EFE8] font-medium">{activeWorkspace?.name || 'Default Workspace'}</span>
            <span className="text-[rgba(242,239,232,0.25)]">•</span>
            <span className="font-mono text-[#A6A39C]">{user?.org || 'Personal Space'}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/app/costs"
            className="px-3.5 py-2 rounded-lg bg-[#141615] hover:bg-[#1A1D1B] border border-[rgba(242,239,232,0.12)] text-xs font-semibold text-[#F2EFE8] transition-all flex items-center gap-2"
          >
            Budget & Costs
          </Link>
          <Link
            to="/app/api-keys?action=create"
            className="px-4 py-2 rounded-lg bg-[#F2EFE8] hover:bg-white text-[#0B0C0D] text-xs font-semibold transition-all flex items-center gap-2"
          >
            <Plus className="w-3.5 h-3.5" />
            Create API Key
          </Link>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={() => loadDashboard()} />

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#141615] border border-[rgba(242,239,232,0.08)] p-2 rounded-xl text-xs">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setScopeAllOrgs(false)}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              !scopeAllOrgs
                ? 'bg-[#1A1D1B] text-[#F2EFE8] border border-[rgba(242,239,232,0.14)] font-semibold'
                : 'text-[#A6A39C] hover:text-white'
            }`}
          >
            Active Workspace
          </button>
          <button
            type="button"
            onClick={() => setScopeAllOrgs(true)}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              scopeAllOrgs
                ? 'bg-[#1A1D1B] text-[#F2EFE8] border border-[rgba(242,239,232,0.14)] font-semibold'
                : 'text-[#A6A39C] hover:text-white'
            }`}
          >
            All Workspaces
          </button>
        </div>

        <div className="flex items-center gap-1 self-end sm:self-auto">
          <span className="text-[11px] text-[#A6A39C] mr-1.5">Range:</span>
          {['24h', '7d', '30d', '90d'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-2.5 py-1 rounded-md font-mono text-[11px] transition-all ${
                range === r
                  ? 'bg-[#1A1D1B] text-[#F2EFE8] border border-[rgba(242,239,232,0.14)] font-semibold'
                  : 'text-[#A6A39C] hover:text-white hover:bg-[#1A1D1B]/60'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-[#141615] border border-[rgba(242,239,232,0.08)] rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#A6A39C] font-medium">Remaining Budget</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#42D6A4]" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold font-mono text-[#F2EFE8]">
              ${Number(remainingBudget).toFixed(2)}
            </span>
            <p className="text-[11px] text-[#A6A39C]/80 mt-1">
              Cap: ${Number(budget?.monthlyBudgetUsd ?? 100).toFixed(2)}
            </p>
          </div>
        </div>

        <div className="bg-[#141615] border border-[rgba(242,239,232,0.08)] rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#A6A39C] font-medium">Period Spend</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#42D6A4]/10 text-[#42D6A4] border border-[#42D6A4]/20">
              {range}
            </span>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold font-mono text-[#F2EFE8]">
              ${Number(totalSpend).toFixed(4)}
            </span>
            <p className="text-[11px] text-[#A6A39C]/80 mt-1">Direct provider cost</p>
          </div>
        </div>

        <div className="bg-[#141615] border border-[rgba(242,239,232,0.08)] rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#A6A39C] font-medium">Request Volume</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1A1D1B] text-[#A6A39C] border border-[rgba(242,239,232,0.1)]">
              {overview?.cacheHitRate ?? '0.0'}% HIT
            </span>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold font-mono text-[#F2EFE8]">
              {totalRequests.toLocaleString()}
            </span>
            <p className="text-[11px] text-[#A6A39C]/80 mt-1">Total gateway calls</p>
          </div>
        </div>

        <div className="bg-[#141615] border border-[rgba(242,239,232,0.08)] rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#A6A39C] font-medium">Total Tokens</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1A1D1B] text-[#A6A39C] border border-[rgba(242,239,232,0.1)]">
              In + Out
            </span>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold font-mono text-[#F2EFE8]">
              {formatTokens(totalTokens)}
            </span>
            <p className="text-[11px] text-[#A6A39C]/80 mt-1">Token volume routed</p>
          </div>
        </div>

        <div className="bg-[#141615] border border-[rgba(242,239,232,0.08)] rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#A6A39C] font-medium">Avg. Latency</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#42D6A4]/10 text-[#42D6A4] border border-[#42D6A4]/20">
              P50
            </span>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-bold font-mono text-[#F2EFE8]">{avgLatency} ms</span>
            <p className="text-[11px] text-[#A6A39C]/80 mt-1">End-to-end proxy</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/app/api-keys?action=create"
          className="bg-[#141615] border border-[rgba(242,239,232,0.08)] hover:border-[rgba(242,239,232,0.2)] hover:bg-[#1A1D1B] p-3.5 rounded-xl flex items-center gap-3 group transition-all"
        >
          <div className="w-8 h-8 rounded-lg bg-[#1A1D1B] border border-[rgba(242,239,232,0.1)] flex items-center justify-center shrink-0 group-hover:text-[#FF7849]">
            <KeyRound className="w-4 h-4" />
          </div>
          <div className="flex flex-col truncate">
            <span className="text-xs font-semibold text-[#F2EFE8] truncate">New API Key</span>
            <span className="text-[11px] text-[#A6A39C] truncate">Generate secret token</span>
          </div>
        </Link>

        <Link
          to="/app/playground"
          className="bg-[#141615] border border-[rgba(242,239,232,0.08)] hover:border-[rgba(242,239,232,0.2)] hover:bg-[#1A1D1B] p-3.5 rounded-xl flex items-center gap-3 group transition-all"
        >
          <div className="w-8 h-8 rounded-lg bg-[#1A1D1B] border border-[rgba(242,239,232,0.1)] flex items-center justify-center shrink-0 group-hover:text-[#42D6A4]">
            <Terminal className="w-4 h-4" />
          </div>
          <div className="flex flex-col truncate">
            <span className="text-xs font-semibold text-[#F2EFE8] truncate">Open Playground</span>
            <span className="text-[11px] text-[#A6A39C] truncate">Test model inference</span>
          </div>
        </Link>

        <Link
          to="/app/models"
          className="bg-[#141615] border border-[rgba(242,239,232,0.08)] hover:border-[rgba(242,239,232,0.2)] hover:bg-[#1A1D1B] p-3.5 rounded-xl flex items-center gap-3 group transition-all"
        >
          <div className="w-8 h-8 rounded-lg bg-[#1A1D1B] border border-[rgba(242,239,232,0.1)] flex items-center justify-center shrink-0 group-hover:text-sky-400">
            <Cpu className="w-4 h-4" />
          </div>
          <div className="flex flex-col truncate">
            <span className="text-xs font-semibold text-[#F2EFE8] truncate">Explore Models</span>
            <span className="text-[11px] text-[#A6A39C] truncate">Latency & pricing specs</span>
          </div>
        </Link>

        <Link
          to="/docs"
          className="bg-[#141615] border border-[rgba(242,239,232,0.08)] hover:border-[rgba(242,239,232,0.2)] hover:bg-[#1A1D1B] p-3.5 rounded-xl flex items-center gap-3 group transition-all"
        >
          <div className="w-8 h-8 rounded-lg bg-[#1A1D1B] border border-[rgba(242,239,232,0.1)] text-[#42D6A4] flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <div className="flex flex-col truncate">
            <span className="text-xs font-semibold text-[#F2EFE8] truncate">API Reference</span>
            <span className="text-[11px] text-[#A6A39C] truncate">Documentation & SDKs</span>
          </div>
        </Link>
      </div>

      {/* Workspace API Keys Card */}
      <div className="bg-[#141615] border border-[rgba(242,239,232,0.08)] rounded-xl overflow-hidden">
        <div className="h-14 border-b border-[rgba(242,239,232,0.08)] px-5 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-[#F2EFE8]">Workspace API Keys</span>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#1A1D1B] text-[#A6A39C] border border-[rgba(242,239,232,0.1)]">
              {keys.length} {keys.length === 1 ? 'key' : 'keys'}
            </span>
          </div>
          <Link to="/app/api-keys" className="text-xs text-[#A6A39C] hover:text-white font-medium">
            Manage Keys &rarr;
          </Link>
        </div>

        {loading && keys.length === 0 ? (
          <LoadingSpinner label="Loading workspace credentials..." />
        ) : keys.length === 0 ? (
          <div className="p-8 text-center flex flex-col items-center gap-3">
            <p className="text-xs text-[#A6A39C]">No API keys created for this workspace yet.</p>
            <Link
              to="/app/api-keys?action=create"
              className="px-3.5 py-1.5 rounded-lg bg-[#F2EFE8] text-[#0B0C0D] text-xs font-semibold"
            >
              + Create API Key
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-[rgba(242,239,232,0.08)] bg-[#0B0C0D] text-[#A6A39C] text-[10px] font-mono uppercase">
                <tr>
                  <th className="px-5 py-2.5">Name</th>
                  <th className="px-5 py-2.5">Prefix</th>
                  <th className="px-5 py-2.5">Workspace</th>
                  <th className="px-5 py-2.5">Status</th>
                  <th className="px-5 py-2.5 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(242,239,232,0.06)] font-mono text-[#A6A39C]">
                {keys.slice(0, 4).map((k) => (
                  <tr key={k.id} className="hover:bg-[#1A1D1B]/40">
                    <td className="px-5 py-3 text-[#F2EFE8] font-sans font-medium">{k.name}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <code className="text-[11px] text-[#F2EFE8] bg-[#0B0C0D] px-2 py-0.5 rounded border border-[rgba(242,239,232,0.1)]">
                          {k.keyPrefix}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopyKey(k)}
                          className="p-1 rounded hover:bg-[#1A1D1B] text-[#A6A39C] hover:text-white"
                          title="Copy key"
                        >
                          {copiedId === k.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3 font-sans">{k.workspaceName}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] ${
                          k.status === 'active'
                            ? 'bg-[#42D6A4]/10 text-[#42D6A4]'
                            : 'bg-rose-500/10 text-rose-400'
                        }`}
                      >
                        {k.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right font-sans">
                      {k.createdAt ? new Date(k.createdAt).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#141615] border border-[rgba(242,239,232,0.08)] rounded-xl p-5 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#42D6A4]" />
              <h2 className="font-semibold text-sm text-[#F2EFE8]">Recent Latency Telemetry</h2>
            </div>
            <Link to="/app/analytics" className="text-xs text-[#A6A39C] hover:text-white font-medium">
              Full Analytics &rarr;
            </Link>
          </div>
          {loading ? (
            <LoadingSpinner label="Loading latency series..." />
          ) : (
            <LatencyAreaChart
              values={overview?.latencyHistory || []}
              labels={overview?.latencyLabels || []}
              height={190}
            />
          )}
        </div>

        <div className="lg:col-span-5 bg-[#141615] border border-[rgba(242,239,232,0.08)] rounded-xl p-5 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#FF7849]" />
              <h2 className="font-semibold text-sm text-[#F2EFE8]">Provider Distribution</h2>
            </div>
            <Link to="/app/models" className="text-xs text-[#A6A39C] hover:text-white font-medium">
              All Models &rarr;
            </Link>
          </div>
          {loading ? (
            <LoadingSpinner label="Loading provider breakdown..." />
          ) : (
            <ProviderSpendDonut data={overview?.spendByProvider || []} height={190} />
          )}
        </div>
      </div>

      {/* Recent Gateway Traces */}
      <div className="bg-[#141615] border border-[rgba(242,239,232,0.08)] rounded-xl overflow-hidden">
        <div className="h-12 border-b border-[rgba(242,239,232,0.08)] px-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold text-[#F2EFE8]">Recent Gateway Traces</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#1A1D1B] text-[#A6A39C] border border-[rgba(242,239,232,0.08)]">
              MongoDB Telemetry
            </span>
          </div>
          <Link to="/app/requests" className="text-xs text-[#A6A39C] hover:text-white font-medium">
            View All Traces &rarr;
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading recent traces..." />
        ) : !overview?.recentRequests?.length ? (
          <div className="p-8 text-center text-xs text-[#A6A39C]">
            No gateway requests recorded in this range yet. Try sending a prompt in{' '}
            <Link to="/app/playground" className="text-white underline font-semibold">
              AI Playground
            </Link>
            .
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[rgba(242,239,232,0.08)] bg-[#0B0C0D] text-[#A6A39C] text-[10px] font-mono uppercase">
                  <th className="px-5 py-2.5">Endpoint & Model</th>
                  <th className="px-5 py-2.5">Status</th>
                  <th className="px-5 py-2.5">Cache</th>
                  <th className="px-5 py-2.5">Latency</th>
                  <th className="px-5 py-2.5 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(242,239,232,0.06)] font-mono text-[#A6A39C]">
                {overview.recentRequests.map((log) => (
                  <tr key={log.id} className="hover:bg-[#1A1D1B]/40 transition-colors">
                    <td className="px-5 py-3 text-[#F2EFE8] font-medium">
                      <Link to={`/app/requests/${log.id}`} className="hover:underline">
                        <span className="px-1.5 py-0.5 rounded bg-[#1A1D1B] text-[#A6A39C] text-[10px] mr-2 border border-[rgba(242,239,232,0.08)]">
                          POST
                        </span>
                        /v1/chat/completions
                        <span className="text-[11px] text-[#A6A39C] ml-2">({log.model})</span>
                      </Link>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] ${
                          log.status === 'Success'
                            ? 'bg-[#42D6A4]/10 text-[#42D6A4]'
                            : 'bg-rose-500/10 text-rose-400'
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="px-5 py-3">{log.cache || 'MISS'}</td>
                    <td className="px-5 py-3 text-[#F2EFE8]">{log.latency} ms</td>
                    <td className="px-5 py-3 text-right font-sans">
                      {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'Just now'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

