import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function OnboardingPage() {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [orgName, setOrgName] = useState(user?.org || 'My AI Space');
  const [region, setRegion] = useState('us-east');
  const [saving, setSaving] = useState(false);

  const handleNext = async () => {
    if (step < 3) {
      setStep((s) => s + 1);
      return;
    }

    setSaving(true);
    try {
      if (orgName.trim()) {
        await updateProfile({ orgName: orgName.trim() });
      }
      toast.success('Workspace proxy deployed successfully!');
      navigate('/app', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Could not save organization profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 font-sans text-left">
      <div className="flex flex-col gap-1.5">
        <span className="text-[9px] font-mono font-bold text-white uppercase tracking-widest bg-white/10 border border-white/20 px-2 py-0.5 rounded self-start">
          Workspace Onboarding
        </span>
        <h2 className="font-sans font-bold text-2xl text-white tracking-tight mt-1">Initialize Space</h2>
        <p className="text-xs text-[#A1A5AD]">Complete setup to configure your developer gateway workspace.</p>
      </div>

      <div className="flex justify-between items-center text-[10px] font-mono font-bold text-[#A1A5AD] uppercase tracking-wider border-b border-[#292D34] pb-3">
        <span className={step >= 1 ? 'text-white' : ''}>1. Org Title</span>
        <span>&rarr;</span>
        <span className={step >= 2 ? 'text-white' : ''}>2. Region</span>
        <span>&rarr;</span>
        <span className={step >= 3 ? 'text-white' : ''}>3. Endpoints</span>
      </div>

      <div className="min-h-36 flex flex-col justify-center">
        {step === 1 && (
          <div className="flex flex-col gap-3 text-xs text-white">
            <label htmlFor="ob-org" className="text-[10px] font-mono uppercase tracking-wider text-[#A1A5AD]">
              Organization Name
            </label>
            <input
              id="ob-org"
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="p-3 border border-[#292D34] rounded-xl bg-[#15181D] focus:border-white/40 outline-none text-xs text-white"
            />
            <p className="text-[11px] text-[#A1A5AD] leading-relaxed">
              This serves as your organization namespace for API keys, routing policies, and budgets.
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-3 text-xs text-white">
            <label htmlFor="ob-region" className="text-[10px] font-mono uppercase tracking-wider text-[#A1A5AD]">
              Preferred Gateway Region
            </label>
            <select
              id="ob-region"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="p-3 border border-[#292D34] rounded-xl bg-[#15181D] focus:border-white/40 outline-none text-white text-xs"
            >
              <option value="us-east">US East (N. Virginia)</option>
              <option value="eu-west">EU West (Frankfurt)</option>
              <option value="ap-south">AP South (Mumbai)</option>
            </select>
            <p className="text-[11px] text-[#A1A5AD] leading-relaxed">
              Select the region closest to your deployment for minimal proxy hop latency.
            </p>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-3 text-xs text-white">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#A1A5AD]">
              Active Provider Adapters
            </span>
            <div className="flex flex-col gap-2 bg-[#15181D] border border-[#292D34] rounded-xl p-3">
              <label className="flex items-center gap-2.5">
                <input type="checkbox" defaultChecked className="accent-white" />
                <span>Google Gemini (3.6 Flash, 3.7 Flash, Latest)</span>
              </label>
              <label className="flex items-center gap-2.5">
                <input type="checkbox" defaultChecked className="accent-white" />
                <span>OpenAI Fleet (GPT-4o, GPT-4o Mini)</span>
              </label>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center pt-4 border-t border-[#292D34]">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="text-xs font-semibold text-[#A1A5AD] hover:text-white uppercase tracking-wider"
          >
            Back
          </button>
        ) : (
          <div />
        )}
        <button
          type="button"
          onClick={handleNext}
          disabled={saving}
          className="px-6 py-2.5 bg-white hover:bg-neutral-200 text-black font-semibold text-xs rounded-xl uppercase tracking-wider shadow-sm disabled:opacity-60"
        >
          {step < 3 ? 'Next Step' : saving ? 'Deploying...' : 'Finish Deployment'}
        </button>
      </div>
    </div>
  );
}

