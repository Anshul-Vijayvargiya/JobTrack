import { randomBytes } from 'crypto';
import express from 'express';
import GmailConnection from '../models/GmailConnection.js';
import GmailDetection from '../models/GmailDetection.js';
import GmailOAuthState from '../models/GmailOAuthState.js';
import Application from '../models/Application.js';
import { requireAuth } from '../middleware/auth.js';
import { decryptToken, encryptToken, hashOAuthState, isGmailConfigured, makeGmailClient, makeOAuthClient } from '../config/gmail.js';
import { detectJobApplication, getAttachmentMetadata, getHeader, getRecipientAddresses, getRecipientAddress, normalizeMessageBody } from '../services/gmailDetection.js';

const router = express.Router();
const READ_SCOPE = 'https://www.googleapis.com/auth/gmail.readonly';

function frontendRedirect(query) {
  const primaryClientUrl = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')[0]
    .trim();
  const target = new URL(primaryClientUrl);
  target.searchParams.set('gmail', query);
  return target.toString();
}

function publicDetection(record, possibleDuplicate = false) {
  const value = record.toObject ? record.toObject() : record;
  return { ...value, possibleDuplicate };
}

async function authorizedGmail(owner) {
  const connection = await GmailConnection.findOne({ owner });
  if (!connection) {
    const error = new Error('Connect a Gmail account before syncing.');
    error.statusCode = 400;
    throw error;
  }
  const oauth = await makeOAuthClient();
  oauth.setCredentials({
    access_token: decryptToken(connection.encryptedAccessToken),
    refresh_token: decryptToken(connection.encryptedRefreshToken),
    expiry_date: connection.accessTokenExpiresAt?.getTime(),
  });
  await oauth.getAccessToken();
  const currentTokens = oauth.credentials;
  if (currentTokens.access_token) connection.encryptedAccessToken = encryptToken(currentTokens.access_token);
  if (currentTokens.refresh_token) connection.encryptedRefreshToken = encryptToken(currentTokens.refresh_token);
  if (currentTokens.expiry_date) connection.accessTokenExpiresAt = new Date(currentTokens.expiry_date);
  await connection.save();
  return { connection, oauth, gmail: await makeGmailClient(oauth) };
}

router.use((req, res, next) => req.path === '/callback' ? next() : requireAuth(req, res, next));

router.get('/status', async (req, res, next) => {
  try {
    const connection = await GmailConnection.findOne({ owner: req.user.id }).select('email lastSyncAt');
    res.json({ configured: isGmailConfigured(), connected: Boolean(connection), email: connection?.email || '', lastSyncAt: connection?.lastSyncAt || null });
  } catch (error) { next(error); }
});

router.get('/auth', async (req, res, next) => {
  try {
    const oauth = await makeOAuthClient();
    const state = randomBytes(32).toString('hex');
    await GmailOAuthState.create({ stateHash: hashOAuthState(state), owner: req.user.id, expiresAt: new Date(Date.now() + 10 * 60 * 1000) });
    const url = oauth.generateAuthUrl({ access_type: 'offline', prompt: 'consent', scope: [READ_SCOPE], state });
    res.json({ url });
  } catch (error) { next(error); }
});

router.get('/callback', async (req, res) => {
  try {
    if (req.query.error) return res.redirect(frontendRedirect('denied'));
    const stateValue = typeof req.query.state === 'string' ? req.query.state : '';
    const code = typeof req.query.code === 'string' ? req.query.code : '';
    if (!stateValue || !code) return res.redirect(frontendRedirect('invalid'));
    const state = await GmailOAuthState.findOneAndDelete({ stateHash: hashOAuthState(stateValue), expiresAt: { $gt: new Date() } });
    if (!state) return res.redirect(frontendRedirect('invalid'));

    const oauth = await makeOAuthClient();
    const { tokens } = await oauth.getToken(code);
    if (!tokens.refresh_token) return res.redirect(frontendRedirect('reauthorize'));
    oauth.setCredentials(tokens);
    const gmail = await makeGmailClient(oauth);
    const profile = await gmail.users.getProfile({ userId: 'me' });
    if (!tokens.access_token) throw new Error('Google did not provide an access token.');
    await GmailConnection.findOneAndUpdate(
      { owner: state.owner },
      {
        owner: state.owner,
        email: profile.data.emailAddress,
        encryptedAccessToken: encryptToken(tokens.access_token),
        encryptedRefreshToken: encryptToken(tokens.refresh_token),
        accessTokenExpiresAt: tokens.expiry_date ? new Date(tokens.expiry_date) : null,
      },
      { upsert: true, new: true, runValidators: true }
    );
    return res.redirect(frontendRedirect('connected'));
  } catch {
    return res.redirect(frontendRedirect('error'));
  }
});

