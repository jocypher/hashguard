import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../../../core/config';
import { filesController } from './files.controller';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, config.upload.dir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: config.upload.maxFileSizeMb * 1024 * 1024 },
});

export const filesRouter = Router();

filesRouter.post('/', upload.single('file'), filesController.upload);
filesRouter.get('/', filesController.list);
filesRouter.get('/duplicates', filesController.findDuplicates);
filesRouter.get('/:id', filesController.getOne);
filesRouter.get('/:id/verify', filesController.verify);
filesRouter.delete('/:id', filesController.delete);
