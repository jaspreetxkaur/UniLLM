export default function DocsApiPage() {
  const endpoints = [
    {
      method: 'POST',
      path: '/api/v1/chat/completions',
      auth: 'Bearer API Key or HTTP-only Cookie',
      desc: 'Executes a chat completion across registered providers with policy routing, semantic cache, budget guardrails, and MongoDB request telemetry.'
    },
    {
      method: 'GET',
      path: '/api/v1/models',
      auth: 'Public',
      desc: 'Returns registered Gemini & OpenAI model definitions including pricing per 1M tokens and context windows.'
    },
    {
      method: 'GET / POST / DELETE',
      path: '/api/keys',
      auth: 'Authenticated Session',
      desc: 'Lists workspace-scoped keys, provisions new SHA-256 hashed tokens, or revokes keys immediately.'
    },
    {
      method: 'GET / POST / PATCH / DELETE',
      path: '/api/policies',
      auth: 'Session (Write requires Admin/Owner)',
      desc: 'Manages priority-ordered routing conditions (`always`, `model`, `keyword`, `request_type`) and `fallback_chain` targets.'
    },
    {
      method: 'GET / DELETE',
      path: '/api/cache/metrics & /api/cache',
      auth: 'Session (Flush requires Admin/Owner)',
      desc: 'Inspects LRU hit/miss ratios, token savings, and purges stored cache entries.'
    },
    {
      method: 'GET / POST / DELETE',
      path: '/api/workspaces/:workspaceId/documents',
      auth: 'Authenticated Member (Org-scoped)',
      desc: 'Uploads, lists, downloads, and removes workspace Knowledge Base files via Multer disk storage.'
    }
  ];

  return (
    <div className="space-y-10 pb-20 text-white max-w-5xl">
      <div className="space-y-3 border-b border-[#292D34] pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#101216] border border-[#292D34] text-[11px] font-mono font-bold">
          <span className="w-2 h-2 rounded-full bg-[#42D6A4]" />
          OPENAI COMPATIBLE REST API v1
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">API Reference</h1>
        <p className="text-xs sm:text-sm text-[#A1A5AD]">
          Endpoint specifications, custom <code className="text-white">x-unillm-*</code> control headers, and response telemetry schemas.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-sm font-mono uppercase tracking-wider text-white">
          Custom Gateway Control Headers
        </h2>
        <div
          tabIndex={0}
          role="region"
          aria-label="Custom gateway headers"
          className="overflow-x-auto rounded-xl border border-[#292D34] bg-[#101216]"
        >
          <table className="w-full text-left text-xs">
            <thead className="bg-[#15181D] border-b border-[#292D34] text-[#A1A5AD] uppercase text-[10px] font-mono">
              <tr>
                <th scope="col" className="p-3.5">Header</th>
                <th scope="col" className="p-3.5">Type</th>
                <th scope="col" className="p-3.5">Behavior</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#292D34] text-[#A1A5AD]">
              <tr>
                <td className="p-3.5 font-mono text-white">Authorization</td>
                <td className="p-3.5 font-mono">Bearer token</td>
                <td className="p-3.5">Required when calling outside browser cookies (`Bearer sk-unillm-...`).</td>
              </tr>
              <tr>
                <td className="p-3.5 font-mono text-white">x-unillm-workspace-id</td>
                <td className="p-3.5 font-mono">UUID string</td>
                <td className="p-3.5">Scopes session-authenticated completions to a specific organization workspace.</td>
              </tr>
              <tr>
                <td className="p-3.5 font-mono text-white">bypassCache (body)</td>
                <td className="p-3.5 font-mono">boolean</td>
                <td className="p-3.5">Set `true` to force fresh upstream execution instead of semantic cache lookup.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-mono uppercase tracking-wider text-white">
          Implemented Backend Endpoints
        </h2>
        <div className="space-y-3">
          {endpoints.map((ep) => (
            <div
              key={ep.path}
              className="p-4 rounded-xl bg-[#101216] border border-[#292D34] space-y-2 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 font-mono font-bold text-emerald-300 text-[10px]">
                    {ep.method}
                  </span>
                  <code className="font-mono text-white font-semibold">{ep.path}</code>
                </div>
                <span className="font-mono text-[11px] text-[#6E7681]">{ep.auth}</span>
              </div>
              <p className="text-[#A1A5AD]">{ep.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

