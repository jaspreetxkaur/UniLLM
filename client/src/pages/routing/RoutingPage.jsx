import { useCallback, useEffect, useState } from 'react';
import { GitBranch, Plus, Power, Trash2 } from 'lucide-react';
import { gatewayService } from '../../services/gatewayService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useRealtime } from '../../context/RealtimeContext.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { ConfirmDialog } from '../../components/common/ConfirmDialog.jsx';
import { ErrorBanner } from '../../components/common/States.jsx';

export default function RoutingPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const { subscribe } = useRealtime();

  const [policies, setPolicies] = useState([]);
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    priority: 100,
    conditionType: 'always',
    conditionValue: '',
    actionType: 'fallback_chain',
    targetModel: 'gemini-3.6-flash',
    fallbackModels: ['gpt-4o-mini']
  });

  const loadData = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const [polRes, modList] = await Promise.all([
        gatewayService.listPolicies(signal),
        gatewayService.getModels(signal)
      ]);
      setPolicies(polRes?.policies || []);
      setModels(modList || []);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Failed to load routing policies.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  useEffect(() => {
    return subscribe('policy:changed', () => {
      loadData();
    });
  }, [subscribe, loadData]);

  const handleToggle = async (policy) => {
    if (!isAdmin) {
      toast.info('Admin permissions required to modify policies');
      return;
    }
    try {
      await gatewayService.togglePolicy(policy.id);
      toast.success(`Policy "${policy.name}" ${policy.enabled ? 'disabled' : 'enabled'}`);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to toggle policy');
    }
  };

  const toggleFallbackChoice = (modelId) => {
    setForm((prev) => {
      const exists = prev.fallbackModels.includes(modelId);
      const next = exists
        ? prev.fallbackModels.filter((m) => m !== modelId)
        : [...prev.fallbackModels, modelId];
      return { ...prev, fallbackModels: next };
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Policy name is required');
      return;
    }
    if (form.actionType === 'fallback_chain' && form.fallbackModels.length === 0) {
      toast.error('Select at least one fallback model for fallback_chain rules');
      return;
    }

    const condition_config = {};
    if (form.conditionType === 'model') {
      condition_config.model = form.conditionValue.trim() || form.targetModel;
    } else if (form.conditionType === 'keyword') {
      condition_config.keywords = form.conditionValue
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);
    } else if (form.conditionType === 'request_type') {
      condition_config.request_type = form.conditionValue.trim() || 'chat';
    }

    const action_config = {
      target_model: form.targetModel,
      ...(form.actionType === 'fallback_chain' ? { fallback_models: form.fallbackModels } : {})
    };

    setSaving(true);
    try {
      await gatewayService.createPolicy({
        name: form.name.trim(),
        description: form.description.trim(),
        enabled: true,
        priority: Number(form.priority) || 100,
        condition_type: form.conditionType,
        condition_config,
        action_type: form.actionType,
        action_config
      });
      toast.success('Routing policy created');
      setCreateOpen(false);
      setForm({
        name: '',
        description: '',
        priority: 100,
        conditionType: 'always',
        conditionValue: '',
        actionType: 'fallback_chain',
        targetModel: models[0]?.id || 'gemini-3.6-flash',
        fallbackModels: ['gpt-4o-mini']
      });
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to create routing policy');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await gatewayService.deletePolicy(deleteTarget.id);
      toast.success(`Deleted policy "${deleteTarget.name}"`);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to delete policy');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'priority',
      header: 'Priority',
      render: (row) => (
        <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#15181D] border border-[#292D34] text-white">
          P{row.priority ?? 100}
        </span>
      )
    },
    {
      key: 'name',
      header: 'Policy Rule',
      render: (row) => (
        <div>
          <div className="font-semibold text-white">{row.name}</div>
          {row.description && (
            <div className="text-[11px] text-[#A1A5AD] mt-0.5">{row.description}</div>
          )}
        </div>
      )
    },
    {
      key: 'conditionType',
      header: 'Match Condition',
      render: (row) => (
        <span className="font-mono text-[11px] text-sky-300 uppercase">
          {row.conditionType}
        </span>
      )
    },
    {
      key: 'actionType',
      header: 'Target & Failover',
      render: (row) => {
        const target = row.actionConfig?.target_model || 'auto';
        const chain = row.actionConfig?.fallback_models || [];
        return (
          <div className="text-[11px] font-mono">
            <span className="text-emerald-400">{target}</span>
            {chain.length > 0 && (
              <span className="text-[#A1A5AD]"> → {chain.join(' → ')}</span>
            )}
          </div>
        );
      }
    },
    {
      key: 'enabled',
      header: 'Status',
      render: (row) => (
        <button
          type="button"
          onClick={() => handleToggle(row)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold uppercase border transition-colors ${
            row.enabled
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              : 'bg-[#15181D] text-[#A1A5AD] border-[#292D34]'
          }`}
        >
          <Power className="w-3 h-3" />
          {row.enabled ? 'Enabled' : 'Disabled'}
        </button>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) =>
        isAdmin ? (
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 text-[11px]"
          >
            <Trash2 className="w-3 h-3" />
            Delete
          </button>
        ) : (
          <span className="text-[11px] text-[#6E7681]">Read-only</span>
        )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
            Routing &amp; Failover Policies
          </h1>
          <p className="text-xs text-[#A1A5AD] mt-1">
            Priority-ordered deterministic rules controlling target model selection and multi-provider fallback chains.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            New Routing Policy
          </button>
        )}
      </div>

      <ErrorBanner message={error} onRetry={() => loadData()} />

      <DataTable
        ariaLabel="Routing policies table"
        columns={columns}
        data={policies}
        loading={loading}
        loadingText="Loading routing policies..."
        emptyTitle="No custom routing policies configured"
        emptyDescription="Gateway requests currently route directly to their requested model ID."
        emptyAction={
          isAdmin ? (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold"
            >
              <GitBranch className="w-3.5 h-3.5" />
              Create First Policy
            </button>
          ) : null
        }
      />

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Routing & Failover Policy"
        subtitle="Evaluated from lowest priority number upward on matching gateway completions."
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="pol-name" className="block font-medium text-[#F5F5F5] mb-1">
                Policy Name
              </label>
              <input
                id="pol-name"
                type="text"
                required
                placeholder="e.g. Primary Flash Failover"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label htmlFor="pol-prio" className="block font-medium text-[#F5F5F5] mb-1">
                Priority
              </label>
              <input
                id="pol-prio"
                type="number"
                min="1"
                max="1000"
                value={form.priority}
                onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pol-desc" className="block font-medium text-[#F5F5F5] mb-1">
              Description
            </label>
            <input
              id="pol-desc"
              type="text"
              placeholder="Optional explanation for team members"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="pol-cond" className="block font-medium text-[#F5F5F5] mb-1">
                Condition Type
              </label>
              <select
                id="pol-cond"
                value={form.conditionType}
                onChange={(e) => setForm((p) => ({ ...p, conditionType: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white focus:outline-none focus:border-emerald-400"
              >
                <option value="always">Always Match</option>
                <option value="model">Match Specific Model</option>
                <option value="keyword">Match Prompt Keywords</option>
                <option value="request_type">Match Request Type</option>
              </select>
            </div>

            <div>
              <label htmlFor="pol-act" className="block font-medium text-[#F5F5F5] mb-1">
                Action Type
              </label>
              <select
                id="pol-act"
                value={form.actionType}
                onChange={(e) => setForm((p) => ({ ...p, actionType: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white focus:outline-none focus:border-emerald-400"
              >
                <option value="fallback_chain">Target + Failover Chain</option>
                <option value="route_model">Direct Model Reroute</option>
              </select>
            </div>
          </div>

          {form.conditionType !== 'always' && (
            <div>
              <label htmlFor="pol-cond-val" className="block font-medium text-[#F5F5F5] mb-1">
                Condition Parameter (comma-separated for keywords)
              </label>
              <input
                id="pol-cond-val"
                type="text"
                placeholder={
                  form.conditionType === 'keyword'
                    ? 'e.g. sql, database, schema'
                    : form.conditionType === 'model'
                    ? 'e.g. gpt-4o'
                    : 'chat'
                }
                value={form.conditionValue}
                onChange={(e) => setForm((p) => ({ ...p, conditionValue: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
          )}

          <div>
            <label htmlFor="pol-target" className="block font-medium text-[#F5F5F5] mb-1">
              Primary Target Model
            </label>
            <select
              id="pol-target"
              value={form.targetModel}
              onChange={(e) => setForm((p) => ({ ...p, targetModel: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white focus:outline-none focus:border-emerald-400"
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name || m.id} ({m.id})
                </option>
              ))}
            </select>
          </div>

          {form.actionType === 'fallback_chain' && (
            <div>
              <div className="font-medium text-[#F5F5F5] mb-1.5">Fallback Chain Models</div>
              <div className="flex flex-wrap gap-2">
                {models
                  .filter((m) => m.id !== form.targetModel)
                  .map((m) => {
                    const selected = form.fallbackModels.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleFallbackChoice(m.id)}
                        className={`px-2.5 py-1 rounded-md border font-mono text-[11px] ${
                          selected
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : 'bg-[#0B0C0D] border-[#292D34] text-[#A1A5AD]'
                        }`}
                      >
                        {m.id}
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#292D34]">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded-lg bg-[#15181D] hover:bg-[#20242B] border border-[#292D34] text-white font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black font-semibold disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Policy'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        loading={deleting}
        title="Delete Routing Policy"
        message={
          deleteTarget
            ? `Delete policy "${deleteTarget.name}"? Traffic previously matched by this rule will revert to default model selection.`
            : ''
        }
        confirmLabel="Delete Policy"
      />
    </div>
  );
}

