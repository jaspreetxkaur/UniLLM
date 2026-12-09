import { useCallback, useEffect, useState } from 'react';
import { Activity, Clock, Cpu, Database, DollarSign, ShieldCheck } from 'lucide-react';
import { analyticsService } from '../../services/analyticsService.js';
import { useWorkspace } from '../../context/WorkspaceContext.jsx';
import { useRealtime } from '../../context/RealtimeContext.jsx';
import { LatencyAreaChart, ProviderSpendDonut } from '../../components/charts/TelemetryCharts.jsx';
import { ErrorBanner, LoadingSpinner } from '../../components/common/States.jsx';

const RANGES = ['1h', '24h', '7d', '30d'];

export default function AnalyticsPage() {
  const { activeWorkspace } = useWorkspace();
  const { subscribe } = useRealtime();

  const [range, setRange] = useState('24h');
  const [overview, setOverview] = useState(null);
  const [costs, setCosts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');
      try {
        const [ovRes, costRes] = await Promise.all([
          analyticsService.getOverview(range, activeWorkspace?.id, signal),
          analyticsService.getCosts(signal)
        ]);
        setOverview(ovRes?.overview || {});
        setCosts(costRes?.costs || {});
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Failed to load analytics.');
      } finally {
        setLoading(false);
      }
    },
    [range, activeWorkspace?.id]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  useEffect(() => {
    return subscribe('gateway:request', () => {
      loadData();
    });
  }, [subscribe, loadData]);

  const totalReqs = overview?.totalRequests ?? 0;
  const successRate =
    totalReqs > 0 ? Math.round(((overview?.successfulRequests ?? 0) / totalReqs) * 100) : 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
            Telemetry &amp; Analytics
          </h1>
          <p className="text-xs text-[#A1A5AD] mt-1">
            Workspace-scoped throughput, latency curves, cache efficiency, and model distribution.
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-[#101216] border border-[#292D34] p-0.5 text-xs">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-md font-mono font-medium transition-colors ${
                range === r ? 'bg-[#1B1F26] text-white' : 'text-[#A1A5AD] hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <ErrorBanner message={error} onRetry={() => loadData()} />

      {loading && !overview ? (
        <LoadingSpinner label="Aggregating telemetry..." />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
                Requests
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="text-2xl font-serif text-white mt-2">
                {totalReqs.toLocaleString()}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
                Avg Latency
                <Clock className="w-3.5 h-3.5 text-sky-400" />
              </div>
              <div className="text-2xl font-serif text-white mt-2">
                {overview?.averageLatency ?? 0}ms
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
                Success Rate
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="text-2xl font-serif text-white mt-2">{successRate}%</div>
            </div>

            <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
                Cache Hit
                <Database className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="text-2xl font-serif text-white mt-2">
                {overview?.cacheHitRate ?? 0}%
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
                Spend
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="text-2xl font-serif text-white mt-2">
                ${Number(overview?.totalSpend || 0).toFixed(4)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 p-5 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-semibold text-white">Latency Profile</h2>
                  <p className="text-[11px] text-[#A1A5AD]">
                    End-to-end gateway inference latency ({range})
                  </p>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                  LIVE TELEMETRY
                </span>
              </div>
              <LatencyAreaChart
                values={overview?.latencyHistory || []}
                labels={overview?.latencyLabels || []}
                height={240}
              />
            </div>

            <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34]">
              <h2 className="text-sm font-semibold text-white">Spend by Provider</h2>
              <p className="text-[11px] text-[#A1A5AD] mb-4">Upstream inference share</p>
              <ProviderSpendDonut data={overview?.spendByProvider || []} height={220} />
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-400" />
                <h2 className="text-sm font-semibold text-white">Organization Model Breakdown</h2>
              </div>
              <span className="text-[11px] font-mono text-[#A1A5AD]">
                {(costs?.modelBreakdown || []).length} active models
              </span>
            </div>

            {(costs?.modelBreakdown || []).length === 0 ? (
              <p className="text-xs text-[#6E7681]">
                No model execution history yet. Send prompts in AI Playground to record breakdown data.
              </p>
            ) : (
              <div className="space-y-3">
                {costs.modelBreakdown.map((item) => {
                  const maxCost = Math.max(
                    ...costs.modelBreakdown.map((x) => Number(x.cost || 0)),
                    0.0001
                  );
                  const pct = Math.min(100, Math.round((Number(item.cost || 0) / maxCost) * 100));
                  return (
                    <div key={item.model} className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-white font-medium">{item.model}</span>
                          <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#15181D] border border-[#292D34] text-[#A1A5AD]">
                            {item.provider}
                          </span>
                        </div>
                        <div className="font-mono text-[#A1A5AD]">
                          {item.requests} req · {(item.tokens || 0).toLocaleString()} tok ·{' '}
                          <span className="text-emerald-400">${Number(item.cost || 0).toFixed(5)}</span>
                        </div>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#0B0C0D] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-400"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

