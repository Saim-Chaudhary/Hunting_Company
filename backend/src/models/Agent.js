import mongoose from 'mongoose';

const AgentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: { type: String, required: true },
  goal: { type: String },
  promptTemplate: { type: String, required: true },
  provider: {
    type: String,
    enum: ['openai', 'openrouter', 'gemini'],
    default: 'openai'
  },
  model: { type: String },
  temperature: { type: Number, default: 0.7 },
  tokens: { type: Number },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Agent', AgentSchema);