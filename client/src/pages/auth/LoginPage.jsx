import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { authService } from '../../services/authService.js';
import { extractErrorMessage } from '../../services/api.js';

export default function LoginPage() {
  const { login, verifyOtp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [step, setStep] = useState('credentials'); // 'credentials' | 'otp'
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const redirectTo = searchParams.get('redirect') || '/app';

  useEffect(() => {
    const oauthErr = searchParams.get('error');
    if (oauthErr) {
      toast.error(decodeURIComponent(oauthErr));
      setErrorMsg(decodeURIComponent(oauthErr));
      const next = new URLSearchParams(searchParams);
      next.delete('error');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams, toast]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await login({ email: email.trim(), password });
      if (res?.success) {
        toast.success(`Welcome back, ${res.user?.name || 'Developer'}`);
        navigate(redirectTo.startsWith('/') && redirectTo !== '/login' ? redirectTo : '/app', {
          replace: true
        });
      }
    } catch (err) {
      if (err.data?.requireOtp) {
        setStep('otp');
        if (err.data?.otp) {
          setDevOtp(err.data.otp);
          toast.info(`Account pending verification. Code: ${err.data.otp}`);
        } else {
          toast.info('Account pending verification. Please enter your OTP.');
        }
      } else {
        const msg = extractErrorMessage(err.data, err.message || 'Check your credentials.');
        setErrorMsg(msg);
        toast.error(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await verifyOtp({ email: email.trim(), otp: otp.trim() });
      if (res?.success) {
        toast.success('Account verified and active!');
        navigate(redirectTo.startsWith('/') && redirectTo !== '/login' ? redirectTo : '/app', {
          replace: true
        });
      }
    } catch (err) {
      const msg = extractErrorMessage(err.data, err.message || 'Invalid verification code.');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const res = await authService.resendOtp({ email: email.trim() });
      if (res?.otp) {
        setDevOtp(res.otp);
        toast.success(`New OTP generated: ${res.otp}`);
      } else {
        toast.success('New verification code generated.');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to resend code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 font-sans w-full">
      <div className="flex flex-col gap-1.5 text-left">
        <h2 className="font-sans font-bold text-2xl text-white tracking-tight">Welcome back</h2>
        <p className="text-xs text-[#8E98B0]">Sign in to your UniLLM account</p>
      </div>

      {errorMsg && (
        <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {errorMsg}
        </div>
      )}

      {devOtp && (
        <div className="p-3.5 bg-[#10121A] border border-[#38BDF8]/40 rounded-xl text-xs text-white font-medium">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-pulse" />
            <span className="font-bold uppercase tracking-wider text-[9px] text-[#38BDF8]">
              Development Mode OTP
            </span>
          </div>
          <div className="mt-1 text-[#8E98B0]">
            Use verification code{' '}
            <strong className="font-mono text-white bg-[#161926] border border-[#1F2438] px-1.5 py-0.5 rounded text-sm tracking-widest">
              {devOtp}
            </strong>
          </div>
        </div>
      )}

      {step === 'credentials' ? (
        <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4 text-xs">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-email" className="text-[10px] font-mono uppercase tracking-wider text-[#8E98B0]">
              Email address
            </label>
            <div className="relative">
              <input
                id="login-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full p-3.5 pl-10 border border-[#1F2438] rounded-xl bg-[#10121A] focus:bg-[#161926] focus:border-[#38BDF8] outline-none text-xs text-white placeholder-[#8E98B0]/40"
              />
              <Mail className="w-4 h-4 text-[#8E98B0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-password" className="text-[10px] font-mono uppercase tracking-wider text-[#8E98B0]">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full p-3.5 pl-10 pr-10 border border-[#1F2438] rounded-xl bg-[#10121A] focus:bg-[#161926] focus:border-[#38BDF8] outline-none text-xs text-white placeholder-[#8E98B0]/40"
              />
              <Lock className="w-4 h-4 text-[#8E98B0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E98B0] hover:text-white p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-0.5">
            <label className="flex items-center gap-2 cursor-pointer text-[#8E98B0] hover:text-white">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-3.5 h-3.5 rounded bg-[#10121A] border-[#1F2438] accent-[#38BDF8] cursor-pointer"
              />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" className="text-xs text-[#8E98B0] hover:text-[#38BDF8] transition-colors">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-white hover:bg-slate-200 text-[#07080B] font-semibold text-sm rounded-xl transition-all shadow-md mt-2 flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            {submitting ? 'VERIFYING...' : 'Sign In →'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleOtpSubmit} className="flex flex-col gap-5 text-xs">
          <p className="text-xs text-[#8E98B0] leading-relaxed text-center bg-[#10121A] p-3.5 border border-[#1F2438] rounded-xl">
            Your account is pending verification. Enter the 6-digit code for{' '}
            <span className="font-bold text-white font-mono">{email}</span>
          </p>

          <div className="flex flex-col gap-1.5 items-center">
            <label htmlFor="login-otp" className="text-[10px] font-mono uppercase tracking-wider text-[#8E98B0]">
              6-Digit Verification Code
            </label>
            <input
              id="login-otp"
              name="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="w-44 tracking-[0.5em] text-center p-3 border border-[#1F2438] rounded-xl bg-[#10121A] focus:bg-[#161926] focus:border-[#38BDF8] outline-none font-mono font-bold text-lg text-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-white hover:bg-slate-200 text-[#07080B] font-bold text-sm rounded-xl transition-all shadow-md disabled:opacity-60"
          >
            {submitting ? 'VERIFYING...' : 'Verify & Activate Account'}
          </button>

          <div className="flex justify-between items-center text-xs pt-2">
            <button
              type="button"
              onClick={() => {
                setStep('credentials');
                setDevOtp('');
              }}
              className="text-[#8E98B0] hover:text-white font-medium"
            >
              &larr; Return to Login
            </button>
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="text-[#38BDF8] hover:underline font-medium"
            >
              {resending ? 'Resending...' : 'Resend Code'}
            </button>
          </div>
        </form>
      )}

      <div className="relative flex py-1 items-center text-[10px] text-[#8E98B0] font-mono uppercase tracking-wider">
        <div className="flex-grow border-t border-[#1F2438]" />
        <span className="flex-shrink mx-4">Or continue with</span>
        <div className="flex-grow border-t border-[#1F2438]" />
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <a
          href="/api/auth/oauth/google"
          className="flex items-center justify-center gap-2.5 py-3 border border-[#1F2438] rounded-xl hover:bg-[#161926] hover:border-[#38BDF8]/40 transition-all bg-[#10121A] text-white"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          <span>Google</span>
        </a>
        <a
          href="/api/auth/oauth/github"
          className="flex items-center justify-center gap-2.5 py-3 border border-[#1F2438] rounded-xl hover:bg-[#161926] hover:border-[#38BDF8]/40 transition-all bg-[#10121A] text-white"
        >
          <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
            />
          </svg>
          <span>GitHub</span>
        </a>
      </div>

      <span className="text-xs text-[#8E98B0] text-center mt-1">
        Don&apos;t have an account?{' '}
        <Link to="/signup" className="text-white font-medium hover:text-[#38BDF8] underline">
          Create one
        </Link>
      </span>
    </div>
  );
}

