import { useState } from 'react';
import {
  Activity,
  ArrowDown,
  Cpu,
  Database,
  GitBranch,
  KeyRound,
  Pause,
  Play,
  Server,
  ShieldCheck,
  Terminal,
  Wallet
} from 'lucide-react';

const NODES = {
  client: {
    id: 'client',
    label: 'Developer / Client',
    sublabel: 'OpenAI SDK · Console',
    role: 'Primary Ingress',
    accent: 'cyan',
    detail:
      'Sends standard OpenAI-compatible chat payloads with either a Bearer API key or browser HTTP-only cookie and optional x-unillm-workspace-id header.'
  },
  gateway: {
    id: 'gateway',
    label: 'API Gateway',
    sublabel: 'POST /api/v1/chat/completions',
    role: 'Core Proxy Layer',
    accent: 'cyan',
    detail:
      'Validates schema bounds, normalizes provider arguments, coordinates security guards, and enforces low-overhead routing orchestration.'
  },
  auth: {
    id: 'auth',
    label: 'Auth & Key Validation',
    sublabel: 'JWT Cookie · SHA-256',
    role: 'Security Boundary',
    accent: 'cyan',
    detail:
      'Verifies signed session cookies or hashed sk-unillm keys in MongoDB, binding the request strictly to organization_id and workspace scope.'
  },
  cache: {
    id: 'cache',
    label: 'Semantic Cache',
    sublabel: 'SHA-256 Deduplication',
    role: 'Latency Optimization',
    accent: 'emerald',
    detail:
      'Hashes normalized model, temperature, and message arrays. Cache hits bypass upstream providers, returning instant responses with zero token spend.'
  },
  budget: {
    id: 'budget',
    label: 'Budget Guard',
    sublabel: 'Monthly Caps · Quotas',
    role: 'Cost Governance',
    accent: 'violet',
    detail:
      'Checks monthly organization spending caps and hard-limit flags prior to dispatch, rejecting over-budget calls before upstream billing occurs.'
  },
  router: {
    id: 'router',
    label: 'Intelligent Model Router',
    sublabel: 'Priority · Fallback Chains',
    role: 'Routing Engine',
    accent: 'violet',
    detail:
      'Evaluates enabled RoutingPolicy rules by priority and builds an ordered execution chain across providers so failed calls recover automatically.'
  },
  gemini: {
    id: 'gemini',
    label: 'Google Gemini',
    sublabel: 'Gemini 3.6 / 3.7 / Flash',
    role: 'Upstream Provider',
    accent: 'emerald',
    detail:
      'Executes completions through the normalized @google/genai adapter, tracking exact prompt/completion token counts and latencyMs.'
  },
  openai: {
    id: 'openai',
    label: 'OpenAI',
    sublabel: 'GPT-4o / GPT-4o-mini',
    role: 'Upstream Provider',
    accent: 'cyan',
    detail:
      'Serves requests directly or acts as an automated fallback provider inside multi-model reliability chains via the unified OpenAI adapter.'
  },
  analytics: {
    id: 'analytics',
    label: 'Response & Analytics',
    sublabel: 'MongoDB Traces · Cost · Socket.IO',
    role: 'Egress & Telemetry',
    accent: 'emerald',
    detail:
      'Returns normalized JSON with unillm_telemetry metadata, logs AiRequest traces in MongoDB, and streams live updates over Socket.IO.'
  }
};

const SCENARIOS = {
  standard: {
    id: 'standard',
    label: 'Standard Flow',
    summary: 'Full request verification, budget check, policy routing to Gemini, and trace persistence.',
    activeNodes: ['client', 'gateway', 'auth', 'cache', 'budget', 'router', 'gemini', 'analytics']
  },
  cacheHit: {
    id: 'cacheHit',
    label: 'Semantic Cache Hit',
    summary: 'SHA-256 prompt match short-circuits upstream inference and returns telemetry immediately.',
    activeNodes: ['client', 'gateway', 'auth', 'cache', 'analytics']
  },
  failover: {
    id: 'failover',
    label: 'Provider Failover',
    summary: 'Primary Gemini error triggers priority fallback chain seamlessly onto OpenAI.',
    activeNodes: ['client', 'gateway', 'auth', 'budget', 'router', 'gemini', 'openai', 'analytics']
  }
};

