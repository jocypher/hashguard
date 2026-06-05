import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

// function requireEnv(key: string): string {
//   const value = process.env[key];
//   if (!value) {
//     throw new Error(`Missing required environment variable: ${key}`);
//   }
//   return value;
// }

export const config = {
  app: {
    name: process.env.APP_NAME || 'HashGuard',
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '5000', 10),
    isDev: (process.env.NODE_ENV || 'development') === 'development',
  },
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'hashguard_db',
    user: process.env.DB_USER || 'hashguard_user',
    password: process.env.DB_PASSWORD || '',
  },
  cors: {
    origins: (process.env.CORS_ORIGINS || 'http://localhost:5173').split(',').map(o => o.trim()),
  },
  upload: {
    dir: path.resolve(process.env.UPLOAD_DIR || 'uploads'),
    maxFileSizeMb: parseInt(process.env.MAX_FILE_SIZE_MB || '50', 10),
  },
};
