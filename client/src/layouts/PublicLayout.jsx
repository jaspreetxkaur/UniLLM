import { useEffect, useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const NAV_LINKS = [
  { label: 'DevPass', to: '/developers' },
  { label: 'Lounge', to: '/blog' },
  { label: 'Models', to: '/models' },
  { label: 'Products', to: '/product' },
  { label: 'Resources', to: '/solutions' },
  { label: 'AI', to: '/app/playground' },
  { label: 'Docs', to: '/docs' },
  { label: 'Pricing', to: '/pricing' }
];

export function PublicNavbar() {
  const { isAuthenticated, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 15);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    setDrawerOpen(false);
    await logout();
    toast.info('Logged out successfully.');
    navigate('/login');
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 backdrop-blur-md border-b px-4 sm:px-6 lg:px-8 ${
          scrolled
            ? 'bg-[#07080B]/95 py-2.5 shadow-lg border-[#1F2438]'
            : 'bg-[#07080B]/85 py-3.5 border-[#1F2438]/80'
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-10">
            <Link to="/" className="group flex items-center shrink-0" aria-label="UniLLM Home">
              <img
                src="/unillm-logo.svg"
                alt="UniLLM"
                className="h-7 w-auto transition-transform group-hover:scale-[1.02]"
              />
            </Link>

            <div className="hidden lg:flex items-center gap-6">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="text-xs font-semibold text-slate-300 hover:text-white transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/api-reference"
              className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#1F2438] bg-[#10121A] text-slate-400 hover:text-white hover:border-slate-500 transition-colors"
              title="API Reference"
              aria-label="API Reference"
            >
              <Search className="w-3.5 h-3.5" />
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to="/app"
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 border border-[#1F2438] bg-[#10121A] hover:bg-[#161926] text-white font-semibold rounded-full text-xs transition-all"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                  Console
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 border border-[#1F2438] bg-[#10121A] hover:bg-red-950/40 hover:text-red-400 hover:border-red-800 text-slate-400 font-semibold rounded-full text-xs transition-all"
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-slate-300 hover:text-white font-semibold text-xs transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-full text-xs font-bold text-black bg-white hover:bg-slate-100 transition-all shadow-md shadow-white/10"
                >
                  Get Started &rarr;
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden relative w-9 h-9 flex items-center justify-center rounded-xl border border-[#1F2438] bg-[#10121A] text-slate-300 hover:text-white transition-all"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-md flex justify-end"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full w-[86%] max-w-sm bg-[#0D0E15] border-l border-[#1F2438] shadow-2xl p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-2">
                  <span className="text-sky-400 font-extrabold text-lg">✦</span>
                  <span className="font-sans font-bold text-lg text-white">UniLLM</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="w-9 h-9 flex items-center justify-center rounded-xl border border-[#1F2438] bg-[#161926] hover:bg-[#1E2235] text-slate-400 hover:text-white transition-all"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className="group flex items-center justify-between py-3 border-b border-[#1F2438]/60 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
                  >
                    <span>{item.label}</span>
                    <span className="text-slate-500 group-hover:text-sky-400">&rarr;</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/app"
                    onClick={() => setDrawerOpen(false)}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-white text-black font-bold rounded-full text-xs"
                  >
                    Open Console &rarr;
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-center py-3 border border-red-900/60 bg-red-950/20 text-red-400 font-semibold rounded-full hover:bg-red-950/40 transition-colors text-xs"
                  >
                    Log Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setDrawerOpen(false)}
                    className="w-full text-center py-3 border border-[#1F2438] text-slate-300 hover:text-white font-semibold rounded-full hover:bg-[#161926] transition-colors text-xs"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setDrawerOpen(false)}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-white text-black font-bold rounded-full text-xs shadow-md"
                  >
                    Get Started &rarr;
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#08090B] text-[#F5F5F5]">
      <PublicNavbar />
      <main className="flex-grow pt-16 min-h-screen">
        <Outlet />
      </main>
      <footer className="bg-[#07080B] border-t border-[#1F2438] py-10 px-6 lg:px-12 mt-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8 mb-8">
          <div className="col-span-2 flex flex-col gap-3.5">
            <Link to="/" className="flex items-center shrink-0" aria-label="UniLLM Home">
              <img src="/unillm-logo.svg" alt="UniLLM" className="h-7 w-auto" />
            </Link>
            <p className="text-[10px] font-mono font-bold text-sky-400/90 tracking-widest uppercase">
              ONE API. EVERY AI MODEL. COMPLETE CONTROL.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm font-medium">
              Access, route and manage leading AI models through a single, intelligent API — built for developers, teams and enterprises.
            </p>
          </div>

          <div>
            <span className="text-[11px] font-bold text-white uppercase tracking-wider mb-3.5 block">
              Product
            </span>
            <div className="flex flex-col gap-2.5 text-xs text-slate-400 font-medium">
              <Link to="/product" className="hover:text-white transition-colors">Platform Overview</Link>
              <Link to="/models" className="hover:text-white transition-colors">Model Marketplace</Link>
              <Link to="/app/playground" className="hover:text-white transition-colors">Gateway Playground</Link>
              <Link to="/pricing" className="hover:text-white transition-colors">Pricing Matrix</Link>
            </div>
          </div>

          <div>
            <span className="text-[11px] font-bold text-white uppercase tracking-wider mb-3.5 block">
              Developers
            </span>
            <div className="flex flex-col gap-2.5 text-xs text-slate-400 font-medium">
              <Link to="/docs" className="hover:text-white transition-colors">Documentation</Link>
              <Link to="/api-reference" className="hover:text-white transition-colors">API Reference</Link>
              <Link to="/developers" className="hover:text-white transition-colors">SDK Libraries</Link>
              <Link to="/status" className="hover:text-white transition-colors">System Uptime</Link>
            </div>
          </div>

          <div>
            <span className="text-[11px] font-bold text-white uppercase tracking-wider mb-3.5 block">
              Enterprise
            </span>
            <div className="flex flex-col gap-2.5 text-xs text-slate-400 font-medium">
              <Link to="/enterprise" className="hover:text-white transition-colors">Enterprise Control</Link>
              <Link to="/solutions" className="hover:text-white transition-colors">Solutions</Link>
              <Link to="/talk-to-sales" className="hover:text-white transition-colors">Talk to Sales</Link>
              <Link to="/security" className="hover:text-white transition-colors">Security Audit</Link>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 border-t border-[#1F2438] flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500 font-medium">
          <span>&copy; 2026 UniLLM Inc. All rights reserved.</span>
          <div className="flex items-center gap-6">
            <span className="inline-flex items-center gap-1.5 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Operational &bull; 99.9% Uptime
            </span>
            <Link to="/security" className="hover:text-white transition-colors">Privacy</Link>
            <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

