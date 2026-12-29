let cachedNodemailer = null;

function parseSender(value) {
  const match = value.match(/^\s*(.*?)\s*<([^<>]+)>\s*$/);
  if (match) return { name: match[1].trim(), email: match[2].trim() };
  return { email: value.trim() };
}

function configurationError() {
  const error = new Error('Email verification is not configured. Set BREVO_API_KEY and EMAIL_FROM, or configure SMTP settings.');
  error.statusCode = 503;
  return error;
}

export async function sendEmail({ to, subject, text, html }) {
  const { BREVO_API_KEY, EMAIL_FROM, SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!EMAIL_FROM) throw configurationError();

  // Render Free blocks outbound SMTP ports. Brevo's HTTPS API works over port 443.
  if (BREVO_API_KEY) {
    let response;
    try {
      response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'api-key': BREVO_API_KEY,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          sender: parseSender(EMAIL_FROM),
          to: [{ email: to }],
          subject,
          textContent: text,
          htmlContent: html,
        }),
        signal: AbortSignal.timeout(20000),
      });
    } catch {
      const error = new Error('Could not connect to the email provider. Please try again shortly.');
      error.statusCode = 502;
      throw error;
    }
    if (!response.ok) {
      const error = new Error('The email provider rejected the verification email. Check the Brevo API key and verified sender.');
      error.statusCode = 502;
      throw error;
    }
    return response.json();
  }

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) throw configurationError();
  if (!cachedNodemailer) {
    const mod = await import('nodemailer');
    cachedNodemailer = mod.default;
  }
  const transport = cachedNodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transport.sendMail({ from: EMAIL_FROM, to, subject, text, html });
}
