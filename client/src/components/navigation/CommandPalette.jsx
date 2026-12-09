import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const BASE_COMMANDS = [
  { name: 'Developer Overview', path: '/app', keywords: 'dashboard overview metrics' },
  { name: 'AI Studio Playground', path: '/app/playground', keywords: 'playground terminal chat prompt stream' },
  { name: 'Model Catalog', path: '/app/models', keywords: 'models marketplace gemini gpt openai' },
  { name: 'Model Arena Battle', path: '/app/arena', keywords: 'arena compare benchmark' },
  { name: 'Request Trace Logs', path: '/app/requests', keywords: 'requests traces logs observability' },
  { name: 'Dynamic Routing Rules', path: '/app/routing', keywords: 'routing fallback rules policies' },
  { name: 'Smart Cache Metrics', path: '/app/cache', keywords: 'cache latency semantic purge' },
  { name: 'API Keys Console', path: '/app/api-keys', keywords: 'api keys tokens secret' },
  { name: 'Usage & Quotas', path: '/app/usage', keywords: 'usage limits tokens' },
  { name: 'Cost Dashboard', path: '/app/costs', keywords: 'costs spend budget' },
  { name: 'Account Settings', path: '/app/settings', keywords: 'settings profile account' },
  { name: 'Documentation & API Reference', path: '/docs', keywords: 'docs api reference sdk' }
];

const ADMIN_COMMANDS = [
  { name: 'Admin: Organization Overview', path: '/admin', keywords: 'admin org overview command center' },
  { name: 'Admin: Employees & Invitations', path: '/admin/employees', keywords: 'admin members employees invite' },
  { name: 'Admin: Workspaces & Knowledge Base', path: '/admin/teams', keywords: 'admin workspaces teams files documents' },
  { name: 'Admin: Employee Referral Code', path: '/admin/referrals', keywords: 'admin referral code invite link' },
  { name: 'Admin: Governance Policies', path: '/admin/policies', keywords: 'admin policies routing' },
  { name: 'Admin: Budget Limits & Quotas', path: '/admin/limits', keywords: 'admin budget limits quotas' },
  { name: 'Admin: Audit Logs', path: '/admin/audit-logs', keywords: 'admin audit logs security' },
  { name: 'Admin: Organization API Keys', path: '/admin/api-keys', keywords: 'admin master keys' }
];

export function CommandPalette({ open, onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const commands = useMemo(
    () => (isAdmin ? [...BASE_COMMANDS, ...ADMIN_COMMANDS] : BASE_COMMANDS),
    [isAdmin]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) => c.name.toLowerCase().includes(q) || c.keywords.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
        else onClose('toggle');
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#07080B]/80 backdrop-blur-sm flex items-start justify-center pt-[14vh] px-4"
      onClick={onClose}
      role="dialog"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-xl bg-[#10121A] border border-[#1F2438] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[55vh] text-white animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-14 border-b border-[#1F2438] px-4 flex items-center gap-3 bg-[#0D0E15]">
          <Search className="w-4 h-4 text-[#8E98B0] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to playground, models, routing, workspaces..."
            className="flex-grow bg-transparent border-0 outline-none text-xs font-medium text-white placeholder-[#8E98B0]/60"
          />
          <kbd className="text-[9px] text-[#8E98B0] px-1.5 py-0.5 border border-[#1F2438] rounded bg-[#161926] font-mono uppercase">
            Esc
          </kbd>
        </div>

        <div className="flex-grow overflow-y-auto p-2 text-xs flex flex-col gap-0.5">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-[#8E98B0]">No matching routes found.</div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => {
                  navigate(item.path);
                  onClose();
                }}
                className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-[#161926] text-[#F5F5F5] flex items-center justify-between transition-colors"
              >
                <span className="font-semibold">{item.name}</span>
                <span className="text-[10px] font-mono text-[#8E98B0]">{item.path}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

