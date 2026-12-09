import { EmptyState, LoadingSpinner } from './States.jsx';

export function DataTable({
  ariaLabel,
  columns,
  data = [],
  loading = false,
  loadingText = 'Loading records...',
  emptyTitle = 'No records found',
  emptyDescription = '',
  emptyAction = null,
  onRowClick = null,
  keyField = 'id'
}) {
  if (loading) {
    return (
      <div className="rounded-xl border border-[#292D34] bg-[#101216]">
        <LoadingSpinner label={loadingText} />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="rounded-xl border border-[#292D34] bg-[#101216]">
        <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
      </div>
    );
  }

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={ariaLabel}
      className="rounded-xl border border-[#292D34] bg-[#101216] overflow-x-auto focus-visible:outline-2 focus-visible:outline-emerald-400"
    >
      <table className="w-full text-left border-collapse text-xs">
        <thead className="sticky top-0 z-10 bg-[#0B0C0D] border-b border-[#292D34] text-[10px] font-mono uppercase text-[#A1A5AD] tracking-wider">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={`px-5 py-3.5 font-semibold whitespace-nowrap ${col.align === 'right' ? 'text-right' : ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#292D34]/70 text-[#F5F5F5]">
          {data.map((row, idx) => (
            <tr
              key={row[keyField] || idx}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`transition-colors ${
                onRowClick ? 'hover:bg-[#15181D] cursor-pointer' : 'hover:bg-[#15181D]/50'
              }`}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-5 py-3.5 ${col.align === 'right' ? 'text-right' : ''} ${col.className || ''}`}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

