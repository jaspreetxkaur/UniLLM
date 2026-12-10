import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Cpu,
  Database,
  GitBranch,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Zap
} from 'lucide-react';

const SIGNAL_TICKER_ITEMS = [
  'OPENAI v1 SPEC COMPATIBLE',
  'GEMINI 3.6 & 3.7 FLASH',
  'GPT-4O & GPT-4O MINI',
  'SHA-256 SEMANTIC LRU CACHE',
  'ATOMIC BUDGET GUARDRAILS',
  'PRIORITY & KEYWORD ROUTING',
  'AUTONOMOUS 429 FAILOVER',
  'SOCKET.IO LIVE TELEMETRY',
  'SCRYPT OTP & HTTP-ONLY JWT'
];

const SIMULATOR_PRESETS = [
  {
    id: 'cache',
    pill: 'Semantic Cache Hit',
    prompt: 'Summarize our Q3 gateway SLA and latency targets.',
    workspace: 'ws_analytics_prod',
    requestedModel: 'gemini-3.6-flash',
    resolvedModel: 'gemini-3.6-flash',
    provider: 'cache',
    cacheStatus: 'HIT',
    routeReason: 'sha256_signature_match',
    latencyMs: 3,
    attempts: 0,
    tokens: 184,
    costUsd: '0.000000',
    savedUsd: '0.000044',
    steps: [
      { label: 'Key Auth', detail: 'SHA-256 OK', state: 'ok' },
      { label: 'Budget Guard', detail: '$41.82 / $500', state: 'ok' },
      { label: 'Semantic Cache', detail: 'HIT (3ms)', state: 'cache' },
      { label: 'Telemetry', detail: 'Saved $0.000044', state: 'ok' }
    ]
  },
  {
    id: 'keyword',
    pill: 'Keyword Policy Route',
    prompt: 'Refactor this SQL query and explain the execution plan.',
    workspace: 'ws_core_api',
    requestedModel: 'gpt-4o',
    resolvedModel: 'gemini-3.6-flash',
    provider: 'gemini',
    cacheStatus: 'MISS',
    routeReason: 'policy:sql_fast_lane (priority 5)',
    latencyMs: 146,
    attempts: 1,
    tokens: 312,
    costUsd: '0.000051',
    savedUsd: '0.001820',
    steps: [
      { label: 'Key Auth', detail: 'SHA-256 OK', state: 'ok' },
      { label: 'Policy Engine', detail: 'Matched "sql"', state: 'accent' },
      { label: 'Gemini Edge', detail: '200 OK (146ms)', state: 'ok' },
      { label: 'Telemetry', detail: 'MongoDB + WS', state: 'ok' }
    ]
  },
  {
    id: 'failover',
    pill: '429 Circuit Failover',
    prompt: 'Draft incident postmortem for EU-West edge timeout.',
    workspace: 'ws_sre_oncall',
    requestedModel: 'gemini-3.6-flash',
    resolvedModel: 'gpt-4o-mini',
    provider: 'openai',
    cacheStatus: 'MISS',
    routeReason: 'failover:primary_429_reroute',
    latencyMs: 214,
    attempts: 2,
    tokens: 428,
    costUsd: '0.000118',
    savedUsd: '0.000000',
    steps: [
      { label: 'Key Auth', detail: 'SHA-256 OK', state: 'ok' },
      { label: 'Gemini Flash', detail: '429 Throttled', state: 'warn' },
      { label: 'GPT-4o Mini', detail: '200 Failover', state: 'ok' },
      { label: 'Telemetry', detail: 'attemptsCount: 2', state: 'accent' }
    ]
  }
];

const BUDGET_STATES = [
  {
    id: 'healthy',
    label: 'Normal (42%)',
    spend: 41.82,
    cap: 100,
    percent: 42,
    status: '200 ALLOWED',
    barClass: 'bg-gradient-to-r from-[#38BDF8] to-[#42D6A4]',
    badgeClass: 'bg-[#42D6A4]/15 text-[#42D6A4] border-[#42D6A4]/35',
    note: 'Requests clear pre-flight OrganizationBudget check in <0.4ms.'
  },
  {
    id: 'alert',
    label: 'Alert (84%)',
    spend: 84.1,
    cap: 100,
    percent: 84,
    status: 'ALERT EMITTED',
    barClass: 'bg-gradient-to-r from-amber-400 to-[#FF7849]',
    badgeClass: 'bg-amber-400/15 text-amber-300 border-amber-400/35',
    note: 'Crossed 80% threshold; Socket.IO & AuditLog warning dispatched.'
  },
  {
    id: 'blocked',
    label: 'Hard Cap (100%)',
    spend: 100.0,
    cap: 100,
    percent: 100,
    status: '429 BLOCKED',
    barClass: 'bg-gradient-to-r from-[#FF7849] to-rose-500',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
    note: 'Zero billable tokens leak upstream; blocked cleanly before dispatch.'
  }
];

