import crypto from 'crypto';

export const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
export const OTP_EXPIRY_MINUTES = 10;
export const OTP_MAX_ATTEMPTS = 5;

const SCRYPT_KEY_LEN = 32;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 };

/**
 * Generates a cryptographically secure 6-digit numeric OTP code.
 * @returns {string}
 */
export function generateOtpCode() {
  return crypto.randomInt(100000, 1000000).toString();
}

/**
 * Hashes a one-time passcode with a random 16-byte salt using Node.js scrypt.
 * @param {string} otp
 * @returns {string}
 */
export function hashOtp(otp) {
  if (typeof otp !== 'string' || !otp.trim()) {
    throw new Error('OTP must be a non-empty string.');
  }

  const normalized = otp.trim();
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(normalized, salt, SCRYPT_KEY_LEN, SCRYPT_OPTIONS);
  return `scrypt:${salt}:${derivedKey.toString('hex')}`;
}

/**
 * Verifies a submitted OTP against a stored salted scrypt hash in constant time.
 * @param {string} submittedOtp
 * @param {string} storedHash
 * @returns {boolean}
 */
export function verifyOtpHash(submittedOtp, storedHash) {
  if (
    typeof submittedOtp !== 'string' ||
    typeof storedHash !== 'string' ||
    !submittedOtp.trim()
  ) {
    return false;
  }

  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }

  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) {
    return false;
  }

  try {
    const expectedBuffer = Buffer.from(expectedHex, 'hex');
    if (expectedBuffer.length !== SCRYPT_KEY_LEN) {
      return false;
    }

    const derivedBuffer = crypto.scryptSync(
      submittedOtp.trim(),
      salt,
      SCRYPT_KEY_LEN,
      SCRYPT_OPTIONS
    );

    return (
      expectedBuffer.length === derivedBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, derivedBuffer)
    );
  } catch {
    return false;
  }
}

/**
 * Clears all OTP verification state on a User document instance.
 * @param {object} user
 * @returns {object}
 */
export function clearOtpFields(user) {
  user.otp_hash = null;
  user.otp_purpose = null;
  user.otp_expires_at = null;
  user.otp_attempts = 0;
  return user;
}
