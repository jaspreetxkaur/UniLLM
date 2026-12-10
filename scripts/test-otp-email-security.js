import dotenv from 'dotenv';
dotenv.config();
import { connectMongo, disconnectMongo } from '../server/config/mongo.js';
import {
  User,
  Organization,
  OrganizationMember,
  Workspace,
  OrganizationBudget,
  ApiKey,
  AuditLog
} from '../server/models/index.js';
import {
  generateOtpCode,
  hashOtp,
  verifyOtpHash
} from '../server/services/otpService.js';
import {
  createEmailService,
  EmailDeliveryError
} from '../server/services/emailService.js';
import {
  createMockCapturedEmailService,
  extractOtpFromEmailText,
  startEphemeralTestServer
} from './helpers/mockEmailServer.js';

let passed = 0;
let failed = 0;

function assert(condition, label, detail = '') {
  if (condition) {
    passed += 1;
    console.log(`[✅ PASS] ${label}${detail ? ` -> ${detail}` : ''}`);
  } else {
    failed += 1;
    console.error(`[❌ FAIL] ${label}${detail ? ` -> ${detail}` : ''}`);
  }
}

async function apiJson(baseUrl, path, { method = 'POST', body = null, headers = {} } = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    },
    body: body ? JSON.stringify(body) : undefined
  });
  let data = null;
  const text = await res.text();
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, data, setCookie: res.headers.get('set-cookie') };
}

async function cleanupTestEmails(emails) {
  if (!emails.length) return;
  const users = await User.find({ email: { $in: emails } }).lean();
  const userIds = users.map((u) => u._id);
  if (userIds.length) {
    const memberships = await OrganizationMember.find({ user_id: { $in: userIds } }).lean();
    const orgIds = memberships.map((m) => m.organization_id).filter(Boolean);
    if (orgIds.length) {
      await Promise.all([
        Organization.deleteMany({ _id: { $in: orgIds } }),
        Workspace.deleteMany({ organization_id: { $in: orgIds } }),
        OrganizationBudget.deleteMany({ organization_id: { $in: orgIds } }),
        ApiKey.deleteMany({ organization_id: { $in: orgIds } }),
        AuditLog.deleteMany({ organization_id: { $in: orgIds } }),
        OrganizationMember.deleteMany({ organization_id: { $in: orgIds } })
      ]);
    }
    await User.deleteMany({ _id: { $in: userIds } });
  }
}

