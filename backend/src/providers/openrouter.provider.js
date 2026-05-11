import dotenv from 'dotenv';
dotenv.config();

const OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';

const openrouterApiKey = process.env.OPENROUTER_API_KEY;
const defaultModel = process.env.OPENROUTER_DEFAULT_MODEL || 'openai/gpt-3.5-turbo';
if (!openrouterApiKey) {
  console.error('OPENROUTER_API_KEY is not set in environment variables');
}

/**
 * Generate a response using OpenRouter API
 * @param {Object} options
 * @param {string} options.model - The model to use (e.g., 'gpt-3.5-turbo')
 * @param {number} options.temperature - Sampling temperature
 * @param {string} options.prompt - User prompt
 * @param {string} options.systemPrompt - System prompt context
 * @param {string} options.apiKey - Optional additional API key (though we use env)
 * @returns {Promise<string>} The generated text response
 */
export async function generateOpenRouter({
  model,
  temperature,
  prompt,
  systemPrompt,
  ...ext
}) {
  try {
    const response = await fetch(OPENROUTER_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${openrouterApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model || defaultModel,
        temperature,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
        // Additional parameters can be added here as needed
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`OpenRouter API error ${response.status}: ${errorBody}`);
    }

    const data = await response.json();
    // OpenRouter returns choices[0].message.content
    return data.choices[0].message.content;
  } catch (error) {
    console.error('OpenRouter generation error:', error);
    throw error;
  }
}