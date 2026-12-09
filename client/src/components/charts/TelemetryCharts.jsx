import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

export function LatencyAreaChart({ values = [], labels = [], height = 200 }) {
  const data = (values.length ? values : [0, 0, 0, 0, 0, 0, 0]).map((v, idx) => ({
    label: labels[idx] || `T-${values.length - idx}`,
    latency: Number(v || 0)
  }));

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="unillmLatencyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#42D6A4" stopOpacity={0.32} />
              <stop offset="95%" stopColor="#42D6A4" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(242, 239, 232, 0.07)" />
          <XAxis
            dataKey="label"
            stroke="#6B7280"
            tick={{ fill: '#A6A39C', fontSize: 10, fontFamily: 'Geist Mono, monospace' }}
          />
          <YAxis
            stroke="#6B7280"
            tick={{ fill: '#A6A39C', fontSize: 10, fontFamily: 'Geist Mono, monospace' }}
            unit="ms"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#101216',
              borderColor: '#292D34',
              borderRadius: '10px',
              fontSize: '12px',
              color: '#F5F5F5'
            }}
            formatter={(val) => [`${val} ms`, 'Latency']}
          />
          <Area
            type="monotone"
            dataKey="latency"
            stroke="#42D6A4"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#unillmLatencyGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

const DEFAULT_COLORS = ['#42D6A4', '#FF7849', '#38BDF8', '#A78BFA', '#F59E0B'];

export function ProviderSpendDonut({ data = [], height = 200 }) {
  const normalized = (data || []).filter((d) => Number(d.value) > 0 || Number(d.requests) > 0);
  const chartData =
    normalized.length > 0
      ? normalized.map((d, idx) => ({
          name: d.name,
          value: Number(d.value) > 0 ? Number(d.value) : Number(d.requests || 1),
          requests: d.requests || 0,
          rawCost: Number(d.value || 0),
          color: d.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length]
        }))
      : [{ name: 'No Traffic Yet', value: 1, requests: 0, rawCost: 0, color: '#292D34' }];

  const total = chartData.reduce((acc, item) => acc + item.value, 0) || 1;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 w-full" style={{ minHeight: height }}>
      <div className="w-40 h-40 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={42}
              outerRadius={64}
              paddingAngle={2}
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell key={`${entry.name}-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#101216',
                borderColor: '#292D34',
                borderRadius: '10px',
                fontSize: '12px',
                color: '#F5F5F5'
              }}
              formatter={(value, name, props) => {
                const cost = props?.payload?.rawCost ?? 0;
                const reqs = props?.payload?.requests ?? 0;
                return [`$${Number(cost).toFixed(5)} (${reqs} reqs)`, name];
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-col gap-2 min-w-0 flex-1 w-full">
        {chartData.map((item, idx) => {
          const pct = normalized.length > 0 ? Math.round((item.value / total) * 100) : 0;
          return (
            <div key={`${item.name}-${idx}`} className="flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-[#F2EFE8] truncate font-sans">{item.name}</span>
              </div>
              <span className="text-[#A6A39C] pl-2">{pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

