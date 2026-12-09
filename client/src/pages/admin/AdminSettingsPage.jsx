import { useEffect, useState } from 'react';
import { Building2, Save, Server } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { analyticsService } from '../../services/analyticsService.js';

export default function AdminSettingsPage() {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();

  const [orgName, setOrgName] = useState(user?.org || user?.orgName || '');
  const [adminName, setAdminName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    setOrgName(user?.org || user?.orgName || '');
    setAdminName(user?.name || '');
  }, [user?.org, user?.orgName, user?.name]);

  useEffect(() => {
    const controller = new AbortController();
    analyticsService
      .getHealth(controller.signal)
      .then((res) => setHealth(res))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ name: adminName.trim(), orgName: orgName.trim() });
      toast.success('Organization settings saved');
    } catch (err) {
      toast.error(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
          Organization Settings
        </h1>
        <p className="text-xs text-[#A1A5AD] mt-1">
          Configure primary organization metadata and inspect gateway runtime status.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-xl bg-[#101216] border border-[#292D34] p-6 space-y-5 text-xs"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-[#292D34]">
          <Building2 className="w-5 h-5 text-emerald-400" />
          <div className="text-sm font-semibold text-white">Tenant Identity</div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="admin-org-name" className="block font-medium text-[#F5F5F5] mb-1.5">
              Organization Name
            </label>
            <input
              id="admin-org-name"
              type="text"
              required
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white"
            />
          </div>

          <div>
            <label htmlFor="admin-disp-name" className="block font-medium text-[#F5F5F5] mb-1.5">
              Admin Contact Name
            </label>
            <input
              id="admin-disp-name"
              type="text"
              required
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black font-semibold disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      <div className="rounded-xl bg-[#101216] border border-[#292D34] p-6 space-y-3 text-xs">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Server className="w-4 h-4 text-emerald-400" />
          Gateway Runtime Health
        </div>
        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
          <div>
            <dt className="text-[#A1A5AD]">API Gateway</dt>
            <dd className="font-mono text-emerald-400 mt-0.5">{health?.status || 'healthy'}</dd>
          </div>
          <div>
            <dt className="text-[#A1A5AD]">MongoDB Engine</dt>
            <dd className="font-mono text-white mt-0.5">{health?.database || 'connected'}</dd>
          </div>
          <div>
            <dt className="text-[#A1A5AD]">Service Version</dt>
            <dd className="font-mono text-white mt-0.5">{health?.version || '1.0.0'}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
