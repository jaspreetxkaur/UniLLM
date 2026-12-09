import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Sparkles } from 'lucide-react';

const PLANS = [
  {
    name: 'Developer Sandbox',
    monthly: 0,
    annual: 0,
    tag: 'Individual & Academic',
    desc: 'Full gateway SDK compatibility, workspace isolation, and real-time playground.',
    cta: 'Start Free',
    to: '/signup',
    features: [
      'Up to 3 isolated workspaces',
      'Live AI Playground & Multi-Model Arena',
      'Semantic SHA-256 caching included',
      'HTTP-only JWT session authentication',
      '0% markup on upstream token pricing'
    ]
  },
  {
    name: 'Pro Engineering',
    monthly: 49,
    annual: 39,
    highlighted: true,
    tag: 'Production Teams',
    desc: 'Priority failover routing rules, RBAC roles, and team member spend quotas.',
    cta: 'Launch Team Gateway',
    to: '/signup',
    features: [
      'Unlimited workspaces & scoped API keys',
      'Priority-ordered routing & fallback policies',
      'Per-seat spend & token budget enforcement',
      'Real-time Socket.IO telemetry & audit logs',
      'Knowledge base file storage per workspace'
    ]
  },
  {
    name: 'Enterprise Control',
    monthly: null,
    annual: null,
    tag: 'Custom Infrastructure',
    desc: 'Dedicated VPC deployment, SAML SSO, and custom SLA compliance.',
    cta: 'Talk to Sales',
    to: '/talk-to-sales',
    features: [
      'Self-hosted Docker / Kubernetes control plane',
      'Custom upstream provider adapters',
      'SIEM log streaming & SOC2 audit exports',
      'Dedicated solutions engineering support',
      'Volume enterprise provider agreements'
    ]
  }
];

export default function PricingPage() {
  const [annual, setAnnual] = useState(true);

  return (
    <div className="max-w-[1320px] mx-auto px-6 lg:px-12 py-20 space-y-14 text-[#F2EFE8]">
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141615] border border-[rgba(242,239,232,0.14)] text-[11px] font-mono uppercase text-[#42D6A4]">
          <Sparkles className="w-3.5 h-3.5" />
          Transparent Gateway Economics
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
          Zero token markup. Predictable platform tiers.
        </h1>
        <p className="text-sm text-[#A6A39C]">
          UniLLM never marks up upstream Gemini or OpenAI token rates. Pay upstream cost directly and scale governance controls as your team grows.
        </p>

        <div className="inline-flex items-center gap-2 p-1 rounded-xl bg-[#141615] border border-[rgba(242,239,232,0.14)] text-xs mt-2">
          <button
            type="button"
            onClick={() => setAnnual(false)}
            className={`px-4 py-1.5 rounded-lg font-medium ${
              !annual ? 'bg-white text-black font-semibold' : 'text-[#A6A39C]'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setAnnual(true)}
            className={`px-4 py-1.5 rounded-lg font-medium ${
              annual ? 'bg-white text-black font-semibold' : 'text-[#A6A39C]'
            }`}
          >
            Annual (Save 20%)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-2xl p-7 flex flex-col justify-between border ${
              plan.highlighted
                ? 'bg-[#141615] border-[#42D6A4]/50 shadow-[0_0_50px_rgba(66,214,164,0.08)]'
                : 'bg-[#101216] border-[rgba(242,239,232,0.12)]'
            }`}
          >
            <div className="space-y-4">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#42D6A4]">
                {plan.tag}
              </div>
              <h2 className="text-2xl font-bold text-white">{plan.name}</h2>
              <div className="flex items-baseline gap-1">
                {plan.monthly === null ? (
                  <span className="text-3xl font-extrabold text-white">Custom</span>
                ) : (
                  <>
                    <span className="text-4xl font-extrabold text-white">
                      ${annual ? plan.annual : plan.monthly}
                    </span>
                    <span className="text-xs text-[#A6A39C]">/ month</span>
                  </>
                )}
              </div>
              <p className="text-xs text-[#A6A39C] leading-relaxed">{plan.desc}</p>

              <ul className="space-y-2.5 pt-4 border-t border-[rgba(242,239,232,0.1)] text-xs">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[#F2EFE8]">
                    <Check className="w-4 h-4 text-[#42D6A4] shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to={plan.to}
              className={`mt-8 block text-center py-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                plan.highlighted
                  ? 'bg-[#FF7849] hover:bg-[#ff8a60] text-[#0B0C0D]'
                  : 'bg-[#1B1F26] hover:bg-[#252A33] text-white border border-[rgba(242,239,232,0.14)]'
              }`}
            >
              {plan.cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

