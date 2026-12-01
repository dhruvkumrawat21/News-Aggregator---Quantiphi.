const axios = require('axios');
const env = require('../config/env');

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
  'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does',
  'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'that', 'this', 'these',
  'those', 'it', 'its', 'as', 'from', 'into', 'over', 'after', 'before', 'than', 'also',
  'their', 'they', 'them', 'who', 'which', 'while', 'when', 'where', 'more', 'most', 'new',
]);

/**
 * Deterministic extractive summarizer:
 * Splits text into sentences, scores each sentence by term frequency,
 * position importance, and concrete factual density (numbers/percentages),
 * then returns 3 concise, ordered bullet points.
 */
function extractiveSummarize({ title = '', description = '', content = '' }) {
  const combined = [description, content].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  const rawSentences = combined
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 25);

  if (rawSentences.length === 0) {
    const fallbackText = title || description || 'No article text provided for summarization.';
    return [
      `Core takeaway: ${fallbackText}`,
      'Additional full-text details were not available in this feed excerpt.',
      'Open the original source link to read the complete editorial coverage.',
    ];
  }

  // Deduplicate near-identical sentences (description often mirrors first sentence of content)
  const uniqueSentences = [];
  const seenPrefixes = new Set();
  for (const s of rawSentences) {
    const prefix = s.toLowerCase().slice(0, 45);
    if (!seenPrefixes.has(prefix)) {
      seenPrefixes.add(prefix);
      uniqueSentences.push(s);
    }
  }

  if (uniqueSentences.length <= 3) {
    const padded = [...uniqueSentences];
    while (padded.length < 3) {
      padded.push(
        padded.length === 1
          ? `Topic focus: ${title || 'Ongoing developments highlighted in this report.'}`
          : 'Stakeholders continue to monitor near-term outcomes and industry impact.'
      );
    }
    return padded.slice(0, 3).map(shortenSentence);
  }

  // Compute word frequency table
  const freq = {};
  const allWords = combined.toLowerCase().match(/[a-z0-9]+/g) || [];
  for (const w of allWords) {
    if (w.length > 2 && !STOP_WORDS.has(w)) {
      freq[w] = (freq[w] || 0) + 1;
    }
  }

  const scored = uniqueSentences.map((sentence, idx) => {
    const words = sentence.toLowerCase().match(/[a-z0-9]+/g) || [];
    let tfScore = 0;
    for (const w of words) {
      if (freq[w]) tfScore += freq[w];
    }
    const normalizedTf = words.length > 0 ? tfScore / Math.sqrt(words.length) : 0;
    const positionBonus = idx === 0 ? 2.0 : idx === 1 ? 1.2 : 0.4;
    const dataBonus = /\d+%|\$\d+|\d+\.\d+/.test(sentence) ? 1.5 : 0;
    return {
      idx,
      sentence,
      score: normalizedTf + positionBonus + dataBonus,
    };
  });

  const topThree = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .sort((a, b) => a.idx - b.idx)
    .map((item) => shortenSentence(item.sentence));

  return topThree;
}

function shortenSentence(sentence, maxLen = 190) {
  const clean = sentence.trim().replace(/\s+/g, ' ');
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\-]+$/, '')}...`;
}

async function summarizeWithOpenAI(article) {
  const prompt = `Summarize the following news article into exactly 3 concise bullet points (plain sentences, no leading symbols or numbering). Keep each bullet under 30 words.\n\nTitle: ${article.title}\nDescription: ${article.description}\nContent: ${article.content}`;
  const resp = await axios.post(
    'https://api.openai.com/v1/chat/completions',
    {
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a concise news editor. Output 3 bullet lines only.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 220,
    },
    {
      headers: { Authorization: `Bearer ${env.openaiApiKey}` },
      timeout: 8000,
    }
  );
  const raw = resp.data?.choices?.[0]?.message?.content || '';
  const bullets = raw
    .split('\n')
    .map((line) => line.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter(Boolean)
    .slice(0, 3);
  if (bullets.length === 3) return bullets;
  throw new Error('Unexpected AI response format');
}

async function summarizeArticle(article) {
  if (env.openaiApiKey) {
    try {
      const bullets = await summarizeWithOpenAI(article);
      return {
        bullets,
        mode: 'ai',
        provider: 'OpenAI',
        note: 'Generated via OpenAI API.',
      };
    } catch (err) {
      console.warn(`[SummarizerService] OpenAI failed (${err.message}). Using extractive fallback.`);
    }
  }

  const bullets = extractiveSummarize(article);
  return {
    bullets,
    mode: 'extractive-fallback',
    provider: 'Extractive NLP Scorer',
    note: 'Generated locally via deterministic extractive summarization (no external AI API key configured).',
  };
}

module.exports = {
  summarizeArticle,
  extractiveSummarize,
};
