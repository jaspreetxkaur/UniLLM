import { useEffect, useId, useRef, useState } from 'react';
import { CheckCircle2, Loader2, MailCheck, RefreshCw, ShieldCheck } from 'lucide-react';

const OTP_LENGTH = 6;

export function maskEmail(rawEmail = '') {
  const trimmed = String(rawEmail).trim();
  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 0) return trimmed;

  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  const visiblePrefix = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
  const maskedCount = Math.max(2, local.length - visiblePrefix.length);
  return `${visiblePrefix}${'•'.repeat(maskedCount)}@${domain}`;
}

export function OtpVerificationPanel({
  email,
  onVerify,
  onResend,
  onBack,
  backLabel = 'Change email',
  submitLabel = 'Verify Code',
  description = 'Enter the 6-digit security code sent to your inbox.',
  initialCooldownSeconds = 30
}) {
  const hintId = useId();
  const inputRefs = useRef([]);

  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(''));
  const [status, setStatus] = useState('idle'); // 'idle' | 'verifying' | 'success'
  const [errorMsg, setErrorMsg] = useState('');
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(initialCooldownSeconds);

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 30);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const interval = setInterval(() => {
      setCooldown((sec) => (sec > 1 ? sec - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldown]);

  const code = digits.join('');
  const isComplete = code.length === OTP_LENGTH;
  const masked = maskEmail(email);

  const focusBox = (index) => {
    const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, index));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select();
  };

  const applyDigitsFromIndex = (startIndex, rawText) => {
    const cleaned = rawText.replace(/\D/g, '');
    if (!cleaned) return;

    const next = [...digits];
    if (cleaned.length >= OTP_LENGTH) {
      for (let i = 0; i < OTP_LENGTH; i += 1) {
        next[i] = cleaned[i] || '';
      }
      setDigits(next);
      setErrorMsg('');
      focusBox(OTP_LENGTH - 1);
      return;
    }

    let cursor = startIndex;
    for (let i = 0; i < cleaned.length && cursor < OTP_LENGTH; i += 1) {
      next[cursor] = cleaned[i];
      cursor += 1;
    }
    setDigits(next);
    setErrorMsg('');
    focusBox(Math.min(cursor, OTP_LENGTH - 1));
  };

  const handleInputChange = (index, e) => {
    if (status === 'verifying' || status === 'success') return;
    const raw = e.target.value;

    if (!raw) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    const numeric = raw.replace(/\D/g, '');
    if (!numeric) return;

    if (numeric.length > 1) {
      applyDigitsFromIndex(index === 0 ? 0 : index, numeric);
      return;
    }

    const next = [...digits];
    next[index] = numeric;
    setDigits(next);
    setErrorMsg('');

    if (index < OTP_LENGTH - 1) {
      focusBox(index + 1);
    }
  };

  const handleKeyDown = (index, e) => {
    if (status === 'verifying' || status === 'success') return;

    if (e.key === 'Backspace') {
      if (digits[index]) {
        e.preventDefault();
        const next = [...digits];
        next[index] = '';
        setDigits(next);
        return;
      }
      if (index > 0) {
        e.preventDefault();
        const next = [...digits];
        next[index - 1] = '';
        setDigits(next);
        focusBox(index - 1);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      focusBox(index - 1);
    } else if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      e.preventDefault();
      focusBox(index + 1);
    }
  };

  const handlePaste = (index, e) => {
    e.preventDefault();
    if (status === 'verifying' || status === 'success') return;
    const pasted = e.clipboardData?.getData('text') || '';
    const cleaned = pasted.replace(/\D/g, '');
    if (!cleaned) return;
    applyDigitsFromIndex(cleaned.length >= OTP_LENGTH ? 0 : index, cleaned);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isComplete || status === 'verifying' || status === 'success') return;

    setErrorMsg('');
    setStatus('verifying');
    try {
      const ok = await onVerify(code);
      if (ok !== false) {
        setStatus('success');
      } else {
        setStatus('idle');
      }
    } catch (err) {
      setStatus('idle');
      setErrorMsg(err?.message || 'Verification failed. Check your code and try again.');
    }
  };

  const handleResendClick = async () => {
    if (cooldown > 0 || resending || status === 'success') return;
    setResending(true);
    setErrorMsg('');
    try {
      await onResend();
      setDigits(Array(OTP_LENGTH).fill(''));
      setCooldown(initialCooldownSeconds);
      focusBox(0);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to resend verification code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-xs">
      <div className="rounded-xl bg-[#10121A] border border-[#1F2438] p-4 space-y-1.5">
        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-[#38BDF8]">
          <MailCheck className="w-3.5 h-3.5" />
          <span>Verification Required</span>
        </div>
        <p id={hintId} className="text-xs text-[#8E98B0] leading-relaxed">
          {description}{' '}
          <span className="font-mono font-semibold text-white">{masked}</span>
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300"
        >
          {errorMsg}
        </div>
      )}

      {status === 'success' && (
        <div
          role="status"
          className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Email verified cleanly. Redirecting to your workspace...</span>
        </div>
      )}

      <div className="flex flex-col gap-2.5 items-center">
        <span className="text-[10px] font-mono uppercase tracking-wider text-[#8E98B0]">
          6-Digit Security Code
        </span>
        <div
          className="grid grid-cols-6 gap-1.5 sm:gap-2 w-full max-w-[340px]"
          role="group"
          aria-label="6-digit verification code"
          aria-describedby={hintId}
        >
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              aria-label={`Digit ${index + 1} of ${OTP_LENGTH}`}
              maxLength={index === 0 ? OTP_LENGTH : 1}
              value={digit}
              disabled={status === 'verifying' || status === 'success'}
              onChange={(e) => handleInputChange(index, e)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={(e) => handlePaste(index, e)}
              onFocus={(e) => e.target.select()}
              className={`h-12 sm:h-13 w-full text-center font-mono font-bold text-base sm:text-lg rounded-xl border bg-[#10121A] text-white outline-none transition-colors ${
                errorMsg
                  ? 'border-rose-500/50 focus:border-rose-400'
                  : digit
                  ? 'border-[#38BDF8]/60 bg-[#161926] focus:border-[#38BDF8]'
                  : 'border-[#1F2438] focus:bg-[#161926] focus:border-[#38BDF8]'
              } disabled:opacity-60`}
            />
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={!isComplete || status === 'verifying' || status === 'success'}
        className="w-full py-3.5 bg-white hover:bg-slate-200 text-[#07080B] font-bold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {status === 'verifying' ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Verifying code...</span>
          </>
        ) : status === 'success' ? (
          <>
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
            <span>Verified</span>
          </>
        ) : (
          <>
            <ShieldCheck className="w-4 h-4" />
            <span>{submitLabel}</span>
          </>
        )}
      </button>

      <div className="flex flex-wrap justify-between items-center gap-3 text-xs pt-1">
        <button
          type="button"
          onClick={onBack}
          disabled={status === 'verifying' || status === 'success'}
          className="text-[#8E98B0] hover:text-white font-medium transition-colors disabled:opacity-50"
        >
          &larr; {backLabel}
        </button>

        <button
          type="button"
          onClick={handleResendClick}
          disabled={cooldown > 0 || resending || status === 'verifying' || status === 'success'}
          className="inline-flex items-center gap-1.5 font-medium text-[#38BDF8] hover:underline disabled:text-[#8E98B0] disabled:no-underline disabled:cursor-not-allowed"
        >
          <RefreshCw className={`w-3 h-3 ${resending ? 'animate-spin' : ''}`} />
          <span>
            {resending
              ? 'Sending...'
              : cooldown > 0
              ? `Resend code in ${cooldown}s`
              : 'Resend code'}
          </span>
        </button>
      </div>
    </form>
  );
}
