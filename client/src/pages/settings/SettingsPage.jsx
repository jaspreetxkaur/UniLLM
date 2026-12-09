import { useEffect, useState } from 'react';
import { LogOut, Save, Shield, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function SettingsPage() {
  const { user, updateProfile, logout } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [orgName, setOrgName] = useState(user?.org || user?.orgName || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setOrgName(user?.org || user?.orgName || '');
  }, [user?.name, user?.org, user?.orgName]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Full name cannot be empty');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), orgName: orgName.trim() });
      toast.success('Profile preferences updated');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
          Account Settings
        </h1>
        <p className="text-xs text-[#A1A5AD] mt-1">
          Manage your profile identity, active organization membership, and HTTP-only session security.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-xl bg-[#101216] border border-[#292D34] p-6 space-y-5 text-xs"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-[#292D34]">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <User className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-white">{user?.email}</div>
            <div className="text-[11px] font-mono text-[#A1A5AD] uppercase mt-0.5">
              Role: {user?.role || 'member'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="settings-name" className="block font-medium text-[#F5F5F5] mb-1.5">
              Display Name
            </label>
            <input
              id="settings-name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label htmlFor="settings-org" className="block font-medium text-[#F5F5F5] mb-1.5">
              Organization Name
            </label>
            <input
              id="settings-org"
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white focus:outline-none focus:border-emerald-400"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black font-semibold disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      <div className="rounded-xl bg-[#101216] border border-[#292D34] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-semibold text-white">Active Cookie Session</div>
            <p className="text-[#A1A5AD] mt-1">
              Authentication uses a server-signed HTTP-only JWT cookie (<code className="text-white">unillm_token</code>).
              Signing out invalidates your session cookie immediately.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 font-semibold shrink-0"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
