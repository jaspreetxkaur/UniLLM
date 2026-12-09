import { apiRequest } from './api.js';

export const workspaceService = {
  listWorkspaces: (signal) => apiRequest('/api/workspaces', { signal }),

  getWorkspaceById: (id, signal) =>
    apiRequest(`/api/workspaces/${encodeURIComponent(id)}`, { signal }),

  createWorkspace: (name) =>
    apiRequest('/api/workspaces', {
      method: 'POST',
      body: { name }
    }),

  updateWorkspace: (id, name) =>
    apiRequest(`/api/workspaces/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: { name }
    }),

  deleteWorkspace: (id) =>
    apiRequest(`/api/workspaces/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    }),

  // Documents (Multer)
  listDocuments: (workspaceId, signal) =>
    apiRequest(`/api/workspaces/${encodeURIComponent(workspaceId)}/documents`, { signal }),

  uploadDocument: (workspaceId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiRequest(`/api/workspaces/${encodeURIComponent(workspaceId)}/documents`, {
      method: 'POST',
      body: formData
    });
  },

  downloadDocument: async (workspaceId, documentId) => {
    const response = await apiRequest(
      `/api/workspaces/${encodeURIComponent(workspaceId)}/documents/${encodeURIComponent(documentId)}/download`,
      { rawResponse: true }
    );
    const blob = await response.blob();
    const contentDisposition = response.headers.get('content-disposition') || '';
    let filename = 'document';
    const match = contentDisposition.match(/filename="?([^";]+)"?/i);
    if (match?.[1]) {
      filename = match[1];
    }
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
    return filename;
  },

  deleteDocument: (workspaceId, documentId) =>
    apiRequest(
      `/api/workspaces/${encodeURIComponent(workspaceId)}/documents/${encodeURIComponent(documentId)}`,
      { method: 'DELETE' }
    )
};

