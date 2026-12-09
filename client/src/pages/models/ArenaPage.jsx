import { useEffect, useState } from 'react';
import { Award, Play, Sparkles, Timer, Zap } from 'lucide-react';
import { gatewayService } from '../../services/gatewayService.js';
import { useWorkspace } from '../../context/WorkspaceContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function ArenaPage() {
  const { activeWorkspace } = useWorkspace();
  const toast = useToast();

  const [models, setModels] = useState([]);
  const [selectedModels, setSelectedModels] = useState([
    'gemini-3.6-flash',
    'gpt-4o-mini'
  ]);
  const [prompt, setPrompt] = useState(
    'Explain how an AI Gateway improves reliability when an upstream LLM provider experiences rate-limit spikes.'
  );
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    gatewayService
      .getModels(controller.signal)
      .then((catalog) => {
        if (catalog?.length) {
          setModels(catalog);
          setSelectedModels(catalog.slice(0, 2).map((m) => m.id));
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const toggleModel = (id) => {
    setSelectedModels((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) {
          toast.info('Select at least 2 models for side-by-side comparison');
          return prev;
        }
        return prev.filter((m) => m !== id);
      }
      if (prev.length >= 4) {
        toast.info('Maximum 4 models can be compared at once');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleRunComparison = async (e) => {
    e.preventDefault();
    if (!prompt.trim() || running) return;

    setRunning(true);
    const initial = {};
    for (const id of selectedModels) {
      initial[id] = { status: 'loading' };
    }
    setResults(initial);

    await Promise.allSettled(
      selectedModels.map(async (modelId) => {
        try {
          const data = await gatewayService.chatCompletion({
            model: modelId,
            messages: [{ role: 'user', content: prompt.trim() }],
            temperature: 0.7,
            max_tokens: 768,
            bypassCache: true,
            workspaceId: activeWorkspace?.id
          });

          setResults((prev) => ({
            ...prev,
            [modelId]: {
              status: 'done',
              content: data?.choices?.[0]?.message?.content || '',
              latencyMs: data?.unillm_telemetry?.latencyMs ?? 0,
              costUsd: data?.unillm_telemetry?.costUsd ?? 0,
              tokens: data?.usage?.total_tokens ?? 0,
              provider: data?.unillm_telemetry?.provider || 'gateway',
              isFallback: Boolean(data?.unillm_telemetry?.isFallback)
            }
          }));
        } catch (err) {
          setResults((prev) => ({
            ...prev,
            [modelId]: {
              status: 'error',
              error: err.message || 'Execution failed'
            }
          }));
        }
      })
    );

    setRunning(false);
  };

  const completedEntries = Object.entries(results).filter(
    ([, val]) => val?.status === 'done'
  );
  const fastestModelId =
    completedEntries.length > 0
      ? completedEntries.reduce((best, curr) =>
          curr[1].latencyMs < best[1].latencyMs ? curr : best
        )[0]
      : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-normal text-white tracking-tight">
          Multi-Model Arena
        </h1>
        <p className="text-xs text-[#A1A5AD] mt-1">
          Benchmark up to 4 models simultaneously on identical prompts through live gateway execution.
        </p>
      </div>

      <form
        onSubmit={handleRunComparison}
        className="rounded-xl bg-[#101216] border border-[#292D34] p-5 space-y-4"
      >
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#A1A5AD] mb-2">
            Select Models (2–4)
          </div>
          <div className="flex flex-wrap gap-2">
            {models.map((m) => {
              const active = selectedModels.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleModel(m.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-[#0B0C0D] border-[#292D34] text-[#A1A5AD] hover:text-white'
                  }`}
                >
                  {m.name || m.id}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="arena-prompt" className="block text-xs font-medium text-[#F5F5F5] mb-1.5">
            Benchmark Prompt
          </label>
          <textarea
            id="arena-prompt"
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-xs text-white focus:outline-none focus:border-emerald-400"
          />
        </div>

        <div className="flex justify-between items-center">
          <span className="text-[11px] font-mono text-[#A1A5AD]">
            Bypassing semantic cache for fair latency benchmarking
          </span>
          <button
            type="submit"
            disabled={running || !prompt.trim()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            {running ? 'Running Comparison...' : 'Run Comparison'}
          </button>
        </div>
      </form>

      <div
        className={`grid grid-cols-1 ${
          selectedModels.length === 2
            ? 'lg:grid-cols-2'
            : selectedModels.length === 3
            ? 'lg:grid-cols-3'
            : 'lg:grid-cols-2 xl:grid-cols-4'
        } gap-4`}
      >
        {selectedModels.map((modelId) => {
          const meta = models.find((m) => m.id === modelId);
          const res = results[modelId];
          const isFastest = fastestModelId === modelId;

          return (
            <div
              key={modelId}
              className={`rounded-xl bg-[#101216] border p-4 flex flex-col gap-3 min-h-[300px] ${
                isFastest ? 'border-emerald-500/50' : 'border-[#292D34]'
              }`}
            >
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#292D34]">
                <div>
                  <h2 className="text-sm font-semibold text-white">{meta?.name || modelId}</h2>
                  <span className="text-[10px] font-mono text-[#A1A5AD]">{modelId}</span>
                </div>
                {isFastest && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono text-emerald-300">
                    <Award className="w-3 h-3" />
                    Fastest
                  </span>
                )}
              </div>

              {!res && (
                <div className="flex-1 flex flex-col items-center justify-center text-center text-xs text-[#6E7681]">
                  <Sparkles className="w-5 h-5 mb-2 opacity-40" />
                  Run comparison to measure output quality &amp; latency.
                </div>
              )}

              {res?.status === 'loading' && (
                <div className="flex-1 flex items-center justify-center text-xs font-mono text-emerald-400 gap-2">
                  <Zap className="w-4 h-4 animate-pulse" />
                  Executing...
                </div>
              )}

              {res?.status === 'error' && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300">
                  {res.error}
                </div>
              )}

              {res?.status === 'done' && (
                <>
                  <div className="flex-1 text-xs text-[#F5F5F5] leading-relaxed whitespace-pre-wrap overflow-y-auto max-h-[360px]">
                    {res.content}
                  </div>
                  <div className="pt-3 border-t border-[#292D34] grid grid-cols-3 gap-2 text-[10px] font-mono">
                    <div className="flex items-center gap-1 text-[#A1A5AD]">
                      <Timer className="w-3 h-3 text-emerald-400" />
                      {res.latencyMs}ms
                    </div>
                    <div className="text-center text-[#A1A5AD]">{res.tokens} tok</div>
                    <div className="text-right text-emerald-400">
                      ${Number(res.costUsd).toFixed(5)}
                    </div>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

