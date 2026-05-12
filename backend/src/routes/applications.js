import express from 'express';
import { authenticateJWT } from '../middleware/auth.js';
import Application from '../models/Application.js';
import Joi from 'joi';

const router = express.Router();
router.use(authenticateJWT);

router.get('/', async (req, res, next) => {
  try {
    const applications = await Application.find().populate('jobId').populate('leadId').sort({ updatedAt: -1 });
    res.json({ data: applications });
  } catch (err) {
    next(err);
  }
});

const createSchema = Joi.object({
  jobId: Joi.string().hex().length(24),
  leadId: Joi.string().hex().length(24),
  status: Joi.string().valid('applied', 'interview', 'rejected', 'accepted').default('applied'),
  stage: Joi.string().default('initial'),
}).or('jobId', 'leadId');

router.post('/', async (req, res, next) => {
  try {
    const { error, value } = createSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const application = await Application.create(value);
    const populatedApp = await Application.findById(application._id).populate('jobId').populate('leadId');
    res.status(201).json({ data: populatedApp });
  } catch (err) {
    next(err);
  }
});

const updateSchema = Joi.object({
  status: Joi.string().valid('applied', 'interview', 'rejected', 'accepted'),
  stage: Joi.string(),
}).min(1);

router.put('/:id', async (req, res, next) => {
  try {
    const { error, value } = updateSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });
    value.updatedAt = new Date();

    const application = await Application.findByIdAndUpdate(req.params.id, { $set: value }, { new: true, runValidators: true }).populate('jobId').populate('leadId');
    if (!application) return res.status(404).json({ error: 'Application not found' });
    res.json({ data: application });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) return res.status(404).json({ error: 'Application not found' });
    res.json({ message: 'Application deleted successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
