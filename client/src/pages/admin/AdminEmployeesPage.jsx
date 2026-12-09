import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Plus, ShieldCheck, Trash2, UserCheck, UserMinus } from 'lucide-react';
import { analyticsService } from '../../services/analyticsService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { ConfirmDialog } from '../../components/common/ConfirmDialog.jsx';
import { ErrorBanner } from '../../components/common/States.jsx';

export default function AdminEmployeesPage() {
  const { user: currentUser } = useAuth();
  const toast = useToast();

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    name: '',
    email: '',
    role: 'member',
    monthlySpendLimitUsd: '25',
    monthlyTokenLimit: '500000'
  });

  const [removeTarget, setRemoveTarget] = useState(null);
  const [removing, setRemoving] = useState(false);

  const loadMembers = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const res = await analyticsService.listTeamMembers(signal);
      setMembers(res?.members || []);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Failed to load team directory.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadMembers(controller.signal);
    return () => controller.abort();
  }, [loadMembers]);

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteForm.name.trim() || !inviteForm.email.trim()) {
      toast.error('Name and email are required');
      return;
    }
    setInviting(true);
    try {
      await analyticsService.inviteMember({
        name: inviteForm.name.trim(),
        email: inviteForm.email.trim(),
        role: inviteForm.role,
        monthlySpendLimitUsd: Number(inviteForm.monthlySpendLimitUsd) || 25,
        monthlyTokenLimit: Number(inviteForm.monthlyTokenLimit) || 500000
      });
      toast.success(`Provisioned account for ${inviteForm.email.trim()}`);
      setInviteOpen(false);
      setInviteForm({
        name: '',
        email: '',
        role: 'member',
        monthlySpendLimitUsd: '25',
        monthlyTokenLimit: '500000'
      });
      await loadMembers();
    } catch (err) {
      toast.error(err.message || 'Failed to invite member');
    } finally {
      setInviting(false);
    }
  };

  const handleRoleChange = async (member, newRole) => {
    try {
      await analyticsService.updateMember(member.memberId, { role: newRole });
      toast.success(`Updated ${member.name} to ${newRole}`);
      await loadMembers();
    } catch (err) {
      toast.error(err.message || 'Failed to update member role');
    }
  };

  const handleStatusToggle = async (member) => {
    const nextStatus = member.status === 'active' ? 'suspended' : 'active';
    try {
      await analyticsService.updateMember(member.memberId, { status: nextStatus });
      toast.success(`${member.name} is now ${nextStatus}`);
      await loadMembers();
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  const handleRemoveConfirm = async () => {
    if (!removeTarget) return;
    setRemoving(true);
    try {
      await analyticsService.removeMember(removeTarget.memberId);
      toast.success(`Removed ${removeTarget.name} from organization`);
      setRemoveTarget(null);
      await loadMembers();
    } catch (err) {
      toast.error(err.message || 'Failed to remove member');
    } finally {
      setRemoving(false);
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
      key: 'role',
      header: 'Role',
      render: (row) => {
        const isSelfOrOwner = row.userId === currentUser?.id || row.role === 'owner';
        return isSelfOrOwner ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-mono uppercase text-emerald-300">
            <ShieldCheck className="w-3 h-3" />
            {row.role}
          </span>
        ) : (
          <select
            aria-label={`Role for ${row.name}`}
            value={row.role}
            onChange={(e) => handleRoleChange(row, e.target.value)}
            className="px-2 py-1 rounded bg-[#0B0C0D] border border-[#292D34] text-xs text-white"
          >
            <option value="member">member</option>
            <option value="admin">admin</option>
          </select>
        );
      }
    },
    {
      key: 'currentSpend',
      header: 'Spend / Limit',
      render: (row) => (
        <span className="font-mono text-xs">
          <span className="text-emerald-400">${Number(row.currentSpend || 0).toFixed(4)}</span>
          <span className="text-[#6E7681]"> / ${Number(row.monthlySpendLimitUsd || 0).toFixed(0)}</span>
        </span>
      )
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const active = row.status === 'active';
        return (
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase border ${
              active
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
            }`}
          >
            {row.status}
          </span>
        );
      }
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => {
        const isSelfOrOwner = row.userId === currentUser?.id || row.role === 'owner';
        return (
          <div className="inline-flex items-center gap-1.5">
            <Link
              to={`/admin/employees/${row.memberId}`}
              className="p-1.5 rounded-lg bg-[#15181D] hover:bg-[#20242B] border border-[#292D34] text-[#A1A5AD] hover:text-white"
              aria-label={`Inspect ${row.name}`}
            >
              <Eye className="w-3.5 h-3.5" />
            </Link>
            {!isSelfOrOwner && (
              <>
                <button
                  type="button"
                  onClick={() => handleStatusToggle(row)}
                  className="p-1.5 rounded-lg bg-[#15181D] hover:bg-[#20242B] border border-[#292D34] text-[#A1A5AD] hover:text-amber-300"
                  aria-label={row.status === 'active' ? 'Suspend member' : 'Activate member'}
                >
                  {row.status === 'active' ? (
                    <UserMinus className="w-3.5 h-3.5" />
                  ) : (
                    <UserCheck className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setRemoveTarget(row)}
                  className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300"
                  aria-label={`Remove ${row.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        );
      }
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
            Team Members &amp; Access
          </h1>
          <p className="text-xs text-[#A1A5AD] mt-1">
            Invite engineers, assign RBAC roles, monitor per-seat spend, and suspend compromised seats.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          Invite Member
        </button>
      </div>

      <ErrorBanner message={error} onRetry={() => loadMembers()} />

      <DataTable
        ariaLabel="Organization team members"
        columns={columns}
        data={members}
        keyField="memberId"
        loading={loading}
        loadingText="Loading organization members..."
      />

      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Team Member"
        subtitle="Provision a new member seat with monthly USD & token quotas."
      >
        <form onSubmit={handleInvite} className="space-y-4 text-xs">
          <div>
            <label htmlFor="inv-name" className="block font-medium text-[#F5F5F5] mb-1">
              Full Name
            </label>
            <input
              id="inv-name"
              type="text"
              required
              value={inviteForm.name}
              onChange={(e) => setInviteForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white"
            />
          </div>

          <div>
            <label htmlFor="inv-email" className="block font-medium text-[#F5F5F5] mb-1">
              Work Email
            </label>
            <input
              id="inv-email"
              type="email"
              required
              value={inviteForm.email}
              onChange={(e) => setInviteForm((p) => ({ ...p, email: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="inv-role" className="block font-medium text-[#F5F5F5] mb-1">
                Role
              </label>
              <select
                id="inv-role"
                value={inviteForm.role}
                onChange={(e) => setInviteForm((p) => ({ ...p, role: e.target.value }))}
                className="w-full px-2.5 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white"
              >
                <option value="member">member</option>
                <option value="admin">admin</option>
              </select>
            </div>
            <div>
              <label htmlFor="inv-spend" className="block font-medium text-[#F5F5F5] mb-1">
                USD Limit
              </label>
              <input
                id="inv-spend"
                type="number"
                min="1"
                value={inviteForm.monthlySpendLimitUsd}
                onChange={(e) =>
                  setInviteForm((p) => ({ ...p, monthlySpendLimitUsd: e.target.value }))
                }
                className="w-full px-2.5 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white"
              />
            </div>
            <div>
              <label htmlFor="inv-tok" className="block font-medium text-[#F5F5F5] mb-1">
                Token Cap
              </label>
              <input
                id="inv-tok"
                type="number"
                min="1000"
                step="1000"
                value={inviteForm.monthlyTokenLimit}
                onChange={(e) =>
                  setInviteForm((p) => ({ ...p, monthlyTokenLimit: e.target.value }))
                }
                className="w-full px-2.5 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#292D34]">
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="px-4 py-2 rounded-lg bg-[#15181D] border border-[#292D34] text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={inviting}
              className="px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black font-semibold disabled:opacity-50"
            >
              {inviting ? 'Inviting...' : 'Send Invite'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={handleRemoveConfirm}
        loading={removing}
        title="Remove Team Member"
        message={
          removeTarget
            ? `Remove "${removeTarget.name}" (${removeTarget.email}) from the organization? They will lose workspace access immediately.`
            : ''
        }
        confirmLabel="Remove Member"
      />
    </div>
  );
}

