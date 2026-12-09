import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  DollarSign,
  FolderGit2,
  Key,
  ShieldAlert,
  Users
} from 'lucide-react';
import { analyticsService } from '../../services/analyticsService.js';
import { gatewayService } from '../../services/gatewayService.js';
import { workspaceService } from '../../services/workspaceService.js';
import { useRealtime } from '../../context/RealtimeContext.jsx';
import { LatencyAreaChart } from '../../components/charts/TelemetryCharts.jsx';
import { ErrorBanner, LoadingSpinner } from '../../components/common/States.jsx';

export default function AdminOverviewPage() {
  const { subscribe } = useRealtime();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const [ovRes, budRes, teamRes, wsRes, keysRes, logsRes, healthRes] = await Promise.all([
        analyticsService.getOverview('24h', undefined, signal),
        analyticsService.getBudget(signal),
        analyticsService.listTeamMembers(signal),
        workspaceService.listWorkspaces(signal),
        gatewayService.listKeys(undefined, signal),
        analyticsService.listAuditLogs(8, signal),
        analyticsService.getHealth(signal).catch(() => null)
      ]);

      setData({
        overview: ovRes?.overview || {},
        budget: budRes?.budget || {},
        members: teamRes?.members || [],
        workspaces: wsRes?.workspaces || [],
        keys: keysRes?.keys || [],
        logs: logsRes?.logs || [],
        health: healthRes || {}
      });
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Failed to load admin overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadOverview(controller.signal);
    return () => controller.abort();
  }, [loadOverview]);

  useEffect(() => {
    const unsubReq = subscribe('gateway:request', () => loadOverview());
    const unsubBud = subscribe('budget:updated', () => loadOverview());
    return () => {
      unsubReq();
      unsubBud();
    };
  }, [subscribe, loadOverview]);

  if (loading && !data) {
    return <LoadingSpinner label="Loading organization telemetry..." />;
  }

  const members = data?.members || [];
  const activeMembers = members.filter((m) => m.status === 'active').length;
  const activeKeys = (data?.keys || []).filter((k) => k.status === 'active').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
            Organization Admin Overview
          </h1>
          <p className="text-xs text-[#A1A5AD] mt-1">
            Enterprise-wide governance, budget telemetry, team directory, and audit feed.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/employees"
            className="px-3 py-1.5 rounded-lg bg-[#101216] hover:bg-[#15181D] border border-[#292D34] text-xs font-medium text-white"
          >
            Manage Members
          </Link>
          <Link
            to="/admin/limits"
            className="px-3 py-1.5 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold"
          >
            Budget &amp; Caps
          </Link>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={() => loadOverview()} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34]">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
            Org Spend
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl font-serif text-white mt-2">
            ${Number(data?.budget?.currentSpendUsd ?? data?.overview?.totalSpend ?? 0).toFixed(4)}
          </div>
          <div className="text-[11px] text-[#A1A5AD] mt-1">
            Cap: ${Number(data?.budget?.monthlyBudgetUsd ?? 0).toFixed(2)} ({data?.budget?.usagePercent ?? 0}%)
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34]">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
            24h Requests
            <Activity className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-2xl font-serif text-white mt-2">
            {(data?.overview?.totalRequests ?? 0).toLocaleString()}
          </div>
          <div className="text-[11px] text-[#A1A5AD] mt-1">
            Avg {data?.overview?.averageLatency ?? 0}ms
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34]">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
            Members
            <Users className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-serif text-white mt-2">{activeMembers}</div>
          <div className="text-[11px] text-[#A1A5AD] mt-1">{members.length} total seats</div>
        </div>

        <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34]">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
            Workspaces
            <FolderGit2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl font-serif text-white mt-2">
            {(data?.workspaces || []).length}
          </div>
          <div className="text-[11px] text-[#A1A5AD] mt-1">Isolated project tenants</div>
        </div>

        <div className="p-4 rounded-xl bg-[#101216] border border-[#292D34]">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#A1A5AD]">
            Active Keys
            <Key className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl font-serif text-white mt-2">{activeKeys}</div>
          <div className="text-[11px] text-[#A1A5AD] mt-1">Scoped API credentials</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-5 rounded-xl bg-[#101216] border border-[#292D34]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-white">Organization Latency Trend</h2>
              <p className="text-[11px] text-[#A1A5AD]">Live rolling completion latency</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {data?.health?.database === 'connected' ? 'MONGODB ONLINE' : 'HEALTHY'}
            </span>
          </div>
          <LatencyAreaChart
            values={data?.overview?.latencyHistory || []}
            labels={data?.overview?.latencyLabels || []}
            height={220}
          />
        </div>

        <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34] space-y-3">
          <div className="flex items-center justify-between border-b border-[#292D34] pb-2">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-emerald-400" />
              Recent Audit Events
            </h2>
            <Link to="/admin/audit-logs" className="text-[11px] text-emerald-400 hover:underline">
              View All
            </Link>
          </div>

          {(data?.logs || []).length === 0 ? (
            <p className="text-xs text-[#6E7681]">No audit events recorded yet.</p>
          ) : (
            <ul className="space-y-2.5 text-xs">
              {data.logs.map((log) => (
                <li
                  key={log.id}
                  className="p-2.5 rounded-lg bg-[#0B0C0D] border border-[#292D34] space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-emerald-300">{log.action}</span>
                    <span className="text-[10px] font-mono text-[#6E7681]">
                      {log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : ''}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#A1A5AD] truncate">
                    {log.user || log.email || 'System'}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

