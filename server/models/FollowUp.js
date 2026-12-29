import mongoose from 'mongoose';

export const REMINDER_STATUSES = ['Pending', 'Completed'];

const followUpSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    hrName: {
      type: String,
      default: '',
      trim: true,
    },
    hrContact: {
      type: String,
      default: '',
      trim: true,
    },
    followUpDate: {
      type: String,
      required: [true, 'Follow-up date is required'],
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: REMINDER_STATUSES,
      default: 'Pending',
    },
  },
  { timestamps: true }
);

export default mongoose.model('FollowUp', followUpSchema);
