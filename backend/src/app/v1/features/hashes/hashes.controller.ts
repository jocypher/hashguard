import { Request, Response } from 'express';
import {
  hashAllAlgorithms,
  hashString,
  compareHashes,
  SUPPORTED_ALGORITHMS,
  SupportedAlgorithm,
} from './hashes.service';
import { AppError } from '../../../core/errorHandler';

export const hashesController = {
  /**
   * Hash a text string — useful for learning / demo
   */
  async hashText(req: Request, res: Response): Promise<void> {
    const { text, algorithm } = req.body as { text?: string; algorithm?: string };

    if (!text || typeof text !== 'string') {
      throw new AppError(400, 'Field "text" is required.');
    }

    if (algorithm) {
      if (!SUPPORTED_ALGORITHMS.includes(algorithm as SupportedAlgorithm)) {
        throw new AppError(
          400,
          `Unsupported algorithm. Choose one of: ${SUPPORTED_ALGORITHMS.join(', ')}`
        );
      }
      const hash = hashString(text, algorithm as SupportedAlgorithm);
      res.json({ status: 'success', data: { algorithm, hash, input: text } });
      return;
    }

    const hashes = hashAllAlgorithms(text);
    res.json({ status: 'success', data: { hashes, input: text } });
  },

  /**
   * Compare two hashes — timing-safe
   */
  async compareHashes(req: Request, res: Response): Promise<void> {
    const { hash1, hash2 } = req.body as { hash1?: string; hash2?: string };

    if (!hash1 || !hash2) {
      throw new AppError(400, 'Both "hash1" and "hash2" are required.');
    }

    const match = compareHashes(hash1, hash2);
    res.json({
      status: 'success',
      data: { match, hash1, hash2 },
    });
  },
};
