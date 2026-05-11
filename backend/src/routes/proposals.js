import express from 'express';
import { authenticateJWT } from '../middleware/auth.js';
import { generateAIResponse } from '../providers/index.js';
import ResponsiveError from '../middleware/ResponsiveError.js';
import Agent from '../models/Agent.js';

const router = express.Router();

router.post('/generate', authenticateJWT, async (req, res, next) => {
  try {
    const { lead, tone = 'professional', services = '' } = req.body;

    if (!lead || !lead.companyName) {
      throw new ResponsiveError('Lead object with companyName is required', 400);
    }

    let systemPrompt = `You are an expert sales representative. Write a ${tone} proposal for the given lead. Focus on the value proposition. Output only the proposal text.`;
    let provider = null;
    let model = null;
    let temperature = 0.7;

    const proposalAgent = await Agent.findOne({ role: 'Proposal' });
    if (proposalAgent && proposalAgent.isActive) {
      systemPrompt = proposalAgent.promptTemplate.replace('{tone}', tone);
      provider = proposalAgent.provider;
      model = proposalAgent.model;
      temperature = proposalAgent.temperature || 0.7;
    }

    let prompt = `Lead Information:\nCompany: ${lead.companyName}\n`;
    if (lead.niche) prompt += `Niche: ${lead.niche}\n`;
    if (lead.notes) prompt += `Notes: ${lead.notes}\n`;
    if (services) prompt += `\nServices we offer:\n${services}\n`;
    prompt += `\nPlease write a ${tone} proposal addressing this lead.`;

    const proposalText = await generateAIResponse({
      provider,
      model,
      prompt,
      systemPrompt,
      temperature,
    });

    res.json({ proposalText });
  } catch (err) {
    next(err);
  }
});

export default router;
