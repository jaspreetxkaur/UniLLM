import { apiRequest } from './api.js';

export const analyticsService = {
  getOverview: (range = '30d', workspaceId = null, signal) => {
    const params = new URLSearchParams({ range });
    if (workspaceId) params.set('workspaceId', workspaceId);
    return apiRequest(`/api/analytics/overview?${params.toString()}`, { signal });
  },

  getRequests: (limit = 50, workspaceId = null, signal) => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (workspaceId) params.set('workspaceId', workspaceId);
    return apiRequest(`/api/analytics/requests?${params.toString()}`, { signal });
  },

  getRequestById: (id, signal) =>
    apiRequest(`/api/analytics/requests/${encodeURIComponent(id)}`, { signal }),

  getCosts: (signal) => apiRequest('/api/analytics/costs', { signal }),

  // Budget
  getBudget: (signal) => apiRequest('/api/organization/budget', { signal }),

  updateBudget: (payload) =>
    apiRequest('/api/organization/budget', {
      method: 'PUT',
      body: payload
    }),

  // Team
  listTeamMembers: (signal) => apiRequest('/api/team', { signal }),

  inviteMember: ({ name, email, role, monthlySpendLimitUsd = 50, monthlyTokenLimit = 500000 }) =>
    apiRequest('/api/team/invite', {
      method: 'POST',
      body: { name, email, role, monthlySpendLimitUsd, monthlyTokenLimit }
    }),

  updateMember: (memberId, payload) =>
    apiRequest(`/api/team/${encodeURIComponent(memberId)}`, {
      method: 'PUT',
      body: payload
    }),

  removeMember: (memberId) =>
    apiRequest(`/api/team/${encodeURIComponent(memberId)}`, {
      method: 'DELETE'
    }),

  // Audit Logs
  listAuditLogs: (limit = 50, signal) =>
    apiRequest(`/api/audit-logs?limit=${encodeURIComponent(limit)}`, { signal }),

  // System Health & Lifecycle Demo
  getHealth: (signal) =>
    apiRequest('/api/health', { signal, skipUnauthorizedHandler: true }),

  getRequestLifecycle: (signal) =>
    apiRequest('/api/demo/request-lifecycle', { signal, skipUnauthorizedHandler: true })
};

