import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { authService } from '../../services/authService.js';
import { OtpVerificationPanel } from '../../components/auth/OtpVerificationPanel.jsx';

export default function SignupPage() {
  const { verifyOtp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [orgTier, setOrgTier] = useState('individual');
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [step, setStep] = useState('form'); // 'form' | 'otp'
  const [orgContext, setOrgContext] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const ref = searchParams.get('ref');
    if (ref) setReferralCode(ref.toUpperCase());
    const oauthErr = searchParams.get('error');
    if (oauthErr) toast.error(decodeURIComponent(oauthErr));
  }, [searchParams, toast]);

  const isEmployeeMode = referralCode.trim().length > 0;

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (!/[0-9]/.test(password) || !/[a-zA-Z]/.test(password)) {
      setErrorMsg('Password must contain both letters and numbers.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.signup({
        name: name.trim(),
        email: email.trim(),
        password,
        orgName: orgTier,
        referralCode: referralCode.trim()
      });

      if (res?.success) {
        setOrgContext(res.orgContext || null);
        setStep('otp');
        toast.success('Verification code sent. Enter the 6-digit code to continue.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to create account.');
      toast.error(err.message || 'Failed to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (code) => {
    setErrorMsg('');
    const res = await verifyOtp({
      email: email.trim(),
      otp: code.trim(),
      orgContext
    });
    if (res?.success) {
      const isMember = (res.user?.role || '').toLowerCase() === 'member';
      toast.success(isMember ? 'Employee account verified!' : 'Workspace verified!');
      navigate(isMember ? '/app' : '/onboarding', { replace: true });
      return true;
    }
    return false;
  };

  const handleResend = async () => {
    await authService.resendOtp({ email: email.trim() });
    toast.success('Verification code resent. Please check your inbox.');
  };

  return (
    <div className="flex flex-col gap-6 font-sans w-full">
      <div className="flex flex-col gap-1.5 text-left">
        <span className="text-[9px] font-mono uppercase tracking-widest text-[#38BDF8]">
          {isEmployeeMode ? 'Employee Join' : 'Developer Account'}
        </span>
        <h2 className="font-sans font-bold text-2xl text-white tracking-tight">
          {isEmployeeMode ? 'Join as employee' : 'Create your account'}
        </h2>
        <p className="text-xs text-[#8E98B0]">
          {isEmployeeMode
            ? 'Use your organization referral code to join your team workspace.'
            : 'It takes less than a minute.'}
        </p>
      </div>

      {errorMsg && (
        <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {errorMsg}
        </div>
      )}

      {step === 'form' ? (
        <form onSubmit={handleSignupSubmit} className="flex flex-col gap-4 text-xs">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="signup-name" className="text-[10px] font-mono uppercase tracking-wider text-[#8E98B0]">
              Full name
            </label>
            <div className="relative">
              <input
                id="signup-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Sarah Connor"
                className="w-full p-3.5 pl-10 border border-[#1F2438] rounded-xl bg-[#10121A] focus:bg-[#161926] focus:border-[#38BDF8] outline-none text-xs text-white placeholder-[#8E98B0]/40"
              />
              <UserIcon className="w-4 h-4 text-[#8E98B0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="signup-email" className="text-[10px] font-mono uppercase tracking-wider text-[#8E98B0]">
              Email address
            </label>
            <div className="relative">
              <input
                id="signup-email"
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
            <label htmlFor="signup-password" className="text-[10px] font-mono uppercase tracking-wider text-[#8E98B0]">
              Password (8+ chars, letters & numbers)
            </label>
            <div className="relative">
              <input
                id="signup-password"
                name="password"
                type={showPwd ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full p-3.5 pl-10 pr-10 border border-[#1F2438] rounded-xl bg-[#10121A] focus:bg-[#161926] focus:border-[#38BDF8] outline-none text-xs text-white placeholder-[#8E98B0]/40"
              />
              <Lock className="w-4 h-4 text-[#8E98B0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                aria-pressed={showPwd}
                aria-label={showPwd ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E98B0] hover:text-white p-1"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="signup-confirm" className="text-[10px] font-mono uppercase tracking-wider text-[#8E98B0]">
              Confirm password
            </label>
            <div className="relative">
              <input
                id="signup-confirm"
                name="confirmPassword"
                type={showConfirm ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full p-3.5 pl-10 pr-10 border border-[#1F2438] rounded-xl bg-[#10121A] focus:bg-[#161926] focus:border-[#38BDF8] outline-none text-xs text-white placeholder-[#8E98B0]/40"
              />
              <Lock className="w-4 h-4 text-[#8E98B0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-pressed={showConfirm}
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E98B0] hover:text-white p-1"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="signup-referral" className="text-[10px] font-mono uppercase tracking-wider text-[#8E98B0]">
              Referral code <span className="text-[#8E98B0]/60 lowercase font-sans">(optional)</span>
            </label>
            <input
              id="signup-referral"
              name="referralCode"
              type="text"
              autoComplete="off"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              placeholder="EMP-XXXXXXXX"
              className="p-3.5 border border-[#1F2438] rounded-xl bg-[#10121A] focus:bg-[#161926] focus:border-[#38BDF8] outline-none font-mono font-bold text-xs text-white uppercase tracking-widest placeholder-[#8E98B0]/40"
            />
          </div>

          {!isEmployeeMode && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="signup-tier" className="text-[10px] font-mono uppercase tracking-wider text-[#8E98B0]">
                Workspace Tier
              </label>
              <select
                id="signup-tier"
                value={orgTier}
                onChange={(e) => setOrgTier(e.target.value)}
                className="p-3.5 border border-[#1F2438] rounded-xl bg-[#10121A] focus:bg-[#161926] focus:border-[#38BDF8] outline-none text-white font-medium text-xs cursor-pointer"
              >
                <option value="individual">Free Developer Sandbox</option>
                <option value="team">Team Workspace Scope</option>
                <option value="business">Enterprise Dedicated Instance</option>
              </select>
            </div>
          )}

          <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#8E98B0] pt-1">
            <input
              type="checkbox"
              defaultChecked
              required
              className="w-3.5 h-3.5 mt-0.5 rounded bg-[#10121A] border-[#1F2438] accent-[#38BDF8] cursor-pointer"
            />
            <span>
              I agree to the{' '}
              <Link to="/security" className="text-white underline hover:text-[#38BDF8]">
                Terms & Security Policy
              </Link>
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-white hover:bg-slate-200 text-[#07080B] font-semibold text-sm rounded-xl transition-all shadow-md mt-2 disabled:opacity-60"
          >
            {submitting ? 'DEPLOYING WORKSPACE...' : 'Create Account →'}
          </button>
        </form>
      ) : (
        <OtpVerificationPanel
          email={email}
          onVerify={handleVerifyOtp}
          onResend={handleResend}
          onBack={() => {
            setStep('form');
            setErrorMsg('');
          }}
          backLabel="Change email"
          submitLabel="Verify Security Code"
          description="Enter the 6-digit verification code sent to"
        />
      )}

      {step === 'form' && (
        <>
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
              Google
            </a>
            <a
              href="/api/auth/oauth/github"
              className="flex items-center justify-center gap-2.5 py-3 border border-[#1F2438] rounded-xl hover:bg-[#161926] hover:border-[#38BDF8]/40 transition-all bg-[#10121A] text-white"
            >
              GitHub
            </a>
          </div>
        </>
      )}

      <span className="text-xs text-[#8E98B0] text-center mt-1">
        Already have an account?{' '}
        <Link to="/login" className="text-white font-medium hover:text-[#38BDF8] underline">
          Sign in
        </Link>
      </span>
    </div>
  );
}

