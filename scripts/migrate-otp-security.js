import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import { pathToFileURL } from 'url';
import path from 'path';
import { connectMongo, disconnectMongo } from '../server/config/mongo.js';

/**
 * Legacy OTP Security Migration Script
 * ---------------------------------------------------------------------------
 * Execution Requirements:
 *   - Node.js >= 20.0.0
 *   - Reachable MongoDB instance configured via `MONGODB_URI` in `.env`
 *   - Run from repository root: `node scripts/migrate-otp-security.js`
 *
 * Behavior (Safe & Idempotent):
 *   - Invalidates any outstanding non-null legacy `otp` values (`otp_hash: null`,
 *     `otp_purpose: null`, `otp_expires_at: null`, `otp_attempts: 0`) rather than
 *     trusting or re-hashing old plaintext codes
 *   - Removes the legacy `otp` property via `$unset` across all `users` documents
 *   - Preserves all unrelated user profile, credential, and verification fields
 *   - Never logs OTP values, password/OTP hashes, or user PII
 */
export async function migrateLegacyOtpUsers() {
  const collection = mongoose.connection.db.collection('users');

  const before = {
    totalUsers: await collection.countDocuments(),
    withLegacyOtpField: await collection.countDocuments({ otp: { $exists: true } }),
    withOutstandingLegacyOtp: await collection.countDocuments({
      otp: { $exists: true, $ne: null }
    }),
    verifiedUsers: await collection.countDocuments({ verified: true }),
    unverifiedUsers: await collection.countDocuments({ verified: false })
  };

  // 1. Invalidate any outstanding non-null legacy OTPs & strip plaintext field
  const invalidateRes = await collection.updateMany(
    { otp: { $exists: true, $ne: null } },
    {
      $unset: { otp: '' },
      $set: {
        otp_hash: null,
        otp_purpose: null,
        otp_expires_at: null,
        otp_attempts: 0
      }
    }
  );

  // 2. Strip any remaining legacy `otp: null` fields without disturbing active `otp_hash`
  const cleanupRes = await collection.updateMany(
    { otp: { $exists: true } },
    { $unset: { otp: '' } }
  );

  const after = {
    totalUsers: await collection.countDocuments(),
    withLegacyOtpField: await collection.countDocuments({ otp: { $exists: true } }),
    withOutstandingLegacyOtp: await collection.countDocuments({
      otp: { $exists: true, $ne: null }
    }),
    verifiedUsers: await collection.countDocuments({ verified: true }),
    unverifiedUsers: await collection.countDocuments({ verified: false })
  };

  return {
    before,
    invalidatedLegacyOtps: invalidateRes.modifiedCount,
    cleanedLegacyNullFields: cleanupRes.modifiedCount,
    after
  };
}

async function runCli() {
  console.log('====================================================');
  console.log('🔐 UNILLM LEGACY OTP MIGRATION (IDEMPOTENT)');
  console.log('====================================================');

  await connectMongo();
  try {
    const result = await migrateLegacyOtpUsers();
    console.log('Before Migration:', JSON.stringify(result.before));
    console.log(`Invalidated Outstanding Legacy OTPs: ${result.invalidatedLegacyOtps}`);
    console.log(`Removed Remaining Legacy Null Fields: ${result.cleanedLegacyNullFields}`);
    console.log('After Migration :', JSON.stringify(result.after));

    if (result.after.withLegacyOtpField !== 0 || result.after.withOutstandingLegacyOtp !== 0) {
      throw new Error('Verification failed: legacy plaintext OTP fields still present.');
    }
    if (
      result.after.totalUsers !== result.before.totalUsers ||
      result.after.verifiedUsers !== result.before.verifiedUsers
    ) {
      throw new Error('Integrity check failed: unrelated user counts changed during migration.');
    }

    console.log('✅ Verification passed: 0 plaintext OTP fields remain in MongoDB users collection.');
  } finally {
    await disconnectMongo();
  }
}

const isMain =
  typeof process.argv[1] === 'string' &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  runCli().catch((err) => {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  });
}
