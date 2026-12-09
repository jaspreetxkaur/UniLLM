import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Link2, Power, RefreshCw } from 'lucide-react';
import { authService } from '../../services/authService.js';
import { useToast } from '../../context/ToastContext.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { ErrorBanner, LoadingSpinner } from '../../components/common/States.jsx';

export default function AdminReferralsPage() {
  const toast = useToast();
  const [referral, setReferral] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const loadReferral = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await authService.getReferral();
      setReferral(res?.referral || {});
    } catch (err) {
      setError(err.message || 'Failed to load referral code settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReferral();
  }, [loadReferral]);

  const handleCopy = async () => {
    if (!referral?.code) return;
    try {
      await navigator.clipboard.writeText(referral.code);
      setCopied(true);
      toast.success('Referral code copied');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Copy failed');
    }
  };

  const handleRegenerate = async () => {
    try {
      const res = await authService.regenerateReferral();
      setReferral((prev) => ({
        ...(prev || {}),
        code: res?.referral?.code || prev?.code,
        enabled: res?.referral?.enabled ?? prev?.enabled
      }));
      toast.success('Generated new organization invite code');
    } catch (err) {
      toast.error(err.message || 'Failed to regenerate code');
    }
  };

  const handleToggle = async () => {
    const nextEnabled = !referral?.enabled;
    try {
      const res = await authService.toggleReferral(nextEnabled);
      setReferral((prev) => ({
        ...(prev || {}),
        enabled: res?.enabled ?? nextEnabled
      }));
      toast.success(`Referral signups ${nextEnabled ? 'enabled' : 'paused'}`);
    } catch (err) {
      toast.error(err.message || 'Failed to toggle referrals');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Joined Member',
      render: (row) => (
        <div>
          <div className="font-semibold text-white">{row.name}</div>
          <div className="text-[11px] text-[#A1A5AD]">{row.email}</div>
        </div>
      )
    },
    {
      key: 'role',
      header: 'Assigned Role',
      render: (row) => (
        <span className="font-mono text-[11px] uppercase px-2 py-0.5 rounded bg-[#15181D] border border-[#292D34] text-white">
          {row.role}
        </span>
      )
    },
    {
      key: 'joinedAt',
      header: 'Joined At',
      render: (row) => (
        <span className="font-mono text-[11px] text-[#A1A5AD]">
          {row.joinedAt ? new Date(row.joinedAt).toLocaleString() : '—'}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
          Invite &amp; Referral Codes
        </h1>
        <p className="text-xs text-[#A1A5AD] mt-1">
          Share your organization referral code so engineers can join automatically via `/signup`.
        </p>
      </div>

      <ErrorBanner message={error} onRetry={loadReferral} />

      {loading && !referral ? (
        <LoadingSpinner label="Loading referral state..." />
      ) : (
        <>
          <div className="rounded-xl bg-[#101216] border border-[#292D34] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-mono uppercase text-[#A1A5AD]">
                  Active Invite Code ({referral?.orgName || 'Organization'})
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <code className="px-4 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] font-mono text-base text-emerald-300 tracking-wider">
                    {referral?.code || 'N/A'}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    Copy
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleToggle}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                    referral?.enabled
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-[#15181D] border-[#292D34] text-[#A1A5AD]'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  {referral?.enabled ? 'Invites Enabled' : 'Invites Paused'}
                </button>

                <button
                  type="button"
                  onClick={handleRegenerate}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15181D] hover:bg-[#20242B] border border-[#292D34] text-xs font-medium text-white"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Regenerate Code
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-[#292D34] flex items-center gap-2 text-xs text-[#A1A5AD]">
              <Link2 className="w-3.5 h-3.5 text-emerald-400" />
              Onboarding link:{' '}
              <code className="text-white">
                {window.location.origin}/signup?ref={referral?.code || ''}
              </code>
            </div>
          </div>

          <DataTable
            ariaLabel="Referral joins table"
            columns={columns}
            data={referral?.joins || []}
            keyField="email"
            emptyTitle="No referral signups yet"
            emptyDescription="Engineers who register using this referral code will appear in this audit list."
          />
        </>
      )}
    </div>
  );
}

