import { Request, Response, NextFunction } from 'express';
import { logger } from './logger';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
    return;
  }

  // Multer errors
  if (err.message === 'File too large') {
    res.status(413).json({ status: 'error', message: 'File exceeds maximum allowed size.' });
    return;
  }

  logger.error(`Unhandled error: ${err.message}`, { stack: err.stack, path: req.path });

  res.status(500).json({
    status: 'error',
    message: 'An unexpected error occurred.',
  });
}
