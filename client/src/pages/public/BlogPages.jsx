import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';

const BLOG_POSTS = [
  {
    slug: 'multi-provider-failover-architecture',
    title: 'Designing Zero-Downtime LLM Failover Across Gemini and OpenAI',
    tag: 'Architecture',
    date: 'Engineering Blog',
    readTime: '5 min read',
    summary:
      'How UniLLM evaluates priority routing rules and falls back across upstream providers automatically when rate limits or outages occur.',
    body: [
      'Relying on a single foundation model provider creates an unacceptable single point of failure for customer-facing AI workflows. Rate limits, transient 5xx responses, and regional latency spikes happen unpredictably.',
      'UniLLM solves this directly at the gateway layer: every completion request first checks active organization Routing Policies ordered by ascending priority number, selects the primary model, and executes fallback_chain models sequentially if upstream errors occur.',
      'Every fallback hop is recorded inside MongoDB AiRequest telemetry and emitted in real time over Socket.IO so engineering teams maintain complete observability.'
    ]
  },
  {
    slug: 'semantic-caching-cost-reduction',
    title: 'Cutting Gateway Latency & Output Token Spend with Semantic Caching',
    tag: 'Performance',
    date: 'Engineering Blog',
    readTime: '4 min read',
    summary:
      'Inside UniLLM’s SHA-256 prompt normalization pipeline that serves repeated requests in milliseconds with zero upstream billing.',
    body: [
      'Repeated evaluation prompts, onboarding assistants, and deterministic extraction pipelines frequently trigger identical completions across microservices.',
      'UniLLM’s in-memory LRU cache normalizes message payloads, model aliases, and temperature configuration into deterministic keys, returning cached responses immediately while recording exact token and USD savings metrics.'
    ]
  },
  {
    slug: 'workspace-rbac-and-budget-guardrails',
    title: 'Multi-Tenant Workspace Isolation & Real-Time Spend Caps',
    tag: 'Governance',
    date: 'Engineering Blog',
    readTime: '6 min read',
    summary:
      'Isolating API keys, Knowledge Base documents, and per-member quotas using HTTP-only JWT cookies and MongoDB ledgers.',
    body: [
      'Scaling AI adoption inside an organization requires separating staging sandboxes from production microservices cleanly.',
      'UniLLM binds API keys and uploaded knowledge documents to strict workspace and organization IDs, verifying hard monthly budget limits before dispatching upstream inference.'
    ]
  }
];

export function BlogPage() {
  return (
    <div className="max-w-[1200px] mx-auto px-6 lg:px-12 py-20 space-y-12 text-[#F2EFE8]">
      <div className="border-b border-[rgba(242,239,232,0.12)] pb-8 space-y-3">
        <span className="text-[11px] font-mono uppercase tracking-widest text-[#42D6A4]">
          UniLLM Lounge &amp; Engineering Journal
        </span>
        <h1 className="text-4xl font-extrabold text-white">Engineering Articles</h1>
        <p className="text-sm text-[#A6A39C]">
          Deep dives on AI gateway architecture, failover routing, semantic caching, and governance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {BLOG_POSTS.map((post) => (
          <Link
            key={post.slug}
            to={`/blog/${post.slug}`}
            className="p-6 rounded-2xl bg-[#141615] border border-[rgba(242,239,232,0.12)] hover:border-[#42D6A4]/50 transition-colors flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded bg-[#0B0C0D] border border-[rgba(242,239,232,0.12)] text-[#FF7849]">
                {post.tag}
              </span>
              <h2 className="text-lg font-bold text-white leading-snug">{post.title}</h2>
              <p className="text-xs text-[#A6A39C] leading-relaxed">{post.summary}</p>
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-[#6E7681] pt-3 border-t border-[rgba(242,239,232,0.08)]">
              <span>{post.date}</span>
              <span>{post.readTime}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((p) => p.slug === slug) || BLOG_POSTS[0];

  return (
    <div className="max-w-3xl mx-auto px-6 py-20 space-y-8 text-[#F2EFE8]">
      <Link to="/blog" className="inline-flex items-center gap-1.5 text-xs text-[#A6A39C] hover:text-white">
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Lounge
      </Link>

      <div className="space-y-4 border-b border-[rgba(242,239,232,0.12)] pb-8">
        <span className="text-[11px] font-mono uppercase text-[#42D6A4]">{post.tag}</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
          {post.title}
        </h1>
        <div className="flex items-center gap-4 text-xs font-mono text-[#A6A39C]">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            {post.date}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {post.readTime}
          </span>
        </div>
      </div>

      <div className="space-y-5 text-sm text-[#D6D3CB] leading-relaxed">
        {post.body.map((para) => (
          <p key={para}>{para}</p>
        ))}
      </div>
    </div>
  );
}

