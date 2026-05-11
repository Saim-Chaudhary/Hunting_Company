import mongoose from 'mongoose';

const AISettingsSchema = new mongoose.Schema({
  openaiKey: { type: String },
  openrouterKey: { type: String },
  geminiKey: { type: String },
  defaultProvider: {
    type: String,
    enum: ['openai', 'openrouter', 'gemini'],
    default: 'openai'
  },
  fallbackOrder: {
    type: Array,
    default: ['openai', 'openrouter', 'gemini']
  },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('AISettings', AISettingsSchema);