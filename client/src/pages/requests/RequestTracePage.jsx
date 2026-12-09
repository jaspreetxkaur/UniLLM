import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { analyticsService } from '../../services/analyticsService.js';
import { ErrorBanner, LoadingSpinner } from '../../components/common/States.jsx';

export default function RequestTracePage() {
  const { id } = useParams();
  const [trace, setTrace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    analyticsService
      .getRequestById(id, controller.signal)
      .then((res) => setTrace(res?.request || null))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Trace record not found.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading request trace..." />;

  if (error || !trace) {
    return (
      <div className="flex flex-col gap-4">
        <Link to="/app/requests" className="text-xs font-semibold text-white hover:underline">
          &larr; Back to Requests Log
        </Link>
        <ErrorBanner message={error || `Trace ID ${id} not found.`} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 font-sans">
      <Link to="/app/requests" className="text-xs font-bold text-white hover:underline self-start uppercase tracking-wider">
        &larr; Back to Requests Log
      </Link>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#292D34] pb-5">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#A1A5AD]">Transaction Audit</span>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-white font-mono break-all">
            {trace.id}
          </h1>
          <span className="text-xs text-[#A1A5AD]">
            Timestamp: {new Date(trace.timestamp).toLocaleString()}
          </span>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-mono font-bold uppercase ${
            trace.statusCode === 200
              ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
              : 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
          }`}
        >
          HTTP {trace.statusCode} • {trace.status}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="border border-[#292D34] rounded-xl p-5 bg-[#101216]">
          <span className="text-[10px] uppercase tracking-wider text-[#A1A5AD] block mb-1">Latency</span>
          <span className="text-xl font-bold text-emerald-400 font-mono">{trace.latency}ms</span>
        </div>
        <div className="border border-[#292D34] rounded-xl p-5 bg-[#101216]">
          <span className="text-[10px] uppercase tracking-wider text-[#A1A5AD] block mb-1">Token Volume</span>
          <span className="text-xl font-bold text-white font-mono">{trace.totalTokens}</span>
          <span className="text-[10px] text-[#A1A5AD] block mt-0.5 font-mono">
            {trace.tokensInput} in / {trace.tokensOutput} out
          </span>
        </div>
        <div className="border border-[#292D34] rounded-xl p-5 bg-[#101216]">
          <span className="text-[10px] uppercase tracking-wider text-[#A1A5AD] block mb-1">Inference Cost</span>
          <span className="text-xl font-bold text-white font-mono">${Number(trace.cost || 0).toFixed(6)}</span>
        </div>
      </div>

      <div className="border border-[#292D34] rounded-xl p-6 bg-[#101216] text-xs flex flex-col gap-3 font-mono">
        <h2 className="font-sans font-bold text-sm text-white border-b border-[#292D34] pb-3">
          Gateway Execution Metadata
        </h2>
        <div className="flex justify-between border-b border-[#292D34] pb-2">
          <span className="text-[#A1A5AD]">Model / Provider</span>
          <span className="text-white">{trace.model} ({trace.provider})</span>
        </div>
        <div className="flex justify-between border-b border-[#292D34] pb-2">
          <span className="text-[#A1A5AD]">Workspace</span>
          <span className="text-white">{trace.workspaceName}</span>
        </div>
        <div className="flex justify-between border-b border-[#292D34] pb-2">
          <span className="text-[#A1A5AD]">Invoking Principal</span>
          <span className="text-white">{trace.user} ({trace.keyName})</span>
        </div>
        <div className="flex justify-between border-b border-[#292D34] pb-2">
          <span className="text-[#A1A5AD]">Cache Status</span>
          <span className="text-white">{trace.cache}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#A1A5AD]">Fallback Triggered</span>
          <span className="text-white">{trace.isFallback ? 'Yes' : 'No'}</span>
        </div>
      </div>
    </div>
  );
}

