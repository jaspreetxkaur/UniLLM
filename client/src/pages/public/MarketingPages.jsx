import { Link } from 'react-router-dom';
import {
  Activity,
  Award,
  CheckCircle2,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Lock,
  ShieldCheck,
  Sparkles,
  Users
} from 'lucide-react';

function EditorialHero({ eyebrow, title, subtitle, ctaLabel = 'Explore Console', ctaTo = '/app' }) {
  return (
    <div className="border-b border-[rgba(242,239,232,0.12)] pb-12 space-y-5">
      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141615] border border-[rgba(242,239,232,0.14)] text-[11px] font-mono uppercase text-[#42D6A4]">
        {eyebrow}
      </span>
      <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white max-w-3xl">
        {title}
      </h1>
      <p className="text-sm sm:text-base text-[#A6A39C] max-w-2xl leading-relaxed">{subtitle}</p>
      <div className="pt-2">
        <Link
          to={ctaTo}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#FF7849] hover:bg-[#ff8a60] text-[#0B0C0D] font-bold text-xs uppercase tracking-wider"
        >
          {ctaLabel}
        </Link>
      </div>
    </div>
  );
}

export function ProductPage() {
  const modules = [
    { icon: Cpu, title: 'Unified Model Proxy', desc: 'Single OpenAI-compatible schema across Google Gemini and OpenAI models.' },
    { icon: GitBranch, title: 'Policy Routing & Failover', desc: 'Deterministic keyword, model, and request-type routing rules with automatic fallback chains.' },
    { icon: Database, title: 'Semantic LRU Cache', desc: 'Instant cached completions with exact token and USD cost savings attribution.' },
    { icon: Activity, title: 'Socket.IO Trace Observability', desc: 'Real-time request telemetry persisted in MongoDB with full trace drilldowns.' }
  ];

  return (
    <div className="max-w-[1320px] mx-auto px-6 lg:px-12 py-20 space-y-14 text-[#F2EFE8]">
      <EditorialHero
        eyebrow="Platform Architecture"
        title="The Complete Control Plane for Production LLMs"
        subtitle="UniLLM sits between your applications and upstream AI providers—delivering unified routing, budget guardrails, workspace isolation, and real-time observability."
        ctaLabel="Open AI Playground"
        ctaTo="/app/playground"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {modules.map((m) => (
          <div key={m.title} className="p-6 rounded-2xl bg-[#141615] border border-[rgba(242,239,232,0.12)] space-y-3">
            <m.icon className="w-6 h-6 text-[#42D6A4]" />
            <h2 className="text-lg font-bold text-white">{m.title}</h2>
            <p className="text-xs text-[#A6A39C] leading-relaxed">{m.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SolutionsPage() {
  const tracks = [
    {
      role: 'Platform & DevOps Teams',
      title: 'Centralize API Keys & Eliminate Provider Drift',
      bullets: ['Scoped workspace bearer keys', 'Instant revocation via UI & Socket.IO', 'Zero hardcoded upstream secrets in microservices']
    },
    {
      role: 'FinOps & Engineering Leadership',
      title: 'Enforce Hard Monthly Budgets Before Overspend',
      bullets: ['Organization-wide monthly caps', 'Per-member token and USD quotas', 'Model cost breakdown per completion']
    },
    {
      role: 'AI Product Engineers',
      title: 'Ship Reliable Multi-Model Features Faster',
      bullets: ['Side-by-side Multi-Model Arena benchmarks', 'Workspace Knowledge Base file attachments', 'Drop-in OpenAI SDK compatibility']
    }
  ];

  return (
    <div className="max-w-[1320px] mx-auto px-6 lg:px-12 py-20 space-y-14 text-[#F2EFE8]">
      <EditorialHero
        eyebrow="Solutions by Team"
        title="Built for High-Velocity AI Engineering Organizations"
        subtitle="Deploy one governance layer serving backend microservices, internal developer playgrounds, and multi-tenant customer copilots."
        ctaLabel="View Pricing"
        ctaTo="/pricing"
      />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {tracks.map((t) => (
          <div key={t.title} className="p-6 rounded-2xl bg-[#141615] border border-[rgba(242,239,232,0.12)] space-y-4">
            <span className="text-[10px] font-mono uppercase text-[#FF7849]">{t.role}</span>
            <h2 className="text-lg font-bold text-white">{t.title}</h2>
            <ul className="space-y-2 text-xs text-[#A6A39C]">
              {t.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#42D6A4] shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EnterprisePage() {
  return (
    <div className="max-w-[1320px] mx-auto px-6 lg:px-12 py-20 space-y-14 text-[#F2EFE8]">
      <EditorialHero
        eyebrow="Enterprise Control"
        title="Governance, Compliance & Dedicated Failover at Scale"
        subtitle="Multi-tenant organization isolation, immutable MongoDB audit trails, role-based access control, and deterministic SLA routing for regulated workloads."
        ctaLabel="Talk to Sales"
        ctaTo="/talk-to-sales"
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
        {[
          { icon: ShieldCheck, title: 'Strict Multi-Tenancy', body: 'Every key, workspace, document, and request trace is strictly scoped to organization_id.' },
          { icon: Users, title: 'Team RBAC & Referrals', body: 'Owner, Admin, and Member permissions with one-click seat suspension and invite links.' },
          { icon: Globe, title: 'High Availability Routing', body: 'Automatic fallback across Gemini and OpenAI endpoints protects user-facing SLAs.' }
        ].map((card) => (
          <div key={card.title} className="p-6 rounded-2xl bg-[#141615] border border-[rgba(242,239,232,0.12)] space-y-3">
            <card.icon className="w-6 h-6 text-[#42D6A4]" />
            <h2 className="text-base font-bold text-white">{card.title}</h2>
            <p className="text-[#A6A39C] leading-relaxed">{card.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SecurityPage() {
  return (
    <div className="max-w-[1320px] mx-auto px-6 lg:px-12 py-20 space-y-14 text-[#F2EFE8]">
      <EditorialHero
        eyebrow="Trust & Security"
        title="Defense-in-Depth Architecture for Enterprise AI Traffic"
        subtitle="Designed around HTTP-only JWT cookies, SHA-256 hashed API credentials, Helmet security headers, rate limiting, and full audit logging."
        ctaLabel="Inspect Documentation"
        ctaTo="/docs"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        {[
          { title: 'Zero Client Token Exposure', desc: 'Browser sessions authenticate solely with HTTP-only JWT cookies (`unillm_token`). No secrets are stored in localStorage.' },
          { title: 'Hashed Gateway API Keys', desc: 'Issued workspace keys are displayed once at creation and stored as cryptographic hashes in MongoDB.' },
          { title: 'Workspace Document Isolation', desc: 'Knowledge Base files uploaded to a workspace verify organization ownership before read, download, or deletion.' },
          { title: 'Immutable Audit Trail', desc: 'Key creation/revocation, member changes, budget updates, and policy mutations log actor, IP, and timestamp.' }
        ].map((item) => (
          <div key={item.title} className="p-6 rounded-2xl bg-[#141615] border border-[rgba(242,239,232,0.12)] space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Lock className="w-4 h-4 text-[#42D6A4]" />
              {item.title}
            </div>
            <p className="text-[#A6A39C] leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-20 space-y-10 text-[#F2EFE8]">
      <EditorialHero
        eyebrow="About UniLLM"
        title="Building Reliable Infrastructure Between Apps and Models"
        subtitle="UniLLM was architected as a unified AI Gateway so engineering teams never have to rebuild auth, rate limits, spend tracking, or provider failover for every new foundation model."
        ctaLabel="Get Started"
        ctaTo="/get-started"
      />
      <div className="p-6 rounded-2xl bg-[#141615] border border-[rgba(242,239,232,0.12)] space-y-3 text-xs text-[#A6A39C] leading-relaxed">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Award className="w-4 h-4 text-[#FF7849]" />
          Engineering Philosophy
        </div>
        <p>
          We combine a modular Express.js + MongoDB + Socket.IO control plane with a crisp React
          console, preserving full OpenAI v1 REST compatibility while unlocking enterprise routing and
          cost attribution.
        </p>
      </div>
    </div>
  );
}

export function CareersPage() {
  const roles = [
    { title: 'Distributed Systems Engineer (Gateway Core)', team: 'Infrastructure', location: 'Remote / Hybrid' },
    { title: 'Senior React & Telemetry UI Engineer', team: 'Console Experience', location: 'Remote / Hybrid' },
    { title: 'AI Security & Governance Architect', team: 'Enterprise Trust', location: 'Remote' }
  ];

  return (
    <div className="max-w-4xl mx-auto px-6 py-20 space-y-10 text-[#F2EFE8]">
      <EditorialHero
        eyebrow="Careers"
        title="Join the UniLLM Engineering Team"
        subtitle="Help shape low-latency model routing, developer tooling, and enterprise AI observability."
        ctaLabel="Contact Us"
        ctaTo="/contact"
      />
      <div className="space-y-3">
        {roles.map((r) => (
          <div
            key={r.title}
            className="p-5 rounded-xl bg-[#141615] border border-[rgba(242,239,232,0.12)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <h2 className="text-sm font-bold text-white">{r.title}</h2>
              <p className="text-xs text-[#A6A39C] mt-0.5">
                {r.team} · {r.location}
              </p>
            </div>
            <Link
              to="/contact"
              className="px-4 py-2 rounded-lg bg-[#1A1D1B] hover:bg-[#232724] border border-[rgba(242,239,232,0.14)] text-xs font-semibold text-white w-fit"
            >
              Inquire
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChangelogPage() {
  const releases = [
    {
      version: 'v2.0.0 — React Control Plane Migration',
      date: 'Current Release',
      notes: [
        'Migrated full UniLLM Developer Console, Admin Command Center, Docs, and Public Web UI to React 19 + Vite + Tailwind CSS.',
        'Added real-time workspace-scoped telemetry filtering (`GET /api/analytics/overview?workspaceId=...`) and individual trace inspection (`/api/analytics/requests/:id`).',
        'Exposed live `GET /api/v1/models` catalog endpoint and workspace header attribution across Playground & Arena.'
      ]
    },
    {
      version: 'v1.4.0 — Priority Routing & Knowledge Base Storage',
      date: 'Previous Release',
      notes: [
        'Added multi-provider fallback_chain policy validation and automated failover execution.',
        'Added Multer-backed per-workspace Knowledge Base document uploads and downloads.'
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-6 py-20 space-y-10 text-[#F2EFE8]">
      <EditorialHero
        eyebrow="Release Notes"
        title="Platform Changelog"
        subtitle="Track architectural improvements, gateway endpoints, and console upgrades."
        ctaLabel="Explore API Docs"
        ctaTo="/api-reference"
      />
      <div className="space-y-6">
        {releases.map((rel) => (
          <div key={rel.version} className="p-6 rounded-2xl bg-[#141615] border border-[rgba(242,239,232,0.12)] space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#42D6A4]" />
                {rel.version}
              </h2>
              <span className="text-[11px] font-mono text-[#A6A39C]">{rel.date}</span>
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#A6A39C]">
              {rel.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

