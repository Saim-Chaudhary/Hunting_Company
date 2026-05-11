// Provider priority and fallback configuration
// Determines the order in which AI providers are attempted

export const priorityOrder = ['openai', 'openrouter', 'gemini'];

export const fallback = {
  // Whether to automatically fallback when a provider fails
  enabled: true,

  // Maximum number of fallback attempts
  maxAttempts: 2,

  // Whether to cache failed provider responses to avoid repeated retries
  cacheFailures: true,
};