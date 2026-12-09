import { useEffect, useState } from 'react';
import { CreditCard, DollarSign, Info, Receipt } from 'lucide-react';
import { analyticsService } from '../../services/analyticsService.js';
import { useToast } from '../../context/ToastContext.jsx';
import { ErrorBanner, LoadingSpinner } from '../../components/common/States.jsx';

export default function BillingPage() {
  const toast = useToast();
  const [costs, setCosts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [topUpAmount, setTopUpAmount] = useState('50');
  const [sandboxCreditsAdded, setSandboxCreditsAdded] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    analyticsService
      .getCosts(controller.signal)
      .then((res) => setCosts(res?.costs || {}))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Failed to load billing ledger.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const handleSandboxTopUp = (e) => {
    e.preventDefault();
    const val = Number(topUpAmount);
    if (!Number.isFinite(val) || val <= 0) {
      toast.error('Enter a valid credit amount');
      return;
    }
    setSandboxCreditsAdded((prev) => prev + val);
    toast.success(`Simulated +$${val.toFixed(2)} credit top-up (Sandbox Preview)`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
            Billing &amp; Credits
          </h1>
          <p className="text-xs text-[#A1A5AD] mt-1">
            Live organization usage ledger paired with simulated payment gateway controls.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[11px] font-mono text-amber-300 w-fit">
          <Info className="w-3.5 h-3.5" />
          Payment Checkout: Sandbox Preview
        </span>
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner label="Loading billing summary..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34]">
                <div className="text-[11px] font-mono uppercase text-[#A1A5AD]">Plan Tier</div>
                <div className="text-xl font-serif text-white mt-2">Enterprise Gateway</div>
                <div className="text-[11px] text-emerald-400 mt-1">Active Organization</div>
              </div>

              <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34]">
                <div className="text-[11px] font-mono uppercase text-[#A1A5AD]">Monthly Allocation</div>
                <div className="text-xl font-serif text-white mt-2">
                  ${(Number(costs?.monthlyBudget || 0) + sandboxCreditsAdded).toFixed(2)}
                </div>
                <div className="text-[11px] text-[#A1A5AD] mt-1">From MongoDB Budget</div>
              </div>

              <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34]">
                <div className="text-[11px] font-mono uppercase text-[#A1A5AD]">Current Cycle Spend</div>
                <div className="text-xl font-serif text-emerald-400 mt-2">
                  ${Number(costs?.totalSpend || 0).toFixed(4)}
                </div>
                <div className="text-[11px] text-[#A1A5AD] mt-1">Real metered usage</div>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34] space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Receipt className="w-4 h-4 text-emerald-400" />
                Metered Usage Summary
              </div>
              <p className="text-xs text-[#A1A5AD] leading-relaxed">
                Real token billing calculations are computed directly on each gateway completion and
                persisted in MongoDB (<code className="text-white">AiRequest</code> &amp;{' '}
                <code className="text-white">OrganizationBudget</code>). Live credit caps can be
                updated by Organization Admins under Admin &rarr; Budget &amp; Limits.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSandboxTopUp}
            className="p-5 rounded-xl bg-[#101216] border border-[#292D34] space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#292D34] pb-3">
              <div className="flex items-center gap-2 font-semibold text-white">
                <CreditCard className="w-4 h-4 text-emerald-400" />
                Credit Top-Up
              </div>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                Simulated
              </span>
            </div>

            <div>
              <label htmlFor="topup-amount" className="block font-medium text-[#F5F5F5] mb-1.5">
                Prepaid Credit Amount (USD)
              </label>
              <div className="relative">
                <DollarSign className="w-3.5 h-3.5 text-[#A1A5AD] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="topup-amount"
                  type="number"
                  min="5"
                  max="10000"
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-white hover:bg-neutral-200 text-black font-semibold transition-colors"
            >
              Simulate Credit Purchase
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

