import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { gatewayService } from '../../services/gatewayService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { HeroGatewayPrism } from '../../components/public/HeroGatewayPrism.jsx';
import {
  ArchitectureBentoCanvas,
  ClosingLaunchBand,
  LiveGatewaySimulator,
  LiveModelEstimator,
  SignalMarqueeStrip
} from '../../components/public/LandingShowcase.jsx';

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
    api_key="unillm_live_..."
)

response = client.chat.completions.create(
    model="gpt-4o-mini",
    messages=[{"role": "user", "content": "Generate architecture summary."}]
)`,
  curl: `curl -X POST ${typeof window !== 'undefined' ? window.location.origin : 'https://api.unillm.io'}/api/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer unillm_live_..." \\
  -H "x-unillm-workspace-id: ws_prod_core" \\
  -d '{
    "model": "gemini-3.6-flash",
    "messages": [{"role": "user", "content": "Explain gateway failover"}]
  }'`
};

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [models, setModels] = useState([]);
  const [sdkTab, setSdkTab] = useState('javascript');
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

      {/* SECTION 1: HERO (PRESERVED 3D UNILLM GATEWAY PRISM) */}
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

          {/* Right: Futuristic 3D UniLLM Gateway Prism */}
          <div className="lg:col-span-6 flex items-center justify-center relative">
            <HeroGatewayPrism />
          </div>
        </div>
      </section>

      {/* SECTION 1B: LIVE SIGNAL TICKER */}
      <SignalMarqueeStrip />

      {/* SECTION 2: LIVE PROMPT-TO-GATEWAY ROUTING SIMULATOR */}
      <LiveGatewaySimulator />

      {/* SECTION 3: ASYMMETRIC BENTO TELEMETRY & SDK CANVAS */}
      <ArchitectureBentoCanvas
        sdkExamples={SDK_EXAMPLES}
        sdkTab={sdkTab}
        setSdkTab={setSdkTab}
        copied={copied}
        onCopySdk={handleCopySdk}
      />

      {/* SECTION 4: BORDERLESS LIVE REGISTERED MODELS & COST ESTIMATOR */}
      <LiveModelEstimator models={models} />

      {/* SECTION 5: CLOSING LAUNCH STRIP */}
      <ClosingLaunchBand isAuthenticated={isAuthenticated} />
    </div>
  );
}
