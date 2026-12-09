import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const LABEL_MAP = {
  app: 'Console',
  admin: 'Org Admin',
  playground: 'AI Playground',
  models: 'Models',
  arena: 'Model Arena',
  requests: 'Request Logs',
  analytics: 'Analytics',
  costs: 'Costs & Budgets',
  routing: 'Routing Policies',
  cache: 'Smart Cache',
  'api-keys': 'API Keys',
  usage: 'Usage & Quotas',
  billing: 'Billing',
  notifications: 'Notifications',
  settings: 'Settings',
  employees: 'Employees',
  referrals: 'Referrals',
  teams: 'Workspaces & Files',
  policies: 'Policies',
  limits: 'Limits & Quotas',
  alerts: 'Alerts',
  'audit-logs': 'Audit Logs',
  security: 'Security & SSO',
  docs: 'Documentation',
  'api-reference': 'API Reference'
};

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length <= 1) return null;

  return (
    <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-1.5 text-[11px] font-mono text-[#8E98B0]">
      <Link to="/" className="hover:text-white transition-colors" aria-label="Home">
        <Home className="w-3.5 h-3.5" />
      </Link>
      {segments.map((seg, idx) => {
        const href = '/' + segments.slice(0, idx + 1).join('/');
        const isLast = idx === segments.length - 1;
        const label = LABEL_MAP[seg] || (seg.length > 14 ? `${seg.slice(0, 10)}...` : seg);

        return (
          <span key={href} className="flex items-center gap-1.5">
            <ChevronRight className="w-3 h-3 text-[#56617A]" />
            {isLast ? (
              <span className="text-white font-semibold">{label}</span>
            ) : (
              <Link to={href} className="hover:text-white transition-colors">
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}

