import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';
import { ConfigService } from '@nestjs/config';
import { join } from 'path';

config();

const configService = new ConfigService();

export const typeormOptions: DataSourceOptions = {
  type: configService.get<string>('DB_TYPE') as 'mysql',
  host: configService.get<string>('DB_HOST'),
  port: +configService.get<number>('DB_PORT')!,
  username: configService.get<string>('DB_USERNAME'),
  password: configService.get<string>('DB_PASSWORD'),
  database: configService.get<string>('DB_DATABASE'),
  logging: true,
  synchronize: false,
  migrationsRun: true,
  entities: [join(__dirname, '../modules/**/*.entity{.ts,.js}')],
  migrations: [join(__dirname, './migrations/*{.ts,.js}')],
  timezone: configService.get<string>('DB_TIMEZONE') || 'Z',
};

export const AppDataSource = new DataSource(typeormOptions);
