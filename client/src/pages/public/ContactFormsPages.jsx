import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { useToast } from '../../context/ToastContext.jsx';

function LeadCaptureForm({ title, subtitle, badge, ctaLabel }) {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    notes: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Please enter your name and work email');
      return;
    }
    setSubmitted(true);
    toast.success('Inquiry submitted (Sandbox Preview)');
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-20 space-y-8 text-[#F2EFE8]">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141615] border border-[rgba(242,239,232,0.14)] text-[11px] font-mono uppercase text-[#42D6A4]">
          {badge}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">{title}</h1>
        <p className="text-xs sm:text-sm text-[#A6A39C] leading-relaxed">{subtitle}</p>
      </div>

      {submitted ? (
        <div className="p-8 rounded-2xl bg-[#141615] border border-[#42D6A4]/40 text-center space-y-4">
          <CheckCircle2 className="w-10 h-10 text-[#42D6A4] mx-auto" />
          <h2 className="text-xl font-bold text-white">Request Recorded</h2>
          <p className="text-xs text-[#A6A39C] max-w-md mx-auto">
            Thanks, <strong className="text-white">{form.name}</strong>. You can immediately test the live
            gateway by creating an account or launching the AI Playground.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              to="/signup"
              className="px-5 py-2.5 rounded-lg bg-[#FF7849] text-black text-xs font-bold uppercase"
            >
              Create Free Account
            </Link>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="px-5 py-2.5 rounded-lg bg-[#1A1D1B] border border-[rgba(242,239,232,0.14)] text-xs text-white"
            >
              Submit Another
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="p-6 sm:p-8 rounded-2xl bg-[#141615] border border-[rgba(242,239,232,0.12)] space-y-4 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="lead-name" className="block font-medium text-white mb-1.5">
                Full Name
              </label>
              <input
                id="lead-name"
                type="text"
                autoComplete="name"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0C0D] border border-[rgba(242,239,232,0.14)] text-white"
              />
            </div>

            <div>
              <label htmlFor="lead-email" className="block font-medium text-white mb-1.5">
                Work Email
              </label>
              <input
                id="lead-email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0C0D] border border-[rgba(242,239,232,0.14)] text-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="lead-company" className="block font-medium text-white mb-1.5">
              Organization / Project
            </label>
            <input
              id="lead-company"
              type="text"
              autoComplete="organization"
              value={form.company}
              onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0C0D] border border-[rgba(242,239,232,0.14)] text-white"
            />
          </div>

          <div>
            <label htmlFor="lead-notes" className="block font-medium text-white mb-1.5">
              Workload Details
            </label>
            <textarea
              id="lead-notes"
              rows={4}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Tell us about your target models, throughput, or compliance requirements..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0C0D] border border-[rgba(242,239,232,0.14)] text-white"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-[#FF7849] hover:bg-[#ff8a60] text-[#0B0C0D] font-bold uppercase tracking-wider"
          >
            <Send className="w-3.5 h-3.5" />
            {ctaLabel}
          </button>
        </form>
      )}
    </div>
  );
}

export function ContactPage() {
  return (
    <LeadCaptureForm
      badge="Contact UniLLM"
      title="Get in Touch With Our Team"
      subtitle="Questions about enterprise deployments, gateway architecture, or partnership inquiries? Drop us a message."
      ctaLabel="Send Message"
    />
  );
}

export function BookDemoPage() {
  return (
    <LeadCaptureForm
      badge="Architecture Walkthrough"
      title="Book a Live Platform Demo"
      subtitle="See multi-provider failover, semantic caching, workspace isolation, and cost attribution in action."
      ctaLabel="Request Demo Session"
    />
  );
}

export function TalkToSalesPage() {
  return (
    <LeadCaptureForm
      badge="Enterprise Sales"
      title="Speak With Solutions Engineering"
      subtitle="Discuss VPC deployment, SAML SSO, custom SLA throughput, and dedicated governance."
      ctaLabel="Connect With Sales"
    />
  );
}

export function GetStartedPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-20 space-y-10 text-[#F2EFE8]">
      <div className="space-y-3 text-center">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141615] border border-[rgba(242,239,232,0.14)] text-[11px] font-mono uppercase text-[#42D6A4]">
          <Mail className="w-3.5 h-3.5" />
          3-Step Onboarding
        </span>
        <h1 className="text-4xl font-extrabold text-white">Launch UniLLM in Under 5 Minutes</h1>
        <p className="text-sm text-[#A6A39C]">
          Provision your organization, generate a workspace key, and send your first routed completion.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
        {[
          { step: '01', title: 'Create Account', desc: 'Register with email OTP or Google/GitHub OAuth to spin up your organization.', to: '/signup', cta: 'Sign Up Free' },
          { step: '02', title: 'Generate API Key', desc: 'Create a scoped secret token in any workspace from the API Keys console.', to: '/app/api-keys', cta: 'Open API Keys' },
          { step: '03', title: 'Test in Playground', desc: 'Compare Gemini & OpenAI responses and inspect MongoDB trace logs live.', to: '/app/playground', cta: 'Launch Playground' }
        ].map((item) => (
          <div key={item.step} className="p-6 rounded-2xl bg-[#141615] border border-[rgba(242,239,232,0.12)] flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="font-mono text-[#FF7849] font-bold">STEP {item.step}</div>
              <h2 className="text-base font-bold text-white">{item.title}</h2>
              <p className="text-[#A6A39C] leading-relaxed">{item.desc}</p>
            </div>
            <Link
              to={item.to}
              className="text-center py-2.5 rounded-lg bg-[#1A1D1B] hover:bg-[#232724] border border-[rgba(242,239,232,0.14)] text-white font-semibold"
            >
              {item.cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

