const axios = require('axios');
const env = require('../config/env');

const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-flash-latest'];

async function callGemini({ systemPrompt, userPrompt, maxOutputTokens = 300, temperature = 0.3 }) {
  if (!env.geminiApiKey) return null;

  for (const model of GEMINI_MODELS) {
    try {
      const resp = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: userPrompt }],
            },
          ],
          generationConfig: {
            temperature,
            maxOutputTokens,
          },
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': env.geminiApiKey,
          },
          timeout: 9000,
        }
      );

      const text = resp.data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim();

      if (text) {
        return { text, provider: 'Gemini', model };
      }
    } catch (err) {
      const msg = err.response?.data?.error?.message || err.message;
      console.warn(`[AIClient] Gemini (${model}) failed: ${msg}`);
    }
  }
  return null;
}

async function callOpenAI({ systemPrompt, userPrompt, maxTokens = 300, temperature = 0.3 }) {
  if (!env.openaiApiKey) return null;

  try {
    const resp = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature,
        max_tokens: maxTokens,
      },
      {
        headers: { Authorization: `Bearer ${env.openaiApiKey}` },
        timeout: 9000,
      }
    );

    const text = resp.data?.choices?.[0]?.message?.content?.trim();
    if (text) {
      return { text, provider: 'OpenAI', model: 'gpt-4o-mini' };
    }
  } catch (err) {
    const msg = err.response?.data?.error?.message || err.message;
    console.warn(`[AIClient] OpenAI failed: ${msg}`);
  }
  return null;
}

/**
 * Generates text using configured AI providers (Gemini first, then OpenAI).
 * Returns null if no provider succeeds so callers can use deterministic fallbacks.
 */
async function generateCompletion({ systemPrompt, userPrompt, maxTokens = 300, temperature = 0.3 }) {
  const geminiRes = await callGemini({
    systemPrompt,
    userPrompt,
    maxOutputTokens: maxTokens,
    temperature,
  });
  if (geminiRes) return geminiRes;

  const openaiRes = await callOpenAI({
    systemPrompt,
    userPrompt,
    maxTokens,
    temperature,
  });
  if (openaiRes) return openaiRes;

  return null;
}

module.exports = {
  generateCompletion,
};
