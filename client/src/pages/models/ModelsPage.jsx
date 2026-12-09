import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutGrid, Search, Table as TableIcon } from 'lucide-react';
import { gatewayService } from '../../services/gatewayService.js';
import { ErrorBanner, LoadingSpinner } from '../../components/common/States.jsx';

export default function ModelsPage() {
  const { pathname } = useLocation();
  const isAppContext = pathname.startsWith('/app');
  const detailBase = isAppContext ? '/app/models' : '/models';

  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [providerFilter, setProviderFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    gatewayService
      .getModels(controller.signal)
      .then((list) => setModels(list))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Failed to load model catalog.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return models.filter((m) => {
      const matchProvider =
        providerFilter === 'all' || (m.provider || '').toLowerCase() === providerFilter;
      const matchQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        (m.provider || '').toLowerCase().includes(q);
      return matchProvider && matchQuery;
    });
  }, [models, providerFilter, search]);

  return (
    <div
      className={`flex flex-col gap-6 font-sans ${
        isAppContext ? '' : 'max-w-[1400px] mx-auto px-6 lg:px-12 py-12'
      }`}
    >
      <div className="flex flex-col gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#141615] border border-[rgba(242,239,232,0.14)] text-[11px] font-mono tracking-wider text-[#A6A39C] uppercase self-start">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>Universal Model Registry</span>
          <span className="text-white/20">•</span>
          <span className="text-white">{models.length} Active Endpoints</span>
        </div>
        <h1 className="font-sans font-extrabold text-3xl text-white tracking-tight">
          Frontier Model Catalog
        </h1>
        <p className="text-sm text-[#A6A39C]">
          Live gateway model catalog with per-1M token pricing, context windows, and provider adapters.
        </p>
      </div>

      <ErrorBanner message={error} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto">
          {[
            { id: 'all', label: 'All Providers' },
            { id: 'gemini', label: 'Google Gemini' },
            { id: 'openai', label: 'OpenAI' }
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setProviderFilter(pill.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all shrink-0 ${
                providerFilter === pill.id
                  ? 'bg-[#FF7849] text-[#0B0C0D]'
                  : 'bg-[#141615] text-[#A6A39C] hover:text-white border border-[rgba(242,239,232,0.14)]'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#A6A39C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search models..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#141615] border border-[rgba(242,239,232,0.14)] text-xs text-white placeholder-[#A6A39C]/60 outline-none focus:border-white/50"
            />
          </div>

          <div className="flex items-center border border-[rgba(242,239,232,0.14)] rounded-lg p-0.5 bg-[#141615] font-mono text-xs">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1 rounded-md flex items-center gap-1 ${
                viewMode === 'grid' ? 'bg-[#1A1D1B] text-white' : 'text-[#A6A39C] hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1 rounded-md flex items-center gap-1 ${
                viewMode === 'table' ? 'bg-[#1A1D1B] text-white' : 'text-[#A6A39C] hover:text-white'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              Table
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Fetching model catalog from gateway..." />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((m) => (
            <div
              key={m.id}
              className="rounded-xl bg-[#141615] border border-[rgba(242,239,232,0.14)] hover:border-white/40 p-5 flex flex-col justify-between gap-4 transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-md bg-[#1A1D1B] border border-[rgba(242,239,232,0.14)] flex items-center justify-center font-mono font-bold text-xs text-white uppercase">
                    {(m.provider || 'AI').slice(0, 2)}
                  </span>
                  <span className="text-xs font-mono text-[#A6A39C] uppercase">{m.providerLabel}</span>
                </div>

                <Link
                  to={`${detailBase}/${m.id}`}
                  className="px-3 py-1 rounded-md bg-[#1A1D1B] hover:bg-[#20242B] text-xs font-semibold text-white border border-[rgba(242,239,232,0.14)]"
                >
                  Details
                </Link>
              </div>

              <div>
                <h2 className="font-sans font-bold text-base text-white">{m.name}</h2>
                <p className="text-[11px] font-mono text-[#6B7280] mt-0.5">{m.id}</p>
                <p className="text-xs text-[#A6A39C] mt-2 leading-relaxed">{m.description}</p>
              </div>

              <div className="pt-3 border-t border-[rgba(242,239,232,0.12)] grid grid-cols-3 gap-2 font-mono text-[11px]">
                <div>
                  <span className="text-[#A6A39C] text-[10px] block">In / 1M</span>
                  <span className="text-white font-semibold">${m.inputCostPer1M}</span>
                </div>
                <div>
                  <span className="text-[#A6A39C] text-[10px] block">Out / 1M</span>
                  <span className="text-white font-semibold">${m.outputCostPer1M}</span>
                </div>
                <div>
                  <span className="text-[#A6A39C] text-[10px] block">Context</span>
                  <span className="text-emerald-400 font-semibold">{m.contextLength}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-[#292D34] bg-[#101216] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0B0C0D] border-b border-[#292D34] text-[10px] font-mono uppercase text-[#A1A5AD]">
              <tr>
                <th className="px-5 py-3.5">Model</th>
                <th className="px-5 py-3.5">Provider</th>
                <th className="px-5 py-3.5">Context</th>
                <th className="px-5 py-3.5">Input / 1M</th>
                <th className="px-5 py-3.5">Output / 1M</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#292D34] font-mono">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-[#15181D]">
                  <td className="px-5 py-3.5 font-sans font-bold text-white">{m.name}</td>
                  <td className="px-5 py-3.5 text-[#A1A5AD] uppercase">{m.providerLabel}</td>
                  <td className="px-5 py-3.5 text-emerald-400">{m.contextLength}</td>
                  <td className="px-5 py-3.5 text-white">${m.inputCostPer1M}</td>
                  <td className="px-5 py-3.5 text-white">${m.outputCostPer1M}</td>
                  <td className="px-5 py-3.5 text-right font-sans">
                    <Link
                      to={`/app/playground?model=${encodeURIComponent(m.id)}`}
                      className="text-xs font-semibold text-[#42D6A4] hover:underline"
                    >
                      Test in Playground &rarr;
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

