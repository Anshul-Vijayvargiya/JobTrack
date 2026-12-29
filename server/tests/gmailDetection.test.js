import test from 'node:test';
import assert from 'node:assert/strict';
import { detectJobApplication, getHeader, getRecipientAddress } from '../services/gmailDetection.js';
import { decryptToken, encryptToken, hashOAuthState } from '../config/gmail.js';
import { randomBytes } from 'crypto';

test('detects an application email with supporting body context and extracts explicit details', () => {
  const result = detectJobApplication({
    subject: 'Application for Frontend Developer at Acme',
    body: 'Dear Acme hiring team, I am interested in applying for this position. Please find my resume attached.',
    recipientEmail: 'careers@acme.com',
  });
  assert.ok(result);
  assert.equal(result.companyName, 'Acme');
  assert.equal(result.jobRole, 'Frontend Developer');
  assert.ok(result.confidence >= 0.8);
});

test('ignores unrelated sent messages without both subject and body evidence', () => {
  assert.equal(detectJobApplication({ subject: 'Lunch tomorrow?', body: 'Are you free to meet?', recipientEmail: 'friend@example.com' }), null);
  assert.equal(detectJobApplication({ subject: 'Job Application', body: 'Thanks for your time.', recipientEmail: 'hr@company.com' }), null);
});

test('leaves company and role blank when the email does not state them', () => {
  const result = detectJobApplication({
    subject: 'Job Application',
    body: 'I am interested in applying. Please find my resume attached.',
    recipientEmail: 'recruiter@company.example',
  });
  assert.ok(result);
  assert.equal(result.companyName, '');
  assert.equal(result.jobRole, '');
});

test('requires stronger evidence for replies and forwards', () => {
  assert.equal(detectJobApplication({
    subject: 'Re: Application for a role',
    body: 'Please find my resume attached.',
    recipientEmail: 'hr@company.example',
    isReply: true,
  }), null);
});

test('parses message headers without retaining message content', () => {
  assert.equal(getHeader([{ name: 'Subject', value: 'Application' }], 'subject'), 'Application');
  assert.equal(getRecipientAddress('Hiring Team <jobs@example.com>'), 'jobs@example.com');
});

test('encrypts tokens at rest and hashes OAuth state before persistence', () => {
  const previousKey = process.env.GMAIL_TOKEN_ENCRYPTION_KEY;
  process.env.GMAIL_TOKEN_ENCRYPTION_KEY = randomBytes(32).toString('hex');
  try {
    const token = 'sample-private-access-token';
    const encrypted = encryptToken(token);
    assert.notEqual(encrypted, token);
    assert.equal(decryptToken(encrypted), token);
    assert.notEqual(hashOAuthState('one-time-state'), 'one-time-state');
    assert.equal(hashOAuthState('same-state'), hashOAuthState('same-state'));
  } finally {
    if (previousKey === undefined) delete process.env.GMAIL_TOKEN_ENCRYPTION_KEY;
    else process.env.GMAIL_TOKEN_ENCRYPTION_KEY = previousKey;
  }
});
