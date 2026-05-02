const baseUrl = process.env.API_BASE_URL || 'http://localhost:3000';

const sampleText = `
OpenAI released a new internal documentation workflow to help engineering teams turn scattered meeting notes into structured product decisions. The process reduced follow-up questions, improved decision tracking, and made it easier for new team members to understand why features were prioritized.
`.trim();

const requests = [
  ['GET', '/health'],
  ['POST', '/sentiment', { text: 'The API is clean, useful, and easy to test.' }],
  ['POST', '/keywords', { text: sampleText, limit: 5 }],
  ['POST', '/summarize', { text: sampleText }]
];

for (const [method, path, body] of requests) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await response.json();
  console.log(method, path, response.status);
  console.log(JSON.stringify(data, null, 2));
}
