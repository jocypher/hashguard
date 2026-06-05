import { Request, Response } from 'express';
import { AppDataSource } from '../../../../db/data-source';
import 'dotenv'
export const healthController = {
  async check(_req: Request, res: Response): Promise<void> {
    const dbConnected = AppDataSource.isInitialized;

    res.status(dbConnected ? 200 : 503).json({
      status: dbConnected ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      services: {
        database: dbConnected ? 'connected' : 'disconnected',
        api: 'online',
      },
      version: process.env.npm_package_version || '1.0.0',
    });
  },
};
