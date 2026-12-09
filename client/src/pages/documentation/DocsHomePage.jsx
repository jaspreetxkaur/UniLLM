import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Search, Terminal } from 'lucide-react';

const QUICKSTART_SNIPPETS = {
  python: `from openai import OpenAI

client = OpenAI(
    base_url="${typeof window !== 'undefined' ? window.location.origin : 'https://api.unillm.io'}/api/v1",
    api_key="YOUR_UNILLM_API_KEY"
)

response = client.chat.completions.create(
    model="gemini-3.6-flash",
    messages=[
        {"role": "system", "content": "You are a concise assistant."},
        {"role": "user", "content": "Summarize gateway routing."}
    ],
    temperature=0.2
)
print(response.choices[0].message.content)`,
  javascript: `import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: '${typeof window !== 'undefined' ? window.location.origin : 'https://api.unillm.io'}/api/v1',
  apiKey: process.env.UNILLM_API_KEY
});

const completion = await client.chat.completions.create({
  model: 'gpt-4o-mini',
  messages: [{ role: 'user', content: 'Hello from Node.js!' }]
});`,
  curl: `curl -X POST ${typeof window !== 'undefined' ? window.location.origin : 'https://api.unillm.io'}/api/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer sk-unillm-..." \\
  -d '{
    "model": "gemini-3.6-flash",
    "messages": [{"role": "user", "content": "Explain semantic caching"}]
  }'`
};

export default function DocsHomePage() {
  const [lang, setLang] = useState('python');
  const [copied, setCopied] = useState(false);
  const [topicFilter, setTopicFilter] = useState('');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(QUICKSTART_SNIPPETS[lang]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore copy error
    }
  };

  const matchTopic = (text) =>
    !topicFilter.trim() || text.toLowerCase().includes(topicFilter.trim().toLowerCase());

  return (
    <div className="space-y-12 pb-20 text-[#F2EFE8]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[rgba(242,239,232,0.12)]">
        <div className="space-y-1">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded bg-[#141615] border border-[rgba(242,239,232,0.12)] text-[10px] font-mono uppercase text-[#42D6A4]">
            Core Documentation
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            Developer Documentation
          </h1>
          <p className="text-xs sm:text-sm text-[#A6A39C]">
            Connect applications to UniLLM’s unified gateway and configure workspace routing in minutes.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#A6A39C] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            placeholder="Filter sections..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#141615] border border-[rgba(242,239,232,0.12)] text-xs text-white"
          />
        </div>
      </div>

      {matchTopic('quickstart ingress endpoint sdk python node curl') && (
        <section id="quickstart" className="space-y-4 scroll-mt-24">
          <span className="text-[10px] font-mono uppercase text-[#FF7849] font-bold">STEP 01 · QUICKSTART</span>
          <h2 className="text-2xl font-bold text-white">Ingress Endpoint &amp; Drop-In SDKs</h2>
          <p className="text-xs sm:text-sm text-[#A6A39C] leading-relaxed">
            UniLLM implements the OpenAI v1 chat completions schema. Point your official SDK or HTTP
            client to <code className="text-[#42D6A4]">/api/v1</code> and pass a scoped API key.
          </p>

          <div className="rounded-xl border border-[rgba(242,239,232,0.12)] bg-[#141615] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#0B0C0D] border-b border-[rgba(242,239,232,0.1)] font-mono text-xs">
              <div className="flex gap-2">
                {['python', 'javascript', 'curl'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setLang(t)}
                    className={`px-3 py-1 rounded font-bold ${
                      lang === t ? 'bg-[#FF7849] text-[#0B0C0D]' : 'text-[#A6A39C] hover:text-white'
                    }`}
                  >
                    {t === 'python' ? 'Python' : t === 'javascript' ? 'Node.js' : 'cURL'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#141615] border border-[rgba(242,239,232,0.12)] text-[#A6A39C] hover:text-white"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#42D6A4]" /> : <Copy className="w-3.5 h-3.5" />}
                Copy
              </button>
            </div>
            <pre className="p-5 font-mono text-xs text-[#F2EFE8] bg-[#0B0C0D] overflow-x-auto leading-relaxed">
              <code>{QUICKSTART_SNIPPETS[lang]}</code>
            </pre>
          </div>
        </section>
      )}

      {matchTopic('authentication cookie bearer workspace api key') && (
        <section id="authentication" className="space-y-3 scroll-mt-24 pt-6 border-t border-[rgba(242,239,232,0.1)]">
          <span className="text-[10px] font-mono uppercase text-[#FF7849] font-bold">STEP 02 · AUTHENTICATION</span>
          <h2 className="text-xl font-bold text-white">Dual-Mode Authentication</h2>
          <p className="text-xs sm:text-sm text-[#A6A39C] leading-relaxed">
            External services authenticate via <code className="text-white">Authorization: Bearer sk-unillm-...</code>.
            Console &amp; Playground requests use HTTP-only signed session cookies (`unillm_token`) and
            may specify <code className="text-[#42D6A4]">x-unillm-workspace-id</code> to attribute requests to a specific workspace.
          </p>
        </section>
      )}

      {matchTopic('making requests response format telemetry cache') && (
        <section id="making-requests" className="space-y-3 scroll-mt-24 pt-6 border-t border-[rgba(242,239,232,0.1)]">
          <span className="text-[10px] font-mono uppercase text-[#FF7849] font-bold">STEP 03 · REQUEST &amp; TELEMETRY</span>
          <h2 className="text-xl font-bold text-white">Response &amp; Gateway Telemetry Metadata</h2>
          <p className="text-xs sm:text-sm text-[#A6A39C] leading-relaxed">
            Every completion preserves standard <code className="text-white">choices</code> and{' '}
            <code className="text-white">usage</code> fields alongside a <code className="text-[#42D6A4]">unillm_telemetry</code> object reporting <code className="text-white">requestId</code>,{' '}
            <code className="text-white">latencyMs</code>, <code className="text-white">costUsd</code>, <code className="text-white">cacheStatus</code>, and <code className="text-white">isFallback</code>.
          </p>
        </section>
      )}

      {matchTopic('rate limits errors quotas 401 402 429') && (
        <section id="errors" className="space-y-3 scroll-mt-24 pt-6 border-t border-[rgba(242,239,232,0.1)]">
          <span className="text-[10px] font-mono uppercase text-[#FF7849] font-bold">STEP 04 · ERRORS &amp; RATE LIMITS</span>
          <h2 className="text-xl font-bold text-white">Standard Status Codes</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div className="p-3.5 rounded-lg bg-[#141615] border border-[rgba(242,239,232,0.12)]">
              <div className="text-rose-400 font-bold">401 Unauthorized</div>
              <div className="text-[#A6A39C] mt-1 font-sans">Missing, expired, or revoked key/cookie.</div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#141615] border border-[rgba(242,239,232,0.12)]">
              <div className="text-amber-400 font-bold">402 / 403 Budget Exceeded</div>
              <div className="text-[#A6A39C] mt-1 font-sans">Organization or member hard spending limit reached.</div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#141615] border border-[rgba(242,239,232,0.12)]">
              <div className="text-sky-400 font-bold">429 Rate Limited</div>
              <div className="text-[#A6A39C] mt-1 font-sans">Gateway protection or upstream throttling triggered.</div>
            </div>
          </div>

          <div className="pt-4">
            <Link
              to="/api-reference"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#141615] hover:bg-[#1C201E] border border-[rgba(242,239,232,0.14)] text-xs font-semibold text-white"
            >
              <Terminal className="w-4 h-4 text-[#42D6A4]" />
              Browse Full REST API Reference &rarr;
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

