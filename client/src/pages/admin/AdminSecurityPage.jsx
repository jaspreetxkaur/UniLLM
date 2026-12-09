import { useState } from 'react';
import { Info, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { useToast } from '../../context/ToastContext.jsx';

export default function AdminSecurityPage() {
  const { toast } = useToast();
  const [samlEnabled, setSamlEnabled] = useState(false);
  const [siemForwarding, setSiemForwarding] = useState(false);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
            Security, SSO &amp; Compliance
          </h1>
          <p className="text-xs text-[#A1A5AD] mt-1">
            Active JWT/cookie session protections and enterprise SAML/SIEM preview controls.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[11px] font-mono text-amber-300 w-fit">
          <Info className="w-3.5 h-3.5" />
          SAML &amp; SIEM: Enterprise Preview
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34] space-y-2">
          <div className="flex items-center gap-2 font-semibold text-white text-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Enforced Platform Controls
          </div>
          <ul className="space-y-1.5 text-[#A1A5AD] list-disc pl-4">
            <li>HTTP-only signed JWT session cookies (<code className="text-white">unillm_token</code>)</li>
            <li>SHA-256 hashed API keys stored in MongoDB (no plaintext secrets persisted)</li>
            <li>Multi-tenant organization_id &amp; workspace isolation middleware</li>
            <li>Helmet security headers &amp; rate limiting enforced in Express</li>
          </ul>
        </div>

        <div className="p-5 rounded-xl bg-[#101216] border border-[#292D34] space-y-4">
          <div className="flex items-center gap-2 font-semibold text-white text-sm">
            <Lock className="w-4 h-4 text-amber-400" />
            Enterprise Add-Ons (Sandbox Preview)
          </div>
          <label className="flex items-center justify-between p-3 rounded-lg bg-[#0B0C0D] border border-[#292D34] cursor-pointer">
            <span className="flex items-center gap-2 text-white">
              <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
              SAML 2.0 / Okta Enforce
            </span>
            <input
              type="checkbox"
              checked={samlEnabled}
              onChange={(e) => {
                setSamlEnabled(e.target.checked);
                toast.info('SAML preview state toggled');
              }}
              className="accent-emerald-400 w-4 h-4"
            />
          </label>
          <label className="flex items-center justify-between p-3 rounded-lg bg-[#0B0C0D] border border-[#292D34] cursor-pointer">
            <span className="text-white">Splunk / Datadog SIEM Export</span>
            <input
              type="checkbox"
              checked={siemForwarding}
              onChange={(e) => {
                setSiemForwarding(e.target.checked);
                toast.info('SIEM stream preview toggled');
              }}
              className="accent-emerald-400 w-4 h-4"
            />
          </label>
        </div>
      </div>
    </div>
  );
}

