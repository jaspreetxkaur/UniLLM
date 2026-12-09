import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';
import { PublicNavbar } from './PublicLayout.jsx';

export function DocsLayout() {
  const { pathname } = useLocation();
  const [filter, setFilter] = useState('');

  const groups = [
    {
      title: 'Getting Started',
      items: [
        { label: 'Quickstart', to: '/docs#quickstart' },
        { label: 'Authentication', to: '/docs#authentication' },
        { label: 'Making Requests', to: '/docs#making-requests' },
        { label: 'Response Format', to: '/docs#response-format' }
      ]
    },
    {
      title: 'Core Gateway',
      items: [
        { label: 'API Reference', to: '/api-reference', badge: 'v1' },
        { label: 'Model Catalog', to: '/models', badge: 'Live' },
        { label: 'Rate Limits & Quotas', to: '/docs#rate-limits' },
        { label: 'Error Handling', to: '/docs#errors' }
      ]
    },
    {
      title: 'Resources',
      items: [
        { label: 'SDK Libraries', to: '/developers' },
        { label: 'Model Playground', to: '/app/playground' },
        { label: 'API Keys', to: '/app/api-keys' }
      ]
    }
  ];

  const q = filter.trim().toLowerCase();

  return (
    <div className="min-h-screen bg-[#0B0C0D] text-[#F2EFE8] font-sans">
      <PublicNavbar />

      <div className="pt-16 max-w-[1440px] mx-auto flex">
        <aside className="hidden lg:flex w-64 shrink-0 border-r border-[rgba(242,239,232,0.1)] bg-[#0B0C0D] px-4 py-8 sticky top-16 h-[calc(100vh-64px)] flex-col justify-between overflow-y-auto">
          <div className="flex flex-col gap-6">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#A6A39C] absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="search"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Filter docs..."
                className="w-full bg-[#141615] border border-[rgba(242,239,232,0.12)] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#F2EFE8] placeholder-[#A6A39C]/60 outline-none focus:border-[#42D6A4]"
              />
            </div>

            <nav className="flex flex-col gap-5 text-xs" aria-label="Documentation navigation">
              {groups.map((grp) => {
                const visible = grp.items.filter(
                  (i) => !q || i.label.toLowerCase().includes(q)
                );
                if (visible.length === 0) return null;
                return (
                  <div key={grp.title} className="flex flex-col gap-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#A6A39C] px-2 mb-0.5">
                      {grp.title}
                    </span>
                    {visible.map((item) => {
                      const isActive = pathname === item.to;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg font-medium transition-colors border-l-2 ${
                            isActive
                              ? 'bg-[#141615] text-[#F2EFE8] border-[#42D6A4]'
                              : 'border-transparent text-[#A6A39C] hover:text-white hover:bg-[#141615]/60'
                          }`}
                        >
                          <span>{item.label}</span>
                          {item.badge && (
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#42D6A4]/10 text-[#42D6A4]">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-[rgba(242,239,232,0.1)] flex items-center justify-between text-[11px] font-mono text-[#A6A39C]">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#42D6A4]" />
              API v1 Active
            </span>
            <span>0.8ms hop</span>
          </div>
        </aside>

        <main className="flex-grow min-w-0 px-6 sm:px-12 py-10 max-w-[960px]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

