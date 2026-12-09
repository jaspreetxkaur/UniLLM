import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Cpu, Gauge, ShieldCheck } from 'lucide-react';
import { analyticsService } from '../../services/analyticsService.js';
import { useWorkspace } from '../../context/WorkspaceContext.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { ErrorBanner, LoadingSpinner } from '../../components/common/States.jsx';

export default function UsagePage() {
  const { activeWorkspace } = useWorkspace();

  const [overview, setOverview] = useState(null);
  const [costs, setCosts] = useState(null);
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsage = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');
      try {
        const [ovRes, costRes, budRes] = await Promise.all([
          analyticsService.getOverview('30d', activeWorkspace?.id, signal),
          analyticsService.getCosts(signal),
          analyticsService.getBudget(signal).catch(() => null)
        ]);
        setOverview(ovRes?.overview || {});
        setCosts(costRes?.costs || {});
        setBudget(budRes?.budget || null);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Failed to load quota and token usage.');
      } finally {
        setLoading(false);
      }
    },
    [activeWorkspace?.id]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadUsage(controller.signal);
    return () => controller.abort();
  }, [loadUsage]);

  const usagePct = budget?.usagePercent ?? 0;

  const columns = [
    {
      key: 'model',
      header: 'Model Identifier',
      render: (row) => <span className="font-mono text-white font-medium">{row.model}</span>
    },
    {
      key: 'requests',
      header: 'Requests (30d)',
      align: 'right',
      render: (row) => <span className="font-mono">{(row.requests || 0).toLocaleString()}</span>
    },
    {
      key: 'tokens',
      header: 'Tokens Consumed',
      align: 'right',
      render: (row) => <span className="font-mono">{(row.tokens || 0).toLocaleString()}</span>
    },
    {
      key: 'cost',
      header: 'Attributed Spend',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-emerald-400">${Number(row.cost || 0).toFixed(5)}</span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
          Usage &amp; Quotas
        </h1>
        <p className="text-xs text-[#A1A5AD] mt-1">
          30-day token volume, gateway request throughput, and active organization budget thresholds.
        </p>
      </div>

      <ErrorBanner message={error} onRetry={() => loadUsage()} />

      {loading && !overview ? (
        <LoadingSpinner label="Loading usage metrics..." />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
                30d Tokens ({activeWorkspace?.name || 'Org'})
                <Cpu className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-serif text-white mt-2">
                {(overview?.totalTokens ?? 0).toLocaleString()}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
                30d Requests
                <BarChart3 className="w-4 h-4 text-sky-400" />
              </div>
              <div className="text-2xl font-serif text-white mt-2">
                {(overview?.totalRequests ?? 0).toLocaleString()}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
                Budget Used
                <Gauge className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl font-serif text-white mt-2">{usagePct}%</div>
              <div className="text-[11px] text-[#A1A5AD] mt-1">
                Alert threshold at {budget?.alertThresholdPercent ?? 80}%
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
                Hard Limit Guard
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-serif text-white mt-2">
                {budget?.hardLimitEnabled ? 'Enforced' : 'Soft Warn'}
              </div>
              <div className="text-[11px] text-[#A1A5AD] mt-1">
                Cap: ${Number(budget?.monthlyBudgetUsd ?? costs?.monthlyBudget ?? 0).toFixed(2)}/mo
              </div>
            </div>
          </div>

          <DataTable
            ariaLabel="Model usage quota breakdown"
            columns={columns}
            data={costs?.modelBreakdown || []}
            keyField="model"
            emptyTitle="No token usage recorded yet"
            emptyDescription="Token counts populate as soon as requests execute via Playground or API Keys."
          />
        </>
      )}
    </div>
  );
}

