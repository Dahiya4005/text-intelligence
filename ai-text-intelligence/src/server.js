import 'dotenv/config';
import express from 'express';

import { keywordsController } from './text-intelligence/keywords.controller.js';
import { sentimentController } from './text-intelligence/sentiment.controller.js';
import { summarizeController } from './text-intelligence/summarize.controller.js';

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/summarize', summarizeController);
app.post('/sentiment', sentimentController);
app.post('/keywords', keywordsController);

app.use((req, res) => {
  res.status(404).json({
    error: {
      message: `Route ${req.method} ${req.path} not found`
    }
  });
});

app.use((err, _req, res, _next) => {
  const status = err.status || 500;

  res.status(status).json({
    error: {
      message: err.publicMessage || 'Something went wrong',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    }
  });
});

app.listen(port, () => {
  console.log(`Text Intelligence API running on http://localhost:${port}`);
});
