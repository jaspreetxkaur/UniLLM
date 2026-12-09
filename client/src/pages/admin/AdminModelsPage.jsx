import { useEffect, useState } from 'react';
import { Cpu } from 'lucide-react';
import { gatewayService } from '../../services/gatewayService.js';
import { DataTable } from '../../components/common/DataTable.jsx';
import { ErrorBanner } from '../../components/common/States.jsx';

export default function AdminModelsPage() {
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    gatewayService
      .getModels(controller.signal)
      .then((list) => setModels(list || []))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Failed to load model catalog.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const columns = [
    {
      key: 'name',
      header: 'Model',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-emerald-400" />
          <div>
            <div className="font-semibold text-white">{row.name}</div>
            <div className="text-[11px] font-mono text-[#6E7681]">{row.id}</div>
          </div>
        </div>
      )
    },
    {
      key: 'providerLabel',
      header: 'Provider',
      render: (row) => (
        <span className="font-mono text-xs text-[#F5F5F5]">{row.providerLabel || row.provider}</span>
      )
    },
    {
      key: 'contextLength',
      header: 'Context Window',
      render: (row) => <span className="font-mono text-xs">{row.contextLength}</span>
    },
    {
      key: 'pricing',
      header: 'Pricing / 1M Tokens',
      render: (row) => (
        <span className="font-mono text-[11px] text-[#A1A5AD]">
          In: <span className="text-white">${row.inputCostPer1M}</span> · Out:{' '}
          <span className="text-emerald-400">${row.outputCostPer1M}</span>
        </span>
      )
    },
    {
      key: 'status',
      header: 'Gateway Status',
      align: 'right',
      render: (row) => (
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-mono uppercase text-emerald-400">
          {row.status || 'Active'}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
          Authorized Model Registry
        </h1>
        <p className="text-xs text-[#A1A5AD] mt-1">
          Live provider endpoints registered in <code className="text-white">server/config/models.js</code> and served via <code className="text-emerald-400">/api/v1/models</code>.
        </p>
      </div>

      <ErrorBanner message={error} />

      <DataTable
        ariaLabel="Authorized organization models"
        columns={columns}
        data={models}
        loading={loading}
        loadingText="Fetching model catalog..."
      />
    </div>
  );
}