export function SignalMarqueeStrip() {
  const repeated = [...SIGNAL_TICKER_ITEMS, ...SIGNAL_TICKER_ITEMS];
  return (
    <div
      className="relative border-b border-[rgba(242,239,232,0.09)] bg-[#08090C] py-3.5 overflow-hidden select-none"
      aria-label="UniLLM Gateway capabilities ticker"
    >
      <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#08090C] to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#08090C] to-transparent z-10 pointer-events-none" />
      <div className="animate-marquee flex items-center gap-8 text-[11px] font-mono tracking-[0.18em] text-[#A6A39C]">
        {repeated.map((label, index) => (
          <span key={`${label}-${index}`} className="inline-flex items-center gap-3 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#42D6A4]/80" />
            <span>{label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function LiveGatewaySimulator() {
  const [selectedId, setSelectedId] = useState('keyword');
  const [customOutage, setCustomOutage] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);

  const activePreset = useMemo(() => {
    if (customOutage) {
      return SIMULATOR_PRESETS.find((p) => p.id === 'failover') || SIMULATOR_PRESETS[2];
    }
    return SIMULATOR_PRESETS.find((p) => p.id === selectedId) || SIMULATOR_PRESETS[0];
  }, [selectedId, customOutage]);

  const handleSelect = (id) => {
    setCustomOutage(id === 'failover');
    setSelectedId(id);
    setPulseKey((k) => k + 1);
  };

  const handleToggleOutage = () => {
    setCustomOutage((prev) => !prev);
    setPulseKey((k) => k + 1);
  };

  return (
    <section
      className="relative max-w-[1400px] mx-auto px-6 lg:px-12 py-20 lg:py-24"
      aria-labelledby="live-sim-heading"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#38BDF8]">
            <Play className="w-3 h-3 fill-current" />
            <span>Interactive Gateway Console</span>
          </div>
          <h2 id="live-sim-heading" className="text-3xl sm:text-5xl font-extrabold text-[#F2EFE8] tracking-[-0.03em] mt-2">
            Watch the router decide in real time
          </h2>
          <p className="text-sm sm:text-base text-[#A6A39C] mt-3 leading-relaxed">
            Switch request scenarios or inject an upstream 429 error to inspect how UniLLM
            evaluates caches, policies, and multi-provider fallbacks on every API call.
          </p>
        </div>

        <button
          type="button"
          aria-pressed={customOutage}
          onClick={handleToggleOutage}
          className={`self-start lg:self-auto px-4 py-2.5 rounded-full text-xs font-mono font-semibold border transition-all cursor-pointer inline-flex items-center gap-2 ${
            customOutage
              ? 'bg-amber-500/15 border-amber-400/60 text-amber-300 shadow-[0_0_25px_rgba(245,158,11,0.22)]'
              : 'bg-[#12151E] border-white/15 text-[#D6D3CB] hover:border-[#FF7849]/60 hover:text-white'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>{customOutage ? 'Upstream 429 Active' : 'Simulate Upstream 429'}</span>
        </button>
      </div>

      {/* Asymmetric Command Surface */}
      <div className="relative rounded-[28px] border border-white/12 bg-gradient-to-b from-[#111520]/95 via-[#0C0E14] to-[#08090C] overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
        <div
          className="absolute -top-32 left-1/3 w-[520px] h-[260px] bg-gradient-to-r from-[#38BDF8]/10 via-[#42D6A4]/10 to-[#A78BFA]/10 blur-[90px] pointer-events-none"
          aria-hidden="true"
        />

        {/* Scenario Selector Bar */}
        <div className="relative z-10 px-5 sm:px-8 py-4 border-b border-white/10 bg-[#0A0C12]/80 flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Gateway simulation scenarios" className="flex flex-wrap gap-2">
            {SIMULATOR_PRESETS.map((preset) => {
              const isActive = activePreset.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelect(preset.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-black font-bold shadow-[0_2px_14px_rgba(255,255,255,0.2)]'
                      : 'bg-[#141824] text-[#A6A39C] hover:text-white border border-white/10'
                  }`}
                >
                  {preset.pill}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-[11px] font-mono text-[#A6A39C]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#42D6A4] animate-pulse" />
              POST /api/v1/chat/completions
            </span>
          </div>
        </div>

        {/* Split Live Trace + Formatted JSON Envelope */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
          {/* Left Visual Journey */}
          <div className="lg:col-span-7 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-between gap-7">
            <div className="space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#8E98B0]">
                Incoming Prompt & Workspace Scope
              </span>
              <div className="p-4 rounded-2xl bg-[#07090E] border border-white/10 font-mono text-xs sm:text-sm text-white flex flex-col gap-2">
                <span className="text-[#F2EFE8]">&ldquo;{activePreset.prompt}&rdquo;</span>
                <div className="flex flex-wrap items-center gap-3 text-[10px] text-[#8E98B0]">
                  <span className="text-[#38BDF8]">workspace: {activePreset.workspace}</span>
                  <span>·</span>
                  <span>requested: {activePreset.requestedModel}</span>
                </div>
              </div>
            </div>

            {/* Connected Hop Visualization */}
            <div key={pulseKey} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {activePreset.steps.map((hop, i) => {
                const badgeTone =
                  hop.state === 'warn'
                    ? 'border-rose-500/50 bg-rose-500/10 text-rose-300'
                    : hop.state === 'cache'
                    ? 'border-[#38BDF8]/50 bg-[#38BDF8]/10 text-[#38BDF8]'
                    : hop.state === 'accent'
                    ? 'border-amber-400/50 bg-amber-400/10 text-amber-300'
                    : 'border-[#42D6A4]/40 bg-[#42D6A4]/10 text-[#42D6A4]';

                return (
                  <div
                    key={hop.label}
                    className={`p-3.5 rounded-2xl border backdrop-blur-sm transition-all ${badgeTone}`}
                  >
                    <div className="text-[9px] font-mono uppercase opacity-75 mb-1">
                      0{i + 1} · Hop
                    </div>
                    <div className="text-xs font-semibold text-white">{hop.label}</div>
                    <div className="text-[11px] font-mono mt-1">{hop.detail}</div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Outcome Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10 font-mono">
              <div>
                <span className="text-[10px] text-[#8E98B0] uppercase block">Resolved Route</span>
                <span className="text-xs sm:text-sm font-bold text-[#42D6A4]">
                  {activePreset.resolvedModel}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#8E98B0] uppercase block">Total Latency</span>
                <span className="text-xs sm:text-sm font-bold text-white">
                  {activePreset.latencyMs}ms
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#8E98B0] uppercase block">Cache / Cost</span>
                <span className="text-xs sm:text-sm font-bold text-[#FF7849]">
                  {activePreset.cacheStatus} · ${activePreset.costUsd}
                </span>
              </div>
            </div>
          </div>

          {/* Right Live Telemetry JSON */}
          <div className="lg:col-span-5 bg-[#06080C] p-6 sm:p-8 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px] font-mono pb-4 border-b border-white/10">
              <span className="text-[#8E98B0]">unillm_telemetry</span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  activePreset.id === 'failover'
                    ? 'bg-amber-400/15 text-amber-300'
                    : activePreset.id === 'cache'
                    ? 'bg-[#38BDF8]/15 text-[#38BDF8]'
                    : 'bg-[#42D6A4]/15 text-[#42D6A4]'
                }`}
              >
                {activePreset.id === 'failover'
                  ? '200 OK via Failover (2 attempts)'
                  : activePreset.cacheStatus === 'HIT'
                  ? '200 OK · Zero Upstream Cost'
                  : '200 OK · Policy Matched'}
              </span>
            </div>

            <pre className="py-5 font-mono text-xs leading-relaxed overflow-x-auto text-[#E2E8F0]">
              <code>{`{
  "id": "chatcmpl_unillm_89f4a",
  "model": "${activePreset.resolvedModel}",
  "unillm_telemetry": {
    "provider": "${activePreset.provider}",
    "workspaceId": "${activePreset.workspace}",
    "cacheStatus": "${activePreset.cacheStatus}",
    "routingDecision": "${activePreset.routeReason}",
    "attemptsCount": ${activePreset.attempts},
    "latencyMs": ${activePreset.latencyMs},
    "totalTokens": ${activePreset.tokens},
    "costUsd": ${activePreset.costUsd},
    "savedUsd": ${activePreset.savedUsd}
  }
}`}</code>
            </pre>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
              <span className="text-[#8E98B0]">Emitted live via Socket.IO</span>
              <Link to="/product" className="text-[#38BDF8] hover:underline inline-flex items-center gap-1">
                Explore Modules <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ArchitectureBentoCanvas({ sdkExamples, sdkTab, setSdkTab, copied, onCopySdk }) {
  const [compareMode, setCompareMode] = useState('converged');
  const [budgetMode, setBudgetMode] = useState(BUDGET_STATES[0]);
  const isConverged = compareMode === 'converged';

  return (
    <section className="max-w-[1400px] mx-auto px-6 lg:px-12 pb-20 lg:pb-24 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#42D6A4]">
            Infrastructure Depth
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F2EFE8] tracking-tight mt-2">
            Engineered as one resilient mesh
          </h2>
        </div>
        <span className="text-xs font-mono text-[#A6A39C]">
          Interactive telemetry, spend caps & drop-in SDKs
        </span>
      </div>

      {/* Asymmetric 12-Col Bento Mosaic */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* BENTO 1 (7 Cols): Latency & Resilience Waveform Comparison */}
        <div className="lg:col-span-7 bento-surface rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-[#38BDF8]">
                <GitBranch className="w-3.5 h-3.5" />
                <span>Reliability Telemetry</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white mt-1.5">
                {isConverged ? 'UniLLM Failover-Stabilized P95' : 'Unmanaged Direct-Provider Spikes'}
              </h3>
            </div>

            <div
              role="group"
              aria-label="Toggle latency stability comparison"
              className="inline-flex p-1 rounded-xl bg-[#07090E] border border-white/10 text-[11px] font-mono"
            >
              <button
                type="button"
                onClick={() => setCompareMode('sprawl')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  !isConverged ? 'bg-rose-500/20 text-rose-300 font-semibold' : 'text-[#A6A39C] hover:text-white'
                }`}
              >
                Without UniLLM
              </button>
              <button
                type="button"
                onClick={() => setCompareMode('converged')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  isConverged ? 'bg-[#42D6A4]/20 text-[#42D6A4] font-semibold' : 'text-[#A6A39C] hover:text-white'
                }`}
              >
                With UniLLM
              </button>
            </div>
          </div>

          {/* Embedded SVG Latency Waveform Visual */}
          <div className="rounded-2xl bg-[#07090D] border border-white/10 p-4 sm:p-5">
            <svg viewBox="0 0 600 160" className="w-full h-36 overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="bentoWaveGreen" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#42D6A4" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#42D6A4" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="bentoWaveRose" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#F43F5E" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Subtle grid guidelines */}
              <line x1="0" y1="40" x2="600" y2="40" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
              <line x1="0" y1="90" x2="600" y2="90" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
              <line x1="0" y1="140" x2="600" y2="140" stroke="rgba(255,255,255,0.08)" />

              {isConverged ? (
                <>
                  <path
                    d="M 0,115 C 60,110 110,104 160,108 C 210,112 240,94 285,92 C 330,90 365,102 420,98 C 480,94 535,88 600,90 L 600,150 L 0,150 Z"
                    fill="url(#bentoWaveGreen)"
                  />
                  <path
                    d="M 0,115 C 60,110 110,104 160,108 C 210,112 240,94 285,92 C 330,90 365,102 420,98 C 480,94 535,88 600,90"
                    fill="none"
                    stroke="#42D6A4"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx="285" cy="92" r="5" fill="#38BDF8" />
                </>
              ) : (
                <>
                  <path
                    d="M 0,112 L 85,106 L 145,28 L 190,122 L 295,114 L 345,16 L 395,126 L 495,108 L 545,42 L 600,118 L 600,150 L 0,150 Z"
                    fill="url(#bentoWaveRose)"
                  />
                  <path
                    d="M 0,112 L 85,106 L 145,28 L 190,122 L 295,114 L 345,16 L 395,126 L 495,108 L 545,42 L 600,118"
                    fill="none"
                    stroke="#F43F5E"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="345" cy="16" r="5" fill="#FF7849" />
                </>
              )}
            </svg>

            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/10 font-mono text-xs">
              <div>
                <span className="text-[10px] text-[#8E98B0] block">P95 Latency</span>
                <span className={isConverged ? 'text-[#42D6A4] font-bold' : 'text-rose-300 font-bold'}>
                  {isConverged ? '148ms steady' : '2,840ms spikes'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#8E98B0] block">429 Handling</span>
                <span className="text-white font-semibold">
                  {isConverged ? 'Auto-reroute' : '503 Client Error'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#8E98B0] block">Audit Scope</span>
                <span className="text-[#38BDF8] font-semibold">
                  {isConverged ? 'Per-Workspace' : 'Disconnected'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* BENTO 2 (5 Cols): Interactive Pre-Flight Budget Shield */}
        <div className="lg:col-span-5 bento-surface rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-violet-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>OrganizationBudget Guard</span>
            </div>
            <h3 className="text-xl font-bold text-white">Pre-flight Spend Caps</h3>
            <p className="text-xs text-[#A6A39C] leading-relaxed">
              Test how hard limits and 80% alerts block runaway loops before tokens leave your wallet.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {BUDGET_STATES.map((state) => (
              <button
                key={state.id}
                type="button"
                onClick={() => setBudgetMode(state)}
                className={`px-3 py-1 rounded-lg text-[11px] font-mono border transition-colors cursor-pointer ${
                  budgetMode.id === state.id
                    ? 'bg-white text-black border-white font-bold'
                    : 'bg-[#07090E] text-[#A6A39C] border-white/10 hover:text-white'
                }`}
              >
                {state.label}
              </button>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-[#07090D] border border-white/10 space-y-4">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-white font-semibold">
                ${budgetMode.spend.toFixed(2)}{' '}
                <span className="text-[#8E98B0] font-normal">/ ${budgetMode.cap.toFixed(2)}</span>
              </span>
              <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${budgetMode.badgeClass}`}>
                {budgetMode.status}
              </span>
            </div>

            <div className="h-2.5 rounded-full bg-[#131722] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${budgetMode.barClass}`}
                style={{ width: `${budgetMode.percent}%` }}
              />
            </div>

            <p className="text-[11px] font-mono text-[#A6A39C] leading-relaxed">{budgetMode.note}</p>
          </div>
        </div>

        {/* BENTO 3 (5 Cols): Semantic SHA-256 Dedupe Radial Gauge */}
        <div className="lg:col-span-5 bento-surface rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-[#42D6A4]">
                <Database className="w-3.5 h-3.5" />
                <span>Semantic LRU Cache</span>
              </div>
              <h3 className="text-xl font-bold text-white mt-1.5">Zero-Egress Prompt Hits</h3>
            </div>

            {/* Radial Gauge Ring */}
            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 64 64" className="w-16 h-16 -rotate-90" aria-hidden="true">
                <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  stroke="#42D6A4"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray="163.36"
                  strokeDashoffset="44"
                />
              </svg>
              <span className="absolute text-xs font-mono font-bold text-white">73%</span>
            </div>
          </div>

          <p className="text-xs text-[#A6A39C] leading-relaxed">
            Canonicalizes whitespace, model alias, and temperature to collapse duplicate prompts into
            instant sub-3ms cache hits scoped per organization.
          </p>

          <div className="space-y-2.5 font-mono text-[11px]">
            <div className="p-3 rounded-xl bg-[#07090D] border border-white/10 flex items-center justify-between gap-2">
              <span className="text-[#A6A39C] truncate">Normalized Input</span>
              <span className="text-[#E2E8F0] truncate">&quot;summarize q3 sla&quot; · t=0.2</span>
            </div>
            <div className="p-3 rounded-xl bg-[#07090D] border border-white/10 flex items-center justify-between gap-2">
              <span className="text-[#A6A39C] truncate">Hash Key</span>
              <span className="text-[#38BDF8] font-semibold">sha256:9f4b8c...e21a</span>
            </div>
            <div className="p-3 rounded-xl bg-[#07090D] border border-[#42D6A4]/25 flex items-center justify-between gap-2">
              <span className="text-[#A6A39C]">Hit Response Time</span>
              <span className="text-[#42D6A4] font-bold">2.4 ms · $0.00</span>
            </div>
          </div>
        </div>

        {/* BENTO 4 (7 Cols): Drop-in OpenAI SDK Code Deck */}
        <div className="lg:col-span-7 rounded-3xl bg-[#080A0F] border border-white/12 overflow-hidden flex flex-col">
          <div className="px-5 sm:px-6 py-4 bg-[#0D1018] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#42D6A4]" />
              <span className="text-xs font-semibold text-white">Drop-In OpenAI v1 SDK</span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-mono">
              {['javascript', 'python', 'curl'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSdkTab(t)}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    sdkTab === t
                      ? 'bg-[#FF7849] text-[#0B0C0D] font-bold'
                      : 'text-[#A6A39C] hover:text-white'
                  }`}
                >
                  {t === 'javascript' ? 'Node.js' : t === 'python' ? 'Python' : 'cURL'}
                </button>
              ))}
              <button
                type="button"
                onClick={onCopySdk}
                className="ml-1.5 p-1.5 rounded-lg bg-[#141824] border border-white/10 text-[#A6A39C] hover:text-white cursor-pointer"
                aria-label="Copy snippet"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#42D6A4]" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <pre className="p-5 sm:p-6 font-mono text-xs text-[#E2E8F0] overflow-x-auto leading-relaxed flex-1">
            <code>{sdkExamples[sdkTab]}</code>
          </pre>

          <div className="px-5 sm:px-6 py-3 bg-[#0D1018] border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#A6A39C]">
            <span>Zero SDK rewrite. Point baseURL and add x-unillm-workspace-id.</span>
            <Link to="/api-reference" className="text-[#38BDF8] hover:underline">
              Full API Spec &rarr;
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LiveModelEstimator({ models }) {
  const [providerFilter, setProviderFilter] = useState('all');
  const [millionTokens, setMillionTokens] = useState(10);

  const filteredModels = useMemo(() => {
    if (providerFilter === 'all') return models;
    return models.filter((m) => String(m.provider || '').toLowerCase() === providerFilter);
  }, [models, providerFilter]);

  const estimateMonthlyCost = (m) => {
    const inCost = Number(m.inputCostPer1M) || 0;
    const outCost = Number(m.outputCostPer1M) || 0;
    return (millionTokens * (0.7 * inCost + 0.3 * outCost)).toFixed(2);
  };

  return (
    <section className="max-w-[1400px] mx-auto px-6 lg:px-12 pb-20 lg:pb-24 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#38BDF8]">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Live Registry & Cost Estimator</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-1.5">
            Transparent Pass-Through Model Matrix
          </h2>
          <p className="text-xs text-[#A6A39C] mt-1">
            Fetched live from <code className="text-[#42D6A4]">/api/v1/models</code>. Drag the
            volume slider to project monthly spend across providers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#111520] border border-white/10 text-xs font-mono">
            {[
              { id: 'all', label: 'All' },
              { id: 'gemini', label: 'Gemini' },
              { id: 'openai', label: 'OpenAI' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setProviderFilter(tab.id)}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  providerFilter === tab.id
                    ? 'bg-white text-black font-semibold'
                    : 'text-[#A6A39C] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-3 px-4 py-2 rounded-xl bg-[#111520] border border-white/10 text-xs font-mono">
            <span className="text-[#A6A39C]">Volume:</span>
            <input
              type="range"
              min={1}
              max={50}
              value={millionTokens}
              onChange={(e) => setMillionTokens(Number(e.target.value))}
              aria-label="Monthly token volume in millions"
              className="w-24 accent-[#42D6A4] cursor-pointer"
            />
            <span className="text-[#42D6A4] font-bold w-12 text-right">{millionTokens}M</span>
          </label>
        </div>
      </div>

      <div className="border-y border-white/12 divide-y divide-white/8">
        {filteredModels.length === 0 ? (
          <div className="p-8 text-center text-xs font-mono text-[#A6A39C]">
            Loading active models from UniLLM gateway registry...
          </div>
        ) : (
          filteredModels.map((m) => {
            const ctx = Number(m.contextWindow) || 128000;
            const ctxLabel =
              ctx >= 1000000 ? `${(ctx / 1000000).toFixed(2)}M ctx` : `${Math.round(ctx / 1000)}K ctx`;
            const ctxPercent = Math.min(100, Math.max(12, Math.round((ctx / 1048576) * 100)));
            const isGemini = String(m.provider || '').toLowerCase() === 'gemini';

            return (
              <Link
                key={m.id}
                to={`/models/${encodeURIComponent(m.id)}`}
                className="group px-3 sm:px-5 py-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center hover:bg-white/[0.03] transition-colors"
              >
                <div className="md:col-span-4 flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
                      isGemini
                        ? 'bg-[#42D6A4]/10 border-[#42D6A4]/30 text-[#42D6A4]'
                        : 'bg-[#FF7849]/10 border-[#FF7849]/30 text-[#FF7849]'
                    }`}
                  >
                    {isGemini ? <Cpu className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white group-hover:text-[#38BDF8] transition-colors truncate">
                      {m.name}
                    </div>
                    <div className="text-[10px] font-mono uppercase text-[#A6A39C]">
                      {m.providerLabel || m.provider} · {m.id}
                    </div>
                  </div>
                </div>

                <div className="md:col-span-3 space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono text-[#A6A39C]">
                    <span>Context Window</span>
                    <span className="text-white">{ctxLabel}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#090B10] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isGemini ? 'bg-[#42D6A4]' : 'bg-[#FF7849]'}`}
                      style={{ width: `${ctxPercent}%` }}
                    />
                  </div>
                </div>

                <div className="md:col-span-3 font-mono text-xs text-[#A6A39C] md:text-right">
                  In <span className="text-white">${m.inputCostPer1M}</span> · Out{' '}
                  <span className="text-white">${m.outputCostPer1M}</span>{' '}
                  <span className="text-[10px]">/1M</span>
                </div>

                <div className="md:col-span-2 flex items-center md:justify-end gap-2 font-mono">
                  <span className="px-2.5 py-1 rounded-lg bg-[#090B10] border border-white/10 text-xs text-[#42D6A4] font-semibold">
                    ${estimateMonthlyCost(m)}/mo
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#A6A39C] group-hover:translate-x-0.5 group-hover:text-white transition-all" />
                </div>
              </Link>
            );
          })
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="text-[#A6A39C]">Estimate assumes 70% input / 30% output token mix.</span>
        <div className="flex items-center gap-4">
          <Link to="/app/arena" className="text-[#FF7849] hover:underline">
            Launch Model Arena &rarr;
          </Link>
          <Link to="/models" className="text-[#42D6A4] hover:underline">
            Full Marketplace &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}

export function ClosingLaunchBand({ isAuthenticated }) {
  return (
    <section className="max-w-[1400px] mx-auto px-6 lg:px-12 pb-24">
      <div className="relative rounded-[28px] overflow-hidden border border-white/15 bg-[#0A0D14] p-8 sm:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 80% 20%, rgba(56,189,248,0.22), transparent 45%), radial-gradient(circle at 20% 80%, rgba(255,120,73,0.16), transparent 45%)'
          }}
          aria-hidden="true"
        />

        <div className="space-y-3 relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#42D6A4]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ready In 60 Seconds</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            One virtual key. Every upstream model.
          </h2>
          <p className="text-sm text-[#A6A39C] leading-relaxed">
            Provision isolated workspaces, enforce cryptographic key hashing and monthly spend
            ceilings, and stream live telemetry from day one.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10 shrink-0">
          <Link
            to={isAuthenticated ? '/app/api-keys' : '/signup'}
            className="px-7 py-3.5 rounded-xl font-bold text-xs text-[#0B0C0D] bg-[#FF7849] hover:bg-[#ff8a60] transition-all shadow-[0_4px_25px_rgba(255,120,73,0.3)] uppercase tracking-wider inline-flex items-center gap-2"
          >
            {isAuthenticated ? 'Manage API Keys' : 'Create Free Workspace'}
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/pricing"
            className="px-6 py-3.5 rounded-xl font-semibold text-xs text-white bg-white/5 hover:bg-white/10 border border-white/15 transition-all uppercase tracking-wider"
          >
            View Plans
          </Link>
        </div>
      </div>
    </section>
  );
}
