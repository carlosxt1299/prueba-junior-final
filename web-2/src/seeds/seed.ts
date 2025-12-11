import 'reflect-metadata';
import dotenv from 'dotenv';
import { AppDataSource } from '../data-source';
import { User } from '../entity/User';
import { Socio } from '../entity/Socio';
import { Transaccion } from '../entity/Transaccion';
import bcrypt from 'bcrypt';

dotenv.config();

async function run() {
  await AppDataSource.initialize();
  console.log('DataSource initialized for seeding');

  const userRepo = AppDataSource.getRepository(User);
  const socioRepo = AppDataSource.getRepository(Socio);
  const transRepo = AppDataSource.getRepository(Transaccion);

  // Create admin and regular user
  const adminUsername = 'admin';
  const adminPassword = process.env.SEED_ADMIN_PASS || 'adminpass';

  const existingAdmin = await userRepo.findOneBy({ username: adminUsername });
  if (!existingAdmin) {
    const hashed = await bcrypt.hash(adminPassword, 10);
    const admin = userRepo.create({ username: adminUsername, password: hashed });
    await userRepo.save(admin);
    console.log(`Created admin user -> username: ${adminUsername} password: ${adminPassword}`);
  } else {
    console.log('Admin user already exists; skipping');
  }

  // regular user
  const normalUsername = 'user';
  const normalPassword = process.env.SEED_USER_PASS || 'userpass';
  const existingUser = await userRepo.findOneBy({ username: normalUsername });
  if (!existingUser) {
    const hashed = await bcrypt.hash(normalPassword, 10);
    const u = userRepo.create({ username: normalUsername, password: hashed });
    await userRepo.save(u);
    console.log(`Created normal user -> username: ${normalUsername} password: ${normalPassword}`);
  } else {
    console.log('Normal user already exists; skipping');
  }

  // Create socios
  const sociosData = [
    { identificacion: 'ID001', nombre_completo: 'Juan Perez', saldo: '1000.00' },
    { identificacion: 'ID002', nombre_completo: 'Maria Gomez', saldo: '500.00' },
  ];

  for (const s of sociosData) {
    const exists = await socioRepo.findOneBy({ identificacion: s.identificacion });
    if (exists) {
      console.log(`Socio ${s.identificacion} exists; skipping`);
      continue;
    }
    const created = socioRepo.create({ identificacion: s.identificacion, nombre_completo: s.nombre_completo, saldo_cuenta: s.saldo } as any);
    await socioRepo.save(created);
    console.log(`Created socio ${s.identificacion} (${s.nombre_completo}) with saldo ${s.saldo}`);
  }

  // Create sample transacciones (atomic updates)
  const socio1 = await socioRepo.findOneBy({ identificacion: 'ID001' });
  const socio2 = await socioRepo.findOneBy({ identificacion: 'ID002' });

  if (socio1) {
    await AppDataSource.transaction(async (manager) => {
      const sRepo = manager.getRepository(Socio);
      const tRepo = manager.getRepository(Transaccion);

      // Deposit 200 to socio1
      socio1.saldo_cuenta = (parseFloat(socio1.saldo_cuenta as any) + 200).toFixed(2) as any;
      await sRepo.save(socio1);
      const t1 = tRepo.create({ socio: socio1 as Socio, tipo_transaccion: 'DEPOSITO', monto: '200.00' } as any);
      await tRepo.save(t1);
      console.log('Added DEPOSITO 200 to ID001');
    });
  }

  if (socio2) {
    await AppDataSource.transaction(async (manager) => {
      const sRepo = manager.getRepository(Socio);
      const tRepo = manager.getRepository(Transaccion);

      // Withdraw 100 from socio2 if possible
      const current = parseFloat(socio2.saldo_cuenta as any);
      if (current >= 100) {
        socio2.saldo_cuenta = (current - 100).toFixed(2) as any;
        await sRepo.save(socio2);
        const t2 = tRepo.create({ socio: socio2 as Socio, tipo_transaccion: 'RETIRO', monto: '100.00' } as any);
        await tRepo.save(t2);
        console.log('Added RETIRO 100 to ID002');
      } else {
        console.log('Skipping RETIRO for ID002 due to insufficient funds');
      }
    });
  }

  console.log('Seeding complete');
  process.exit(0);
}

run().catch((err) => {
  console.error('Seeding failed', err);
  process.exit(1);
});
