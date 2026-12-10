import http from 'http';
import { createApp } from '../../server.js';
import { createEmailService } from '../../server/services/emailService.js';

/**
 * Extracts the 6-digit OTP code from a rendered email text body.
 * @param {string} text
 * @returns {string|null}
 */
export function extractOtpFromEmailText(text) {
  const match = String(text || '').match(/Code:\s*(\d{6})/);
  return match ? match[1] : null;
}

/**
 * Creates a mocked Resend-backed emailService that records outbound emails in memory
 * for deterministic integration tests without exposing OTPs in API responses or logs.
 */
export function createMockCapturedEmailService({
  from = 'UniLLM Security <no-reply@unillm.test>',
  apiKey = 're_test_mock_key_for_ci'
} = {}) {
  const sentEmails = [];
  let nextSeq = 1;

  const fetchImpl = async (url, init = {}) => {
    const payload = JSON.parse(init.body || '{}');
    const recipient = Array.isArray(payload.to) ? payload.to[0] : payload.to;
    const messageId = `mock_msg_${nextSeq++}`;
    sentEmails.push({
      url,
      headers: init.headers || {},
      from: payload.from,
      to: recipient,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
      otp: extractOtpFromEmailText(payload.text),
      messageId
    });

    return {
      ok: true,
      status: 200,
      json: async () => ({ id: messageId })
    };
  };

  const emailService = createEmailService({
    config: {
      provider: 'resend',
      from,
      resendApiKey: apiKey
    },
    fetchImpl
  });

  return {
    emailService,
    sentEmails,
    getLatestEmail: (recipient) => {
      const normalized = String(recipient || '').trim().toLowerCase();
      for (let i = sentEmails.length - 1; i >= 0; i -= 1) {
        if (String(sentEmails[i].to || '').trim().toLowerCase() === normalized) {
          return sentEmails[i];
        }
      }
      return null;
    },
    getLatestOtp: (recipient) => {
      const normalized = String(recipient || '').trim().toLowerCase();
      for (let i = sentEmails.length - 1; i >= 0; i -= 1) {
        if (String(sentEmails[i].to || '').trim().toLowerCase() === normalized) {
          return sentEmails[i].otp;
        }
      }
      return null;
    }
  };
}

/**
 * Starts an isolated Express server bound to an ephemeral loopback port.
 */
export async function startEphemeralTestServer({ emailService } = {}) {
  const app = createApp({ emailService });
  const server = http.createServer(app);

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  return {
    baseUrl,
    server,
    close: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
      })
  };
}
