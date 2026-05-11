import dotenv from 'dotenv';
dotenv.config();

const geminiApiKey = process.env.GEMINI_API_KEY;
if (!geminiApiKey) {
  console.error('GEMINI_API_KEY is not set in environment variables');
}

const defaultModel = process.env.GEMINI_DEFAULT_MODEL || 'gemini-1.5-pro-latest';

/**
 * Generate a response using Gemini API
 * @param {Object} options
 * @param {string} options.model - Gemini model name
 * @param {number} options.temperature - Sampling temperature (may not be applicable)
 * @param {string} options.prompt - User prompt
 * @param {string} options.systemPrompt - System prompt context
 * @returns {Promise<string>} The generated text response
 */
export async function generateGemini({
  model,
  temperature,
  prompt,
  systemPrompt,
  ...ext
}) {
  try {
    const selectedModel = model || defaultModel;
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${geminiApiKey}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        generationConfig: {
          temperature,
        },
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Gemini API error ${response.status}: ${errorBody}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return text || 'No response generated';
  } catch (error) {
    console.error('Gemini generation error:', error);
    throw error;
  }
}