import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart2,
  Bell,
  BellRing,
  Building2,
  CheckSquare,
  Cpu,
  CreditCard,
  FileText,
  FolderKanban,
  KeyRound,
  LineChart,
  Lock,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldAlert,
  Sliders,
  UserPlus,
  Users,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useRealtime } from '../context/RealtimeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { UserProfileMenu } from '../components/navigation/UserProfileMenu.jsx';
import { Breadcrumbs } from '../components/navigation/Breadcrumbs.jsx';
import { CommandPalette } from '../components/navigation/CommandPalette.jsx';
import { NotificationDrawer } from '../components/navigation/NotificationDrawer.jsx';

const ADMIN_MENU_ITEMS = [
  { name: 'Overview', to: '/admin', icon: ShieldAlert, end: true },
  { name: 'Workspaces & Files', to: '/admin/teams', icon: FolderKanban },
  { name: 'Employees Catalog', to: '/admin/employees', icon: Users },
  { name: 'Employee Referral', to: '/admin/referrals', icon: UserPlus },
  { name: 'Model Settings', to: '/admin/models', icon: Cpu },
  { name: 'Governance Policies', to: '/admin/policies', icon: CheckSquare },
  { name: 'Limits & Quotas', to: '/admin/limits', icon: Sliders },
  { name: 'Budget Alerts', to: '/admin/alerts', icon: BellRing },
  { name: 'Audit Logs', to: '/admin/audit-logs', icon: FileText },
  { name: 'Org API Keys', to: '/admin/api-keys', icon: KeyRound },
  { name: 'Org Insights', to: '/admin/analytics', icon: BarChart2 },
  { name: 'Cost Intelligence', to: '/admin/costs', icon: LineChart },
  { name: 'Billing & Invoices', to: '/admin/billing', icon: CreditCard },
  { name: 'Security & SSO', to: '/admin/security', icon: Lock },
  { name: 'Org Settings', to: '/admin/settings', icon: Settings }
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { unreadCount } = useRealtime();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const orgDisplayName = (user?.org || 'UniLLM').replace(/\s+Systems|\s+Corp/i, '');
  const roleDisplayName = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1).toLowerCase()
    : 'Admin';

  const handleLogout = async () => {
    await logout();
    toast.info('Logged out of admin session.');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#07080B] font-sans text-white">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#090B10] border-r border-[#1B1F2E] flex flex-col justify-between transition-transform duration-300 md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          <div className="h-16 border-b border-[#1B1F2E] px-5 flex items-center justify-between shrink-0">
            <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="UniLLM Home">
              <img src="/unillm-logo.svg" alt="UniLLM" className="h-6 w-auto" />
              <span className="text-[8px] font-mono font-bold text-[#38BDF8] bg-[#38BDF8]/10 border border-[#38BDF8]/20 px-1.5 py-0.5 rounded-full uppercase">
                ORG
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-1.5 hover:bg-[#161926] rounded-lg text-slate-400"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <Link
            to="/admin/settings"
            className="px-5 py-3 border-b border-[#1B1F2E] flex items-center gap-2 text-[10px] font-mono font-bold text-slate-400 hover:text-white hover:bg-[#121520] uppercase tracking-wider truncate shrink-0"
          >
            <Building2 className="w-4 h-4 text-purple-400 shrink-0" />
            <span className="truncate">{`${orgDisplayName} ${roleDisplayName}`.toUpperCase()}</span>
          </Link>

          <nav aria-label="Organization Admin Navigation" className="px-3 py-3 flex flex-col gap-0.5 overflow-y-auto flex-1">
            {ADMIN_MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all border-l-2 ${
                      isActive
                        ? 'bg-[#161926] text-white font-bold border-[#38BDF8]'
                        : 'text-slate-400 hover:bg-[#10121A] hover:text-white border-transparent'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#38BDF8]' : 'text-slate-400'}`} />
                      <span>{item.name}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-[#1B1F2E] flex items-center justify-between bg-[#090B10] shrink-0">
          <Link to="/admin/settings" className="flex items-center gap-2.5 max-w-[170px] group">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-[#1F2438] flex items-center justify-center font-bold text-white font-mono text-[11px] shrink-0">
              {(user?.name || 'AD')
                .split(' ')
                .filter(Boolean)
                .map((n) => n[0])
                .join('')
                .toUpperCase()
                .slice(0, 2)}
            </div>
            <div className="flex flex-col truncate">
              <span className="text-xs font-bold text-white group-hover:text-sky-400 truncate">
                {user?.name || 'Org Admin'}
              </span>
              <span className="text-[10px] font-mono text-purple-400 truncate">Org Admin</span>
            </div>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-950/30 rounded-lg transition-colors"
            title="Log Out"
            aria-label="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      <div className="flex-grow md:pl-64 flex flex-col bg-[#07080B] min-h-screen min-w-0">
        <header className="h-16 border-b border-[#1B1F2E] bg-[#0A0B0F]/90 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg hover:bg-[#161926] text-white"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 border border-[#1F2438] rounded-xl bg-[#10121A] hover:bg-[#161926] text-slate-400 text-xs font-medium w-56 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="flex-grow text-left text-[11px]">Search settings...</span>
              <kbd className="px-1.5 py-0.5 border border-[#1F2438] rounded bg-[#07080B] text-[9px] font-mono font-bold">
                ⌘K
              </kbd>
            </button>
            <Breadcrumbs />
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/app"
              className="text-[10px] font-mono font-bold px-3 py-1.5 bg-[#10121A] border border-[#1F2438] text-white rounded-lg hover:bg-[#161926] hover:border-[#38BDF8]/40 transition-colors uppercase tracking-wider"
            >
              Developer Console
            </Link>

            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              className="p-2 hover:bg-[#161926] rounded-xl text-slate-400 hover:text-white relative transition-colors"
              aria-label="Open notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute right-2 top-2 w-1.5 h-1.5 rounded-full bg-sky-400" />
              )}
            </button>

            <UserProfileMenu />
          </div>
        </header>

        <main className="flex-grow p-5 md:p-8 max-w-7xl mx-auto w-full min-w-0">
          <Outlet />
        </main>
      </div>

      <CommandPalette
        open={cmdOpen}
        onClose={(mode) => setCmdOpen((prev) => (mode === 'toggle' ? !prev : false))}
      />
      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  );
}

