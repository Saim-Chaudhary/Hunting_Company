import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const defaultModel = process.env.OPENAI_DEFAULT_MODEL || 'gpt-3.5-turbo';

export async function generateOpenAI({ model, temperature, prompt, systemPrompt }) {
  try {
    const response = await openai.chat.completions.create({
      model: model || defaultModel,
      temperature,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
    });
    return response.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI generation error:', error);
    throw error;
  }
}