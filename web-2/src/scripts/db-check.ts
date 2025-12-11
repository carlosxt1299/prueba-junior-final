import 'reflect-metadata';
import { AppDataSource } from '../data-source';

async function run() {
  await AppDataSource.initialize();
  console.log('DataSource initialized');

  const socios = await AppDataSource.getRepository('socios').query('select * from socios limit 10');
  const trans = await AppDataSource.getRepository('transacciones').query('select * from transacciones limit 10');
  const users = await AppDataSource.getRepository('users').query('select id, username from users limit 10');

  console.log('socios rows:', socios.length);
  console.table(socios);
  console.log('transacciones rows:', trans.length);
  console.table(trans);
  console.log('users rows:', users.length);
  console.table(users);

  process.exit(0);
}

run().catch((e) => {
  console.error('db-check failed', e);
  process.exit(1);
});
