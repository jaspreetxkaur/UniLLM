import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Play, Terminal } from 'lucide-react';

const LANG_SNIPPETS = {
  nodejs: `import OpenAI from 'openai';

const unillm = new OpenAI({
  baseURL: '${typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'}/api/v1',
  apiKey: process.env.UNILLM_API_KEY
});

const res = await unillm.chat.completions.create({
  model: 'gemini-3.6-flash',
  messages: [{ role: 'user', content: 'Hello UniLLM!' }]
});`,
  python: `from openai import OpenAI

client = OpenAI(
    base_url="${typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'}/api/v1",
    api_key="sk-unillm-..."
)

res = client.chat.completions.create(
    model="gpt-4o-mini",
    messages=[{"role": "user", "content": "Hello UniLLM!"}]
)`,
  curl: `curl -X POST ${typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'}/api/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer sk-unillm-..." \\
  -d '{"model":"gemini-3.6-flash","messages":[{"role":"user","content":"Hello UniLLM!"}]}'`
};

export default function DevelopersPage() {
  const [lang, setLang] = useState('nodejs');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(LANG_SNIPPETS[lang]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore copy failure
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-6 lg:px-12 py-20 space-y-16 text-[#F2EFE8]">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#141615] border border-[rgba(242,239,232,0.14)] text-[11px] font-mono uppercase text-[#42D6A4]">
            <Terminal className="w-3.5 h-3.5" />
            OpenAI Wire Parity
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            Standardized inference. Drop-in SDK compatibility.
          </h1>
          <p className="text-sm text-[#A6A39C] leading-relaxed">
            Keep your official OpenAI, LangChain, or HTTP clients unchanged. Point `baseURL` to{' '}
            <code className="text-white">/api/v1</code> and manage routing policies, workspace isolation,
            and cost caps centrally from the console.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/docs"
              className="px-6 py-3 rounded-lg bg-[#FF7849] hover:bg-[#ff8a60] text-[#0B0C0D] font-bold text-xs uppercase tracking-wider"
            >
              5-Minute Quickstart
            </Link>
            <Link
              to="/api-reference"
              className="px-6 py-3 rounded-lg bg-[#141615] hover:bg-[#1E2220] border border-[rgba(242,239,232,0.14)] text-white font-semibold text-xs uppercase tracking-wider inline-flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5 text-[#42D6A4]" />
              API Reference
            </Link>
          </div>
        </div>

        <div className="rounded-2xl bg-[#141615] border border-[rgba(242,239,232,0.14)] overflow-hidden">
          <div className="px-4 py-3 bg-[#0B0C0D] border-b border-[rgba(242,239,232,0.12)] flex items-center justify-between text-xs font-mono">
            <div className="flex gap-1.5">
              {['nodejs', 'python', 'curl'].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setLang(k)}
                  className={`px-3 py-1 rounded ${
                    lang === k ? 'bg-[#FF7849] text-black font-bold' : 'text-[#A6A39C] hover:text-white'
                  }`}
                >
                  {k === 'nodejs' ? 'Node.js' : k === 'python' ? 'Python' : 'cURL'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#141615] border border-[rgba(242,239,232,0.12)] text-[#A6A39C] hover:text-white"
            >
              {copied ? <Check className="w-3 h-3 text-[#42D6A4]" /> : <Copy className="w-3 h-3" />}
              Copy
            </button>
          </div>
          <pre className="p-5 font-mono text-xs text-[#F2EFE8] overflow-x-auto leading-relaxed">
            <code>{LANG_SNIPPETS[lang]}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}

