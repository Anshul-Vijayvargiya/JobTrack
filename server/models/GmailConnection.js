import mongoose from 'mongoose';

const gmailConnectionSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    email: { type: String, required: true },
    encryptedAccessToken: { type: String, default: '' },
    encryptedRefreshToken: { type: String, default: '' },
    accessTokenExpiresAt: { type: Date, default: null },
    lastSyncAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('GmailConnection', gmailConnectionSchema);
