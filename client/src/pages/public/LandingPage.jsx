import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Check,
  Copy,
  Cpu,
  Database,
  GitBranch,
  Layers,
  Lock,
  ShieldCheck,
  Terminal,
  Zap
} from 'lucide-react';
import { gatewayService } from '../../services/gatewayService.js';
import { useAuth } from '../../context/AuthContext.jsx';

const SDK_EXAMPLES = {
  javascript: `import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: '${typeof window !== 'undefined' ? window.location.origin : 'https://api.unillm.io'}/api/v1',
  apiKey: process.env.UNILLM_API_KEY,
  defaultHeaders: {
    'x-unillm-workspace-id': process.env.UNILLM_WORKSPACE_ID
  }
});

const completion = await client.chat.completions.create({
  model: 'gemini-3.6-flash',
  messages: [{ role: 'user', content: 'Summarize SLA metrics.' }]
});`,
  python: `from openai import OpenAI

client = OpenAI(
    base_url="${typeof window !== 'undefined' ? window.location.origin : 'https://api.unillm.io'}/api/v1",
    api_key="sk-unillm-..."
)

response = client.chat.completions.create(
    model="gpt-4o-mini",
    messages=[{"role": "user", "content": "Generate architecture summary."}]
)`,
  curl: `curl -X POST ${typeof window !== 'undefined' ? window.location.origin : 'https://api.unillm.io'}/api/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer sk-unillm-..." \\
  -d '{
    "model": "gemini-3.6-flash",
    "messages": [{"role": "user", "content": "Explain gateway failover"}]
  }'`
};

