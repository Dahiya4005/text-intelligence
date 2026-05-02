export function requireText(text) {
  if (typeof text !== 'string' || text.trim().length === 0) {
    const err = new Error('text is required and must be a non-empty string');
    err.status = 400;
    err.publicMessage = err.message;
    throw err;
  }

  if (text.length > 20000) {
    const err = new Error('text must be 20,000 characters or fewer');
    err.status = 400;
    err.publicMessage = err.message;
    throw err;
  }

  return text.trim();
}
