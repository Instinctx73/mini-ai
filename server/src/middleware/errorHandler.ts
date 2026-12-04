import { ErrorRequestHandler } from 'express';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error('Request failed:', error);
  const status = Number((error as { status?: number }).status) || 500;
  const message = status === 500 ? 'The server could not complete your request.' : error.message;
  res.status(status).json({ error: message });
};
