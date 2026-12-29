import mongoose from 'mongoose';

export const INTERVIEW_ROUNDS = ['HR', 'Technical', 'Managerial'];
export const INTERVIEW_MODES = ['Online', 'Offline'];
export const INTERVIEW_RESULTS = ['Pending', 'Passed', 'Failed', 'On Hold'];

const interviewSchema = new mongoose.Schema(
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
    round: {
      type: String,
      enum: INTERVIEW_ROUNDS,
      default: 'Technical',
    },
    interviewDate: {
      type: String,
      required: [true, 'Interview date is required'],
    },
    interviewTime: {
      type: String,
      default: '',
      trim: true,
    },
    mode: {
      type: String,
      enum: INTERVIEW_MODES,
      default: 'Online',
    },
    meetingLink: {
      type: String,
      default: '',
      trim: true,
    },
    prepNotes: {
      type: String,
      default: '',
      trim: true,
    },
    feedback: {
      type: String,
      default: '',
      trim: true,
    },
    result: {
      type: String,
      enum: INTERVIEW_RESULTS,
      default: 'Pending',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Interview', interviewSchema);
