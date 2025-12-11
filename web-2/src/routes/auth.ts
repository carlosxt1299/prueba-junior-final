import { Router } from 'express';
import { AppDataSource } from '../data-source';
import { User } from '../entity/User';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const router = Router();
const userRepo = () => AppDataSource.getRepository(User);

router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'username and password required' });

  const repo = userRepo();
  const existing = await repo.findOneBy({ username });
  if (existing) return res.status(400).json({ message: 'user exists' });

  const hashed = await bcrypt.hash(password, 10);
  const user = repo.create({ username, password: hashed });
  await repo.save(user);
  res.json({ id: user.id, username: user.username });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'username and password required' });

  const repo = userRepo();
  const user = await repo.findOneBy({ username });
  if (!user) return res.status(401).json({ message: 'invalid credentials' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ message: 'invalid credentials' });

  const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET || 'change_this_secret', { expiresIn: process.env.JWT_EXPIRES_IN || '1h' });
  res.json({ token });
});

export default router;
