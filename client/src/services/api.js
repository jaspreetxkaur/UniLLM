/**
 * Centralized API Client for UniLLM
 * - Uses HTTP-only session cookies via `credentials: 'include'`
 * - Supports JSON & FormData payloads
 * - Supports AbortSignal cancellation
 * - Normalizes Express & OpenAI-style error envelopes
 */

let unauthorizedHandler = null;

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

export function extractErrorMessage(data, fallback = 'An unexpected error occurred.') {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.error && typeof data.error === 'object' && data.error.message) {
    return data.error.message;
  }
  if (typeof data.error === 'string') {
    return data.error;
  }
  if (data.message) {
    return data.message;
  }
  return fallback;
}

export class ApiError extends Error {
  constructor(message, status = 500, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export async function apiRequest(endpoint, options = {}) {
  const {
    method = 'GET',
    body = undefined,
    headers = {},
    signal = undefined,
    skipUnauthorizedHandler = false,
    rawResponse = false
  } = options;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const finalHeaders = { ...headers };

  if (!isFormData && body !== undefined && !finalHeaders['Content-Type']) {
    finalHeaders['Content-Type'] = 'application/json';
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: finalHeaders,
      credentials: 'include',
      signal,
      body: isFormData
        ? body
        : body !== undefined && typeof body !== 'string'
        ? JSON.stringify(body)
        : body
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw err;
    }
    throw new ApiError('Network connection failure reaching UniLLM backend.', 0, null);
  }

  if (response.status === 401 && !skipUnauthorizedHandler && unauthorizedHandler) {
    unauthorizedHandler();
  }

  if (rawResponse) {
    if (!response.ok) {
      let errData = null;
      try {
        errData = await response.json();
      } catch (_) {}
      throw new ApiError(extractErrorMessage(errData, `Request failed (${response.status})`), response.status, errData);
    }
    return response;
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch (_) {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const message = extractErrorMessage(data, `Request failed with status ${response.status}`);
    throw new ApiError(message, response.status, data);
  }

  return data;
}

