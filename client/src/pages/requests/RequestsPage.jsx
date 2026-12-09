import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { analyticsService } from '../../services/analyticsService.js';
import { useWorkspace } from '../../context/WorkspaceContext.jsx';
import { useRealtime } from '../../context/RealtimeContext.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { ErrorBanner } from '../../components/common/States.jsx';

export default function RequestsPage() {
  const { activeWorkspace } = useWorkspace();
  const { subscribe } = useRealtime();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const loadRequests = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const res = await analyticsService.getRequests(100, null, signal);
      setRequests(res?.requests || []);
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message || 'Failed to fetch request logs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadRequests(controller.signal);
    return () => controller.abort();
  }, [loadRequests]);

  useEffect(() => {
    return subscribe('gateway:request', () => {
      loadRequests();
    });
  }, [subscribe, loadRequests]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      const matchesQuery =
        !q ||
        r.id?.toLowerCase().includes(q) ||
        r.model?.toLowerCase().includes(q) ||
        r.provider?.toLowerCase().includes(q) ||
        r.workspaceName?.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'ok' && r.statusCode === 200) ||
        (statusFilter === 'error' && r.statusCode !== 200) ||
        (statusFilter === 'hit' && r.cache === 'HIT');
      return matchesQuery && matchesStatus;
    });
  }, [requests, search, statusFilter]);

  const columns = [
    {
      key: 'id',
      header: 'Request ID',
      render: (r) => (
        <span className="font-mono text-white font-semibold">
          {r.id ? `${r.id.slice(0, 12)}...` : '—'}
        </span>
      )
    },
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (r) => (
        <span className="text-[#A1A5AD] font-mono whitespace-nowrap">
          {r.timestamp ? new Date(r.timestamp).toLocaleString() : '—'}
        </span>
      )
    },
    {
      key: 'model',
      header: 'Model & Provider',
      render: (r) => (
        <div className="flex flex-col">
          <span className="font-semibold text-white">{r.model}</span>
          <span className="text-[10px] font-mono text-[#A1A5AD] uppercase">{r.provider}</span>
        </div>
      )
    },
    {
      key: 'workspaceName',
      header: 'Workspace',
      render: (r) => <span className="text-[#A1A5AD]">{r.workspaceName || activeWorkspace?.name}</span>
    },
    {
      key: 'totalTokens',
      header: 'Tokens',
      render: (r) => <span className="font-mono text-[#A1A5AD]">{r.totalTokens || 0}</span>
    },
    {
      key: 'latency',
      header: 'Latency',
      render: (r) => <span className="font-mono font-bold text-emerald-400">{r.latency}ms</span>
    },
    {
      key: 'cost',
      header: 'Cost',
      render: (r) => (
        <span className="font-mono text-white">
          {r.cost === 0 ? '$0.00' : `$${Number(r.cost).toFixed(5)}`}
        </span>
      )
    },
    {
      key: 'cache',
      header: 'Cache',
      render: (r) => (
        <span
          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
            r.cache === 'HIT'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : 'bg-[#15181D] text-[#A1A5AD] border border-[#292D34]'
          }`}
        >
          {r.cache || 'MISS'}
        </span>
      )
    },
    {
      key: 'statusCode',
      header: 'Status',
      align: 'right',
      render: (r) => (
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
            r.statusCode === 200
              ? 'bg-emerald-500/10 text-emerald-400'
              : 'bg-rose-500/10 text-rose-400'
          }`}
        >
          {r.statusCode}
        </span>
      )
    }
  ];

  return (
    <div className="flex flex-col gap-6 font-sans relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#A1A5AD]">
            Observability Logs
          </span>
          <h1 className="font-display font-bold text-2xl text-white">Requests Trace Log</h1>
          <p className="text-xs text-[#A1A5AD]">
            Live gateway request telemetry persisted in MongoDB. Click any row to inspect trace details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#A1A5AD] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter model, ID..."
              className="pl-8 pr-3 py-1.5 rounded-lg bg-[#101216] border border-[#292D34] text-xs text-white outline-none focus:border-white/40"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter request status"
            className="px-3 py-1.5 rounded-lg bg-[#101216] border border-[#292D34] text-xs text-white outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="ok">200 OK</option>
            <option value="hit">Cache HIT</option>
            <option value="error">Errors / Blocked</option>
          </select>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={() => loadRequests()} />

      <DataTable
        ariaLabel="Gateway request trace logs"
        columns={columns}
        data={filtered}
        loading={loading}
        loadingText="Loading live request telemetry from MongoDB..."
        emptyTitle="No AI requests logged yet"
        emptyDescription="Send a prompt in the AI Playground or via your API key to observe live traces."
        emptyAction={
          <Link
            to="/app/playground"
            className="px-4 py-2 rounded-lg bg-white text-black text-xs font-semibold"
          >
            Open Playground
          </Link>
        }
        onRowClick={(row) => setSelected(row)}
      />

      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
          onClick={() => setSelected(null)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-96 max-w-full bg-[#101216] border-l border-[#292D34] shadow-2xl flex flex-col justify-between p-6 text-xs"
          >
            <div className="flex flex-col gap-5 overflow-y-auto">
              <div className="flex justify-between items-center border-b border-[#292D34] pb-3">
                <span className="font-display font-bold text-sm text-white uppercase">
                  Transaction Trace
                </span>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="p-1.5 hover:bg-[#15181D] rounded-lg text-[#A1A5AD] hover:text-white"
                  aria-label="Close trace drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col gap-3.5 text-[#A1A5AD]">
                <div className="border-b border-[#292D34] pb-3">
                  <span className="text-[10px] uppercase block mb-1">Request ID</span>
                  <span className="font-mono text-white select-all break-all">{selected.id}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase block mb-0.5">Model & Provider</span>
                  <span className="font-semibold text-white">
                    {selected.model} ({selected.provider})
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase block mb-0.5">Execution Latency</span>
                  <span className="font-mono font-bold text-emerald-400">{selected.latency}ms</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase block mb-0.5">Tokens (In / Out / Total)</span>
                  <span className="font-mono text-white">
                    {selected.tokensInput || 0} / {selected.tokensOutput || 0} ({selected.totalTokens || 0})
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase block mb-0.5">Calculated Cost</span>
                  <span className="font-mono text-white">${Number(selected.cost || 0).toFixed(6)} USD</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase block mb-0.5">Principal & Key</span>
                  <span className="text-white">
                    {selected.user} • {selected.keyName}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase block mb-0.5">Cache & Failover</span>
                  <span className="font-mono text-white">
                    {selected.cache} {selected.isFallback ? '• Fallback Triggered' : ''}
                  </span>
                </div>
                {selected.errorMessage && (
                  <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300">
                    {selected.errorMessage}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#292D34] flex gap-2">
              <Link
                to={`/app/requests/${selected.id}`}
                className="flex-1 py-2.5 bg-white text-black font-semibold rounded-lg text-center"
              >
                Full Trace View
              </Link>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2.5 bg-[#15181D] border border-[#292D34] text-white font-semibold rounded-lg"
              >
                Close
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

