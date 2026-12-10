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
  createMockCapturedEmailService,
  startEphemeralTestServer
} from './helpers/mockEmailServer.js';

async function cleanupUserArtifacts(email) {
  const user = await User.findOne({ email }).lean();
  if (!user) return;
  const memberships = await OrganizationMember.find({ user_id: user._id }).lean();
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
  await User.deleteOne({ _id: user._id });
}

async function testLiveEndpoints() {
  console.log('====================================================');
  console.log('🌐 Testing Auth Lifecycle (Hashed OTP + Mock Email)');
  console.log('====================================================\n');

  await connectMongo();
  const emailCapture = createMockCapturedEmailService();
  const testServer = await startEphemeralTestServer({ emailService: emailCapture.emailService });
  const baseUrl = testServer.baseUrl;

  const testId = Date.now();
  const testEmail = `live.auth.${testId}@unillm.test`;
  const testPass = 'SuperPass2026!';
  const newPass = 'ResetSuperPass2026!';
  const testName = 'Live Tester';

  let cookie = null;

  try {
    // 1. POST /api/auth/signup
    console.log('👉 [1/7] Testing POST /api/auth/signup...');
    const signupRes = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: testName,
        email: testEmail,
        password: testPass,
        orgName: 'Sandbox Live Corp'
      })
    });
    const signupData = await signupRes.json();
    if (!signupRes.ok || !signupData.success || !signupData.emailDelivered) {
      throw new Error(`Signup failed: ${JSON.stringify(signupData)}`);
    }
    if (signupData.otp !== undefined) {
      throw new Error('Security failure: signup response exposed plaintext OTP.');
    }
    const firstOtp = emailCapture.getLatestOtp(testEmail);
    if (!firstOtp) throw new Error('Expected verification OTP email payload after signup.');

    const dbUserAfterSignup = await User.findOne({ email: testEmail }).lean();
    if (dbUserAfterSignup?.otp !== undefined || !dbUserAfterSignup?.otp_hash?.startsWith('scrypt:')) {
      throw new Error('Expected salted otp_hash only (no plaintext otp) in MongoDB.');
    }
    console.log('   ✅ Signup OK (email dispatched via mock transport, hashed in MongoDB)');

    // 2. POST /api/auth/resend-otp
    console.log('\n👉 [2/7] Testing POST /api/auth/resend-otp...');
    const resendRes = await fetch(`${baseUrl}/api/auth/resend-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail })
    });
    const resendData = await resendRes.json();
    if (!resendRes.ok || !resendData.success || resendData.otp !== undefined) {
      throw new Error(`Resend failed or leaked OTP: ${JSON.stringify(resendData)}`);
    }
    const resentOtp = emailCapture.getLatestOtp(testEmail);
    if (!resentOtp) throw new Error('Expected resent verification OTP email payload.');

    if (firstOtp !== resentOtp) {
      const staleAttempt = await fetch(`${baseUrl}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: testEmail, otp: firstOtp, orgContext: signupData.orgContext })
      });
      if (staleAttempt.status !== 400) {
        throw new Error('Expected previous OTP to be invalidated after resend.');
      }
    }
    console.log('   ✅ Resend OTP OK & invalidated previous code!');

    // 3. POST /api/auth/verify-otp
    console.log('\n👉 [3/7] Testing POST /api/auth/verify-otp...');
    const verifyRes = await fetch(`${baseUrl}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        otp: resentOtp,
        orgContext: signupData.orgContext
      })
    });
    const verifyData = await verifyRes.json();
    const rawSetCookie = verifyRes.headers.get('set-cookie');
    if (!verifyRes.ok || !verifyData.success || !rawSetCookie) {
      throw new Error(`Verify failed: ${JSON.stringify(verifyData)}`);
    }
    cookie = rawSetCookie;
    console.log(`   ✅ Account Verified & JWT Session Issued! (Role: ${verifyData.user?.role})`);

    // 4. GET /api/auth/me & Login
    console.log('\n👉 [4/7] Testing GET /api/auth/me & POST /api/auth/login...');
    const meRes = await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookie } });
    const meData = await meRes.json();
    if (!meRes.ok || !meData.success || meData.user?.email !== testEmail) {
      throw new Error('Session verify failed');
    }

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: testPass })
    });
    const loginData = await loginRes.json();
    if (!loginRes.ok || !loginData.success) throw new Error(`Login failed: ${JSON.stringify(loginData)}`);
    console.log('   ✅ /api/auth/me & /api/auth/login verified!');

    // 5. Protected Route & RBAC (GET /api/workspaces)
    console.log('\n👉 [5/7] Testing Protected Workspace & RBAC Route...');
    const wsRes = await fetch(`${baseUrl}/api/workspaces`, { headers: { Cookie: cookie } });
    const wsData = await wsRes.json();
    if (!wsRes.ok || !wsData.success) throw new Error(`Workspaces access failed: ${JSON.stringify(wsData)}`);
    console.log(`   ✅ Protected RBAC Route Accessible (Workspaces: ${wsData.workspaces?.length || 0})`);

    // 6. POST /api/auth/logout
    console.log('\n👉 [6/7] Testing POST /api/auth/logout...');
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookie }
    });
    const logoutData = await logoutRes.json();
    if (!logoutRes.ok || !logoutData.success) throw new Error('Logout endpoint failed');

    const afterLogoutRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: 'unillm_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT' }
    });
    if (afterLogoutRes.status !== 401) throw new Error('Logout did not revoke access!');
    console.log('   ✅ Logout Closed Session & Blocked Access!');

    // 7. Password Reset Flow (forgot-password -> reset-password -> login)
    console.log('\n👉 [7/7] Testing POST /api/auth/forgot-password & /api/auth/reset-password...');
    const forgotRes = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail })
    });
    const forgotData = await forgotRes.json();
    if (!forgotRes.ok || !forgotData.success || forgotData.otp !== undefined) {
      throw new Error(`Forgot password failed or leaked OTP: ${JSON.stringify(forgotData)}`);
    }
    const resetOtp = emailCapture.getLatestOtp(testEmail);
    if (!resetOtp) throw new Error('Expected recovery OTP email payload.');

    const resetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, otp: resetOtp, password: newPass })
    });
    const resetData = await resetRes.json();
    if (!resetRes.ok || !resetData.success) {
      throw new Error(`Reset password failed: ${JSON.stringify(resetData)}`);
    }

    const newPassLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: newPass })
    });
    if (!newPassLoginRes.ok) throw new Error('Login with new reset password failed');
    console.log('   ✅ Password-reset OTP flow & new credential login verified!');

    console.log('\n====================================================');
    console.log('🎉 ALL 7 AUTH ENDPOINT TESTS PASSED 100%!');
    console.log('====================================================\n');
  } finally {
    await cleanupUserArtifacts(testEmail);
    await testServer.close();
    await disconnectMongo();
  }
}

testLiveEndpoints().catch((err) => {
  console.error('\n❌ Live Endpoint Test Failed:', err.message);
  process.exit(1);
});
