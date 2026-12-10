import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await authService.forgotPassword({ email: email.trim() });
      if (res?.success) {
        toast.success('Recovery instructions sent. Check your inbox for the reset code.');
        navigate(`/reset-password?email=${encodeURIComponent(email.trim())}`);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to locate email address.');
      toast.error(err.message || 'Failed to locate email address.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 font-sans w-full text-left">
      <div className="flex flex-col gap-1.5">
        <span className="text-[9px] font-mono font-bold text-white uppercase tracking-widest bg-white/10 border border-white/20 px-2.5 py-0.5 rounded self-start">
          Password Recovery
        </span>
        <h2 className="font-sans font-bold text-2xl text-white tracking-tight mt-1">Reset Access</h2>
        <p className="text-xs text-[#A1A5AD]">We will generate a security recovery code for your account.</p>
      </div>

      {errorMsg && (
        <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="forgot-email" className="text-[10px] font-mono uppercase tracking-wider text-[#A1A5AD]">
            Email Address
          </label>
          <input
            id="forgot-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="sarah@cyberdyne.org"
            className="p-3.5 border border-[#292D34] rounded-xl bg-[#101216] focus:border-white/40 outline-none text-xs text-white placeholder-[#A1A5AD]/40"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 bg-white hover:bg-neutral-200 text-black font-semibold text-xs rounded-xl transition-all shadow-md mt-2 disabled:opacity-60"
        >
          {submitting ? 'GENERATING CODE...' : 'Send Recovery Code →'}
        </button>
      </form>

      <span className="text-xs text-[#A1A5AD] text-center mt-2 font-medium">
        <Link to="/login" className="text-white hover:underline">
          &larr; Back to login
        </Link>
      </span>
    </div>
  );
}

