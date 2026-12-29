import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'Applied',
  'Shortlisted',
  'Assessment',
  'Interview',
  'Selected',
  'Rejected',
  'On Hold',
];

export const JOB_TYPES = ['Full-time', 'Internship', 'Remote'];
export const EXPERIENCE_LEVELS = ['Fresher', 'Experienced'];
export const JOB_SOURCES = [
  'LinkedIn',
  'Naukri',
  'Referral',
  'Company Website',
  'Other',
  'Gmail',
];

const applicationSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    role: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
    },
    location: {
      type: String,
      default: 'Not specified',
      trim: true,
    },
    jobType: {
      type: String,
      enum: JOB_TYPES,
      default: 'Full-time',
    },
    experienceLevel: {
      type: String,
      enum: EXPERIENCE_LEVELS,
      default: 'Fresher',
    },
    salary: {
      type: String,
      default: '',
      trim: true,
    },
    appliedDate: {
      type: String,
      required: [true, 'Applied date is required'],
    },
    jobSource: {
      type: String,
      enum: JOB_SOURCES,
      default: 'LinkedIn',
    },
    jobLink: {
      type: String,
      default: '',
      trim: true,
    },
    jobDescription: {
      type: String,
      default: '',
      trim: true,
    },
    resumeId: {
      type: String,
      default: '',
      trim: true,
    },
    resumeUsed: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Applied',
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    gmailMessageId: { type: String, default: undefined, select: false },
    gmailThreadId: { type: String, default: '' },
    senderEmail: { type: String, default: '', trim: true, lowercase: true, maxlength: 254 },
    recipientEmail: { type: String, default: '', trim: true, lowercase: true, maxlength: 254 },
    emailSubject: { type: String, default: '', trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

applicationSchema.index(
  { owner: 1, gmailMessageId: 1 },
  { unique: true, partialFilterExpression: { gmailMessageId: { $type: 'string' } } }
);

export default mongoose.model('Application', applicationSchema);
