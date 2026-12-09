import { useCallback, useEffect, useState } from 'react';
import { DollarSign, ShieldAlert, TrendingUp, Wallet } from 'lucide-react';
import { analyticsService } from '../../services/analyticsService.js';
import { DataTable } from '../../components/common/DataTable.jsx';
import { ErrorBanner, LoadingSpinner } from '../../components/common/States.jsx';

export default function CostsPage() {
  const [costs, setCosts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCosts = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const res = await analyticsService.getCosts(signal);
      setCosts(res?.costs || {});
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Failed to load cost attribution.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadCosts(controller.signal);
    return () => controller.abort();
  }, [loadCosts]);

  const budget = Number(costs?.monthlyBudget || 0);
  const spend = Number(costs?.totalSpend || 0);
  const remaining = Number(costs?.remainingCredit ?? Math.max(0, budget - spend));
  const usedPct = budget > 0 ? Math.min(100, Math.round((spend / budget) * 100)) : 0;

  const columns = [
    {
      key: 'model',
      header: 'Model',
      render: (row) => <span className="font-mono text-white font-medium">{row.model}</span>
    },
    {
      key: 'provider',
      header: 'Provider',
      render: (row) => (
        <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-[#15181D] border border-[#292D34] text-[#A1A5AD]">
          {row.provider}
        </span>
      )
    },
    {
      key: 'requests',
      header: 'Requests',
      align: 'right',
      render: (row) => <span className="font-mono">{(row.requests || 0).toLocaleString()}</span>
    },
    {
      key: 'tokens',
      header: 'Total Tokens',
      align: 'right',
      render: (row) => <span className="font-mono">{(row.tokens || 0).toLocaleString()}</span>
    },
    {
      key: 'cost',
      header: 'Cost (USD)',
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
          Cost Attribution &amp; Spend
        </h1>
        <p className="text-xs text-[#A1A5AD] mt-1">
          Organization monthly budget consumption and per-model USD breakdown from MongoDB ledger.
        </p>
      </div>

      <ErrorBanner message={error} onRetry={() => loadCosts()} />

      {loading && !costs ? (
        <LoadingSpinner label="Calculating cost breakdown..." />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
                Total Spend
                <DollarSign className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-serif text-white mt-2">${spend.toFixed(4)}</div>
              <div className="text-[11px] text-[#A1A5AD] mt-1">
                Across {(costs?.requestCount || 0).toLocaleString()} logged requests
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
                Monthly Budget Cap
                <Wallet className="w-4 h-4 text-sky-400" />
              </div>
              <div className="text-2xl font-serif text-white mt-2">${budget.toFixed(2)}</div>
              <div className="text-[11px] text-[#A1A5AD] mt-1">{usedPct}% consumed</div>
            </div>

            <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
                Remaining Credit
                <TrendingUp className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl font-serif text-emerald-400 mt-2">
                ${remaining.toFixed(4)}
              </div>
              <div className="text-[11px] text-[#A1A5AD] mt-1">Real-time hard cap enforcement</div>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-white">Budget Utilization Progress</span>
              <span className="font-mono text-[#A1A5AD]">{usedPct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#0B0C0D] overflow-hidden border border-[#292D34]">
              <div
                className={`h-full rounded-full transition-all ${
                  usedPct > 85 ? 'bg-rose-400' : usedPct > 60 ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
                style={{ width: `${Math.max(2, usedPct)}%` }}
              />
            </div>
            {usedPct >= 85 && (
              <div className="flex items-center gap-2 text-[11px] text-amber-300 pt-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                Budget threshold warning: adjust limits in Organization Admin if scaling workloads.
              </div>
            )}
          </div>

          <DataTable
            ariaLabel="Model cost attribution table"
            columns={columns}
            data={costs?.modelBreakdown || []}
            keyField="model"
            emptyTitle="No spend recorded yet"
            emptyDescription="Cost breakdown appears automatically once inference requests pass through the gateway."
          />
        </>
      )}
    </div>
  );
}

