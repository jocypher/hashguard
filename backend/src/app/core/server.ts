import 'reflect-metadata';
import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';

import { config } from './config';
import { logger } from './logger';
import { errorHandler } from './errorHandler';
import { v1Router } from '../v1/router';

export function createServer(): express.Application {
  const app = express();

  // Security headers
  app.use(helmet());

  // CORS
  app.use(
    cors({
      origin: config.cors.origins,
      methods: ['GET', 'POST', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Logging
  app.use(
    morgan('combined', {
      stream: { write: (msg) => logger.http(msg.trim()) },
    })
  );

  // Body parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Ensure uploads dir exists
  if (!fs.existsSync(config.upload.dir)) {
    fs.mkdirSync(config.upload.dir, { recursive: true });
  }

  // Routes
  app.use('/api/v1', v1Router);

  // 404
  app.use((_req, res) => {
    res.status(404).json({ status: 'error', message: 'Route not found.' });
  });

  // Global error handler (must be last)
  app.use(errorHandler);

  return app;
}
