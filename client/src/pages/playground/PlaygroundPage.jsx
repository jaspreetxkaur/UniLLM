import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Cpu,
  Database,
  Download,
  FileText,
  Paperclip,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Upload,
  Zap
} from 'lucide-react';
import { gatewayService } from '../../services/gatewayService.js';
import { workspaceService } from '../../services/workspaceService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useWorkspace } from '../../context/WorkspaceContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Modal } from '../../components/common/Modal.jsx';

const STARTER_PROMPTS = [
  'Compare architectural trade-offs between multi-region active-active and single-leader failover.',
  'Generate an Express + Mongoose middleware checklist for multi-tenant RBAC isolation.',
  'Summarize why semantic caching lowers p95 inference latency and output token spend.'
];

function createEmptySession(defaultModel = 'gemini-3.6-flash') {
  return {
    id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: 'New Playground Session',
    model: defaultModel,
    systemPrompt: 'You are a concise, technically accurate UniLLM assistant.',
    messages: [],
    updatedAt: new Date().toISOString()
  };
}

export default function PlaygroundPage() {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const toast = useToast();

  const storageKey = useMemo(
    () => `unillm_pg_sessions_${user?.id || 'guest'}`,
    [user?.id]
  );

  const [models, setModels] = useState([]);
  const [sessions, setSessions] = useState(() => {
    try {
      const saved = localStorage.getItem(`unillm_pg_sessions_${user?.id || 'guest'}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [createEmptySession()];
  });
  const [activeSessionId, setActiveSessionId] = useState(() => sessions[0]?.id || '');

  const [promptInput, setPromptInput] = useState('');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(1024);
  const [semanticCache, setSemanticCache] = useState(true);
  const [streamUi, setStreamUi] = useState(true);
  const [running, setRunning] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [lastTelemetry, setLastTelemetry] = useState(null);
  const [curlOpen, setCurlOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const [documents, setDocuments] = useState([]);
  const [selectedDocIds, setSelectedDocIds] = useState([]);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) || sessions[0],
    [sessions, activeSessionId]
  );

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(sessions.slice(0, 20)));
    } catch {
      // Ignore quota errors
    }
  }, [sessions, storageKey]);

  useEffect(() => {
    const controller = new AbortController();
    gatewayService
      .getModels(controller.signal)
      .then((catalog) => setModels(catalog || []))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const loadDocuments = useCallback(async () => {
    if (!activeWorkspace?.id) return;
    try {
      const res = await workspaceService.listDocuments(activeWorkspace.id);
      setDocuments(res?.documents || []);
    } catch {
      // Ignore non-fatal docs error
    }
  }, [activeWorkspace?.id]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages?.length, streamingText]);

  const updateActiveSession = (updater) => {
    setSessions((prev) =>
      prev.map((sess) => (sess.id === activeSession.id ? updater(sess) : sess))
    );
  };

  const handleNewSession = () => {
    const next = createEmptySession(models[0]?.id || 'gemini-3.6-flash');
    setSessions((prev) => [next, ...prev]);
    setActiveSessionId(next.id);
    setLastTelemetry(null);
    setStreamingText('');
  };

  const handleDeleteSession = (id, e) => {
    e.stopPropagation();
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== id);
      if (filtered.length === 0) {
        const fresh = createEmptySession(models[0]?.id || 'gemini-3.6-flash');
        setActiveSessionId(fresh.id);
        return [fresh];
      }
      if (activeSessionId === id) {
        setActiveSessionId(filtered[0].id);
      }
      return filtered;
    });
  };

  const handleUploadDoc = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeWorkspace?.id) return;

    setUploadingDoc(true);
    try {
      const res = await workspaceService.uploadDocument(activeWorkspace.id, file);
      toast.success(`Uploaded "${file.name}" to ${activeWorkspace.name}`);
      await loadDocuments();
      if (res?.document?.id) {
        setSelectedDocIds((prev) => [...new Set([...prev, res.document.id])]);
      }
    } catch (err) {
      toast.error(err.message || 'Document upload failed');
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleDeleteDoc = async (docId) => {
    if (!activeWorkspace?.id) return;
    try {
      await workspaceService.deleteDocument(activeWorkspace.id, docId);
      setSelectedDocIds((prev) => prev.filter((id) => id !== docId));
      toast.success('Document deleted');
      await loadDocuments();
    } catch (err) {
      toast.error(err.message || 'Failed to delete document');
    }
  };

  const toggleDocAttachment = (docId) => {
    setSelectedDocIds((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  };

  const handleCopy = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopiedId((p) => (p === id ? null : p)), 1500);
    } catch {
      toast.error('Copy failed');
    }
  };

  const handleSend = async (overridePrompt = null) => {
    const text = (overridePrompt ?? promptInput).trim();
    if (!text || running) return;

    const attachedDocs = documents.filter((d) => selectedDocIds.includes(d.id));
    const contextPrefix =
      attachedDocs.length > 0
        ? `[Attached Workspace Context Documents: ${attachedDocs
            .map((d) => `${d.originalName} (${Math.round((d.sizeBytes || 0) / 1024)} KB)`)
            .join(', ')}]\n\n`
        : '';

    const userMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
      attachments: attachedDocs.map((d) => d.originalName),
      timestamp: new Date().toISOString()
    };

    const nextMessages = [...activeSession.messages, userMessage];
    const derivedTitle =
      activeSession.messages.length === 0
        ? text.slice(0, 40) + (text.length > 40 ? '...' : '')
        : activeSession.title;

    updateActiveSession((sess) => ({
      ...sess,
      title: derivedTitle,
      messages: nextMessages,
      updatedAt: new Date().toISOString()
    }));

    if (!overridePrompt) setPromptInput('');
    setRunning(true);
    setStreamingText('');

    try {
      const apiMessages = [];
      if (activeSession.systemPrompt?.trim()) {
        apiMessages.push({ role: 'system', content: activeSession.systemPrompt.trim() });
      }
      for (const m of activeSession.messages) {
        apiMessages.push({ role: m.role, content: m.content });
      }
      apiMessages.push({ role: 'user', content: contextPrefix + text });

      const data = await gatewayService.chatCompletion({
        model: activeSession.model,
        messages: apiMessages,
        temperature,
        max_tokens: maxTokens,
        bypassCache: !semanticCache,
        workspaceId: activeWorkspace?.id
      });

      const assistantContent =
        data?.choices?.[0]?.message?.content || '(No response text returned)';
      const telemetry = {
        requestId: data?.unillm_telemetry?.requestId || data?.id,
        model: data?.model || activeSession.model,
        provider: data?.unillm_telemetry?.provider || 'gateway',
        latencyMs: data?.unillm_telemetry?.latencyMs ?? 0,
        costUsd: data?.unillm_telemetry?.costUsd ?? 0,
        cacheStatus: data?.unillm_telemetry?.cacheStatus || 'MISS',
        isFallback: Boolean(data?.unillm_telemetry?.isFallback),
        policyName: data?.unillm_telemetry?.policyName || null,
        promptTokens: data?.usage?.prompt_tokens ?? 0,
        completionTokens: data?.usage?.completion_tokens ?? 0,
        totalTokens: data?.usage?.total_tokens ?? 0
      };

      setLastTelemetry(telemetry);

      if (streamUi && assistantContent.length > 20) {
        const words = assistantContent.split(/(\s+)/);
        const step = Math.max(2, Math.ceil(words.length / 24));
        for (let i = step; i < words.length; i += step) {
          setStreamingText(words.slice(0, i).join(''));
          await new Promise((r) => setTimeout(r, 18));
        }
      }
      setStreamingText('');

      const assistantMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: assistantContent,
        telemetry,
        timestamp: new Date().toISOString()
      };

      updateActiveSession((sess) => ({
        ...sess,
        messages: [...sess.messages, assistantMessage],
        updatedAt: new Date().toISOString()
      }));
    } catch (err) {
      toast.error(err.message || 'Gateway inference failed');
    } finally {
      setRunning(false);
      setStreamingText('');
    }
  };

  const curlSnippet = `curl -X POST ${window.location.origin}/api/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_UNILLM_API_KEY" \\
  ${activeWorkspace?.id ? `-H "x-unillm-workspace-id: ${activeWorkspace.id}" \\\n  ` : ''}-d '{
  "model": "${activeSession.model}",
  "temperature": ${temperature},
  "max_tokens": ${maxTokens},
  "bypassCache": ${!semanticCache},
  "messages": [
    { "role": "system", "content": ${JSON.stringify(activeSession.systemPrompt || '')} },
    { "role": "user", "content": ${JSON.stringify(promptInput || 'Hello from UniLLM Gateway')} }
  ]
}'`;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-normal text-white tracking-tight">AI Playground</h1>
          <p className="text-xs text-[#A1A5AD] mt-0.5">
            Multi-turn inference workbench connected directly to the live UniLLM Gateway, routing engine &amp; semantic cache.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurlOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101216] hover:bg-[#15181D] border border-[#292D34] text-xs font-medium text-white transition-colors"
          >
            <Code2 className="w-3.5 h-3.5 text-emerald-400" />
            Export cURL
          </button>
          <button
            type="button"
            onClick={handleNewSession}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Thread
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[640px]">
        {/* Left column: Session History & Workspace Documents */}
        <aside className="lg:col-span-3 flex flex-col gap-4">
          <div className="rounded-xl bg-[#101216] border border-[#292D34] p-3 flex flex-col max-h-[310px]">
            <div className="flex items-center justify-between px-1 pb-2 mb-2 border-b border-[#292D34]">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#A1A5AD]">
                Session History
              </span>
              <span className="text-[10px] font-mono text-[#6E7681]">{sessions.length}</span>
            </div>
            <div className="overflow-y-auto space-y-1 flex-1 pr-1">
              {sessions.map((sess) => {
                const selected = sess.id === activeSession.id;
                return (
                  <div
                    key={sess.id}
                    onClick={() => setActiveSessionId(sess.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setActiveSessionId(sess.id);
                    }}
                    className={`group flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#1B1F26] text-white border border-[#292D34]'
                        : 'text-[#A1A5AD] hover:bg-[#15181D] hover:text-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium">{sess.title}</div>
                      <div className="text-[10px] font-mono text-[#6E7681] truncate">
                        {sess.model} · {sess.messages.length} msgs
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteSession(sess.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-[#A1A5AD] hover:text-rose-400 transition-opacity"
                      aria-label="Delete session"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Workspace Context Documents */}
          <div className="rounded-xl bg-[#101216] border border-[#292D34] p-3 flex flex-col flex-1 min-h-[260px]">
            <div className="flex items-center justify-between px-1 pb-2 mb-2 border-b border-[#292D34]">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#A1A5AD]">
                Workspace Context
              </span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingDoc || !activeWorkspace?.id}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#15181D] hover:bg-[#20242B] border border-[#292D34] text-[10px] font-medium text-white disabled:opacity-50"
              >
                <Upload className="w-3 h-3 text-emerald-400" />
                {uploadingDoc ? 'Uploading...' : 'Upload'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".txt,.md,.pdf,.json,.csv,.doc,.docx"
                onChange={handleUploadDoc}
              />
            </div>

            {documents.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-4 text-[11px] text-[#6E7681]">
                <FileText className="w-6 h-6 mb-2 opacity-40" />
                Upload workspace files (PDF, TXT, MD, JSON, CSV) to attach context to prompts.
              </div>
            ) : (
              <div className="overflow-y-auto space-y-1.5 flex-1">
                {documents.map((doc) => {
                  const attached = selectedDocIds.includes(doc.id);
                  return (
                    <div
                      key={doc.id}
                      className={`p-2 rounded-lg border text-[11px] flex items-center justify-between gap-2 ${
                        attached
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-white'
                          : 'bg-[#0B0C0D] border-[#292D34] text-[#A1A5AD]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleDocAttachment(doc.id)}
                        className="flex items-center gap-2 min-w-0 text-left flex-1"
                      >
                        <Paperclip className={`w-3 h-3 shrink-0 ${attached ? 'text-emerald-400' : ''}`} />
                        <span className="truncate">{doc.originalName}</span>
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => workspaceService.downloadDocument(activeWorkspace.id, doc.id)}
                          className="p-1 hover:text-white"
                          aria-label="Download document"
                        >
                          <Download className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDoc(doc.id)}
                          className="p-1 hover:text-rose-400"
                          aria-label="Delete document"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Center column: Chat Stream & Composer */}
        <section className="lg:col-span-6 rounded-xl bg-[#101216] border border-[#292D34] flex flex-col overflow-hidden">
          <div className="px-4 py-2.5 bg-[#0B0C0D] border-b border-[#292D34] flex items-center justify-between text-[11px] font-mono">
            <div className="flex items-center gap-2 text-[#F5F5F5]">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              <span>{activeSession.model}</span>
            </div>
            <span className="text-[#A1A5AD]">
              Workspace: <span className="text-white">{activeWorkspace?.name || 'Default'}</span>
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[380px] max-h-[520px]">
            {activeSession.messages.length === 0 && !streamingText && (
              <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">Ready for Unified Inference</h2>
                  <p className="text-xs text-[#A1A5AD] mt-1 max-w-sm">
                    Requests route through active policy rules, semantic cache, and MongoDB telemetry logging.
                  </p>
                </div>
                <div className="w-full max-w-md space-y-2 pt-2">
                  {STARTER_PROMPTS.map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => handleSend(sp)}
                      className="w-full text-left px-3.5 py-2.5 rounded-lg bg-[#0B0C0D] hover:bg-[#15181D] border border-[#292D34] text-xs text-[#F5F5F5] transition-colors"
                    >
                      {sp}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeSession.messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? 'bg-[#1D222B] border border-[#292D34] text-white'
                        : 'bg-[#0B0C0D] border border-[#292D34] text-[#F5F5F5]'
                    }`}
                  >
                    {msg.attachments?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {msg.attachments.map((name) => (
                          <span
                            key={name}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-300"
                          >
                            <Paperclip className="w-2.5 h-2.5" />
                            {name}
                          </span>
                        ))}
                      </div>
                    )}
                    <div>{msg.content}</div>
                  </div>

                  {!isUser && msg.telemetry && (
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[10px] font-mono text-[#A1A5AD]">
                      <span className="px-1.5 py-0.5 rounded bg-[#15181D] border border-[#292D34] text-white">
                        {msg.telemetry.model}
                      </span>
                      <span>{msg.telemetry.latencyMs}ms</span>
                      <span>${Number(msg.telemetry.costUsd).toFixed(5)}</span>
                      <span
                        className={
                          msg.telemetry.cacheStatus === 'HIT' ? 'text-emerald-400' : 'text-[#A1A5AD]'
                        }
                      >
                        CACHE {msg.telemetry.cacheStatus}
                      </span>
                      {msg.telemetry.isFallback && (
                        <span className="text-amber-400">FAILOVER APPLIED</span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.content, msg.id)}
                        className="inline-flex items-center gap-1 text-[#A1A5AD] hover:text-white ml-1"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        Copy
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {streamingText && (
              <div className="flex flex-col items-start">
                <div className="max-w-[90%] rounded-xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap bg-[#0B0C0D] border border-emerald-500/30 text-[#F5F5F5]">
                  {streamingText}
                  <span className="inline-block w-1.5 h-3.5 bg-emerald-400 animate-pulse ml-1 align-middle" />
                </div>
              </div>
            )}

            {running && !streamingText && (
              <div className="text-xs font-mono text-emerald-400 flex items-center gap-2 px-1">
                <Zap className="w-3.5 h-3.5 animate-pulse" />
                Dispatching completion through UniLLM Gateway...
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-[#0B0C0D] border-t border-[#292D34] space-y-2"
          >
            {selectedDocIds.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {documents
                  .filter((d) => selectedDocIds.includes(d.id))
                  .map((d) => (
                    <span
                      key={d.id}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-300"
                    >
                      <Paperclip className="w-2.5 h-2.5" />
                      {d.originalName}
                    </span>
                  ))}
              </div>
            )}
            <div className="flex items-end gap-2">
              <textarea
                rows={2}
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Enter prompt... (Enter to send, Shift+Enter for newline)"
                className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#101216] border border-[#292D34] text-xs text-white placeholder-[#6E7681] focus:outline-none focus:border-emerald-400 resize-none"
              />
              <button
                type="submit"
                disabled={running || !promptInput.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold disabled:opacity-50 shrink-0 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                Run
              </button>
            </div>
          </form>
        </section>

        {/* Right column: Parameters & Live Telemetry */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-xl bg-[#101216] border border-[#292D34] p-4 space-y-4 text-xs">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#A1A5AD] border-b border-[#292D34] pb-2">
              Inference Parameters
            </div>

            <div>
              <label htmlFor="pg-model" className="block font-medium text-[#F5F5F5] mb-1.5">
                Target Model
              </label>
              <select
                id="pg-model"
                value={activeSession.model}
                onChange={(e) =>
                  updateActiveSession((sess) => ({ ...sess, model: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white focus:outline-none focus:border-emerald-400"
              >
                {(models.length > 0
                  ? models
                  : [{ id: 'gemini-3.6-flash', name: 'Gemini 3.6 Flash' }]
                ).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name || m.id}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="pg-temp" className="font-medium text-[#F5F5F5]">
                  Temperature
                </label>
                <span className="font-mono text-emerald-400">{temperature}</span>
              </div>
              <input
                id="pg-temp"
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="pg-tokens" className="font-medium text-[#F5F5F5]">
                  Max Tokens
                </label>
                <span className="font-mono text-emerald-400">{maxTokens}</span>
              </div>
              <input
                id="pg-tokens"
                type="range"
                min="64"
                max="4096"
                step="64"
                value={maxTokens}
                onChange={(e) => setMaxTokens(parseInt(e.target.value, 10))}
                className="w-full accent-emerald-400"
              />
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-[#F5F5F5]">Semantic Cache</span>
                <input
                  type="checkbox"
                  checked={semanticCache}
                  onChange={(e) => setSemanticCache(e.target.checked)}
                  className="accent-emerald-400 w-4 h-4"
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-[#F5F5F5]">Smooth Token Reveal</span>
                <input
                  type="checkbox"
                  checked={streamUi}
                  onChange={(e) => setStreamUi(e.target.checked)}
                  className="accent-emerald-400 w-4 h-4"
                />
              </label>
            </div>

            <div>
              <label htmlFor="pg-sys" className="block font-medium text-[#F5F5F5] mb-1.5">
                System Directives
              </label>
              <textarea
                id="pg-sys"
                rows={3}
                value={activeSession.systemPrompt}
                onChange={(e) =>
                  updateActiveSession((sess) => ({ ...sess, systemPrompt: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-lg bg-[#0B0C0D] border border-[#292D34] text-white placeholder-[#6E7681] focus:outline-none focus:border-emerald-400 resize-none"
              />
            </div>
          </div>

          <div className="rounded-xl bg-[#101216] border border-[#292D34] p-4 space-y-2.5 text-xs">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#A1A5AD] border-b border-[#292D34] pb-2">
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              Last Execution Telemetry
            </div>
            {lastTelemetry ? (
              <dl className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                <dt className="text-[#A1A5AD]">Provider</dt>
                <dd className="text-right text-white">{lastTelemetry.provider}</dd>
                <dt className="text-[#A1A5AD]">Latency</dt>
                <dd className="text-right text-white">{lastTelemetry.latencyMs}ms</dd>
                <dt className="text-[#A1A5AD]">Tokens</dt>
                <dd className="text-right text-white">{lastTelemetry.totalTokens}</dd>
                <dt className="text-[#A1A5AD]">Cost (USD)</dt>
                <dd className="text-right text-emerald-400">
                  ${Number(lastTelemetry.costUsd).toFixed(5)}
                </dd>
                <dt className="text-[#A1A5AD]">Cache</dt>
                <dd className="text-right text-white">{lastTelemetry.cacheStatus}</dd>
                <dt className="text-[#A1A5AD]">Policy</dt>
                <dd className="text-right text-white truncate">
                  {lastTelemetry.policyName || 'Default'}
                </dd>
              </dl>
            ) : (
              <p className="text-[11px] text-[#6E7681]">
                Execute a prompt to inspect real-time latency, cost attribution, and policy routing telemetry.
              </p>
            )}
          </div>
        </aside>
      </div>

      <Modal
        open={curlOpen}
        onClose={() => setCurlOpen(false)}
        title="Gateway HTTP Specification"
        subtitle="Use any issued workspace API key to execute this request outside the browser."
        maxWidth="max-w-2xl"
      >
        <div className="space-y-3 text-xs">
          <pre className="p-4 rounded-xl bg-[#0B0C0D] border border-[#292D34] font-mono text-[11px] text-emerald-300 overflow-x-auto leading-relaxed">
            {curlSnippet}
          </pre>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => handleCopy(curlSnippet, 'curl-spec')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black font-semibold"
            >
              {copiedId === 'curl-spec' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              Copy cURL
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

