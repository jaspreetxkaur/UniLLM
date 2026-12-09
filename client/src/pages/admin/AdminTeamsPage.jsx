import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  Eye,
  FileText,
  FolderGit2,
  Plus,
  Trash2,
  Upload
} from 'lucide-react';
import { workspaceService } from '../../services/workspaceService.js';
import { useWorkspace } from '../../context/WorkspaceContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { ConfirmDialog } from '../../components/common/ConfirmDialog.jsx';
import { ErrorBanner } from '../../components/common/States.jsx';

export default function AdminTeamsPage() {
  const { workspaces, activeWorkspace, refreshWorkspaces, selectWorkspace } = useWorkspace();
  const toast = useToast();

  const [createOpen, setCreateOpen] = useState(false);
  const [wsName, setWsName] = useState('');
  const [creating, setCreating] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [docsWsId, setDocsWsId] = useState('');
  const [documents, setDocuments] = useState([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!docsWsId && (activeWorkspace?.id || workspaces[0]?.id)) {
      setDocsWsId(activeWorkspace?.id || workspaces[0]?.id);
    }
  }, [activeWorkspace?.id, workspaces, docsWsId]);

  const loadDocuments = useCallback(async () => {
    if (!docsWsId) return;
    setDocsLoading(true);
    try {
      const res = await workspaceService.listDocuments(docsWsId);
      setDocuments(res?.documents || []);
    } catch {
      setDocuments([]);
    } finally {
      setDocsLoading(false);
    }
  }, [docsWsId]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const handleCreateWorkspace = async (e) => {
    e.preventDefault();
    if (!wsName.trim()) return;
    setCreating(true);
    try {
      const res = await workspaceService.createWorkspace(wsName.trim());
      toast.success(`Created workspace "${wsName.trim()}"`);
      setWsName('');
      setCreateOpen(false);
      await refreshWorkspaces();
      if (res?.workspace?.id) {
        setDocsWsId(res.workspace.id);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to create workspace');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteWorkspace = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await workspaceService.deleteWorkspace(deleteTarget.id);
      toast.success(`Deleted workspace "${deleteTarget.name}"`);
      setDeleteTarget(null);
      await refreshWorkspaces();
    } catch (err) {
      toast.error(err.message || 'Failed to delete workspace');
    } finally {
      setDeleting(false);
    }
  };

  const handleUploadDoc = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !docsWsId) return;

    setUploading(true);
    try {
      await workspaceService.uploadDocument(docsWsId, file);
      toast.success(`Uploaded "${file.name}"`);
      await loadDocuments();
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDoc = async (docId) => {
    try {
      await workspaceService.deleteDocument(docsWsId, docId);
      toast.success('Document removed');
      await loadDocuments();
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Workspace',
      render: (row) => (
        <div className="flex items-center gap-2">
          <FolderGit2 className="w-4 h-4 text-emerald-400" />
          <div>
            <div className="font-semibold text-white">
              {row.name}
              {row.isDefault && (
                <span className="ml-2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                  DEFAULT
                </span>
              )}
            </div>
            <div className="text-[11px] font-mono text-[#6E7681]">{row.id}</div>
          </div>
        </div>
      )
    },
    {
      key: 'keyCount',
      header: 'API Keys',
      align: 'right',
      render: (row) => <span className="font-mono">{row.keyCount ?? 0}</span>
    },
    {
      key: 'requestCount',
      header: 'Requests',
      align: 'right',
      render: (row) => <span className="font-mono">{(row.requestCount ?? 0).toLocaleString()}</span>
    },
    {
      key: 'totalSpend',
      header: 'Spend',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-emerald-400">${Number(row.totalSpend || 0).toFixed(4)}</span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              selectWorkspace(row);
              setDocsWsId(row.id);
              toast.info(`Switched active workspace to ${row.name}`);
            }}
            className="px-2.5 py-1 rounded-lg bg-[#15181D] hover:bg-[#20242B] border border-[#292D34] text-[11px] text-white"
          >
            Select
          </button>
          <Link
            to={`/admin/teams/${row.id}`}
            className="p-1.5 rounded-lg bg-[#15181D] hover:bg-[#20242B] border border-[#292D34] text-[#A1A5AD] hover:text-white"
            aria-label={`Inspect ${row.name}`}
          >
            <Eye className="w-3.5 h-3.5" />
          </Link>
          {!row.isDefault && (
            <button
              type="button"
              onClick={() => setDeleteTarget(row)}
              className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300"
              aria-label={`Delete ${row.name}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
            Workspaces &amp; Knowledge Base
          </h1>
          <p className="text-xs text-[#A1A5AD] mt-1">
            Create isolated project workspaces, manage scoped API usage, and upload Multer-backed workspace documents.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          Create Workspace
        </button>
      </div>

      <DataTable
        ariaLabel="Workspaces list"
        columns={columns}
        data={workspaces}
        emptyTitle="No workspaces available"
      />

      {/* Multer Knowledge Base Document Manager */}
      <div className="rounded-xl bg-[#101216] border border-[#292D34] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#292D34]">
          <div>
            <h2 className="text-sm font-semibold text-white">Workspace Knowledge Base Documents</h2>
            <p className="text-[11px] text-[#A1A5AD]">
              Files stored on backend Multer disk storage scoped per workspace.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <select
              aria-label="Select workspace for documents"
              value={docsWsId}
              onChange={(e) => setDocsWsId(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-xs text-white"
            >
              {workspaces.map((ws) => (
                <option key={ws.id} value={ws.id}>
                  {ws.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading || !docsWsId}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Uploading...' : 'Upload Document'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept=".txt,.md,.pdf,.json,.csv,.doc,.docx"
              onChange={handleUploadDoc}
            />
          </div>
        </div>

        {docsLoading ? (
          <div className="text-xs text-[#A1A5AD] py-4">Loading workspace documents...</div>
        ) : documents.length === 0 ? (
          <div className="text-xs text-[#6E7681] py-6 text-center">
            No documents uploaded to this workspace yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="p-3.5 rounded-lg bg-[#0B0C0D] border border-[#292D34] flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-white font-medium truncate">{doc.originalName}</div>
                    <div className="text-[10px] font-mono text-[#6E7681]">
                      {Math.max(1, Math.round((doc.sizeBytes || 0) / 1024))} KB ·{' '}
                      {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : ''}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => workspaceService.downloadDocument(docsWsId, doc.id)}
                    className="p-1.5 rounded bg-[#15181D] hover:bg-[#20242B] text-[#A1A5AD] hover:text-white"
                    aria-label="Download file"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteDoc(doc.id)}
                    className="p-1.5 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-300"
                    aria-label="Delete file"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Workspace"
        subtitle="Isolate team API keys, prompt telemetry, and knowledge base uploads."
      >
        <form onSubmit={handleCreateWorkspace} className="space-y-4 text-xs">
          <div>
            <label htmlFor="ws-new-name" className="block font-medium text-[#F5F5F5] mb-1.5">
              Workspace Name
            </label>
            <input
              id="ws-new-name"
              type="text"
              required
              placeholder="e.g. Support Copilot Staging"
              value={wsName}
              onChange={(e) => setWsName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#292D34]">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded-lg bg-[#15181D] border border-[#292D34] text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black font-semibold disabled:opacity-50"
            >
              {creating ? 'Creating...' : 'Create Workspace'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteWorkspace}
        loading={deleting}
        title="Delete Workspace"
        message={
          deleteTarget
            ? `Delete workspace "${deleteTarget.name}"? Only non-default empty workspaces can be removed.`
            : ''
        }
        confirmLabel="Delete Workspace"
      />
    </div>
  );
}

