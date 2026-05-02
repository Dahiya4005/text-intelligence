export function buildSummariesPrompt(text) {
  return `
Generate 3 different 1-line summaries of the following text.
Each should have a different style:
1. Direct
2. Analytical
3. Insightful

Rules:
- Be specific.
- Avoid generic phrases.
- Each summary must be one sentence.
- Return only a JSON array of 3 strings.

Text:
${text}
`.trim();
}

export function buildSummaryEvaluationPrompt(summaries) {
  return `
Given these summaries, pick the best one based on clarity and usefulness.

Summaries:
${summaries.map((summary, index) => `${index + 1}. ${summary}`).join('\n')}

Return only JSON in this shape:
{
  "selected_index": 0,
  "reason": "brief reason"
}

Rules:
- selected_index must be zero-based.
- Prefer a summary that is specific, clear, and meaningful.
- Do not choose vague summaries.
`.trim();
}

export function buildSentimentPrompt(text) {
  return `
Analyze the sentiment of the following text.

Return only JSON in this shape:
{
  "label": "positive",
  "confidence": 0.91
}

Rules:
- label must be one of: positive, negative, neutral.
- confidence must be a number from 0 to 1.
- Use neutral when the text is mixed, factual, or unclear.

Text:
${text}
`.trim();
}

export function buildKeywordsPrompt(text, limit) {
  return `
Extract up to ${limit} important key phrases from the following text.

Return only JSON in this shape:
{
  "keywords": ["phrase one", "phrase two"]
}

Rules:
- Use concise phrases, not full sentences.
- Prefer specific entities, topics, product names, risks, actions, and concepts.
- Remove duplicates.

Text:
${text}
`.trim();
}
