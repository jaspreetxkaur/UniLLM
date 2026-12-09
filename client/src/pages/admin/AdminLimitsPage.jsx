import { useCallback, useEffect, useState } from 'react';
import { DollarSign, Gauge, Save, ShieldCheck, Users } from 'lucide-react';
import { analyticsService } from '../../services/analyticsService.js';
import { useToast } from '../../context/ToastContext.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { ErrorBanner, LoadingSpinner } from '../../components/common/States.jsx';

export default function AdminLimitsPage() {
  const { toast } = useToast();
  const [budget, setBudget] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingBudget, setSavingBudget] = useState(false);

  const [monthlyBudgetUsd, setMonthlyBudgetUsd] = useState('100');
  const [alertThreshold, setAlertThreshold] = useState('80');
  const [hardLimitEnabled, setHardLimitEnabled] = useState(true);
  const [memberDrafts, setMemberDrafts] = useState({});

  const loadData = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const [budRes, teamRes] = await Promise.all([
        analyticsService.getBudget(signal),
        analyticsService.listTeamMembers(signal)
      ]);
      const b = budRes?.budget || {};
      setBudget(b);
      setMonthlyBudgetUsd(String(b.monthlyBudgetUsd ?? 100));
      setAlertThreshold(String(b.alertThresholdPercent ?? 80));
      setHardLimitEnabled(Boolean(b.hardLimitEnabled));

      const mems = teamRes?.members || [];
      setMembers(mems);
      const drafts = {};
      for (const m of mems) {
        drafts[m.memberId] = String(m.monthlySpendLimitUsd ?? 25);
      }
      setMemberDrafts(drafts);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Failed to load budget and quota limits.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const handleSaveOrgBudget = async (e) => {
    e.preventDefault();
    setSavingBudget(true);
    try {
      await analyticsService.updateBudget({
        monthly_budget_usd: Number(monthlyBudgetUsd),
        alert_threshold_percent: Number(alertThreshold),
        hard_limit_enabled: hardLimitEnabled
      });
      toast.success('Organization budget guardrails updated');
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to update organization budget');
    } finally {
      setSavingBudget(false);
    }
  };

  const handleSaveMemberQuota = async (member) => {
    const val = Number(memberDrafts[member.memberId]);
    if (!Number.isFinite(val) || val < 0) {
      toast.error('Enter a valid monthly USD limit');
      return;
    }
    try {
      await analyticsService.updateMember(member.memberId, { monthlySpendLimitUsd: val });
      toast.success(`Updated quota for ${member.name} to $${val.toFixed(2)}`);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to update member quota');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Member',
      render: (row) => (
        <div>
          <div className="font-semibold text-white">{row.name}</div>
          <div className="text-[11px] text-[#A1A5AD]">{row.email}</div>
        </div>
      )
    },
    {
      key: 'currentSpend',
      header: 'Cycle Spend',
      render: (row) => (
        <span className="font-mono text-emerald-400">${Number(row.currentSpend || 0).toFixed(4)}</span>
      )
    },
    {
      key: 'monthlySpendLimitUsd',
      header: 'Monthly USD Quota',
      render: (row) => (
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            step="1"
            aria-label={`Monthly limit for ${row.name}`}
            value={memberDrafts[row.memberId] ?? ''}
            onChange={(e) =>
              setMemberDrafts((prev) => ({ ...prev, [row.memberId]: e.target.value }))
            }
            className="w-24 px-2.5 py-1 rounded bg-[#0B0C0D] border border-[#292D34] text-xs font-mono text-white"
          />
          <button
            type="button"
            onClick={() => handleSaveMemberQuota(row)}
            className="px-2.5 py-1 rounded bg-[#15181D] hover:bg-[#20242B] border border-[#292D34] text-[11px] text-white font-medium"
          >
            Save
          </button>
        </div>
      )
    },
    {
      key: 'monthlyTokenLimit',
      header: 'Token Allowance',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-[#A1A5AD]">
          {(row.monthlyTokenLimit || 0).toLocaleString()}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
          Budget Caps &amp; Quotas
        </h1>
        <p className="text-xs text-[#A1A5AD] mt-1">
          Configure organization-wide hard spending limits and individual engineer allowances enforced on every gateway request.
        </p>
      </div>

      <ErrorBanner message={error} onRetry={() => loadData()} />

      {loading && !budget ? (
        <LoadingSpinner label="Loading budget guardrails..." />
      ) : (
        <>
          <form
            onSubmit={handleSaveOrgBudget}
            className="rounded-xl bg-[#101216] border border-[#292D34] p-6 space-y-5 text-xs"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#292D34]">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Gauge className="w-4 h-4 text-emerald-400" />
                Organization Monthly Budget Policy
              </div>
              <span className="font-mono text-[11px] text-[#A1A5AD]">
                Used: ${Number(budget?.currentSpendUsd || 0).toFixed(4)} ({budget?.usagePercent ?? 0}%)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="org-budget-cap" className="block font-medium text-[#F5F5F5] mb-1.5">
                  Monthly Budget Cap (USD)
                </label>
                <div className="relative">
                  <DollarSign className="w-3.5 h-3.5 text-[#A1A5AD] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="org-budget-cap"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={monthlyBudgetUsd}
                    onChange={(e) => setMonthlyBudgetUsd(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="org-alert-pct" className="block font-medium text-[#F5F5F5] mb-1.5">
                  Alert Threshold (%)
                </label>
                <input
                  id="org-alert-pct"
                  type="number"
                  min="10"
                  max="100"
                  required
                  value={alertThreshold}
                  onChange={(e) => setAlertThreshold(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white"
                />
              </div>

              <div className="flex items-end">
                <label className="w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] cursor-pointer">
                  <span className="flex items-center gap-2 font-medium text-white">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    Hard Limit Block
                  </span>
                  <input
                    type="checkbox"
                    checked={hardLimitEnabled}
                    onChange={(e) => setHardLimitEnabled(e.target.checked)}
                    className="accent-emerald-400 w-4 h-4"
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingBudget}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black font-semibold disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {savingBudget ? 'Saving...' : 'Update Budget Policy'}
              </button>
            </div>
          </form>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Users className="w-4 h-4 text-emerald-400" />
              Per-Member Spend Quotas
            </div>
            <DataTable
              ariaLabel="Member quotas table"
              columns={columns}
              data={members}
              keyField="memberId"
              emptyTitle="No organization members found"
            />
          </div>
        </>
      )}
    </div>
  );
}

