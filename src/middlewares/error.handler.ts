import { Request, Response, NextFunction } from 'express';
import { sendError } from './response.helper';

// Maps known error message patterns to HTTP status codes
const resolveStatusCode = (message: string): number => {
  if (message.includes('not found')) return 404;
  if (message.includes('already exists')) return 409;
  if (message.includes('unavailable') || message.includes('already been returned')) return 422;
  if (message.includes('must be') || message.includes('required')) return 400;
  return 500;
};

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const statusCode = resolveStatusCode(err.message);
  console.error(`[Error] ${err.message}`);
  sendError(res, err.message, statusCode);
};

export const notFoundHandler = (_req: Request, res: Response): void => {
  sendError(res, 'Route not found', 404);
};