const ROUTE_MODES = [
  {
    id: 'lowest-latency',
    label: 'Lowest Latency',
    primary: 'gemini-3.6-flash',
    fallback: 'gpt-4o-mini',
    latency: '142ms',
    cache: 'Semantic LRU + SHA-256'
  },
  {
    id: 'lowest-cost',
    label: 'Cost Optimized',
    primary: 'gpt-4o-mini',
    fallback: 'gemini-3.6-flash',
    latency: '198ms',
    cache: 'Zero-egress Cache Hit'
  },
  {
    id: 'high-reliability',
    label: 'High Reliability',
    primary: 'gpt-4o',
    fallback: 'gemini-3.7-flash → gemini-flash-latest',
    latency: '310ms',
    cache: 'Multi-Provider Failover Chain'
  }
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [models, setModels] = useState([]);
  const [sdkTab, setSdkTab] = useState('javascript');
  const [routeMode, setRouteMode] = useState(ROUTE_MODES[0]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    gatewayService
      .getModels(controller.signal)
      .then((list) => setModels(list || []))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const handleCopySdk = async () => {
    try {
      await navigator.clipboard.writeText(SDK_EXAMPLES[sdkTab]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="relative overflow-hidden w-full bg-[#0B0C0D] text-[#F2EFE8] font-sans">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[520px] bg-gradient-to-b from-[#FF7849]/[0.06] via-[#42D6A4]/[0.03] to-transparent blur-[160px] pointer-events-none" />

      {/* SECTION 1: HERO */}
      <section className="relative pt-14 pb-20 lg:pt-24 lg:pb-28 border-b border-[rgba(242,239,232,0.12)]">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#141615] border border-[rgba(242,239,232,0.14)] text-[11px] font-mono tracking-widest text-[#A6A39C] uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#42D6A4] animate-pulse" />
              AI Infrastructure / Unified Gateway
            </div>

            <h1 className="font-sans font-extrabold text-4xl sm:text-6xl lg:text-[64px] tracking-[-0.03em] text-[#F2EFE8] leading-[1.04]">
              One gateway.
              <br />
              Every model.
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F2EFE8] via-[#F2EFE8] to-[#A6A39C]">
                Under your control.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#A6A39C] leading-relaxed max-w-xl">
              Connect applications to Gemini and OpenAI models through one OpenAI-compatible API.
              Enforce workspace budgets, semantic caching, priority failover rules, and live
              MongoDB telemetry without rewriting integration code.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to={isAuthenticated ? '/app/api-keys' : '/signup'}
                className="px-7 py-3.5 rounded-lg font-bold text-xs text-[#0B0C0D] bg-[#FF7849] hover:bg-[#ff8a60] transition-all shadow-[0_4px_25px_rgba(255,120,73,0.3)] uppercase tracking-wider inline-flex items-center gap-2"
              >
                {isAuthenticated ? 'Open Console' : 'Get Your API Key'}
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/docs"
                className="px-7 py-3.5 rounded-lg font-semibold text-xs text-[#F2EFE8] bg-[#141615] hover:bg-[#1E2220] border border-[rgba(242,239,232,0.14)] transition-all uppercase tracking-wider"
              >
                Read Documentation
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[rgba(242,239,232,0.1)] font-mono text-xs max-w-lg">
              <div>
                <span className="text-[10px] text-[#A6A39C] block uppercase">Gateway Hop</span>
                <span className="text-sm font-bold text-[#F2EFE8]">&lt; 1 ms</span>
              </div>
              <div>
                <span className="text-[10px] text-[#A6A39C] block uppercase">Auth Model</span>
                <span className="text-sm font-bold text-[#42D6A4]">SHA-256 + JWT</span>
              </div>
              <div>
                <span className="text-[10px] text-[#A6A39C] block uppercase">Model Markup</span>
                <span className="text-sm font-bold text-[#FF7849]">0% Direct</span>
              </div>
            </div>
          </div>

          {/* Right: Living 3D Gateway Prism */}
          <div className="lg:col-span-6 flex items-center justify-center relative">
            <div className="hero-stage-viewport">
              <div className="hero-orbital-ring hero-orbital-ring-1" />
              <div className="hero-orbital-ring hero-orbital-ring-2" />

              <svg
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
                viewBox="0 0 540 440"
                fill="none"
              >
                <line
                  x1="90"
                  y1="100"
                  x2="270"
                  y2="220"
                  stroke="#42D6A4"
                  strokeWidth="1.5"
                  className="hero-svg-packet-line"
                />
                <line
                  x1="450"
                  y1="110"
                  x2="270"
                  y2="220"
                  stroke="#FF7849"
                  strokeWidth="1.5"
                  className="hero-svg-packet-line"
                />
                <line
                  x1="270"
                  y1="220"
                  x2="110"
                  y2="340"
                  stroke="#38BDF8"
                  strokeWidth="1.5"
                  className="hero-svg-packet-line"
                />
                <line
                  x1="270"
                  y1="220"
                  x2="430"
                  y2="340"
                  stroke="#42D6A4"
                  strokeWidth="1.5"
                  className="hero-svg-packet-line"
                />
              </svg>

              <div className="hero-gateway-core">
                <div className="hero-core-prism flex flex-col items-center justify-center text-center p-5">
                  <img src="/unillm-icon.svg" alt="UniLLM Core" className="w-11 h-11 mb-3" />
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#42D6A4]">
                    Gateway Router
                  </span>
                  <span className="text-sm font-bold text-white mt-1">
                    /api/v1/chat/completions
                  </span>
                  <span className="text-[10px] font-mono text-[#A6A39C] mt-1">
                    Policy + Cache + Failover
                  </span>
                </div>
                <div className="hero-prism-hull" />
              </div>

              <div className="hero-satellite-node top-10 left-4 sm:left-8">
                <Cpu className="w-4 h-4 text-[#42D6A4]" />
                <div className="text-[11px] font-mono">
                  <div className="text-white font-semibold">Gemini Flash</div>
                  <div className="text-[#A6A39C] text-[10px]">Google AI Edge</div>
                </div>
              </div>

              <div className="hero-satellite-node top-12 right-4 sm:right-8">
                <Zap className="w-4 h-4 text-[#FF7849]" />
                <div className="text-[11px] font-mono">
                  <div className="text-white font-semibold">GPT-4o / Mini</div>
                  <div className="text-[#A6A39C] text-[10px]">OpenAI Upstream</div>
                </div>
              </div>

              <div className="hero-satellite-node bottom-10 left-6 sm:left-12">
                <Database className="w-4 h-4 text-sky-400" />
                <div className="text-[11px] font-mono">
                  <div className="text-white font-semibold">Semantic Cache</div>
                  <div className="text-[#A6A39C] text-[10px]">SHA-256 Dedupe</div>
                </div>
              </div>

              <div className="hero-satellite-node bottom-10 right-6 sm:right-12">
                <ShieldCheck className="w-4 h-4 text-[#42D6A4]" />
                <div className="text-[11px] font-mono">
                  <div className="text-white font-semibold">Budget Guard</div>
                  <div className="text-[#A6A39C] text-[10px]">MongoDB Ledger</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: CORE ARCHITECTURE CAPABILITIES */}
      <section className="max-w-[1400px] mx-auto px-6 lg:px-12 py-20 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#42D6A4]">
              Control Plane Architecture
            </span>
            <h2 className="text-3xl font-bold text-[#F2EFE8] mt-2">
              Everything required to operate production LLMs
            </h2>
          </div>
          <Link to="/product" className="text-xs font-mono text-[#FF7849] hover:underline">
            Explore Platform Modules &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: GitBranch,
              title: 'Deterministic Policy Routing',
              body: 'Route completions by keyword, model alias, or request type with ordered multi-provider fallback chains when upstream endpoints error.'
            },
            {
              icon: Database,
              title: 'Semantic LRU Cache',
              body: 'Serve normalized identical prompts in single-digit milliseconds while recording exact tokens and USD saved.'
            },
            {
              icon: Layers,
              title: 'Multi-Workspace Isolation',
              body: 'Scope API keys, knowledge-base document uploads, and Socket.IO telemetry cleanly across engineering teams.'
            },
            {
              icon: ShieldCheck,
              title: 'Org & Member Budget Caps',
              body: 'Hard-limit spend enforcement checks MongoDB balances before dispatching upstream inference.'
            },
            {
              icon: Activity,
              title: 'Real-Time Socket.IO Traces',
              body: 'Watch latency percentiles, token counts, failover events, and request payloads stream live into the workspace console.'
            },
            {
              icon: Lock,
              title: 'Enterprise RBAC & Audit Trail',
              body: 'HTTP-only JWT session cookies, hashed API keys, member suspension controls, and immutable audit logs.'
            }
          ].map((item) => (
            <div
              key={item.title}
              className="p-6 rounded-2xl bg-[#141615] border border-[rgba(242,239,232,0.12)] hover:border-[rgba(66,214,164,0.35)] transition-colors space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-[#0B0C0D] border border-[rgba(242,239,232,0.12)] flex items-center justify-center text-[#42D6A4]">
                <item.icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-white">{item.title}</h3>
              <p className="text-xs text-[#A6A39C] leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: INTERACTIVE SDK & ROUTING SHOWCASE */}
      <section className="max-w-[1400px] mx-auto px-6 lg:px-12 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Code Integration Card */}
          <div className="rounded-2xl bg-[#141615] border border-[rgba(242,239,232,0.12)] overflow-hidden flex flex-col">
            <div className="px-5 py-3.5 bg-[#0B0C0D] border-b border-[rgba(242,239,232,0.12)] flex items-center justify-between">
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
                    className={`px-2.5 py-1 rounded transition-colors ${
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
                  onClick={handleCopySdk}
                  className="ml-2 p-1.5 rounded bg-[#141615] border border-[rgba(242,239,232,0.12)] text-[#A6A39C] hover:text-white"
                  aria-label="Copy snippet"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#42D6A4]" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            <pre className="p-5 font-mono text-xs text-[#F2EFE8] overflow-x-auto leading-relaxed flex-1">
              <code>{SDK_EXAMPLES[sdkTab]}</code>
            </pre>
          </div>

          {/* Interactive Routing Mode Card */}
          <div className="rounded-2xl bg-[#141615] border border-[rgba(242,239,232,0.12)] p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#FF7849]">
                Interactive Policy Engine
              </span>
              <h3 className="text-xl font-bold text-white">
                Simulate Dynamic Routing Behavior
              </h3>
              <p className="text-xs text-[#A6A39C]">
                Select a routing strategy to preview how UniLLM chooses upstream providers and
                failover chains.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {ROUTE_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setRouteMode(m)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    routeMode.id === m.id
                      ? 'bg-[#42D6A4]/15 border-[#42D6A4]/40 text-[#42D6A4]'
                      : 'bg-[#0B0C0D] border-[rgba(242,239,232,0.12)] text-[#A6A39C] hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-[#0B0C0D] border border-[rgba(242,239,232,0.12)] font-mono text-xs space-y-2.5">
              <div className="flex justify-between">
                <span className="text-[#A6A39C]">Primary Target</span>
                <span className="text-[#42D6A4] font-semibold">{routeMode.primary}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A6A39C]">Failover Chain</span>
                <span className="text-white">{routeMode.fallback}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A6A39C]">Expected Dispatch</span>
                <span className="text-[#FF7849]">{routeMode.latency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A6A39C]">Optimization Layer</span>
                <span className="text-sky-300">{routeMode.cache}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: LIVE REGISTERED MODEL CATALOG PREVIEW */}
      <section className="max-w-[1400px] mx-auto px-6 lg:px-12 pb-24 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">Live Registered Models</h2>
            <p className="text-xs text-[#A6A39C] mt-1">
              Served dynamically from the UniLLM Gateway model registry.
            </p>
          </div>
          <Link to="/models" className="text-xs font-mono text-[#42D6A4] hover:underline">
            View Full Marketplace &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {models.map((m) => (
            <Link
              key={m.id}
              to={`/models/${encodeURIComponent(m.id)}`}
              className="p-4 rounded-xl bg-[#141615] border border-[rgba(242,239,232,0.12)] hover:border-[#42D6A4]/50 transition-colors space-y-2"
            >
              <div className="text-[10px] font-mono uppercase text-[#42D6A4]">
                {m.providerLabel || m.provider}
              </div>
              <div className="text-sm font-semibold text-white truncate">{m.name}</div>
              <div className="text-[11px] font-mono text-[#A6A39C]">
                In ${m.inputCostPer1M} · Out ${m.outputCostPer1M}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

