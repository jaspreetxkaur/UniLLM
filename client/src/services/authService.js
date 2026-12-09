import { apiRequest } from './api.js';

export const authService = {
  getSession: () =>
    apiRequest('/api/auth/me', { skipUnauthorizedHandler: true }),

  login: ({ email, password }) =>
    apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
      skipUnauthorizedHandler: true
    }),

  signup: ({ name, email, password, orgName = '', referralCode = '' }) =>
    apiRequest('/api/auth/signup', {
      method: 'POST',
      body: { name, email, password, orgName, referralCode },
      skipUnauthorizedHandler: true
    }),

  verifyOtp: ({ email, otp, orgContext = null }) =>
    apiRequest('/api/auth/verify-otp', {
      method: 'POST',
      body: { email, otp, orgContext },
      skipUnauthorizedHandler: true
    }),

  resendOtp: ({ email }) =>
    apiRequest('/api/auth/resend-otp', {
      method: 'POST',
      body: { email },
      skipUnauthorizedHandler: true
    }),

  forgotPassword: ({ email }) =>
    apiRequest('/api/auth/forgot-password', {
      method: 'POST',
      body: { email },
      skipUnauthorizedHandler: true
    }),

  resetPassword: ({ email, otp, password }) =>
    apiRequest('/api/auth/reset-password', {
      method: 'POST',
      body: { email, otp, password },
      skipUnauthorizedHandler: true
    }),

  logout: () =>
    apiRequest('/api/auth/logout', {
      method: 'POST',
      skipUnauthorizedHandler: true
    }),

  updateProfile: ({ name, orgName }) =>
    apiRequest('/api/auth/profile', {
      method: 'PUT',
      body: { name, orgName }
    }),

  // Organization referral endpoints
  getReferral: () => apiRequest('/api/org/referral'),

  regenerateReferral: () =>
    apiRequest('/api/org/referral/regenerate', { method: 'POST' }),

  toggleReferral: (enabled) =>
    apiRequest('/api/org/referral/toggle', {
      method: 'POST',
      body: { enabled }
    })
};

