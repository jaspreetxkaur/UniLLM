import { useCallback, useEffect, useState } from 'react';
import { Activity, CheckCircle2, Database, RefreshCw, Server } from 'lucide-react';
import { analyticsService } from '../../services/analyticsService.js';
import { LoadingSpinner } from '../../components/common/States.jsx';

export default function StatusPage() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState('');

  const checkHealth = useCallback(async () => {
    setLoading(true);
    setErrMsg('');
    try {
      const res = await analyticsService.getHealth();
      setHealth(res);
    } catch (err) {
      setErrMsg(err.message || 'Gateway health probe failed.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return (
    <div className="max-w-4xl mx-auto px-6 py-20 space-y-8 text-[#F2EFE8]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[rgba(242,239,232,0.12)] pb-6">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-[#42D6A4]">
            Live Telemetry Probe
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-1">System &amp; Gateway Status</h1>
        </div>
        <button
          type="button"
          onClick={checkHealth}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#141615] hover:bg-[#1C201E] border border-[rgba(242,239,232,0.14)] text-xs font-semibold text-white"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#42D6A4]" />
          Re-probe Health
        </button>
      </div>

      {loading && !health ? (
        <LoadingSpinner label="Probing /api/health..." />
      ) : (
        <div className="space-y-4">
          <div
            className={`p-5 rounded-2xl border flex items-center justify-between ${
              errMsg
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                : 'bg-[#141615] border-[#42D6A4]/40 text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <CheckCircle2
                className={`w-6 h-6 ${errMsg ? 'text-rose-400' : 'text-[#42D6A4]'}`}
              />
              <div>
                <div className="font-semibold text-base">
                  {errMsg ? 'Degraded Connectivity' : 'All Core Gateway Subsystems Operational'}
                </div>
                <div className="text-xs text-[#A6A39C]">
                  {errMsg || `Last probe timestamp: ${health?.timestamp || new Date().toISOString()}`}
                </div>
              </div>
            </div>
            <span className="font-mono text-xs uppercase px-3 py-1 rounded-full bg-[#0B0C0D] border border-[rgba(242,239,232,0.12)] text-[#42D6A4]">
              {health?.status || (errMsg ? 'DEGRADED' : 'HEALTHY')}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#101216] border border-[rgba(242,239,232,0.12)] space-y-1.5">
              <div className="flex items-center gap-2 text-[#A6A39C] font-mono uppercase text-[10px]">
                <Server className="w-3.5 h-3.5 text-[#42D6A4]" />
                Express Inference Plane
              </div>
              <div className="text-white font-semibold">Operational</div>
              <div className="font-mono text-[#6E7681]">v{health?.version || '1.0.0'}</div>
            </div>

            <div className="p-4 rounded-xl bg-[#101216] border border-[rgba(242,239,232,0.12)] space-y-1.5">
              <div className="flex items-center gap-2 text-[#A6A39C] font-mono uppercase text-[10px]">
                <Database className="w-3.5 h-3.5 text-[#42D6A4]" />
                MongoDB Persistence
              </div>
              <div className="text-white font-semibold capitalize">
                {health?.database || 'connected'}
              </div>
              <div className="font-mono text-[#6E7681]">Primary Telemetry Store</div>
            </div>

            <div className="p-4 rounded-xl bg-[#101216] border border-[rgba(242,239,232,0.12)] space-y-1.5">
              <div className="flex items-center gap-2 text-[#A6A39C] font-mono uppercase text-[10px]">
                <Activity className="w-3.5 h-3.5 text-[#42D6A4]" />
                Providers &amp; Failover
              </div>
              <div className="text-white font-semibold">Gemini &amp; OpenAI Adapters</div>
              <div className="font-mono text-[#6E7681]">Automatic fallback active</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

