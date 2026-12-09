import { Link, Outlet, useLocation } from 'react-router-dom';

export function AuthLayout() {
  const { pathname } = useLocation();
  const isSignup = pathname.includes('signup');

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#07080B] font-sans text-white">
      {/* Left Branding Pane */}
      <div className="hidden md:flex md:w-5/12 bg-[#090B10] text-white p-12 lg:p-16 flex-col justify-between relative overflow-hidden border-r border-[#1F2438] crescent-light-bg min-h-screen">
        <Link to="/" className="flex items-center z-10 self-start group shrink-0" aria-label="UniLLM Home">
          <img
            src="/unillm-logo.svg"
            alt="UniLLM"
            className="h-8 w-auto transition-transform group-hover:scale-[1.02]"
          />
        </Link>

        <div className="flex flex-col gap-6 z-10 my-auto max-w-sm">
          <h1 className="font-display font-black text-4xl lg:text-5xl leading-[1.1] text-white">
            {isSignup ? (
              <>
                Start building
                <br />
                today.
              </>
            ) : (
              <>
                One account.
                <br />
                Infinite possibilities.
              </>
            )}
          </h1>
          <p className="text-xs text-slate-400 leading-relaxed font-medium">
            {isSignup
              ? 'Get access to frontier AI models, intelligent routing, semantic caching, and enterprise controls.'
              : "Access the world's best AI models through a single, unified API gateway."}
          </p>

          <div className="flex flex-col gap-3 pt-2 text-xs font-semibold text-slate-300">
            <div className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              <span>Unified API across Gemini & OpenAI models</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              <span>Intelligent latency routing and failover</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              <span>Enterprise grade security and telemetry</span>
            </div>
          </div>
        </div>

        <div className="text-[11px] text-slate-500 font-medium z-10">
          &copy; 2026 UniLLM Inc. Global AI Gateway.
        </div>
      </div>

      {/* Right Auth Stage */}
      <div className="flex-grow flex flex-col items-center justify-center p-6 sm:p-12 md:p-16 md:w-7/12 bg-[#07080B] min-h-screen relative overflow-hidden">
        <div className="auth-ambient-glow" aria-hidden="true" />

        <Link to="/" className="md:hidden flex items-center mb-8 relative z-10 shrink-0" aria-label="UniLLM Home">
          <img src="/unillm-logo.svg" alt="UniLLM" className="h-8 w-auto" />
        </Link>

        <div className="w-full max-w-md auth-card-container rounded-2xl p-8 sm:p-10 animate-fade-in-up relative z-10">
          <div className="flex items-center bg-[#07080B] p-1 border border-[#1F2438] rounded-xl mb-6 text-xs font-bold">
            <Link
              to="/login"
              className={`flex-1 py-2 text-center rounded-lg transition-all ${
                !isSignup ? 'bg-[#161926] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className={`flex-1 py-2 text-center rounded-lg transition-all ${
                isSignup ? 'bg-[#161926] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Create Account
            </Link>
          </div>

          <Outlet />
        </div>
      </div>
    </div>
  );
}

