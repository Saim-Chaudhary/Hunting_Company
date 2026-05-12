import express from 'express';
import { authenticateJWT } from '../middleware/auth.js';
import Agent from '../models/Agent.js';
import Joi from 'joi';

const router = express.Router();
router.use(authenticateJWT);

router.get('/', async (req, res, next) => {
  try {
    const agents = await Agent.find().sort({ createdAt: -1 });
    res.json({ data: agents });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const agent = await Agent.findById(req.params.id);
    if (!agent) return res.status(404).json({ error: 'Agent not found' });
    res.json({ data: agent });
  } catch (err) {
    next(err);
  }
});

const createSchema = Joi.object({
  name: Joi.string().required(),
  role: Joi.string().required(),
  goal: Joi.string().allow('', null),
  promptTemplate: Joi.string().required(),
  provider: Joi.string().valid('openai', 'openrouter', 'gemini').default('openai'),
  model: Joi.string().allow('', null),
  temperature: Joi.number().min(0).max(2).default(0.7),
  tokens: Joi.number().integer().min(1),
  isActive: Joi.boolean().default(true),
});

router.post('/', async (req, res, next) => {
  try {
    const { error, value } = createSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });
    const agent = await Agent.create(value);
    res.status(201).json({ data: agent });
  } catch (err) {
    next(err);
  }
});

const updateSchema = Joi.object({
  name: Joi.string(),
  role: Joi.string(),
  goal: Joi.string().allow('', null),
  promptTemplate: Joi.string(),
  provider: Joi.string().valid('openai', 'openrouter', 'gemini'),
  model: Joi.string().allow('', null),
  temperature: Joi.number().min(0).max(2),
  tokens: Joi.number().integer().min(1),
  isActive: Joi.boolean(),
}).min(1);

router.put('/:id', async (req, res, next) => {
  try {
    const { error, value } = updateSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });
    const agent = await Agent.findByIdAndUpdate(req.params.id, { $set: value }, { new: true, runValidators: true });
    if (!agent) return res.status(404).json({ error: 'Agent not found' });
    res.json({ data: agent });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const agent = await Agent.findByIdAndDelete(req.params.id);
    if (!agent) return res.status(404).json({ error: 'Agent not found' });
    res.json({ message: 'Agent deleted successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
