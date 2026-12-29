import mongoose from 'mongoose';

const gmailOAuthStateSchema = new mongoose.Schema({
  stateHash: { type: String, required: true, unique: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});

export default mongoose.model('GmailOAuthState', gmailOAuthStateSchema);
