import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { authService } from '../../services/authService.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function ResetPasswordPage() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        password
      });
      if (res?.success) {
        toast.success('Password updated successfully! You can now sign in.');
        navigate('/login', { replace: true });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to reset password.');
      toast.error(err.message || 'Failed to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 font-sans w-full text-left">
      <div className="flex flex-col gap-1.5">
        <span className="text-[9px] font-mono font-bold text-white uppercase tracking-widest bg-white/10 border border-white/20 px-2.5 py-0.5 rounded self-start">
          Credentials Config
        </span>
        <h2 className="font-sans font-bold text-2xl text-white tracking-tight mt-1">Set Password</h2>
        <p className="text-xs text-[#A1A5AD]">Enter your recovery verification code and set a new password.</p>
      </div>

      {errorMsg && (
        <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="reset-email" className="text-[10px] font-mono uppercase tracking-wider text-[#A1A5AD]">
            Email Address
          </label>
          <input
            id="reset-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="sarah@cyberdyne.org"
            className="p-3.5 border border-[#292D34] rounded-xl bg-[#101216] focus:border-white/40 outline-none text-xs text-white"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="reset-otp" className="text-[10px] font-mono uppercase tracking-wider text-[#A1A5AD]">
            6-Digit Recovery Code
          </label>
          <input
            id="reset-otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            className="p-3.5 border border-[#292D34] rounded-xl bg-[#101216] focus:border-white/40 outline-none font-mono font-bold text-sm tracking-widest text-white text-center"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="reset-pass" className="text-[10px] font-mono uppercase tracking-wider text-[#A1A5AD]">
            New Secure Password
          </label>
          <div className="relative">
            <input
              id="reset-pass"
              type={showPwd ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full p-3.5 pr-10 border border-[#292D34] rounded-xl bg-[#101216] focus:border-white/40 outline-none text-xs text-white"
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              aria-pressed={showPwd}
              aria-label={showPwd ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A5AD] hover:text-white p-1"
            >
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 bg-white hover:bg-neutral-200 text-black font-semibold text-xs rounded-xl transition-all shadow-md mt-2 disabled:opacity-60"
        >
          {submitting ? 'SAVING CREDENTIALS...' : 'Save New Credentials →'}
        </button>
      </form>

      <span className="text-xs text-[#A1A5AD] text-center mt-2 font-medium">
        <Link to="/login" className="text-white hover:underline">
          &larr; Return to Login
        </Link>
      </span>
    </div>
  );
}

