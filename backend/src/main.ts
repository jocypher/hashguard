import 'reflect-metadata';
import { createServer } from './app/core/server';
import { AppDataSource } from './db/data-source';
import { config } from './app/core/config';
import { logger } from './app/core/logger';

async function bootstrap(): Promise<void> {
  try {
    await AppDataSource.initialize();
    logger.info(`Database connected — ${config.db.name}@${config.db.host}:${config.db.port}`);

    const app = createServer();

    app.listen(config.app.port, () => {
      logger.info(`${config.app.name} API running on port ${config.app.port} [${config.app.env}]`);
      logger.info(`Health: http://localhost:${config.app.port}/api/v1/health`);
    });
  } catch (err) {
    logger.error('Fatal startup error', err);
    process.exit(1);
  }
}

bootstrap();
