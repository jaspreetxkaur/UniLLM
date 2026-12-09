import { useCallback, useEffect, useMemo, useState } from 'react';
import { FileText, Search } from 'lucide-react';
import { analyticsService } from '../../services/analyticsService.js';
import { DataTable } from '../../components/common/DataTable.jsx';
import { ErrorBanner } from '../../components/common/States.jsx';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const res = await analyticsService.listAuditLogs(100, signal);
      setLogs(res?.logs || []);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Failed to load audit logs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadLogs(controller.signal);
    return () => controller.abort();
  }, [loadLogs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (l) =>
        (l.action || '').toLowerCase().includes(q) ||
        (l.user || '').toLowerCase().includes(q) ||
        (l.email || '').toLowerCase().includes(q) ||
        JSON.stringify(l.details || {}).toLowerCase().includes(q)
    );
  }, [logs, search]);

  const columns = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (row) => (
        <span className="font-mono text-[11px] text-[#A1A5AD]">
          {row.timestamp ? new Date(row.timestamp).toLocaleString() : '—'}
        </span>
      )
    },
    {
      key: 'action',
      header: 'Event Action',
      render: (row) => (
        <span className="px-2.5 py-0.5 rounded bg-[#15181D] border border-[#292D34] font-mono text-[11px] text-emerald-300">
          {row.action}
        </span>
      )
    },
    {
      key: 'user',
      header: 'Actor',
      render: (row) => (
        <div>
          <div className="text-white font-medium">{row.user || 'System'}</div>
          <div className="text-[11px] text-[#6E7681]">{row.email || '—'}</div>
        </div>
      )
    },
    {
      key: 'details',
      header: 'Metadata Details',
      render: (row) => (
        <code className="text-[11px] font-mono text-[#A1A5AD] block max-w-md truncate">
          {row.details ? JSON.stringify(row.details) : '{}'}
        </code>
      )
    },
    {
      key: 'ipAddress',
      header: 'Source IP',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-[11px] text-[#6E7681]">{row.ipAddress || 'local'}</span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
            Security &amp; Audit Logs
          </h1>
          <p className="text-xs text-[#A1A5AD] mt-1">
            Immutable MongoDB audit trail capturing authentication, key issuance, budget changes, and policy mutations.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-[#A1A5AD] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by action, actor, or payload..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#101216] border border-[#292D34] text-xs text-white placeholder-[#6E7681] focus:outline-none focus:border-emerald-400"
          />
        </div>
      </div>

      <ErrorBanner message={error} onRetry={() => loadLogs()} />

      <DataTable
        ariaLabel="Organization audit logs"
        columns={columns}
        data={filtered}
        loading={loading}
        loadingText="Querying audit logs..."
        emptyTitle="No matching audit events"
        emptyDescription="Security actions across your organization appear automatically in this ledger."
      />

      <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34] flex items-center gap-3 text-xs text-[#A1A5AD]">
        <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
        Showing latest {filtered.length} recorded administrative audit entries.
      </div>
    </div>
  );
}

