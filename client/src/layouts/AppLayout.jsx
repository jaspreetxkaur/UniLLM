import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  Cpu,
  CreditCard,
  Database,
  DollarSign,
  FolderKanban,
  GitBranch,
  KeyRound,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Swords,
  Terminal,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useRealtime } from '../context/RealtimeContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { WorkspaceSwitcher } from '../components/navigation/WorkspaceSwitcher.jsx';
import { UserProfileMenu } from '../components/navigation/UserProfileMenu.jsx';
import { Breadcrumbs } from '../components/navigation/Breadcrumbs.jsx';
import { CommandPalette } from '../components/navigation/CommandPalette.jsx';
import { NotificationDrawer } from '../components/navigation/NotificationDrawer.jsx';

const DEV_MENU_ITEMS = [
  { name: 'Overview', to: '/app', icon: LayoutGrid, end: true },
  { name: 'AI Playground', to: '/app/playground', icon: Terminal },
  { name: 'Model Catalog', to: '/app/models', icon: Cpu },
  { name: 'Model Arena', to: '/app/arena', icon: Swords },
  { name: 'Request Logs', to: '/app/requests', icon: Activity },
  { name: 'Analytics', to: '/app/analytics', icon: BarChart3 },
  { name: 'Costs & Budget', to: '/app/costs', icon: DollarSign },
  { name: 'Routing Policies', to: '/app/routing', icon: GitBranch },
  { name: 'Smart Cache', to: '/app/cache', icon: Database },
  { name: 'API Keys', to: '/app/api-keys', icon: KeyRound },
  { name: 'Usage & Quotas', to: '/app/usage', icon: FolderKanban },
  { name: 'Billing', to: '/app/billing', icon: CreditCard },
  { name: 'Notifications', to: '/app/notifications', icon: Bell },
  { name: 'Settings', to: '/app/settings', icon: Settings }
];

export function AppLayout() {
  const { user, isAdmin, logout } = useAuth();
  const { unreadCount } = useRealtime();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.info('Logged out successfully.');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#0B0C0D] font-sans text-[#F2EFE8]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 bg-[#0B0C0D] border-r border-[rgba(242,239,232,0.08)] flex flex-col justify-between transition-transform duration-300 md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          <div className="h-16 border-b border-[rgba(242,239,232,0.08)] px-5 flex items-center justify-between shrink-0">
            <Link to="/" className="flex items-center shrink-0" aria-label="UniLLM Home">
              <img src="/unillm-logo.svg" alt="UniLLM" className="h-6 w-auto" />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-1.5 hover:bg-[#141615] rounded-lg text-[#A6A39C] hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav aria-label="Developer Console Navigation" className="px-3 py-4 flex flex-col gap-1 overflow-y-auto flex-1">
            {DEV_MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs transition-all border-l-2 ${
                      isActive
                        ? 'bg-[#141615] text-[#F2EFE8] font-semibold border-[#42D6A4]'
                        : 'text-[#A6A39C] hover:bg-[#141615]/70 hover:text-[#F2EFE8] font-medium border-transparent'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#42D6A4]' : 'text-[#A6A39C]'}`} />
                      <span>{item.name}</span>
                    </>
                  )}
                </NavLink>
              );
            })}

            {isAdmin && (
              <>
                <div className="my-2 border-t border-[rgba(242,239,232,0.08)]" />
                <Link
                  to="/admin"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#FF7849] hover:bg-[#141615] transition-all"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Admin Portal</span>
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="p-3 border-t border-[rgba(242,239,232,0.08)] flex items-center justify-between bg-[#0B0C0D] shrink-0">
          <Link to="/app/settings" className="flex items-center gap-2.5 max-w-[170px] group">
            <div className="w-8 h-8 rounded-full bg-[#141615] border border-[rgba(242,239,232,0.12)] flex items-center justify-center font-bold text-[#F2EFE8] font-mono text-xs shrink-0">
              {(user?.name || 'U').slice(0, 1).toUpperCase()}
            </div>
            <div className="flex flex-col truncate">
              <span className="text-xs font-semibold text-[#F2EFE8] group-hover:text-white truncate">
                {user?.name || 'Developer'}
              </span>
              <span className="text-[10px] text-[#A6A39C] truncate">{user?.org || 'Personal Space'}</span>
            </div>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="p-1.5 text-[#A6A39C] hover:text-[#FF7849] hover:bg-[#141615] rounded-lg transition-colors"
            title="Log Out"
            aria-label="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-grow md:pl-60 flex flex-col min-h-screen bg-[#0B0C0D] min-w-0">
        <header className="h-16 border-b border-[rgba(242,239,232,0.08)] bg-[#0B0C0D]/90 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg hover:bg-[#141615] text-[#F2EFE8]"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            <WorkspaceSwitcher />
            <Breadcrumbs />
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 border border-[rgba(242,239,232,0.1)] rounded-xl bg-[#141615] hover:bg-[#1A1D1B] text-[#A6A39C] hover:text-[#F2EFE8] text-xs font-medium w-48 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="flex-grow text-left text-[11px]">Quick jump...</span>
              <kbd className="px-1.5 py-0.5 border border-[rgba(242,239,232,0.12)] rounded bg-[#0B0C0D] text-[9px] font-mono font-bold">
                ⌘K
              </kbd>
            </button>

            <Link
              to="/docs"
              className="hidden lg:inline-flex text-xs font-semibold text-[#A6A39C] hover:text-white transition-colors"
            >
              Docs
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 hover:bg-[#141615] rounded-xl text-[#A6A39C] hover:text-white transition-colors"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              className="p-2 hover:bg-[#141615] rounded-xl text-[#A6A39C] hover:text-white relative transition-colors"
              aria-label="Open notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute right-2 top-2 w-1.5 h-1.5 rounded-full bg-[#FF7849]" />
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

