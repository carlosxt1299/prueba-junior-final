import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Socio } from './entity/Socio';
import { Transaccion } from './entity/Transaccion';
import { User } from './entity/User';
import dotenv from 'dotenv';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: +(process.env.DB_PORT || 5432),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'coope_db',
  synchronize: true,
  logging: false,
  entities: [Socio, Transaccion, User],
  migrations: [],
  subscribers: []
});
