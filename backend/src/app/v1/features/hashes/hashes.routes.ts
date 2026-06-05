import { Router } from 'express';
import { hashesController } from './hashes.controller';

export const hashesRouter = Router();

hashesRouter.post('/text', hashesController.hashText);
hashesRouter.post('/compare', hashesController.compareHashes);
