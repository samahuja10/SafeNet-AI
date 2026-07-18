const crypto = require('crypto');

// 6-digit OTP
const generateOtp = () => {
  // Ensure exactly 6 digits (leading zeros allowed)
  const otp = crypto.randomInt(0, 1000000);
  return otp.toString().padStart(6, '0');
};

// Hash OTP using HMAC-SHA256 (salted via key)
// Never store plain OTP.
const hashOtp = (otp, purpose = 'otp') => {
  const secret = process.env.OTP_HMAC_SECRET || process.env.JWT_SECRET || 'fallback-otp-secret';
  return crypto
    .createHmac('sha256', secret + ':' + purpose)
    .update(otp)
    .digest('hex');
};

const isExpired = (expiresAt) => {
  if (!expiresAt) return true;
  return new Date(expiresAt).getTime() < Date.now();
};

const clampAttemptCount = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
};

const shouldAllowResend = (nextResendAt) => {
  if (!nextResendAt) return true;
  return new Date(nextResendAt).getTime() <= Date.now();
};

module.exports = {
  generateOtp,
  hashOtp,
  isExpired,
  clampAttemptCount,
  shouldAllowResend,
};

