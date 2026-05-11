import mongoose from 'mongoose';

const ResumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rawText: { type: String },
  optimizedText: { type: String },
  optimizedAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Resume', ResumeSchema);