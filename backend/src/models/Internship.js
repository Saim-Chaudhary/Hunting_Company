import mongoose from 'mongoose';

const InternshipSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  techStack: [{ type: String }],
  experienceLevel: {
    type: String,
    enum: ['Entry', 'Mid', 'Senior', 'Expert'],
    default: 'Mid'
  },
  experienceYears: { type: Number },
  remoteOnly: { type: Boolean, default: true },
  jobType: {
    type: String,
    enum: ['Internship'],
    default: 'Internship'
  },
  description: { type: String },
  url: { type: String },
  postedAt: { type: Date, default: Date.now },
  expiresAt: { type: Date },
  level: {
    type: String,
    enum: ['Beginner', 'Mid'],
    default: 'Beginner'
  }
});

export default mongoose.model('Internship', InternshipSchema);