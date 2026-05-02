import { buildSentimentPrompt } from './prompts.js';
import { requireText } from './validation.js';
import { callLLMJson } from '../utils/llm.js';

const LABELS = new Set(['positive', 'negative', 'neutral']);

export async function sentimentController(req, res, next) {
  try {
    const text = requireText(req.body?.text);
    const result = await callLLMJson(buildSentimentPrompt(text));

    const label = String(result?.label || '').toLowerCase();
    const confidence = Number(result?.confidence);

    if (!LABELS.has(label) || !Number.isFinite(confidence)) {
      const err = new Error('LLM returned invalid sentiment JSON');
      err.status = 502;
      err.publicMessage = 'The AI returned an invalid sentiment result';
      throw err;
    }

    res.json({
      label,
      confidence: Math.max(0, Math.min(1, confidence))
    });
  } catch (err) {
    next(err);
  }
}
