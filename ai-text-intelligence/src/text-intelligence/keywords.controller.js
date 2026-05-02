import { buildKeywordsPrompt } from './prompts.js';
import { requireText } from './validation.js';
import { callLLMJson } from '../utils/llm.js';

export async function keywordsController(req, res, next) {
  try {
    const text = requireText(req.body?.text);
    const limit = normalizeLimit(req.body?.limit);

    const result = await callLLMJson(buildKeywordsPrompt(text, limit));
    const keywords = normalizeKeywords(result, limit);

    res.json({ keywords });
  } catch (err) {
    next(err);
  }
}

function normalizeLimit(value) {
  if (value === undefined) return 10;

  const limit = Number(value);
  if (!Number.isInteger(limit) || limit < 1 || limit > 25) {
    const err = new Error('limit must be an integer from 1 to 25');
    err.status = 400;
    err.publicMessage = err.message;
    throw err;
  }

  return limit;
}

function normalizeKeywords(result, limit) {
  const rawKeywords = Array.isArray(result) ? result : result?.keywords;

  if (!Array.isArray(rawKeywords)) {
    const err = new Error('LLM returned invalid keywords JSON');
    err.status = 502;
    err.publicMessage = 'The AI returned an invalid keyword result';
    throw err;
  }

  return rawKeywords
    .filter((keyword) => typeof keyword === 'string')
    .map((keyword) => keyword.trim())
    .filter(Boolean)
    .slice(0, limit);
}
