import { generateOpenAI } from './openai.provider.js';
import { generateOpenRouter } from './openrouter.provider.js';
import { generateGemini } from './gemini.provider.js';
import { priorityOrder } from '../config/providerPriority.js';

/**
 * Unified AI provider interface with automatic fallback.
 * Exports a single generateAIResponse function.
 */
export async function generateAIResponse({
  provider,
  model,
  prompt,
  systemPrompt,
  temperature,
  ...ext
}) {
  // If provider explicitly specified, use only that provider
  if (provider) {
    switch (provider) {
      case 'openai':
        return generateOpenAI({ model, temperature, prompt, systemPrompt, ...ext });
      case 'openrouter':
        return generateOpenRouter({ model, temperature, prompt, systemPrompt, ...ext });
      case 'gemini':
        return generateGemini({ model, temperature, prompt, systemPrompt, ...ext });
      default:
        throw new Error(`Unsupported explicit provider: ${provider}`);
    }
  }

  // Default provider selection and fallback logic
  const supportedProviders = [...priorityOrder];
  let lastError;

  for (const prov of supportedProviders) {
    try {
      switch (prov) {
        case 'openai':
          return await generateOpenAI({
            model,
            temperature,
            prompt,
            systemPrompt,
            ...ext,
          });
        case 'openrouter':
          return await generateOpenRouter({
            model,
            temperature,
            prompt,
            systemPrompt,
            ...ext,
          });
        case 'gemini':
          return await generateGemini({
            model,
            temperature,
            prompt,
            systemPrompt,
            ...ext,
          });
        default:
          throw new Error(`Unsupported provider: ${prov}`);
      }
    } catch (err) {
      console.warn(`Provider ${prov} failed: ${err.message}`);
      lastError = err;

      // If not the last provider, try the next one
      const currentIdx = supportedProviders.indexOf(prov);
      if (currentIdx < supportedProviders.length - 1) continue;

      // If last provider failed, throw the accumulated error
      throw new Error(
        `All providers failed. Last error: ${lastError.message}`
      );
    }
  }
}