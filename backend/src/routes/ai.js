import express from 'express';
import { authenticateJWT } from '../middleware/auth.js';
import { generateAIResponse } from '../providers/index.js';
import ResponsiveError from '../middleware/ResponsiveError.js';

const router = express.Router();

/**
 * POST /api/ai/generate
 * Body: {
 *   provider: 'openai' | 'openrouter' | 'gemini' | null,
 *   model: 'gpt-3.5-turbo' | 'gemini-1.5-pro-latest' | etc,
 *   prompt: string,
 *   systemPrompt: string,
 *   temperature: number (0-2)
 * }
 * Returns generated text response.
 * This route is protected - requires valid JWT token.
 */
router.post('/generate', authenticateJWT, async (req, res, next) => {
  try {
    const {
      provider,
      model,
      prompt,
      systemPrompt,
      temperature = 0.7,
    } = req.body;

    if (!prompt || !systemPrompt) {
      throw new ResponsiveError('Prompt and systemPrompt are required', 400);
    }

    const response = await generateAIResponse({
      provider,
      model,
      prompt,
      systemPrompt,
      temperature,
    });

    res.json({ response });
  } catch (err) {
    next(err);
  }
});

export default router;