import { buildSummaryEvaluationPrompt } from './prompts.js';
import { callLLMJson } from '../utils/llm.js';

export async function evaluateSummaries(summaries) {
  try {
    const evaluation = await callLLMJson(buildSummaryEvaluationPrompt(summaries));
    const selectedIndex = Number(evaluation?.selected_index);

    if (Number.isInteger(selectedIndex) && selectedIndex >= 0 && selectedIndex < summaries.length) {
      return {
        selected_index: selectedIndex,
        reason: String(evaluation?.reason || 'Selected by LLM evaluator')
      };
    }
  } catch (_err) {
    // Fall through to deterministic evaluation if the evaluator call fails.
  }

  return chooseShortestMeaningfulSummary(summaries);
}

function chooseShortestMeaningfulSummary(summaries) {
  const scored = summaries.map((summary, index) => {
    const wordCount = summary.split(/\s+/).filter(Boolean).length;
    const hasEnoughSignal = wordCount >= 6;

    return {
      index,
      score: hasEnoughSignal ? wordCount : Number.POSITIVE_INFINITY
    };
  });

  scored.sort((a, b) => a.score - b.score || a.index - b.index);

  return {
    selected_index: scored[0].index,
    reason: 'Selected by fallback evaluator: shortest meaningful summary'
  };
}
