// Avoid runtime crashes if nodemailer isn't installed yet.
// If you install nodemailer, this will use it automatically.
let nodemailer = null;
try {
  // eslint-disable-next-line import/no-extraneous-dependencies
  nodemailer = require('nodemailer');
} catch (e) {
  nodemailer = null;
}

const getTransport = () => {
  if (!nodemailer) return null;

  // SMTP configuration via env
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || 'false') === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  // Development fallback
  return nodemailer.createTransport({
    jsonTransport: true,
  });
};

const sendOtpEmail = async ({ toEmail, otp, purpose }) => {
  const transporter = getTransport();

  // No nodemailer installed: fail gracefully (do not leak OTP in logs)
  if (!transporter) {
    // Return a success-like result so OTP flow can be tested without SMTP.
    // In production, install nodemailer and configure SMTP_* env vars.
    return { skipped: true, toEmail, purpose };
  }

  const subject = `SafeNet AI OTP Verification (${purpose})`;
  const text = `Your one-time password (OTP) is: ${otp}. It expires in 5 minutes.`;

  return transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER || 'no-reply@SafeNetAI',
    to: toEmail,
    subject,
    text,
  });
};

module.exports = {
  sendOtpEmail,
};


