import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FolderGit2, Key } from 'lucide-react';
import { workspaceService } from '../../services/workspaceService.js';
import { gatewayService } from '../../services/gatewayService.js';
import { ErrorBanner, LoadingSpinner } from '../../components/common/States.jsx';

export default function AdminTeamDetailPage() {
  const { id } = useParams();
  const [workspace, setWorkspace] = useState(null);
  const [keys, setKeys] = useState([]);
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      workspaceService.getWorkspaceById(id, controller.signal),
      gatewayService.listKeys(id, controller.signal),
      workspaceService.listDocuments(id, controller.signal).catch(() => ({ documents: [] }))
    ])
      .then(([wsRes, keyRes, docRes]) => {
        setWorkspace(wsRes?.workspace || null);
        setKeys(keyRes?.keys || []);
        setDocs(docRes?.documents || []);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Failed to load workspace details.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [id]);

  return (
    <div className="space-y-6 max-w-4xl">
      <Link
        to="/admin/teams"
        className="inline-flex items-center gap-1.5 text-xs text-[#A1A5AD] hover:text-white"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Workspaces
      </Link>

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner label="Loading workspace telemetry..." />
      ) : workspace ? (
        <div className="space-y-5">
          <div className="rounded-xl bg-[#101216] border border-[#292D34] p-6 flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <FolderGit2 className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-serif text-xl text-white">{workspace.name}</h1>
                <span className="text-xs font-mono text-[#6E7681]">{workspace.id}</span>
              </div>
            </div>
            {workspace.isDefault && (
              <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                Default Workspace
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="text-[11px] font-mono uppercase text-[#A1A5AD]">Scoped Keys</div>
              <div className="text-2xl font-serif text-white mt-1">{keys.length}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="text-[11px] font-mono uppercase text-[#A1A5AD]">Requests</div>
              <div className="text-2xl font-serif text-white mt-1">
                {(workspace.requestCount ?? 0).toLocaleString()}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34]">
              <div className="text-[11px] font-mono uppercase text-[#A1A5AD]">Total Spend</div>
              <div className="text-2xl font-serif text-emerald-400 mt-1">
                ${Number(workspace.totalSpend || 0).toFixed(4)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#101216] border border-[#292D34] p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Key className="w-4 h-4 text-emerald-400" />
                Workspace API Keys ({keys.length})
              </div>
              {keys.length === 0 ? (
                <p className="text-xs text-[#6E7681]">No API keys scoped to this workspace.</p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {keys.map((k) => (
                    <li
                      key={k.id}
                      className="p-2.5 rounded-lg bg-[#0B0C0D] border border-[#292D34] flex items-center justify-between"
                    >
                      <span className="text-white">{k.name}</span>
                      <code className="font-mono text-emerald-400">{k.keyPrefix}•••</code>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl bg-[#101216] border border-[#292D34] p-5 space-y-3">
              <div className="text-xs font-semibold text-white">
                Knowledge Base Files ({docs.length})
              </div>
              {docs.length === 0 ? (
                <p className="text-xs text-[#6E7681]">No documents uploaded to this workspace.</p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {docs.map((d) => (
                    <li
                      key={d.id}
                      className="p-2.5 rounded-lg bg-[#0B0C0D] border border-[#292D34] flex items-center justify-between"
                    >
                      <span className="text-white truncate">{d.originalName}</span>
                      <span className="font-mono text-[#6E7681]">
                        {Math.max(1, Math.round((d.sizeBytes || 0) / 1024))} KB
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

