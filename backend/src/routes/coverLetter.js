import express from 'express';
import { authenticateJWT } from '../middleware/auth.js';
import { generateAIResponse } from '../providers/index.js';
import ResponsiveError from '../middleware/ResponsiveError.js';
import Agent from '../models/Agent.js';

const router = express.Router();

router.post('/generate', authenticateJWT, async (req, res, next) => {
  try {
    const { jobDesc, tone = 'professional', resumeText = '' } = req.body;

    if (!jobDesc) {
      throw new ResponsiveError('jobDesc is required', 400);
    }

    let systemPrompt = `You are an expert cover letter writer. Write a ${tone} cover letter based on the provided job description and resume. Output only the cover letter text.`;
    let provider = null;
    let model = null;
    let temperature = 0.7;

    const coverLetterAgent = await Agent.findOne({ role: 'CoverLetter' });
    if (coverLetterAgent && coverLetterAgent.isActive) {
      systemPrompt = coverLetterAgent.promptTemplate.replace('{tone}', tone);
      provider = coverLetterAgent.provider;
      model = coverLetterAgent.model;
      temperature = coverLetterAgent.temperature || 0.7;
    }

    let prompt = `Job Description:\n${jobDesc}\n`;
    if (resumeText) prompt += `\nMy Resume:\n${resumeText}\n`;
    prompt += `\nPlease write a ${tone} cover letter for this role.`;

    const coverLetterText = await generateAIResponse({
      provider,
      model,
      prompt,
      systemPrompt,
      temperature,
    });

    res.json({ coverLetterText });
  } catch (err) {
    next(err);
  }
});

export default router;
