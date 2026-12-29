const SUBJECT_TERMS = [
  'application', 'job application', 'applying for', 'resume', 'cv',
  'internship application', 'application for', 'job inquiry',
];
const BODY_TERMS = [
  'interested in applying', 'attached my resume', 'please find my resume',
  'applying for the position', 'applying for the role', 'job opening',
  'position at your company', 'consider my application', 'job opportunity',
  'attached is my resume', 'i am applying', 'i would like to apply',
  'application for the position', 'resume attached', 'cv attached',
];
const JOB_RECIPIENT_TERMS = ['hr', 'humanresources', 'recruit', 'talent', 'career', 'jobs', 'hiring', 'apply', 'people', 'staffing'];
const RESUME_FILE_TERMS = ['resume', 'résumé', 'curriculumvitae', 'cv'];
const DOCUMENT_EXTENSIONS = /\.(pdf|doc|docx|rtf|odt|txt)$/i;
const NON_COMPANY_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'yahoo.com', 'outlook.com', 'hotmail.com',
  'live.com', 'icloud.com', 'proton.me', 'protonmail.com',
]);

export function normalizeMessageBody(payload) {
  const chunks = [];
  function walk(part) {
    if (part?.mimeType === 'text/plain' && part.body?.data) {
      chunks.push(Buffer.from(part.body.data, 'base64url').toString('utf8'));
    } else if (part?.mimeType === 'text/html' && part.body?.data && chunks.length === 0) {
      chunks.push(Buffer.from(part.body.data, 'base64url').toString('utf8')
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;|&#160;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"'));
    }
    for (const child of part?.parts || []) walk(child);
  }
  walk(payload);
  return chunks.join('\n').replace(/\s+/g, ' ').trim().slice(0, 20000);
}

function extractRole(subject) {
  const cleaned = subject
    .replace(/^(?:(?:job\s+)?application(?:\s+for)?|applying\s+for|resume(?:\s+for)?|cv(?:\s+for)?)\s*[:\-]?\s*/i, '')
    .replace(/\s+(?:at|with)\s+.+$/i, '')
    .replace(/\s+(?:position|role|job)$/i, '')
    .replace(/[.!|–—-]+$/, '')
    .trim();
  if (cleaned.length >= 3 && cleaned.length <= 160 && !/^(job|position|role|application)$/i.test(cleaned)) return cleaned;
  return '';
}

function extractCompany(subject, body) {
  const candidates = [
    subject.match(/\b(?:at|with)\s+([A-Z][A-Za-z0-9&.' -]{1,70}?)(?:\s*[|:!.]|$)/),
    body.match(/\bdear\s+([A-Z][A-Za-z0-9&.' -]{1,70}?)\s+(?:hiring\s+)?team\b/),
    body.match(/\b(?:at|with)\s+([A-Z][A-Za-z0-9&.' -]{1,70}?)\s+(?:team|careers|recruiting)\b/),
  ];
  for (const match of candidates) {
    const value = match?.[1]?.replace(/[.,:;]+$/, '').trim();
    if (value && value.length >= 2 && value.length <= 80) return value;
  }
  return '';
}

function extractDescription(body) {
  const match = body.match(/(?:job description|role description|position description)\s*[:\-]\s*(.{30,2000}?)(?:\s+(?:requirements|qualifications|how to apply)\s*[:\-]|$)/i);
  return match?.[1]?.trim().slice(0, 2000) || '';
}

export function getAttachmentMetadata(payload) {
  const attachments = [];
  function walk(part) {
    if (part?.filename) attachments.push({
      filename: part.filename.slice(0, 255),
      mimeType: (part.mimeType || '').toLowerCase(),
    });
    for (const child of part?.parts || []) walk(child);
  }
  walk(payload);
  return attachments;
}

export function getRecipientAddresses(...values) {
  return [...new Set(values.flatMap((value) => [...String(value || '').matchAll(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/ig)].map((match) => match[0].toLowerCase())))];
}

function recipientLooksJobRelated(email) {
  const local = email.split('@')[0]?.toLowerCase().replace(/[._+-]/g, '') || '';
  return JOB_RECIPIENT_TERMS.some((term) => local.includes(term));
}

export function detectJobApplication({ subject = '', body = '', recipientEmail = '', recipientEmails = [], attachments = [], isReply = false }) {
  const subjectLower = subject.toLowerCase();
  const bodyLower = body.toLowerCase();
  const subjectMatches = SUBJECT_TERMS.filter((term) => subjectLower.includes(term)).length;
  const bodyMatches = BODY_TERMS.filter((term) => bodyLower.includes(term)).length;
  const recipients = [...new Set([recipientEmail, ...recipientEmails].filter(Boolean).map((email) => email.toLowerCase()))];
  const jobRecipient = recipients.some(recipientLooksJobRelated);
  const primaryRecipient = recipients.find(recipientLooksJobRelated) || recipients[0] || '';
  const recipientDomain = primaryRecipient.split('@')[1]?.toLowerCase() || '';
  const companyDomain = Boolean(recipientDomain && !NON_COMPANY_DOMAINS.has(recipientDomain));
  const namedResume = attachments.some(({ filename = '' }) => RESUME_FILE_TERMS.some((term) => filename.toLowerCase().replace(/[^a-z0-9é]/g, '').includes(term.replace(/[^a-z0-9é]/g, ''))));
  const documentAttachment = attachments.some(({ filename = '', mimeType = '' }) => DOCUMENT_EXTENSIONS.test(filename) || /application\/(pdf|msword|vnd\.openxmlformats-officedocument\.wordprocessingml\.document|rtf)/i.test(mimeType));
  const resumeAttachment = namedResume || (documentAttachment && /\b(?:resume|résumé|curriculum vitae|cv)\b/i.test(body));
  const explicitApplication = subjectMatches > 0 || bodyMatches > 0;
  const mentionsAttachment = /\b(?:attached|attachment|enclosed)\b/i.test(body);

  // A named resume sent to a likely HR/recruiting inbox is enough for a low-confidence
  // review candidate, even when the subject/body is blank. Never auto-approve it.
  const strongTextEvidence = subjectMatches > 0 && bodyMatches > 0;
  const resumeToRecruiting = resumeAttachment && jobRecipient;
  const resumeWithContext = resumeAttachment && (explicitApplication || mentionsAttachment);
  const contextualApplication = explicitApplication && (companyDomain || mentionsAttachment || jobRecipient);
  if (!(strongTextEvidence || resumeToRecruiting || resumeWithContext || contextualApplication)) return null;
  if (isReply && !resumeToRecruiting && !resumeWithContext && (subjectMatches < 2 || bodyMatches < 2)) return null;

  let confidence = 0.34 + Math.min(subjectMatches, 2) * 0.12 + Math.min(bodyMatches, 2) * 0.1;
  if (namedResume) confidence += 0.18;
  else if (documentAttachment) confidence += 0.08;
  if (jobRecipient) confidence += 0.14;
  if (companyDomain) confidence += 0.06;
  if (strongTextEvidence) confidence += 0.08;
  const role = extractRole(subject);
  if (role) confidence += 0.08;
  confidence = Math.min(confidence, 0.98);

  return {
    jobRole: role,
    recipientEmail: primaryRecipient,
    // A recipient domain is supporting evidence, not proof of a company name.
    companyName: extractCompany(subject, body),
    extractedDescription: extractDescription(body),
    confidence,
    reviewReason: resumeToRecruiting && !strongTextEvidence
      ? 'Resume attachment sent to a likely HR or recruiting address. Confirm the company and role before adding.'
      : 'Possible job application detected. Review the details before adding.',
  };
}

export function getHeader(headers, name) {
  return headers?.find((header) => header.name?.toLowerCase() === name.toLowerCase())?.value || '';
}

export function getRecipientAddress(value) {
  return value.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0]?.toLowerCase() || '';
}
