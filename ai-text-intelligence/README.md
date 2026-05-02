# Text Intelligence API

A small Node.js + Express backend that takes text input, generates structured AI outputs, evaluates where useful, and returns the best result.

## Setup

```bash
npm install
cp .env.example .env
```

Add your Google AI Studio API key to `.env`:

```bash
LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
LLM_API_KEY=your_google_ai_studio_api_key_here
LLM_MODEL=gemini-2.5-flash
```

The LLM client uses an OpenAI-compatible chat completions API. For OpenAI or Groq later, change `LLM_BASE_URL`, `LLM_API_KEY`, and `LLM_MODEL`.

Start the server:

```bash
npm run dev
```

## Endpoints

### Health

```http
GET /health
```

### Summarize

Generates 3 summaries and evaluates the best one.

```http
POST /summarize
Content-Type: application/json

{
  "text": "Long text goes here..."
}
```

Response:

```json
{
  "best_summary": "...",
  "alternatives": ["...", "..."],
  "candidates": ["...", "...", "..."],
  "evaluation": {
    "selected_index": 0,
    "reason": "..."
  }
}
```

### Sentiment

```http
POST /sentiment
Content-Type: application/json

{
  "text": "I loved the experience."
}
```

Response:

```json
{
  "label": "positive",
  "confidence": 0.94
}
```

### Keywords

```http
POST /keywords
Content-Type: application/json

{
  "text": "Text to extract key phrases from..."
}
```

Optional:

```json
{
  "text": "...",
  "limit": 8
}
```

Response:

```json
{
  "keywords": ["phrase one", "phrase two"]
}
```
