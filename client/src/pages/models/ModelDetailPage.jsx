import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { gatewayService } from '../../services/gatewayService.js';
import { LoadingSpinner } from '../../components/common/States.jsx';

export default function ModelDetailPage() {
  const { id } = useParams();
  const { pathname } = useLocation();
  const isApp = pathname.startsWith('/app');
  const [model, setModel] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    gatewayService
      .getModels(controller.signal)
      .then((list) => {
        const found = list.find((m) => m.id === id) || list[0] || null;
        setModel(found);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading model specification..." />;
  if (!model) return <div className="p-8 text-xs text-[#A1A5AD]">Model not found.</div>;

  return (
    <div className={`flex flex-col gap-8 font-sans ${isApp ? '' : 'max-w-[1400px] mx-auto px-6 lg:px-12 py-12'}`}>
      <Link
        to={isApp ? '/app/models' : '/models'}
        className="text-xs font-mono text-[#A1A5AD] hover:text-white self-start"
      >
        &larr; Back to Model Registry
      </Link>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#292D34] pb-6">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-[#101216] border border-[#292D34] text-[10px] font-mono text-[#A1A5AD] uppercase">
              {model.providerLabel}
            </span>
            <span className="text-xs font-mono text-emerald-400">● {model.status}</span>
          </div>
          <h1 className="font-sans font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
            {model.name}
          </h1>
          <p className="text-xs sm:text-sm text-[#A1A5AD] max-w-2xl">{model.description}</p>
        </div>

        <Link
          to={`/app/playground?model=${encodeURIComponent(model.id)}`}
          className="px-5 py-2.5 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold transition-all shadow-sm"
        >
          Launch in Playground &rarr;
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-xs">
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="grid grid-cols-3 gap-4 font-mono">
            <div className="border border-[#292D34] rounded-xl p-5 bg-[#101216]">
              <span className="text-[10px] uppercase tracking-wider block mb-1 text-[#A1A5AD]">
                Input Token Price
              </span>
              <span className="text-lg font-bold text-white">
                ${model.inputCostPer1M} <span className="text-[10px] text-[#A1A5AD]">/ 1M</span>
              </span>
            </div>
            <div className="border border-[#292D34] rounded-xl p-5 bg-[#101216]">
              <span className="text-[10px] uppercase tracking-wider block mb-1 text-[#A1A5AD]">
                Output Token Price
              </span>
              <span className="text-lg font-bold text-white">
                ${model.outputCostPer1M} <span className="text-[10px] text-[#A1A5AD]">/ 1M</span>
              </span>
            </div>
            <div className="border border-[#292D34] rounded-xl p-5 bg-[#101216]">
              <span className="text-[10px] uppercase tracking-wider block mb-1 text-[#A1A5AD]">
                Typical Latency
              </span>
              <span className="text-lg font-bold text-emerald-400">{model.latency}ms</span>
            </div>
          </div>

          <div className="border border-[#292D34] rounded-xl p-6 bg-[#101216] flex flex-col gap-3 font-mono">
            <h2 className="font-bold text-xs text-white uppercase tracking-wider border-b border-[#292D34] pb-3">
              Model Capabilities
            </h2>
            <div className="flex justify-between border-b border-[#292D34] pb-3">
              <span className="text-[#A1A5AD]">Context Window</span>
              <span className="text-white font-semibold">{model.contextLength}</span>
            </div>
            <div className="flex justify-between border-b border-[#292D34] pb-3">
              <span className="text-[#A1A5AD]">Classification</span>
              <span className="text-white font-semibold">{model.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#A1A5AD]">SLA Availability</span>
              <span className="text-emerald-400 font-semibold">{model.reliability}%</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 border border-[#292D34] rounded-xl p-6 bg-[#101216] flex flex-col gap-4">
          <h2 className="font-bold text-xs uppercase tracking-wider text-white border-b border-[#292D34] pb-3">
            Inference Endpoint
          </h2>
          <p className="text-xs text-[#A1A5AD] leading-relaxed">
            Route requests using this model identifier via <code className="text-white">POST /api/v1/chat/completions</code>.
          </p>
          <div className="p-3 bg-[#08090B] border border-[#292D34] rounded-lg font-mono text-[11px]">
            <span className="text-white font-semibold block mb-1">Model ID:</span>
            <code className="text-emerald-400 select-all">{model.id}</code>
          </div>
          <Link
            to={`/app/playground?model=${encodeURIComponent(model.id)}`}
            className="w-full py-3 bg-white hover:bg-neutral-200 text-black font-semibold rounded-lg text-xs text-center"
          >
            Test in Playground &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}