const ACCENT_STYLES = {
  cyan: {
    border: 'border-sky-400/50',
    glow: 'shadow-[0_0_24px_rgba(56,189,248,0.14)]',
    badge: 'text-sky-300 bg-sky-500/10 border-sky-500/25',
    icon: 'text-sky-400'
  },
  emerald: {
    border: 'border-emerald-400/50',
    glow: 'shadow-[0_0_24px_rgba(66,214,164,0.14)]',
    badge: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/25',
    icon: 'text-emerald-400'
  },
  violet: {
    border: 'border-violet-400/50',
    glow: 'shadow-[0_0_24px_rgba(167,139,250,0.14)]',
    badge: 'text-violet-300 bg-violet-500/10 border-violet-500/25',
    icon: 'text-violet-400'
  }
};

function ArchNodeCard({
  node,
  icon: Icon,
  isSelected,
  isInScenario,
  degraded = false,
  onSelect
}) {
  const style = ACCENT_STYLES[node.accent];
  return (
    <button
      type="button"
      onClick={() => onSelect(node.id)}
      onMouseEnter={() => onSelect(node.id)}
      onFocus={() => onSelect(node.id)}
      aria-pressed={isSelected}
      className={`group w-full text-left rounded-xl border p-3 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
        isSelected
          ? `bg-[#161A22] ${style.border} ${style.glow}`
          : isInScenario
          ? 'bg-[#12151B] border-white/15 hover:border-white/30'
          : 'bg-[#0F1116]/70 border-white/[0.06] opacity-55 hover:opacity-90'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className={`w-7 h-7 rounded-lg bg-[#0B0C0D] border border-white/10 flex items-center justify-center shrink-0 ${style.icon}`}>
            <Icon className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">{node.label}</div>
            <div className="text-[10px] font-mono text-[#9CA3AF] truncate">{node.sublabel}</div>
          </div>
        </div>
        {degraded && (
          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0">
            429 Fallback
          </span>
        )}
      </div>
    </button>
  );
}

export function GatewayArchitectureDiagram() {
  const [scenarioId, setScenarioId] = useState('standard');
  const [selectedId, setSelectedId] = useState('gateway');
  const [motionPaused, setMotionPaused] = useState(false);

  const scenario = SCENARIOS[scenarioId];
  const activeNode = NODES[selectedId] || NODES.gateway;
  const activeStyle = ACCENT_STYLES[activeNode.accent];
  const animateClass = motionPaused ? '' : 'arch-flow-line-active';

  const inPath = (id) => scenario.activeNodes.includes(id);

  return (
    <div
      className="w-full rounded-2xl bg-[#0D0F13] border border-white/10 p-4 sm:p-5 shadow-2xl space-y-4"
      aria-label="Interactive UniLLM Gateway architecture diagram"
    >
      {/* Top Bar: Scenario Tabs & Motion Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Architecture execution scenarios">
          {Object.values(SCENARIOS).map((sc) => {
            const active = sc.id === scenarioId;
            return (
              <button
                key={sc.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setScenarioId(sc.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors ${
                  active
                    ? 'bg-sky-500/15 text-sky-300 border border-sky-400/40 font-semibold'
                    : 'bg-[#14171E] text-[#9CA3AF] border border-white/[0.08] hover:text-white'
                }`}
              >
                {sc.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setMotionPaused((v) => !v)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#14171E] hover:bg-[#1B1F28] border border-white/[0.08] text-[10px] font-mono text-[#9CA3AF] hover:text-white transition-colors"
          aria-label={motionPaused ? 'Resume data flow animation' : 'Pause data flow animation'}
        >
          {motionPaused ? <Play className="w-3 h-3 text-emerald-400" /> : <Pause className="w-3 h-3 text-sky-400" />}
          <span>{motionPaused ? 'Play Flow' : 'Pause Flow'}</span>
        </button>
      </div>

      {/* Desktop / Tablet Structured Topology */}
      <div className="hidden sm:block space-y-3">
        {/* Tier 1: Ingress */}
        <div className="grid grid-cols-12 gap-3 items-center">
          <div className="col-span-5">
            <ArchNodeCard
              node={NODES.client}
              icon={Terminal}
              isSelected={selectedId === 'client'}
              isInScenario={inPath('client')}
              onSelect={setSelectedId}
            />
          </div>

          <div className="col-span-2 flex items-center justify-center" aria-hidden="true">
            <svg viewBox="0 0 80 24" className="w-full h-6">
              <defs>
                <marker id="arrowCyan" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                  <path d="M0,0 L6,3 L0,6 Z" fill="#38BDF8" />
                </marker>
              </defs>
              <line
                x1="4"
                y1="12"
                x2="70"
                y2="12"
                stroke="#38BDF8"
                strokeWidth="2"
                markerEnd="url(#arrowCyan)"
                className={`arch-flow-line ${animateClass}`}
              />
            </svg>
          </div>

          <div className="col-span-5">
            <ArchNodeCard
              node={NODES.gateway}
              icon={Server}
              isSelected={selectedId === 'gateway'}
              isInScenario={inPath('gateway')}
              onSelect={setSelectedId}
            />
          </div>
        </div>

        {/* SVG Branch Connectors: Gateway -> Control & Optimization Tier */}
        <div className="h-6 w-full" aria-hidden="true">
          <svg viewBox="0 0 600 32" preserveAspectRatio="none" className="w-full h-full">
            <path
              d="M 450 2 L 450 14 L 100 14 L 100 30"
              fill="none"
              stroke="rgba(56, 189, 248, 0.55)"
              strokeWidth="1.5"
              className={`arch-flow-line ${animateClass}`}
            />
            <path
              d="M 450 2 L 450 14 L 300 14 L 300 30"
              fill="none"
              stroke="rgba(66, 214, 164, 0.55)"
              strokeWidth="1.5"
              className={`arch-flow-line ${animateClass}`}
            />
            <path
              d="M 450 2 L 500 14 L 500 30"
              fill="none"
              stroke={scenarioId === 'cacheHit' ? 'rgba(167, 139, 250, 0.25)' : 'rgba(167, 139, 250, 0.6)'}
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          </svg>
        </div>

        {/* Tier 2: Auth, Cache & Budget Controls */}
        <div className="grid grid-cols-3 gap-2.5">
          <ArchNodeCard
            node={NODES.auth}
            icon={KeyRound}
            isSelected={selectedId === 'auth'}
            isInScenario={inPath('auth')}
            onSelect={setSelectedId}
          />
          <ArchNodeCard
            node={NODES.cache}
            icon={Database}
            isSelected={selectedId === 'cache'}
            isInScenario={inPath('cache')}
            onSelect={setSelectedId}
          />
          <ArchNodeCard
            node={NODES.budget}
            icon={Wallet}
            isSelected={selectedId === 'budget'}
            isInScenario={inPath('budget')}
            onSelect={setSelectedId}
          />
        </div>

        {/* SVG Flow Indicator: Cache Hit Bypass vs Policy Routing */}
        <div className="h-7 w-full" aria-hidden="true">
          <svg viewBox="0 0 600 36" preserveAspectRatio="none" className="w-full h-full">
            <path
              d="M 100 2 L 100 18 L 210 18 L 210 34"
              fill="none"
              stroke={scenarioId === 'cacheHit' ? 'rgba(56, 189, 248, 0.25)' : 'rgba(167, 139, 250, 0.65)'}
              strokeWidth="1.5"
              className={scenarioId !== 'cacheHit' ? `arch-flow-line ${animateClass}` : ''}
            />
            <path
              d="M 500 2 L 500 18 L 210 18 L 210 34"
              fill="none"
              stroke={scenarioId === 'cacheHit' ? 'rgba(167, 139, 250, 0.2)' : 'rgba(167, 139, 250, 0.65)'}
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            {/* Cache hit fast-path indicator */}
            <path
              d="M 300 2 L 300 10 L 460 10 L 460 34"
              fill="none"
              stroke={scenarioId === 'cacheHit' ? '#42D6A4' : 'rgba(66, 214, 164, 0.35)'}
              strokeWidth={scenarioId === 'cacheHit' ? '2.2' : '1.2'}
              className={scenarioId === 'cacheHit' ? `arch-flow-line ${animateClass}` : ''}
            />
          </svg>
        </div>

        {/* Tier 3: Router & Dual Upstream Provider Layer */}
        <div className="grid grid-cols-12 gap-3 items-center">
          <div className="col-span-5">
            <ArchNodeCard
              node={NODES.router}
              icon={GitBranch}
              isSelected={selectedId === 'router'}
              isInScenario={inPath('router')}
              onSelect={setSelectedId}
            />
          </div>

          <div className="col-span-2 flex items-center justify-center" aria-hidden="true">
            <svg viewBox="0 0 80 76" className="w-full h-16">
              <path
                d="M 4 38 C 36 38, 36 16, 74 16"
                fill="none"
                stroke={scenarioId === 'cacheHit' ? 'rgba(66, 214, 164, 0.2)' : '#42D6A4'}
                strokeWidth="1.8"
                className={scenarioId !== 'cacheHit' ? `arch-flow-line ${animateClass}` : ''}
              />
              <path
                d="M 4 38 C 36 38, 36 60, 74 60"
                fill="none"
                stroke={scenarioId === 'failover' ? '#38BDF8' : 'rgba(56, 189, 248, 0.4)'}
                strokeWidth={scenarioId === 'failover' ? '2.2' : '1.3'}
                strokeDasharray={scenarioId === 'failover' ? '6 4' : '4 4'}
                className={scenarioId === 'failover' ? animateClass : ''}
              />
            </svg>
          </div>

          <div className="col-span-5 space-y-2">
            <ArchNodeCard
              node={NODES.gemini}
              icon={Cpu}
              isSelected={selectedId === 'gemini'}
              isInScenario={inPath('gemini')}
              degraded={scenarioId === 'failover'}
              onSelect={setSelectedId}
            />
            <ArchNodeCard
              node={NODES.openai}
              icon={Cpu}
              isSelected={selectedId === 'openai'}
              isInScenario={inPath('openai')}
              onSelect={setSelectedId}
            />
          </div>
        </div>

        {/* Tier 4: Unified Response & Telemetry */}
        <div className="flex justify-center py-0.5" aria-hidden="true">
          <ArrowDown className="w-4 h-4 text-emerald-400" />
        </div>

        <ArchNodeCard
          node={NODES.analytics}
          icon={Activity}
          isSelected={selectedId === 'analytics'}
          isInScenario={inPath('analytics')}
          onSelect={setSelectedId}
        />
      </div>

      {/* Mobile Vertical Pipeline Layout (< sm) */}
      <div className="sm:hidden space-y-2.5">
        {[
          { key: 'client', icon: Terminal },
          { key: 'gateway', icon: Server },
          { key: 'auth', icon: KeyRound },
          { key: 'cache', icon: Database },
          { key: 'budget', icon: Wallet },
          { key: 'router', icon: GitBranch },
          { key: 'gemini', icon: Cpu, degraded: scenarioId === 'failover' },
          { key: 'openai', icon: Cpu },
          { key: 'analytics', icon: Activity }
        ].map((item, idx) => (
          <div key={item.key} className="space-y-1.5">
            {idx > 0 && (
              <div className="flex justify-center" aria-hidden="true">
                <ArrowDown className="w-3.5 h-3.5 text-sky-400/70" />
              </div>
            )}
            <ArchNodeCard
              node={NODES[item.key]}
              icon={item.icon}
              isSelected={selectedId === item.key}
              isInScenario={inPath(item.key)}
              degraded={Boolean(item.degraded)}
              onSelect={setSelectedId}
            />
          </div>
        ))}
      </div>

      {/* Bottom Interactive Component Inspector */}
      <div className="rounded-xl bg-[#0B0C0D] border border-white/10 p-3.5 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className={`w-3.5 h-3.5 ${activeStyle.icon}`} />
            <span className="text-xs font-semibold text-white">{activeNode.label}</span>
          </div>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${activeStyle.badge}`}>
            {activeNode.role}
          </span>
        </div>
        <p className="text-[11px] text-[#A6A39C] leading-relaxed">{activeNode.detail}</p>
        <div className="pt-1 text-[10px] font-mono text-sky-300/90">
          {scenario.label}: {scenario.summary}
        </div>
      </div>
    </div>
  );
}