async function runTests() {
  console.log('====================================================');
  console.log('🔐 RUNNING OTP CRYPTO & EMAIL DELIVERY SECURITY TESTS');
  console.log('====================================================');

  await connectMongo();

  const createdEmails = [];
  const emailCapture = createMockCapturedEmailService();
  const mainServer = await startEphemeralTestServer({ emailService: emailCapture.emailService });
  const ts = Date.now();

  try {
    // ------------------------------------------------------------------
    // 1. Unit tests for otpService
    // ------------------------------------------------------------------
    const code = generateOtpCode();
    assert(/^\d{6}$/.test(code), 'otpService.generateOtpCode generates 6 numeric digits', code);

    const h1 = hashOtp(code);
    const h2 = hashOtp(code);
    assert(
      h1.startsWith('scrypt:') && h1 !== code && h1 !== h2,
      'otpService.hashOtp creates unique salted scrypt hashes'
    );
    assert(verifyOtpHash(code, h1) === true, 'otpService.verifyOtpHash validates matching code');
    assert(
      verifyOtpHash(` ${code} `, h1) === true,
      'otpService.verifyOtpHash handles surrounding whitespace'
    );
    assert(verifyOtpHash('000000', h1) === false, 'otpService.verifyOtpHash rejects wrong code');
    assert(
      verifyOtpHash(code, 'malformed') === false && verifyOtpHash('', h1) === false,
      'otpService.verifyOtpHash rejects malformed hash or empty input'
    );

    // ------------------------------------------------------------------
    // 2. Correct OTP verification & single-use reuse rejection
    // ------------------------------------------------------------------
    const email1 = `otp_valid_${ts}@test.unillm.internal`;
    createdEmails.push(email1);

    const signup1 = await apiJson(mainServer.baseUrl, '/api/auth/signup', {
      body: { name: 'Valid Tester', email: email1, password: 'Password123!' }
    });
    const doc1 = await User.findOne({ email: email1 }).lean();
    const otp1 = emailCapture.getLatestOtp(email1);

    assert(
      signup1.status === 200 && signup1.data?.emailDelivered === true && signup1.data?.otp === undefined,
      'Signup sends email without leaking OTP in JSON response'
    );
    assert(
      doc1?.otp === undefined &&
        typeof doc1?.otp_hash === 'string' &&
        doc1.otp_hash.startsWith('scrypt:') &&
        doc1.otp_purpose === 'email_verification',
      'MongoDB stores salted otp_hash and zero plaintext otp'
    );
    assert(Boolean(otp1), 'Verification email payload received with 6-digit OTP');

    const verifyOk = await apiJson(mainServer.baseUrl, '/api/auth/verify-otp', {
      body: { email: email1, otp: otp1 }
    });
    const doc1After = await User.findOne({ email: email1 }).lean();
    assert(
      verifyOk.status === 200 && verifyOk.setCookie?.includes('unillm_token='),
      'Correct OTP verifies account and issues HTTP-only session cookie'
    );
    assert(
      doc1After?.verified === true &&
        doc1After?.otp_hash === null &&
        doc1After?.otp_expires_at === null &&
        doc1After?.otp_attempts === 0,
      'OTP hash and metadata invalidated immediately after verification'
    );

    const reuseRes = await apiJson(mainServer.baseUrl, '/api/auth/verify-otp', {
      body: { email: email1, otp: otp1 }
    });
    assert(reuseRes.status === 400, 'Reused OTP is rejected after single-use invalidation');

    // ------------------------------------------------------------------
    // 3. Incorrect OTP & 5-attempt lockout
    // ------------------------------------------------------------------
    const email2 = `otp_lock_${ts}@test.unillm.internal`;
    createdEmails.push(email2);
    await apiJson(mainServer.baseUrl, '/api/auth/signup', {
      body: { name: 'Lock Tester', email: email2, password: 'Password123!' }
    });
    const realOtp2 = emailCapture.getLatestOtp(email2);
    const wrongOtp = realOtp2 === '000000' ? '111111' : '000000';

    let attemptMessagesOk = true;
    for (let i = 1; i <= 4; i += 1) {
      const r = await apiJson(mainServer.baseUrl, '/api/auth/verify-otp', {
        body: { email: email2, otp: wrongOtp }
      });
      if (r.status !== 400 || !String(r.data?.message).includes(`${5 - i} attempts remaining`)) {
        attemptMessagesOk = false;
      }
    }
    assert(attemptMessagesOk, 'Incorrect OTP attempts 1-4 return accurate remaining counts');

    const fifthWrong = await apiJson(mainServer.baseUrl, '/api/auth/verify-otp', {
      body: { email: email2, otp: wrongOtp }
    });
    const doc2Locked = await User.findOne({ email: email2 }).lean();
    assert(
      fifthWrong.status === 400 &&
        String(fifthWrong.data?.message).toLowerCase().includes('invalidated') &&
        doc2Locked?.otp_hash === null &&
        doc2Locked?.otp_expires_at === null,
      '5th incorrect attempt invalidates otp_hash in MongoDB'
    );

    const afterLockRes = await apiJson(mainServer.baseUrl, '/api/auth/verify-otp', {
      body: { email: email2, otp: realOtp2 }
    });
    assert(afterLockRes.status === 400, 'Valid OTP rejected after 5-attempt lockout');

    // ------------------------------------------------------------------
    // 4. Expired OTP rejection & MongoDB invalidation
    // ------------------------------------------------------------------
    const email3 = `otp_exp_${ts}@test.unillm.internal`;
    createdEmails.push(email3);
    await apiJson(mainServer.baseUrl, '/api/auth/signup', {
      body: { name: 'Expiry Tester', email: email3, password: 'Password123!' }
    });
    const realOtp3 = emailCapture.getLatestOtp(email3);
    await User.updateOne(
      { email: email3 },
      { $set: { otp_expires_at: new Date(Date.now() - 60 * 1000) } }
    );

    const expiredRes = await apiJson(mainServer.baseUrl, '/api/auth/verify-otp', {
      body: { email: email3, otp: realOtp3 }
    });
    const doc3After = await User.findOne({ email: email3 }).lean();
    assert(
      expiredRes.status === 400 &&
        String(expiredRes.data?.message).toLowerCase().includes('expired') &&
        doc3After?.otp_hash === null &&
        doc3After?.otp_expires_at === null,
      'Expired OTP rejected and hash immediately invalidated in MongoDB'
    );

    // ------------------------------------------------------------------
    // 5. Resend invalidates previous OTP & Unverified Login OTP email
    // ------------------------------------------------------------------
    const email4 = `otp_resend_${ts}@test.unillm.internal`;
    createdEmails.push(email4);
    await apiJson(mainServer.baseUrl, '/api/auth/signup', {
      body: { name: 'Resend Tester', email: email4, password: 'Password123!' }
    });
    const firstOtp4 = emailCapture.getLatestOtp(email4);

    const resendRes = await apiJson(mainServer.baseUrl, '/api/auth/resend-otp', {
      body: { email: email4 }
    });
    const secondOtp4 = emailCapture.getLatestOtp(email4);
    assert(
      resendRes.status === 200 &&
        resendRes.data?.emailDelivered === true &&
        resendRes.data?.otp === undefined &&
        Boolean(secondOtp4),
      'Resend OTP dispatches email without exposing OTP in JSON'
    );

    if (firstOtp4 !== secondOtp4) {
      const oldOtpRes = await apiJson(mainServer.baseUrl, '/api/auth/verify-otp', {
        body: { email: email4, otp: firstOtp4 }
      });
      assert(oldOtpRes.status === 400, 'Previous OTP rejected after resend overwrites otp_hash');
    } else {
      assert(true, 'Previous OTP overwritten on resend');
    }

    // Login while unverified triggers a fresh verification OTP email
    const unverifiedLogin = await apiJson(mainServer.baseUrl, '/api/auth/login', {
      body: { email: email4, password: 'Password123!' }
    });
    const loginOtp4 = emailCapture.getLatestOtp(email4);
    assert(
      unverifiedLogin.status === 400 &&
        unverifiedLogin.data?.requireOtp === true &&
        unverifiedLogin.data?.emailDelivered === true &&
        unverifiedLogin.data?.otp === undefined &&
        Boolean(loginOtp4),
      'Unverified login dispatches verification OTP email cleanly'
    );

    // Purpose cross-use rejection: verification OTP rejected by /reset-password
    const crossResetRes = await apiJson(mainServer.baseUrl, '/api/auth/reset-password', {
      body: { email: email4, otp: loginOtp4, password: 'NewPassword456!' }
    });
    assert(
      crossResetRes.status === 400,
      'Email verification OTP rejected by password-reset endpoint'
    );

    const verifyNewOtp4 = await apiJson(mainServer.baseUrl, '/api/auth/verify-otp', {
      body: { email: email4, otp: loginOtp4 }
    });
    assert(verifyNewOtp4.status === 200, 'New login OTP verifies account cleanly');

    // ------------------------------------------------------------------
    // 6. Password-reset verification, expiry, attempts & login
    // ------------------------------------------------------------------
    const forgotRes1 = await apiJson(mainServer.baseUrl, '/api/auth/forgot-password', {
      body: { email: email4 }
    });
    const resetOtp1 = emailCapture.getLatestOtp(email4);
    const resetMail1 = emailCapture.getLatestEmail(email4);
    assert(
      forgotRes1.status === 200 &&
        forgotRes1.data?.emailDelivered === true &&
        forgotRes1.data?.otp === undefined &&
        String(resetMail1?.subject).toLowerCase().includes('password reset') &&
        Boolean(resetOtp1),
      'Forgot-password sends recovery OTP email without leaking code in response'
    );

    // Cross-purpose rejection: recovery OTP rejected by /verify-otp
    const crossVerifyRes = await apiJson(mainServer.baseUrl, '/api/auth/verify-otp', {
      body: { email: email4, otp: resetOtp1 }
    });
    assert(
      crossVerifyRes.status === 400,
      'Password-reset OTP rejected by account verification endpoint'
    );

    // Resend-OTP on verified user rejected without clobbering active password-reset session
    const resendVerified = await apiJson(mainServer.baseUrl, '/api/auth/resend-otp', {
      body: { email: email4 }
    });
    assert(
      resendVerified.status === 400,
      'Verified user blocked from calling resend-otp over password-reset session'
    );

    // Null-purpose strict isolation check (untyped otp_hash must be rejected by both endpoints)
    const emailStrict = `otp_strict_${ts}@test.unillm.internal`;
    createdEmails.push(emailStrict);
    await apiJson(mainServer.baseUrl, '/api/auth/signup', {
      body: { name: 'Strict Tester', email: emailStrict, password: 'Password123!' }
    });
    const strictOtp = emailCapture.getLatestOtp(emailStrict);
    await User.updateOne({ email: emailStrict }, { $set: { otp_purpose: null } });
    const nullPurposeVerify = await apiJson(mainServer.baseUrl, '/api/auth/verify-otp', {
      body: { email: emailStrict, otp: strictOtp }
    });
    const nullPurposeReset = await apiJson(mainServer.baseUrl, '/api/auth/reset-password', {
      body: { email: emailStrict, otp: strictOtp, password: 'NewPassword456!' }
    });
    assert(
      nullPurposeVerify.status === 400 && nullPurposeReset.status === 400,
      'Null otp_purpose strictly rejected by both verify-otp and reset-password'
    );

    // Password-reset on unverified user must NEVER flip verified=false to verified=true
    const emailUnvReset = `otp_unvreset_${ts}@test.unillm.internal`;
    createdEmails.push(emailUnvReset);
    await apiJson(mainServer.baseUrl, '/api/auth/signup', {
      body: { name: 'Unv Reset', email: emailUnvReset, password: 'Password123!' }
    });
    await apiJson(mainServer.baseUrl, '/api/auth/forgot-password', {
      body: { email: emailUnvReset }
    });
    const unvResetOtp = emailCapture.getLatestOtp(emailUnvReset);
    const unvResetRes = await apiJson(mainServer.baseUrl, '/api/auth/reset-password', {
      body: { email: emailUnvReset, otp: unvResetOtp, password: 'ResetOnlyPassword123!' }
    });
    const docUnvResetAfter = await User.findOne({ email: emailUnvReset }).lean();
    assert(
      unvResetRes.status === 200 && docUnvResetAfter?.verified === false,
      'Password reset does not accidentally verify an unverified email account'
    );

    // Expiry on reset-password
    await User.updateOne(
      { email: email4 },
      { $set: { otp_expires_at: new Date(Date.now() - 5000) } }
    );
    const expiredReset = await apiJson(mainServer.baseUrl, '/api/auth/reset-password', {
      body: { email: email4, otp: resetOtp1, password: 'NewPassword456!' }
    });
    const docResetExp = await User.findOne({ email: email4 }).lean();
    assert(
      expiredReset.status === 400 && docResetExp?.otp_hash === null,
      'Expired password-reset OTP rejected and invalidated in MongoDB'
    );

    // Fresh recovery OTP -> complete reset -> reuse rejected -> login succeeds with new password
    await apiJson(mainServer.baseUrl, '/api/auth/forgot-password', {
      body: { email: email4 }
    });
    const resetOtp2 = emailCapture.getLatestOtp(email4);
    const resetOk = await apiJson(mainServer.baseUrl, '/api/auth/reset-password', {
      body: { email: email4, otp: resetOtp2, password: 'NewStrongPassword789!' }
    });
    assert(resetOk.status === 200, 'Password reset succeeds with valid emailed recovery OTP');

    const resetReuse = await apiJson(mainServer.baseUrl, '/api/auth/reset-password', {
      body: { email: email4, otp: resetOtp2, password: 'AnotherPassword999!' }
    });
    assert(resetReuse.status === 400, 'Reused recovery OTP rejected');

    const loginNewPass = await apiJson(mainServer.baseUrl, '/api/auth/login', {
      body: { email: email4, password: 'NewStrongPassword789!' }
    });
    assert(loginNewPass.status === 200, 'User logs in with newly reset password');

    // ------------------------------------------------------------------
    // 7. Email provider integration & failure handling (Resend, SendGrid, missing creds)
    // ------------------------------------------------------------------
    const failingEmailService = createEmailService({
      config: {
        provider: 'resend',
        from: 'UniLLM Security <no-reply@unillm.test>',
        resendApiKey: 're_secret_reject_key_123'
      },
      fetchImpl: async () => ({
        ok: false,
        status: 422,
        json: async () => ({ name: 'validation_error', message: 'Domain not verified' })
      })
    });
    const failingServer = await startEphemeralTestServer({ emailService: failingEmailService });

    try {
      const failEmail = `otp_fail_${ts}@test.unillm.internal`;
      createdEmails.push(failEmail);
      const failSignup = await apiJson(failingServer.baseUrl, '/api/auth/signup', {
        body: { name: 'Fail Tester', email: failEmail, password: 'Password123!' }
      });
      const failUserDoc = await User.findOne({ email: failEmail }).lean();
      assert(
        failSignup.status === 502 &&
          failSignup.data?.success === false &&
          failSignup.data?.code === 'EMAIL_DELIVERY_FAILED' &&
          failUserDoc === null,
        'Signup rolls back user and returns 502 when email provider rejects delivery'
      );

      // Existing verified user forgot-password failure leaves otp_hash null
      const failForgot = await apiJson(failingServer.baseUrl, '/api/auth/forgot-password', {
        body: { email: email4 }
      });
      const doc4AfterFail = await User.findOne({ email: email4 }).lean();
      assert(
        failForgot.status === 502 &&
          failForgot.data?.success === false &&
          doc4AfterFail?.otp_hash === null,
        'Forgot-password returns 502 without persisting phantom otp_hash when email fails'
      );
    } finally {
      await failingServer.close();
    }

    // SendGrid provider success & rejection + network/missing-config tests
    const sendgridOkService = createEmailService({
      config: {
        provider: 'sendgrid',
        from: 'UniLLM <noreply@unillm.test>',
        sendgridApiKey: 'SG.secret_test_key_123'
      },
      fetchImpl: async (url, init) => {
        const body = JSON.parse(init.body);
        assert(
          url.includes('sendgrid.com') &&
            init.headers.Authorization === 'Bearer SG.secret_test_key_123' &&
            body.from?.email === 'noreply@unillm.test' &&
            Boolean(extractOtpFromEmailText(body.content?.[0]?.value)),
          'SendGrid transport formats Authorization, sender object, and OTP content'
        );
        return {
          ok: true,
          status: 202,
          headers: { get: () => 'sg_msg_accepted_1' }
        };
      }
    });
    const sgRes = await sendgridOkService.sendVerificationOtpEmail({
      to: 'sg.tester@unillm.test',
      name: 'SG User',
      otp: '654321'
    });
    assert(sgRes.delivered === true && sgRes.provider === 'sendgrid', 'SendGrid 202 accepted as delivered');

    const timeoutService = createEmailService({
      config: {
        provider: 'resend',
        from: 'noreply@unillm.test',
        resendApiKey: 're_test_timeout'
      },
      fetchImpl: async () => {
        const e = new Error('The operation was aborted');
        e.name = 'AbortError';
        throw e;
      }
    });
    let timeoutCaught = null;
    try {
      await timeoutService.sendVerificationOtpEmail({
        to: 'timeout@unillm.test',
        name: 'Timeout',
        otp: '123456'
      });
    } catch (err) {
      timeoutCaught = err;
    }
    assert(
      timeoutCaught instanceof EmailDeliveryError && timeoutCaught.statusCode === 502,
      'Provider timeout rejects cleanly with EmailDeliveryError (502)'
    );

    const unconfiguredService = createEmailService({
      config: {
        provider: 'resend',
        from: '',
        resendApiKey: ''
      }
    });
    let unconfiguredCaught = null;
    try {
      await unconfiguredService.sendVerificationOtpEmail({
        to: 'noconfig@unillm.test',
        name: 'NoConfig',
        otp: '123456'
      });
    } catch (err) {
      unconfiguredCaught = err;
    }
    assert(
      unconfiguredCaught instanceof EmailDeliveryError &&
        unconfiguredCaught.statusCode === 503 &&
        unconfiguredCaught.code === 'EMAIL_NOT_CONFIGURED',
      'Missing email credentials fail closed with EMAIL_NOT_CONFIGURED (503)'
    );

    // ------------------------------------------------------------------
    // 8. Production mode OTP & credential exposure audit (responses + logs)
    // ------------------------------------------------------------------
    const prevNodeEnv = process.env.NODE_ENV;
    const origLog = console.log;
    const origError = console.error;
    const capturedLogs = [];
    const prodEmailCapture = createMockCapturedEmailService({
      apiKey: 're_prod_secret_credential_XYZ'
    });
    const prodServer = await startEphemeralTestServer({
      emailService: prodEmailCapture.emailService
    });

    try {
      process.env.NODE_ENV = 'production';
      console.log = (...args) => capturedLogs.push(args.join(' '));
      console.error = (...args) => capturedLogs.push(args.join(' '));

      const prodEmail = `otp_prod_${ts}@test.unillm.internal`;
      createdEmails.push(prodEmail);

      const pSignup = await apiJson(prodServer.baseUrl, '/api/auth/signup', {
        body: { name: 'Prod Tester', email: prodEmail, password: 'Password123!' }
      });
      const pOtp1 = prodEmailCapture.getLatestOtp(prodEmail);

      const pResend = await apiJson(prodServer.baseUrl, '/api/auth/resend-otp', {
        body: { email: prodEmail }
      });
      const pOtp2 = prodEmailCapture.getLatestOtp(prodEmail);

      const pLogin = await apiJson(prodServer.baseUrl, '/api/auth/login', {
        body: { email: prodEmail, password: 'Password123!' }
      });
      const pOtp3 = prodEmailCapture.getLatestOtp(prodEmail);

      const pForgot = await apiJson(prodServer.baseUrl, '/api/auth/forgot-password', {
        body: { email: prodEmail }
      });
      const pOtp4 = prodEmailCapture.getLatestOtp(prodEmail);

      // Also trigger a failure in production to confirm neither OTP nor API key leaks to error logs
      const prodRejectService = createEmailService({
        config: {
          provider: 'resend',
          from: 'noreply@unillm.test',
          resendApiKey: 're_prod_secret_credential_XYZ'
        },
        fetchImpl: async () => ({
          ok: false,
          status: 403,
          json: async () => ({ name: 'forbidden' })
        })
      });
      try {
        await prodRejectService.sendVerificationOtpEmail({
          to: prodEmail,
          name: 'Prod Reject',
          otp: '918273'
        });
      } catch {
        // Expected rejection
      }

      console.log = origLog;
      console.error = origError;

      const responsesBlob = JSON.stringify([pSignup.data, pResend.data, pLogin.data, pForgot.data]);
      const logsBlob = capturedLogs.join('\n');
      const allIssuedCodes = [pOtp1, pOtp2, pOtp3, pOtp4, '918273'].filter(Boolean);

      const leakedInResponses =
        pSignup.data?.otp !== undefined ||
        pResend.data?.otp !== undefined ||
        pLogin.data?.otp !== undefined ||
        pForgot.data?.otp !== undefined ||
        responsesBlob.includes('otp_hash') ||
        responsesBlob.includes('re_prod_secret_credential_XYZ') ||
        allIssuedCodes.some((c) => responsesBlob.includes(c));

      const leakedInLogs =
        logsBlob.includes('re_prod_secret_credential_XYZ') ||
        allIssuedCodes.some((c) => logsBlob.includes(c));

      assert(
        !leakedInResponses,
        'Production API responses never expose OTPs, otp_hash, or API credentials'
      );
      assert(
        !leakedInLogs,
        'Production server and email error logs never print OTPs or email credentials'
      );
    } finally {
      console.log = origLog;
      console.error = origError;
      if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = prevNodeEnv;
      await prodServer.close();
    }
  } finally {
    await cleanupTestEmails(createdEmails);
    await mainServer.close();
    await disconnectMongo();
  }

  console.log('====================================================');
  console.log(`📊 OTP & EMAIL SECURITY SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================');
  process.exit(failed === 0 ? 0 : 1);
}

runTests().catch((err) => {
  console.error('Fatal OTP & Email Security Test Error:', err);
  process.exit(1);
});
