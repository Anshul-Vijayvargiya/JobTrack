import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    versionName: {
      type: String,
      required: [true, 'Resume version name is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    skills: {
      type: [String],
      default: [],
    },
    uploadDate: {
      type: String,
      required: [true, 'Upload date is required'],
    },
    fileName: {
      type: String,
      default: '',
    },
    fileUrl: {
      type: String,
      default: '',
    },
    cloudinaryPublicId: {
      type: String,
      default: '',
    },
    storageType: {
      type: String,
      enum: ['cloudinary', 'local', 'none'],
      default: 'local',
    },
    fileSize: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Resume', resumeSchema);
