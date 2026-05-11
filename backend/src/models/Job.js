import mongoose from 'mongoose';

const JobSchema = new mongoose.Schema({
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
    enum: ['Internship', 'Full-time', 'Part-time'],
    default: 'Full-time'
  },
  description: { type: String },
  url: { type: String },
  postedAt: { type: Date, default: Date.now },
  expiresAt: { type: Date }
});

export default mongoose.model('Job', JobSchema);