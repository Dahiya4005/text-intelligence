import { evaluateSummaries } from './summary.evaluator.js';
import { buildSummariesPrompt } from './prompts.js';
import { requireText } from './validation.js';
import { callLLMJson } from '../utils/llm.js';

export async function summarizeController(req, res, next) {
  try {
    const text = requireText(req.body?.text);
    const generated = await callLLMJson(buildSummariesPrompt(text));
    const summaries = normalizeSummaries(generated);
    const evaluation = await evaluateSummaries(summaries);

    const bestSummary = summaries[evaluation.selected_index];
    const alternatives = summaries.filter((_, index) => index !== evaluation.selected_index);

    res.json({
      best_summary: bestSummary,
      alternatives,
      candidates: summaries,
      evaluation
    });
  } catch (err) {
    next(err);
  }
}

function normalizeSummaries(value) {
  const summaries = Array.isArray(value) ? value : value?.summaries;

  if (!Array.isArray(summaries)) {
    const err = new Error('LLM returned invalid summaries JSON');
    err.status = 502;
    err.publicMessage = 'The AI returned invalid summary candidates';
    throw err;
  }

  const normalized = summaries
    .filter((summary) => typeof summary === 'string')
    .map((summary) => summary.trim())
    .filter(Boolean)
    .slice(0, 3);

  if (normalized.length !== 3) {
    const err = new Error('Expected exactly 3 summary candidates');
    err.status = 502;
    err.publicMessage = 'The AI did not return 3 usable summaries';
    throw err;
  }

  return normalized;
}
