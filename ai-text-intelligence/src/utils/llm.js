const DEFAULT_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/openai';
const DEFAULT_MODEL = 'gemini-2.5-flash';

export async function callLLM(prompt) {
  const apiKey = process.env.LLM_API_KEY || process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
  const baseUrl = trimTrailingSlash(process.env.LLM_BASE_URL || process.env.OPENAI_BASE_URL || DEFAULT_BASE_URL);
  const model = selectModel(baseUrl);

  if (!apiKey || apiKey.includes('your_') || apiKey.includes('_key_here')) {
    const err = new Error('LLM_API_KEY is not configured');
    err.status = 500;
    err.publicMessage = 'LLM API key is not configured';
    throw err;
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      messages: [
        {
          role: 'system',
          content: 'You are a precise text intelligence engine. Follow output format instructions exactly.'
        },
        {
          role: 'user',
          content: prompt
        }
      ]
    })
  }).catch((cause) => {
    const err = new Error(`Could not connect to LLM provider: ${cause.message}`);
    err.status = 502;
    err.publicMessage = 'Could not connect to LLM provider';
    throw err;
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(body?.error?.message || `LLM request failed with status ${response.status}`);
    err.status = 502;
    err.publicMessage = `LLM request failed, ${body?.error?.message || `status ${response.status}`}`;
    throw err;
  }

  return body?.choices?.[0]?.message?.content?.trim() || '';
}

function trimTrailingSlash(value) {
  return value.replace(/\/+$/, '');
}

function selectModel(baseUrl) {
  if (process.env.LLM_MODEL) return process.env.LLM_MODEL;
  if (process.env.GEMINI_MODEL) return process.env.GEMINI_MODEL;

  if (baseUrl.includes('generativelanguage.googleapis.com')) {
    return DEFAULT_MODEL;
  }

  return process.env.OPENAI_MODEL || DEFAULT_MODEL;
}

export async function callLLMJson(prompt) {
  const raw = await callLLM(prompt);
  return parseJsonResponse(raw);
}

function parseJsonResponse(raw) {
  try {
    return JSON.parse(raw);
  } catch (_err) {
    const match = raw.match(/```json\s*([\s\S]*?)```/) || raw.match(/```\s*([\s\S]*?)```/);

    if (match?.[1]) {
      return JSON.parse(match[1]);
    }

    const jsonStart = raw.search(/[[{]/);
    const jsonEnd = Math.max(raw.lastIndexOf(']'), raw.lastIndexOf('}'));

    if (jsonStart >= 0 && jsonEnd > jsonStart) {
      return JSON.parse(raw.slice(jsonStart, jsonEnd + 1));
    }

    const err = new Error('Could not parse LLM response as JSON');
    err.status = 502;
    err.publicMessage = 'The AI returned an invalid JSON response';
    throw err;
  }
}
