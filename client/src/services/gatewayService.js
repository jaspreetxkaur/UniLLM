import { apiRequest } from './api.js';

const MODEL_DESCRIPTIONS = {
  'gemini-3.6-flash': {
    type: 'High Speed Utility (Default)',
    latency: 110,
    reliability: 99.98,
    status: 'Healthy',
    description: 'Ultra-fast, cost-efficient model optimized for low latency and high volume.'
  },
  'gemini-3.7-flash': {
    type: 'Reasoning & Coding',
    latency: 180,
    reliability: 99.97,
    status: 'Healthy',
    description: 'Advanced reasoning and multi-turn coding intelligence with hybrid thinking.'
  },
  'gemini-flash-latest': {
    type: 'Continuous Release',
    latency: 120,
    reliability: 99.99,
    status: 'Healthy',
    description: 'Latest stable release of Gemini Flash with up-to-date provider capabilities.'
  },
  'gpt-4o-mini': {
    type: 'Fast & Light',
    latency: 140,
    reliability: 99.99,
    status: 'Healthy',
    description: 'Affordable, high-speed intelligence for lightweight tasks and summaries.'
  },
  'gpt-4o': {
    type: 'Flagship Capability',
    latency: 320,
    reliability: 99.98,
    status: 'Healthy',
    description: 'Flagship multimodal intelligence for complex reasoning, code, and vision.'
  }
};

export function enrichModel(model) {
  const extra = MODEL_DESCRIPTIONS[model.id] || {};
  const ctx = model.contextWindow
    ? model.contextWindow >= 1000000
      ? `${Math.round(model.contextWindow / 1000000)}M tokens`
      : `${Math.round(model.contextWindow / 1000)}K tokens`
    : '128K tokens';
  return {
    ...model,
    providerLabel:
      model.provider === 'gemini'
        ? 'Gemini'
        : model.provider === 'openai'
        ? 'OpenAI'
        : model.provider || 'Provider',
    contextLength: ctx,
    type: extra.type || 'Foundation Model',
    latency: extra.latency || 180,
    reliability: extra.reliability || 99.98,
    status: extra.status || 'Healthy',
    description: extra.description || 'Unified AI gateway routed model endpoint.'
  };
}

export const gatewayService = {
  getModels: async (signal) => {
    const res = await apiRequest('/api/v1/models', { signal, skipUnauthorizedHandler: true });
    const list = res?.models || res?.data || [];
    return list.map(enrichModel);
  },

  chatCompletion: ({
    model = 'gemini-3.6-flash',
    messages,
    temperature = 0.7,
    max_tokens = 1000,
    bypassCache = false,
    workspaceId = null,
    apiKey = null,
    signal = undefined
  }) => {
    const headers = {};
    if (apiKey && apiKey.trim()) {
      headers.Authorization = `Bearer ${apiKey.trim()}`;
    }
    if (workspaceId) {
      headers['x-unillm-workspace-id'] = workspaceId;
    }

    return apiRequest('/api/v1/chat/completions', {
      method: 'POST',
      headers,
      signal,
      body: {
        model,
        messages,
        temperature,
        max_tokens,
        bypassCache
      }
    });
  },

  // API Keys
  listKeys: (workspaceId = null, signal) => {
    const qs = workspaceId ? `?workspaceId=${encodeURIComponent(workspaceId)}` : '';
    return apiRequest(`/api/keys${qs}`, { signal });
  },

  createKey: ({ name, workspaceId }) =>
    apiRequest('/api/keys', {
      method: 'POST',
      body: { name, workspaceId }
    }),

  revokeKey: (id) =>
    apiRequest(`/api/keys/${encodeURIComponent(id)}/revoke`, {
      method: 'POST'
    }),

  // Routing Policies
  listPolicies: (signal) => apiRequest('/api/policies', { signal }),

  createPolicy: (policyData) =>
    apiRequest('/api/policies', {
      method: 'POST',
      body: policyData
    }),

  updatePolicy: (id, policyData) =>
    apiRequest(`/api/policies/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: policyData
    }),

  deletePolicy: (id) =>
    apiRequest(`/api/policies/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    }),

  togglePolicy: (id) =>
    apiRequest(`/api/policies/${encodeURIComponent(id)}/toggle`, {
      method: 'POST'
    }),

  // Cache
  getCacheMetrics: (signal) => apiRequest('/api/cache/metrics', { signal }),

  clearCache: () =>
    apiRequest('/api/cache/clear', {
      method: 'POST'
    })
};

