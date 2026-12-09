import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Mail, ShieldCheck, User } from 'lucide-react';
import { analyticsService } from '../../services/analyticsService.js';
import { ErrorBanner, LoadingSpinner } from '../../components/common/States.jsx';

export default function AdminEmployeeDetailPage() {
  const { id } = useParams();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    analyticsService
      .listTeamMembers(controller.signal)
      .then((res) => {
        const found = (res?.members || []).find(
          (m) => m.memberId === id || m.userId === id
        );
        if (!found) {
          setError('Team member not found.');
        } else {
          setMember(found);
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Failed to load member details.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [id]);

  return (
    <div className="space-y-6 max-w-3xl">
      <Link
        to="/admin/employees"
        className="inline-flex items-center gap-1.5 text-xs text-[#A1A5AD] hover:text-white"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Team Directory
      </Link>

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner label="Loading member profile..." />
      ) : member ? (
        <div className="rounded-xl bg-[#101216] border border-[#292D34] p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#292D34]">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <User className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-serif text-xl text-white">{member.name}</h1>
                <div className="flex items-center gap-1.5 text-xs text-[#A1A5AD] mt-0.5">
                  <Mail className="w-3.5 h-3.5" />
                  {member.email}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#15181D] border border-[#292D34] text-[11px] font-mono uppercase text-white">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                {member.role}
              </span>
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-mono uppercase border ${
                  member.status === 'active'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                }`}
              >
                {member.status}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-lg bg-[#0B0C0D] border border-[#292D34]">
              <div className="text-[10px] font-mono uppercase text-[#A1A5AD]">Current Spend</div>
              <div className="text-xl font-serif text-emerald-400 mt-1">
                ${Number(member.currentSpend || 0).toFixed(4)}
              </div>
            </div>
            <div className="p-4 rounded-lg bg-[#0B0C0D] border border-[#292D34]">
              <div className="text-[10px] font-mono uppercase text-[#A1A5AD]">Monthly Spend Cap</div>
              <div className="text-xl font-serif text-white mt-1">
                ${Number(member.monthlySpendLimitUsd || 0).toFixed(2)}
              </div>
            </div>
            <div className="p-4 rounded-lg bg-[#0B0C0D] border border-[#292D34]">
              <div className="text-[10px] font-mono uppercase text-[#A1A5AD]">Logged Requests</div>
              <div className="text-xl font-serif text-white mt-1">
                {(member.requestCount || 0).toLocaleString()}
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-[#292D34]">
            <div>
              <dt className="text-[#A1A5AD]">Membership ID</dt>
              <dd className="font-mono text-white mt-0.5">{member.memberId}</dd>
            </div>
            <div>
              <dt className="text-[#A1A5AD]">Monthly Token Quota</dt>
              <dd className="font-mono text-white mt-0.5">
                {(member.monthlyTokenLimit || 0).toLocaleString()} tokens
              </dd>
            </div>
            <div>
              <dt className="text-[#A1A5AD]">API Key Creation</dt>
              <dd className="text-white mt-0.5">
                {member.canCreateApiKeys ? 'Permitted' : 'Restricted'}
              </dd>
            </div>
            <div>
              <dt className="text-[#A1A5AD]">Joined Date</dt>
              <dd className="font-mono text-white mt-0.5">
                {member.createdAt ? new Date(member.createdAt).toLocaleString() : 'N/A'}
              </dd>
            </div>
          </dl>
        </div>
      ) : null}
    </div>
  );
}

