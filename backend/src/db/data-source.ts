import { DataSource } from 'typeorm';
import { config } from '../app/core/config';
import { FileRecord } from './entities/FileRecord';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: config.db.host,
  port: config.db.port,
  database: config.db.name,
  username: config.db.user,
  password: config.db.password,
  synchronize: config.app.isDev, // auto-sync in dev; use migrations in prod
  logging: config.app.isDev,
  entities: [FileRecord],
  migrations: [__dirname + '/migrations/*.{ts,js}'],
  ssl: config.app.env === 'production' ? { rejectUnauthorized: false } : false,
});