router.post('/sync', async (req, res, next) => {
  try {
    const { connection, oauth, gmail } = await authorizedGmail(req.user.id);
    const rawWindow = Number(process.env.GMAIL_SYNC_DAYS || 60);
    const days = Number.isFinite(rawWindow) ? Math.min(365, Math.max(1, Math.floor(rawWindow))) : 60;
    const rawPages = Number(process.env.GMAIL_SYNC_MAX_PAGES || 4);
    const maxPages = Number.isFinite(rawPages) ? Math.min(10, Math.max(1, Math.floor(rawPages))) : 4;
    let pageToken;
    let checked = 0;
    let detected = 0;
    let skipped = 0;

    for (let page = 0; page < maxPages; page += 1) {
      const listing = await gmail.users.messages.list({ userId: 'me', q: `in:sent newer_than:${days}d`, maxResults: 100, pageToken });
      const messages = listing.data.messages || [];
      for (const item of messages) {
        checked += 1;
        if (await GmailDetection.exists({ userId: req.user.id, $or: [{ gmailMessageId: item.id }, ...(item.threadId ? [{ gmailThreadId: item.threadId }] : [])] })) { skipped += 1; continue; }
        const message = await gmail.users.messages.get({ userId: 'me', id: item.id, format: 'full' });
        const headers = message.data.payload?.headers || [];
        const sender = getRecipientAddress(getHeader(headers, 'From'));
        const recipientEmails = getRecipientAddresses(getHeader(headers, 'To'), getHeader(headers, 'Cc'), getHeader(headers, 'Bcc'));
        if (!sender || recipientEmails.length === 0) { skipped += 1; continue; }
        const emailSubject = getHeader(headers, 'Subject').slice(0, 500);
        const body = normalizeMessageBody(message.data.payload);
        const attachments = getAttachmentMetadata(message.data.payload);
        const result = detectJobApplication({ subject: emailSubject, body, recipientEmails, attachments, isReply: /^(re|fw|fwd):/i.test(emailSubject.trim()) });
        if (!result) { skipped += 1; continue; }
        const recipientEmail = result.recipientEmail || recipientEmails[0];
        const timestamp = Number(message.data.internalDate);
        const applicationDate = new Date(Number.isFinite(timestamp) ? timestamp : Date.now()).toISOString().slice(0, 10);
        try {
          await GmailDetection.create({
            userId: req.user.id,
            gmailMessageId: item.id,
            gmailThreadId: message.data.threadId || '',
            senderEmail: sender,
            companyName: result.companyName,
            jobRole: result.jobRole,
            recipientEmail,
            emailSubject,
            applicationDate,
            extractedDescription: result.extractedDescription,
            confidence: result.confidence,
            reviewReason: result.reviewReason,
          });
          detected += 1;
        } catch (error) {
          if (error.code === 11000) skipped += 1;
          else throw error;
        }
      }
      pageToken = listing.data.nextPageToken;
      if (!pageToken) break;
    }
    const refreshedTokens = oauth.credentials;
    if (refreshedTokens.access_token) connection.encryptedAccessToken = encryptToken(refreshedTokens.access_token);
    if (refreshedTokens.refresh_token) connection.encryptedRefreshToken = encryptToken(refreshedTokens.refresh_token);
    if (refreshedTokens.expiry_date) connection.accessTokenExpiresAt = new Date(refreshedTokens.expiry_date);
    connection.lastSyncAt = new Date();
    await connection.save();
    res.json({ checked, detected, skipped, lastSyncAt: connection.lastSyncAt, days });
  } catch (error) {
    const reason = error?.response?.data?.error?.status || error?.response?.data?.error?.errors?.[0]?.reason || error?.response?.data?.errors?.[0]?.reason;
    const refreshRevoked = error?.response?.data?.error === 'invalid_grant';
    const authorizationFailed = error?.response?.status === 401 || refreshRevoked || ['authError', 'invalidCredentials', 'insufficientPermissions'].includes(reason);
    if (authorizationFailed) {
      await GmailConnection.deleteOne({ owner: req.user.id });
      return res.status(401).json({ message: 'Gmail access expired or was revoked. Connect Gmail again.' });
    }
    next(error);
  }
});

router.get('/detections', async (req, res, next) => {
  try {
    const filter = { userId: req.user.id };
    if (['pending_review', 'approved', 'discarded'].includes(req.query.status)) filter.status = req.query.status;
    const detections = await GmailDetection.find(filter).sort({ applicationDate: -1, createdAt: -1 }).limit(500);
    const candidates = detections.filter((item) => item.companyName && item.jobRole);
    const existing = candidates.length ? await Application.find({ owner: req.user.id, role: { $in: candidates.map((item) => item.jobRole) } }).select('company role appliedDate') : [];
    const records = detections.map((item) => publicDetection(item, existing.some((app) => app.company.toLowerCase() === item.companyName.toLowerCase() && app.role.toLowerCase() === item.jobRole.toLowerCase())));
    res.json(records);
  } catch (error) { next(error); }
});

