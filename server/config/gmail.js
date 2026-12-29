import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';

let cachedGoogle = null;

async function getGoogleApis() {
  if (!cachedGoogle) {
    // Lazy-load googleapis (~6s startup cost) only when Gmail OAuth/sync is used
    const { google } = await import('googleapis');
    cachedGoogle = google;
  }
  return cachedGoogle;
}

function encryptionKey() {
  const raw = process.env.GMAIL_TOKEN_ENCRYPTION_KEY || '';
  if (!/^[a-f\d]{64}$/i.test(raw)) {
    const error = new Error('Set GMAIL_TOKEN_ENCRYPTION_KEY to a random 32-byte hex key in server/.env.');
    error.statusCode = 503;
    throw error;
  }
  return Buffer.from(raw, 'hex');
}

export function isGmailConfigured() {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_REDIRECT_URI &&
    /^[a-f\d]{64}$/i.test(process.env.GMAIL_TOKEN_ENCRYPTION_KEY || '')
  );
}

export async function makeOAuthClient() {
  if (!isGmailConfigured()) {
    const error = new Error('Gmail OAuth is not configured. Add the Google OAuth settings to server/.env.');
    error.statusCode = 503;
    throw error;
  }
  const google = await getGoogleApis();
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

export async function makeGmailClient(auth) {
  const google = await getGoogleApis();
  return google.gmail({ version: 'v1', auth });
}

export function encryptToken(value) {
  if (!value) return '';
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  return `${iv.toString('hex')}.${cipher.getAuthTag().toString('hex')}.${encrypted.toString('hex')}`;
}

export function decryptToken(value) {
  if (!value) return '';
  const [ivHex, tagHex, dataHex] = value.split('.');
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  return Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]).toString('utf8');
}

export function hashOAuthState(state) {
  return createHash('sha256').update(state).digest('hex');
}
