import { useCallback, useEffect, useState } from 'react';
import { Database, DollarSign, Layers, Trash2, Zap } from 'lucide-react';
import { gatewayService } from '../../services/gatewayService.js';
import { useToast } from '../../context/ToastContext.jsx';
import { ConfirmDialog } from '../../components/common/ConfirmDialog.jsx';
import { ErrorBanner, LoadingSpinner } from '../../components/common/States.jsx';

export default function CachePage() {
  const toast = useToast();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  const loadMetrics = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const res = await gatewayService.getCacheMetrics(signal);
      setMetrics(res?.metrics || {});
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Failed to load cache metrics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadMetrics(controller.signal);
    return () => controller.abort();
  }, [loadMetrics]);

  const handleClear = async () => {
    setClearing(true);
    try {
      await gatewayService.clearCache();
      toast.success('Semantic cache flushed');
      setConfirmOpen(false);
      await loadMetrics();
    } catch (err) {
      toast.error(err.message || 'Failed to flush cache');
    } finally {
      setClearing(false);
    }
  };

  const entries = metrics?.entriesCount ?? 0;
  const maxCap = metrics?.maxCapacity ?? 1000;
  const fillPct = maxCap > 0 ? Math.min(100, Math.round((entries / maxCap) * 100)) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
            Semantic Cache
          </h1>
          <p className="text-xs text-[#A1A5AD] mt-1">
            Inspect normalized prompt deduplication metrics, token savings, and flush cache capacity.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-semibold transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Flush Cache Memory
        </button>
      </div>

      <ErrorBanner message={error} onRetry={() => loadMetrics()} />

      {loading && !metrics ? (
        <LoadingSpinner label="Inspecting gateway cache..." />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
                Hit Rate
                <Zap className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-serif text-white mt-2">
                {metrics?.hitRate ?? 0}%
              </div>
              <div className="text-[11px] text-[#A1A5AD] mt-1">
                {metrics?.cacheHits ?? 0} hits / {metrics?.cacheMisses ?? 0} misses
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
                Stored Entries
                <Database className="w-4 h-4 text-sky-400" />
              </div>
              <div className="text-2xl font-serif text-white mt-2">
                {entries} / {maxCap}
              </div>
              <div className="text-[11px] text-[#A1A5AD] mt-1">{fillPct}% LRU occupancy</div>
            </div>

            <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
                Tokens Saved
                <Layers className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl font-serif text-white mt-2">
                {(metrics?.totalTokensSaved ?? 0).toLocaleString()}
              </div>
              <div className="text-[11px] text-[#A1A5AD] mt-1">Avoided upstream token egress</div>
            </div>

            <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
                Cost Saved
                <DollarSign className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-serif text-emerald-400 mt-2">
                ${Number(metrics?.totalDollarsSaved ?? 0).toFixed(4)}
              </div>
              <div className="text-[11px] text-[#A1A5AD] mt-1">Cumulative cache ROI</div>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34] space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-white">Cache Buffer Utilization</span>
              <span className="font-mono text-[#A1A5AD]">{fillPct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#0B0C0D] border border-[#292D34] overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all"
                style={{ width: `${Math.max(2, fillPct)}%` }}
              />
            </div>
            <p className="text-xs text-[#A1A5AD] leading-relaxed">
              UniLLM computes deterministic SHA-256 cache signatures across normalized message history,
              model identifier, and temperature settings. Pass <code className="text-white">"bypassCache": true</code> in
              Playground or SDK requests to force fresh provider completion.
            </p>
          </div>
        </>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleClear}
        loading={clearing}
        title="Flush Semantic Cache"
        message="Clear all stored completion cache entries? Subsequent identical prompts will route upstream until repopulated."
        confirmLabel="Flush Cache"
      />
    </div>
  );
}