router.get('/detections/:id', async (req, res, next) => {
  try {
    const item = await GmailDetection.findOne({ _id: req.params.id, userId: req.user.id });
    if (!item) return res.status(404).json({ message: 'Detection not found.' });
    res.json(publicDetection(item));
  } catch (error) { next(error); }
});

router.put('/detections/:id', async (req, res, next) => {
  try {
    const fields = ['companyName', 'jobRole', 'senderEmail', 'recipientEmail', 'emailSubject', 'applicationDate', 'extractedDescription'];
    const updates = {};
    for (const field of fields) if (typeof req.body[field] === 'string') updates[field] = req.body[field].trim();
    if (updates.recipientEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.recipientEmail)) return res.status(400).json({ message: 'Enter a valid recipient email.' });
    if (updates.senderEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.senderEmail)) return res.status(400).json({ message: 'Enter a valid sender email.' });
    if (updates.applicationDate) {
      const date = new Date(`${updates.applicationDate}T00:00:00.000Z`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(updates.applicationDate) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== updates.applicationDate) return res.status(400).json({ message: 'Enter a valid application date.' });
    }
    if (updates.companyName?.length > 160 || updates.jobRole?.length > 160 || updates.senderEmail?.length > 254 || updates.recipientEmail?.length > 254 || updates.emailSubject?.length > 500 || updates.extractedDescription?.length > 2000) return res.status(400).json({ message: 'One or more fields exceed the allowed length.' });
    const detection = await GmailDetection.findOneAndUpdate({ _id: req.params.id, userId: req.user.id, status: 'pending_review' }, { $set: updates }, { new: true, runValidators: true });
    if (!detection) return res.status(404).json({ message: 'Pending detection not found.' });
    res.json(publicDetection(detection));
  } catch (error) { next(error); }
});

router.post('/detections/:id/approve', async (req, res, next) => {
  try {
    const alreadyApproved = await GmailDetection.findOne({ _id: req.params.id, userId: req.user.id, status: 'approved' });
    if (alreadyApproved?.linkedApplicationId) {
      const existingApplication = await Application.findOne({ _id: alreadyApproved.linkedApplicationId, owner: req.user.id });
      if (existingApplication) return res.json({ application: existingApplication, detection: publicDetection(alreadyApproved) });
    }
    const detection = await GmailDetection.findOne({ _id: req.params.id, userId: req.user.id, status: 'pending_review' });
    if (!detection) return res.status(404).json({ message: 'Pending detection not found.' });
    const company = typeof req.body.companyName === 'string' ? req.body.companyName.trim() : detection.companyName;
    const role = typeof req.body.jobRole === 'string' ? req.body.jobRole.trim() : detection.jobRole;
    if (!company || !role) return res.status(400).json({ message: 'Add the company and job role before approving.' });
    if (company.length > 160 || role.length > 160) return res.status(400).json({ message: 'Company and job role must be 160 characters or fewer.' });
    let app;
    try {
      app = await Application.create({
        owner: req.user.id,
        company,
        role,
        appliedDate: detection.applicationDate,
        jobSource: 'Gmail',
        status: 'Applied',
        jobDescription: detection.extractedDescription,
        notes: `From: ${detection.senderEmail}\nContact: ${detection.recipientEmail}\nEmail: ${detection.emailSubject}\nGmail message: ${detection.gmailMessageId}`,
        gmailMessageId: detection.gmailMessageId,
        gmailThreadId: detection.gmailThreadId,
        senderEmail: detection.senderEmail,
        recipientEmail: detection.recipientEmail,
        emailSubject: detection.emailSubject,
      });
    } catch (error) {
      if (error.code !== 11000) throw error;
      app = await Application.findOne({ owner: req.user.id, gmailMessageId: detection.gmailMessageId }).select('+gmailMessageId');
      if (!app) throw error;
    }
    detection.companyName = company;
    detection.jobRole = role;
    detection.status = 'approved';
    detection.linkedApplicationId = app._id;
    await detection.save();
    res.status(201).json({ application: app, detection: publicDetection(detection) });
  } catch (error) { next(error); }
});

router.post('/detections/:id/discard', async (req, res, next) => {
  try {
    const detection = await GmailDetection.findOneAndUpdate({ _id: req.params.id, userId: req.user.id, status: 'pending_review' }, { status: 'discarded' }, { new: true });
    if (!detection) return res.status(404).json({ message: 'Pending detection not found.' });
    res.json(publicDetection(detection));
  } catch (error) { next(error); }
});

router.delete('/disconnect', async (req, res, next) => {
  try {
    const connection = await GmailConnection.findOne({ owner: req.user.id });
    if (connection) {
      try {
        const oauth = await makeOAuthClient();
        const refreshToken = decryptToken(connection.encryptedRefreshToken);
        if (refreshToken) await oauth.revokeToken(refreshToken);
      } catch {
        // Remove local credentials even when Google has already revoked access.
      }
      await connection.deleteOne();
    }
    res.json({ message: 'Gmail disconnected.' });
  } catch (error) { next(error); }
});

export default router;
