import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, KeyRound, LayoutDashboard, LogOut, Settings, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export function UserProfileMenu() {
  const { user, isAdmin, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  const initials =
    (user.name || 'U')
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'U';

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    toast.info('Logged out successfully.');
    navigate('/login');
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full border border-[rgba(242,239,232,0.12)] bg-[#141615] hover:bg-[#1A1D1B] hover:border-[rgba(242,239,232,0.22)] transition-all text-left group"
      >
        <div className="w-7 h-7 rounded-full bg-[#1A1D1B] border border-[rgba(242,239,232,0.14)] flex items-center justify-center font-mono font-semibold text-[11px] text-[#F2EFE8] shrink-0">
          {initials}
        </div>
        <div className="hidden sm:flex flex-col items-start leading-tight">
          <span className="text-[12px] font-semibold text-[#F2EFE8] truncate max-w-[120px]">
            {user.name}
          </span>
          <span
            className={`mt-0.5 px-1.5 py-0.5 rounded-full text-[8.5px] font-mono font-semibold tracking-wider leading-none ${
              isAdmin
                ? 'bg-[#FF7849]/10 text-[#FF7849] border border-[#FF7849]/20'
                : 'bg-[#42D6A4]/10 text-[#42D6A4] border border-[#42D6A4]/20'
            }`}
          >
            {isAdmin ? 'ADMIN' : 'MEMBER'}
          </span>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-[#A6A39C] group-hover:text-white transition-colors" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 z-50 w-72 bg-[#141615] border border-[rgba(242,239,232,0.14)] rounded-xl shadow-2xl p-2.5 text-[#F2EFE8] animate-fade-in-up"
        >
          <div className="px-3.5 py-3 rounded-lg bg-[#1A1D1B] border border-[rgba(242,239,232,0.08)] mb-2">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[9px] font-mono font-bold text-[#A6A39C] uppercase tracking-widest">
                Active Identity
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-semibold uppercase ${
                  isAdmin
                    ? 'bg-[#FF7849]/10 text-[#FF7849] border border-[#FF7849]/20'
                    : 'bg-[#42D6A4]/10 text-[#42D6A4] border border-[#42D6A4]/20'
                }`}
              >
                {user.role || 'Owner'}
              </span>
            </div>
            <p className="text-[13px] font-semibold text-[#F2EFE8] truncate">{user.name}</p>
            <p className="text-[11px] text-[#A6A39C] truncate mt-0.5 font-mono">{user.email}</p>
          </div>

          <div className="flex flex-col gap-0.5 text-xs font-medium">
            <Link
              to="/app"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-[#A6A39C] hover:text-white hover:bg-[#1A1D1B] rounded-lg transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Developer Console</span>
            </Link>
            <Link
              to="/app/api-keys"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-[#A6A39C] hover:text-white hover:bg-[#1A1D1B] rounded-lg transition-colors"
            >
              <KeyRound className="w-4 h-4" />
              <span>API Keys Console</span>
            </Link>
            <Link
              to="/app/settings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-[#A6A39C] hover:text-white hover:bg-[#1A1D1B] rounded-lg transition-colors"
            >
              <Settings className="w-4 h-4" />
              <span>Account Settings</span>
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-[#FF7849] hover:bg-[#1A1D1B] rounded-lg transition-colors font-semibold"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Organization Admin Portal</span>
              </Link>
            )}
          </div>

          <div className="border-t border-[rgba(242,239,232,0.08)] my-1.5" />

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg text-xs font-semibold transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out of Session</span>
          </button>
        </div>
      )}
    </div>
  );
}

