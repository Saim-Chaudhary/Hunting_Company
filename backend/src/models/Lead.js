import mongoose from 'mongoose';

const LeadSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  website: { type: String },
  email: { type: String },
  niche: { type: String },
  notes: { type: String },
  websiteDetected: { type: Boolean, default: false },
  websiteAgeDays: { type: Number },
  score: { type: Number, default: 0 }
});

export default mongoose.model('Lead', LeadSchema);