// Small helpers to keep OTP flow consistent.
// Not strictly required but keeps authController readable.

const OTP_WINDOW_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 3;
const RESEND_COOLDOWN_MS = 60 * 1000;

module.exports = {
  OTP_WINDOW_MS,
  MAX_ATTEMPTS,
  RESEND_COOLDOWN_MS,
};

