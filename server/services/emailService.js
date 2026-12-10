const DEFAULT_RESEND_URL = 'https://api.resend.com/emails';
const DEFAULT_SENDGRID_URL = 'https://api.sendgrid.com/v3/mail/send';
const DEFAULT_TIMEOUT_MS = 10000;

export class EmailDeliveryError extends Error {
  constructor(
    message,
    {
      statusCode = 502,
      code = 'EMAIL_DELIVERY_FAILED',
      publicMessage = 'Unable to deliver verification email at this time. Please try again later.',
      provider = 'unknown'
    } = {}
  ) {
    super(message);
    this.name = 'EmailDeliveryError';
    this.statusCode = statusCode;
    this.code = code;
    this.publicMessage = publicMessage;
    this.provider = provider;
  }
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function maskEmailForLog(email) {
  if (typeof email !== 'string' || !email.includes('@')) return '[invalid-email]';
  const [local, domain] = email.split('@');
  const visible = local.slice(0, 2);
  return `${visible}***@${domain}`;
}

function parseFromHeader(rawFrom) {
  const trimmed = String(rawFrom || '').trim();
  const match = trimmed.match(/^(.*)<([^<>]+)>$/);
  if (match) {
    const name = match[1].trim().replace(/^"|"$/g, '');
    const email = match[2].trim();
    return name ? { email, name } : { email };
  }
  return { email: trimmed };
}

function isValidEmailAddress(email) {
  if (typeof email !== 'string') return false;
  const trimmed = email.trim();
  return trimmed.length >= 5 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

function buildOtpEmailTemplate({ recipientName, otp, expiresInMinutes, purpose }) {
  const safeName = escapeHtml(recipientName || 'Developer');
  const safeCode = escapeHtml(otp);
  const isReset = purpose === 'password_reset';

  const subject = isReset
    ? 'Your UniLLM password reset code'
    : 'Your UniLLM verification code';

  const heading = isReset ? 'Reset your UniLLM password' : 'Verify your UniLLM email address';
  const lead = isReset
    ? 'Use the one-time recovery code below to reset your password.'
    : 'Use the one-time verification code below to complete your account verification.';

  const text = [
    `Hello ${recipientName || 'Developer'},`,
    '',
    lead,
    '',
    `Code: ${otp}`,
    `Expires in: ${expiresInMinutes} minutes`,
    '',
    'If you did not request this code, you can safely ignore this email.'
  ].join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:24px;background-color:#0b0e14;color:#e5e7eb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background-color:#111622;border:1px solid #1f2438;border-radius:16px;padding:32px;">
      <tr>
        <td>
          <div style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#38bdf8;margin-bottom:10px;">
            UniLLM Security
          </div>
          <h1 style="margin:0 0 12px 0;font-size:20px;line-height:1.3;color:#ffffff;">
            ${escapeHtml(heading)}
          </h1>
          <p style="margin:0 0 24px 0;font-size:14px;line-height:1.6;color:#9ca3af;">
            Hello ${safeName}, ${escapeHtml(lead)}
          </p>
          <div style="background-color:#0b0e14;border:1px solid #26314d;border-radius:12px;padding:18px 20px;text-align:center;margin-bottom:20px;">
            <span style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:28px;font-weight:700;letter-spacing:0.32em;color:#ffffff;">
              ${safeCode}
            </span>
          </div>
          <p style="margin:0 0 8px 0;font-size:12px;line-height:1.5;color:#9ca3af;">
            This code expires in <strong style="color:#e5e7eb;">${expiresInMinutes} minutes</strong> and can only be used once.
          </p>
          <p style="margin:0;font-size:12px;line-height:1.5;color:#6b7280;">
            If you did not request this email, you can safely ignore it.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html };
}

function resolveEmailConfig(env = process.env, overrides = {}) {
  const resendApiKey = String(
    overrides.resendApiKey ?? env.RESEND_API_KEY ?? env.EMAIL_API_KEY ?? ''
  ).trim();
  const sendgridApiKey = String(
    overrides.sendgridApiKey ?? env.SENDGRID_API_KEY ?? ''
  ).trim();

  const explicitProvider = String(overrides.provider ?? env.EMAIL_PROVIDER ?? '')
    .trim()
    .toLowerCase();

  let provider = explicitProvider;
  if (!provider) {
    if (resendApiKey) provider = 'resend';
    else if (sendgridApiKey) provider = 'sendgrid';
    else provider = 'resend';
  }

  return {
    provider,
    from: String(overrides.from ?? env.EMAIL_FROM ?? '').trim(),
    replyTo: String(overrides.replyTo ?? env.EMAIL_REPLY_TO ?? '').trim(),
    resendApiKey,
    sendgridApiKey,
    resendEndpoint: String(
      overrides.resendEndpoint ?? env.RESEND_API_URL ?? DEFAULT_RESEND_URL
    ).trim(),
    sendgridEndpoint: String(
      overrides.sendgridEndpoint ?? env.SENDGRID_API_URL ?? DEFAULT_SENDGRID_URL
    ).trim(),
    timeoutMs: Number(overrides.timeoutMs ?? env.EMAIL_REQUEST_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS
  };
}

/**
 * Creates a transactional email service backed by Resend or SendGrid REST APIs.
 * Supports dependency injection of `fetchImpl` or `config` for unit/integration tests.
 */
export function createEmailService({ config: configOverrides = {}, fetchImpl = null } = {}) {
  const getFetcher = () => fetchImpl || globalThis.fetch;

  const sendViaResend = async ({ config, to, subject, html, text }) => {
    if (!config.resendApiKey) {
      throw new EmailDeliveryError('RESEND_API_KEY is not configured.', {
        statusCode: 503,
        code: 'EMAIL_NOT_CONFIGURED',
        publicMessage:
          'Transactional email service is not configured. Please configure RESEND_API_KEY and EMAIL_FROM.',
        provider: 'resend'
      });
    }

    const fetcher = getFetcher();
    if (typeof fetcher !== 'function') {
      throw new EmailDeliveryError('Fetch implementation unavailable for email delivery.', {
        statusCode: 500,
        code: 'EMAIL_TRANSPORT_UNAVAILABLE',
        publicMessage: 'Email transport is unavailable on this runtime.',
        provider: 'resend'
      });
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), config.timeoutMs);

    try {
      const payload = {
        from: config.from,
        to: [to],
        subject,
        html,
        text
      };
      if (config.replyTo) {
        payload.reply_to = config.replyTo;
      }

      const response = await fetcher(config.resendEndpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.resendApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      let bodyData = null;
      try {
        bodyData = await response.json();
      } catch {
        bodyData = null;
      }

      if (!response.ok || !bodyData?.id) {
        const providerReason = bodyData?.name || bodyData?.error?.type || `HTTP_${response.status}`;
        console.error(
          `[EmailService] Resend rejected message (${providerReason}) for ${maskEmailForLog(to)}`
        );
        throw new EmailDeliveryError(`Resend rejected email delivery (${response.status}).`, {
          statusCode: 502,
          code: 'EMAIL_DELIVERY_FAILED',
          publicMessage:
            'Failed to deliver verification email via email provider. Please try again later.',
          provider: 'resend'
        });
      }

      return {
        delivered: true,
        provider: 'resend',
        messageId: bodyData.id
      };
    } catch (err) {
      if (err instanceof EmailDeliveryError) throw err;
      const errType = err?.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR';
      console.error(
        `[EmailService] Resend transport error (${errType}) for ${maskEmailForLog(to)}`
      );
      throw new EmailDeliveryError(`Resend delivery error (${errType}).`, {
        statusCode: 502,
        code: 'EMAIL_DELIVERY_FAILED',
        publicMessage:
          'Failed to deliver verification email due to provider connectivity error.',
        provider: 'resend'
      });
    } finally {
      clearTimeout(timer);
    }
  };

  const sendViaSendGrid = async ({ config, to, subject, html, text }) => {
    if (!config.sendgridApiKey) {
      throw new EmailDeliveryError('SENDGRID_API_KEY is not configured.', {
        statusCode: 503,
        code: 'EMAIL_NOT_CONFIGURED',
        publicMessage:
          'Transactional email service is not configured. Please configure SENDGRID_API_KEY and EMAIL_FROM.',
        provider: 'sendgrid'
      });
    }

    const fetcher = getFetcher();
    if (typeof fetcher !== 'function') {
      throw new EmailDeliveryError('Fetch implementation unavailable for email delivery.', {
        statusCode: 500,
        code: 'EMAIL_TRANSPORT_UNAVAILABLE',
        publicMessage: 'Email transport is unavailable on this runtime.',
        provider: 'sendgrid'
      });
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), config.timeoutMs);

    try {
      const payload = {
        personalizations: [{ to: [{ email: to }] }],
        from: parseFromHeader(config.from),
        subject,
        content: [
          { type: 'text/plain', value: text },
          { type: 'text/html', value: html }
        ]
      };
      if (config.replyTo) {
        payload.reply_to = parseFromHeader(config.replyTo);
      }

      const response = await fetcher(config.sendgridEndpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.sendgridApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      if (!response.ok) {
        console.error(
          `[EmailService] SendGrid rejected message (HTTP_${response.status}) for ${maskEmailForLog(to)}`
        );
        throw new EmailDeliveryError(`SendGrid rejected email delivery (${response.status}).`, {
          statusCode: 502,
          code: 'EMAIL_DELIVERY_FAILED',
          publicMessage:
            'Failed to deliver verification email via email provider. Please try again later.',
          provider: 'sendgrid'
        });
      }

      const messageId =
        response.headers?.get?.('x-message-id') || `sg_${Date.now()}`;

      return {
        delivered: true,
        provider: 'sendgrid',
        messageId
      };
    } catch (err) {
      if (err instanceof EmailDeliveryError) throw err;
      const errType = err?.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR';
      console.error(
        `[EmailService] SendGrid transport error (${errType}) for ${maskEmailForLog(to)}`
      );
      throw new EmailDeliveryError(`SendGrid delivery error (${errType}).`, {
        statusCode: 502,
        code: 'EMAIL_DELIVERY_FAILED',
        publicMessage:
          'Failed to deliver verification email due to provider connectivity error.',
        provider: 'sendgrid'
      });
    } finally {
      clearTimeout(timer);
    }
  };

  const sendEmail = async ({ to, subject, html, text }) => {
    const recipient = String(to || '').trim();
    if (!isValidEmailAddress(recipient)) {
      throw new EmailDeliveryError('Invalid recipient email address.', {
        statusCode: 400,
        code: 'EMAIL_INVALID_RECIPIENT',
        publicMessage: 'A valid recipient email address is required.',
        provider: 'none'
      });
    }

    const config = resolveEmailConfig(process.env, configOverrides);

    if (!config.from || !parseFromHeader(config.from).email.includes('@')) {
      throw new EmailDeliveryError('EMAIL_FROM is not configured.', {
        statusCode: 503,
        code: 'EMAIL_NOT_CONFIGURED',
        publicMessage:
          'Transactional email sender address (EMAIL_FROM) is not configured.',
        provider: config.provider
      });
    }

    if (config.provider === 'resend') {
      return sendViaResend({ config, to: recipient, subject, html, text });
    }

    if (config.provider === 'sendgrid') {
      return sendViaSendGrid({ config, to: recipient, subject, html, text });
    }

    throw new EmailDeliveryError(`Unsupported email provider: ${config.provider}`, {
      statusCode: 500,
      code: 'EMAIL_PROVIDER_UNSUPPORTED',
      publicMessage: 'Configured email provider is unsupported.',
      provider: config.provider
    });
  };

  return {
    sendEmail,
    sendVerificationOtpEmail: async ({ to, name, otp, expiresInMinutes = 10 }) => {
      const template = buildOtpEmailTemplate({
        recipientName: name,
        otp,
        expiresInMinutes,
        purpose: 'email_verification'
      });
      return sendEmail({ to, ...template });
    },
    sendPasswordResetOtpEmail: async ({ to, name, otp, expiresInMinutes = 10 }) => {
      const template = buildOtpEmailTemplate({
        recipientName: name,
        otp,
        expiresInMinutes,
        purpose: 'password_reset'
      });
      return sendEmail({ to, ...template });
    }
  };
}

export const emailService = createEmailService();
