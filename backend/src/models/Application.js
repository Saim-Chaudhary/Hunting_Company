import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  status: {
    type: String,
    enum: ['applied', 'interview', 'rejected', 'accepted'],
    default: 'applied'
  },
  stage: { type: String, default: 'initial' },
  updatedAt: { type: Date, default: Date.now }
});

applicationSchema.pre('validate', function validateTarget(next) {
  if (!this.jobId && !this.leadId) {
    return next(new Error('An application must reference a job or a lead'));
  }
  return next();
});

export default mongoose.model('Application', applicationSchema);