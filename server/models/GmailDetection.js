import mongoose from 'mongoose';

const gmailDetectionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    gmailMessageId: { type: String, required: true },
    gmailThreadId: { type: String, default: '' },
    senderEmail: { type: String, default: '', trim: true, lowercase: true, maxlength: 254 },
    companyName: { type: String, default: '', trim: true, maxlength: 160 },
    jobRole: { type: String, default: '', trim: true, maxlength: 160 },
    recipientEmail: { type: String, default: '', trim: true, lowercase: true, maxlength: 254 },
    emailSubject: { type: String, default: '', trim: true, maxlength: 500 },
    applicationDate: { type: String, required: true },
    extractedDescription: { type: String, default: '', maxlength: 2000 },
    reviewReason: { type: String, default: '', maxlength: 240 },
    confidence: { type: Number, min: 0, max: 1, required: true },
    status: { type: String, enum: ['pending_review', 'approved', 'discarded'], default: 'pending_review' },
    linkedApplicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', default: null },
  },
  { timestamps: true }
);

gmailDetectionSchema.index({ userId: 1, gmailMessageId: 1 }, { unique: true });
gmailDetectionSchema.index({ userId: 1, gmailThreadId: 1 });
gmailDetectionSchema.index({ userId: 1, status: 1, applicationDate: -1 });

export default mongoose.model('GmailDetection', gmailDetectionSchema);
