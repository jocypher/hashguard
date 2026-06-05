import { Router } from 'express';
import { filesRouter } from './features/files/files.routes';
import { hashesRouter } from './features/hashes/hashes.routes';
import { healthRouter } from './features/health/health.routes';

export const v1Router = Router();

v1Router.use('/health', healthRouter);
v1Router.use('/files', filesRouter);
v1Router.use('/hashes', hashesRouter);

