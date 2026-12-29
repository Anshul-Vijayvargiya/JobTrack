let cachedNodemailer = null;

export async function getEmailTransport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS || !EMAIL_FROM) {
    const error = new Error('Email verification is not configured. Add SMTP settings to server/.env.');
    error.statusCode = 503;
    throw error;
  }
  if (!cachedNodemailer) {
    const mod = await import('nodemailer');
    cachedNodemailer = mod.default;
  }
  return {
    transport: cachedNodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    }),
    from: EMAIL_FROM,
  };
}
