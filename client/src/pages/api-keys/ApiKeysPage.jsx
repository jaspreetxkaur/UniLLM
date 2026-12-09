import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Key,
  Layers,
  Plus,
  ShieldAlert,
  Trash2
} from 'lucide-react';
import { gatewayService } from '../../services/gatewayService.js';
import { useWorkspace } from '../../context/WorkspaceContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useRealtime } from '../../context/RealtimeContext.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { ConfirmDialog } from '../../components/common/ConfirmDialog.jsx';
import { ErrorBanner } from '../../components/common/States.jsx';

export default function ApiKeysPage() {
  const { workspaces, activeWorkspace } = useWorkspace();
  const toast = useToast();
  const { subscribe } = useRealtime();

  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scopeAll, setScopeAll] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [keyName, setKeyName] = useState('');
  const [selectedWsId, setSelectedWsId] = useState('');
  const [creating, setCreating] = useState(false);

  const [createdKeySecret, setCreatedKeySecret] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [revealedIds, setRevealedIds] = useState({});
  const [revokeTarget, setRevokeTarget] = useState(null);
  const [revoking, setRevoking] = useState(false);

  useEffect(() => {
    if (activeWorkspace?.id && !selectedWsId) {
      setSelectedWsId(activeWorkspace.id);
    }
  }, [activeWorkspace, selectedWsId]);

  const loadKeys = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');
      try {
        const wsFilter = scopeAll ? undefined : activeWorkspace?.id;
        const data = await gatewayService.listKeys(wsFilter, signal);
        setKeys(data?.keys || []);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Failed to load API keys.');
      } finally {
        setLoading(false);
      }
    },
    [activeWorkspace?.id, scopeAll]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadKeys(controller.signal);
    return () => controller.abort();
  }, [loadKeys]);

  useEffect(() => {
    return subscribe('key:revoked', () => {
      loadKeys();
    });
  }, [subscribe, loadKeys]);

  const handleCopy = async (text, labelId) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(labelId);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopiedId((prev) => (prev === labelId ? null : prev)), 2000);
    } catch {
      toast.error('Unable to copy to clipboard');
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const trimmed = keyName.trim();
    if (!trimmed) {
      toast.error('Please enter a name for the API key');
      return;
    }

    setCreating(true);
    try {
      const wsId = selectedWsId || activeWorkspace?.id;
      const res = await gatewayService.createKey({ name: trimmed, workspaceId: wsId });
      setCreateOpen(false);
      setKeyName('');
      setCreatedKeySecret(res.key);
      toast.success('API key provisioned');
      await loadKeys();
    } catch (err) {
      toast.error(err.message || 'Failed to create API key');
    } finally {
      setCreating(false);
    }
  };

  const handleRevokeConfirm = async () => {
    if (!revokeTarget) return;
    setRevoking(true);
    try {
      await gatewayService.revokeKey(revokeTarget.id);
      toast.success(`Revoked key "${revokeTarget.name}"`);
      setRevokeTarget(null);
      await loadKeys();
    } catch (err) {
      toast.error(err.message || 'Failed to revoke key');
    } finally {
      setRevoking(false);
    }
  };

  const toggleReveal = (id) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const columns = [
    {
      key: 'name',
      header: 'Key Name',
      render: (row) => (
        <div>
          <div className="font-semibold text-white">{row.name}</div>
          <div className="text-[11px] text-[#A1A5AD] mt-0.5">
            Created by {row.createdByName || 'Member'}
          </div>
        </div>
      )
    },
    {
      key: 'keyPrefix',
      header: 'Token Secret',
      render: (row) => {
        const hasFull = Boolean(row.keySecret);
        const isRevealed = Boolean(revealedIds[row.id]);
        const shownValue =
          hasFull && isRevealed ? row.keySecret : `${row.keyPrefix || 'sk-unillm'}••••••••••••`;
        return (
          <div className="flex items-center gap-2">
            <code className="px-2 py-1 rounded bg-[#0B0C0D] border border-[#292D34] text-[11px] font-mono text-emerald-300">
              {shownValue}
            </code>
            {hasFull && (
              <button
                type="button"
                onClick={() => toggleReveal(row.id)}
                className="p-1 text-[#A1A5AD] hover:text-white transition-colors"
                aria-label={isRevealed ? 'Hide key secret' : 'Reveal key secret'}
              >
                {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => handleCopy(row.keySecret || row.keyPrefix, row.id)}
              className="p-1 text-[#A1A5AD] hover:text-white transition-colors"
              aria-label="Copy key"
            >
              {copiedId === row.id ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        );
      }
    },
    {
      key: 'workspaceName',
      header: 'Workspace',
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#15181D] border border-[#292D34] text-[11px] text-[#F5F5F5]">
          <Layers className="w-3 h-3 text-emerald-400" />
          {row.workspaceName || 'Default'}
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
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase border ${
              active
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-400' : 'bg-rose-400'}`} />
            {row.status || 'active'}
          </span>
        );
      }
    },
    {
      key: 'lastUsedAt',
      header: 'Last Used',
      render: (row) => (
        <span className="text-[#A1A5AD] font-mono text-[11px]">
          {row.lastUsedAt ? new Date(row.lastUsedAt).toLocaleString() : 'Never used'}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) =>
        row.status === 'active' ? (
          <button
            type="button"
            onClick={() => setRevokeTarget(row)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 text-[11px] font-medium transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            Revoke
          </button>
        ) : (
          <span className="text-[11px] text-[#6E7681]">Revoked</span>
        )
    }
  ];

  const activeCount = keys.filter((k) => k.status === 'active').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-normal text-white tracking-tight">API Keys</h1>
          <p className="text-xs text-[#A1A5AD] mt-1">
            Issue workspace-scoped bearer tokens for <code className="text-emerald-400">/api/v1/chat/completions</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-lg bg-[#101216] border border-[#292D34] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setScopeAll(false)}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                !scopeAll ? 'bg-[#1B1F26] text-white' : 'text-[#A1A5AD] hover:text-white'
              }`}
            >
              {activeWorkspace?.name || 'Active Workspace'}
            </button>
            <button
              type="button"
              onClick={() => setScopeAll(true)}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                scopeAll ? 'bg-[#1B1F26] text-white' : 'text-[#A1A5AD] hover:text-white'
              }`}
            >
              All Workspaces
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedWsId(activeWorkspace?.id || workspaces[0]?.id || '');
              setCreateOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create API Key
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#A1A5AD]">Active Keys</div>
          <div className="text-2xl font-serif text-white mt-1">{activeCount}</div>
        </div>
        <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#A1A5AD]">Total Issued</div>
          <div className="text-2xl font-serif text-white mt-1">{keys.length}</div>
        </div>
        <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#A1A5AD]">Auth Header</div>
          <div className="text-xs font-mono text-emerald-400 mt-2 truncate">Authorization: Bearer sk-unillm-...</div>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={() => loadKeys()} />

      <DataTable
        ariaLabel="API keys table"
        columns={columns}
        data={keys}
        loading={loading}
        loadingText="Loading API keys..."
        emptyTitle="No API keys in this view"
        emptyDescription="Create an API key to authenticate external applications against the UniLLM gateway."
        emptyAction={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold"
          >
            <Key className="w-3.5 h-3.5" />
            Generate First Key
          </button>
        }
      />

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Provision API Key"
        subtitle="Scope a new cryptographic bearer key to a workspace."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
          <div>
            <label htmlFor="new-key-name" className="block font-medium text-[#F5F5F5] mb-1.5">
              Key Label
            </label>
            <input
              id="new-key-name"
              type="text"
              required
              placeholder="e.g. Production Backend Service"
              value={keyName}
              onChange={(e) => setKeyName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white placeholder-[#6E7681] focus:outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label htmlFor="new-key-ws" className="block font-medium text-[#F5F5F5] mb-1.5">
              Workspace Scope
            </label>
            <select
              id="new-key-ws"
              value={selectedWsId}
              onChange={(e) => setSelectedWsId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white focus:outline-none focus:border-emerald-400"
            >
              {workspaces.map((ws) => (
                <option key={ws.id} value={ws.id}>
                  {ws.name} {ws.isDefault ? '(Default)' : ''}
                </option>
              ))}
            </select>
          </div>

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
              disabled={creating}
              className="px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black font-semibold disabled:opacity-50"
            >
              {creating ? 'Generating...' : 'Create Secret Key'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(createdKeySecret)}
        onClose={() => setCreatedKeySecret(null)}
        title="Save Your Secret API Key"
        subtitle="Store this token securely now. Full secrets cannot be regenerated later."
      >
        {createdKeySecret && (
          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-200 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p>
                Copy your secret key <strong className="text-white">{createdKeySecret.name}</strong> into
                your environment variables before dismissing this modal.
              </p>
            </div>

            <div className="p-3 rounded-lg bg-[#0B0C0D] border border-[#292D34] flex items-center justify-between gap-2">
              <code className="font-mono text-emerald-300 break-all select-all">
                {createdKeySecret.rawKey}
              </code>
              <button
                type="button"
                onClick={() => handleCopy(createdKeySecret.rawKey, 'new-secret')}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-black font-semibold hover:bg-neutral-200"
              >
                {copiedId === 'new-secret' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                Copy
              </button>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setCreatedKeySecret(null)}
                className="px-4 py-2 rounded-lg bg-[#15181D] hover:bg-[#20242B] border border-[#292D34] text-white font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(revokeTarget)}
        onClose={() => setRevokeTarget(null)}
        onConfirm={handleRevokeConfirm}
        loading={revoking}
        title="Revoke API Key"
        message={
          revokeTarget
            ? `Are you sure you want to permanently revoke "${revokeTarget.name}" (${revokeTarget.keyPrefix}...)? Any services using this key will immediately fail authentication.`
            : ''
        }
        confirmLabel="Revoke Key"
      />
    </div>
  );
}

