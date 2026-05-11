import express from 'express';
import { authenticateJWT } from '../middleware/auth.js';
import { generateAIResponse } from '../providers/index.js';
import ResponsiveError from '../middleware/ResponsiveError.js';
import Resume from '../models/Resume.js';
import Agent from '../models/Agent.js';

const router = express.Router();

router.post('/optimize', authenticateJWT, async (req, res, next) => {
  try {
    const { resumeText, jobDesc } = req.body;

    if (!resumeText || !jobDesc) {
      throw new ResponsiveError('resumeText and jobDesc are required', 400);
    }

    let systemPrompt = 'You are an expert resume writer. Tailor the given resume to the provided job description. Output only the optimized resume text.';
    let provider = null;
    let model = null;
    let temperature = 0.7;

    const resumeAgent = await Agent.findOne({ role: 'Resume' });
    if (resumeAgent && resumeAgent.isActive) {
      systemPrompt = resumeAgent.promptTemplate;
      provider = resumeAgent.provider;
      model = resumeAgent.model;
      temperature = resumeAgent.temperature || 0.7;
    }

    const prompt = `Job Description:\n${jobDesc}\n\nCurrent Resume:\n${resumeText}\n\nPlease optimize my resume for this job.`;

    const optimizedText = await generateAIResponse({
      provider,
      model,
      prompt,
      systemPrompt,
      temperature,
    });

    const resumeRecord = await Resume.create({
      user: req.user.userId,
      rawText: resumeText,
      optimizedText,
      optimizedAt: new Date(),
    });

    res.json({ optimizedText, resumeId: resumeRecord._id });
  } catch (err) {
    next(err);
  }
});

export default router;
