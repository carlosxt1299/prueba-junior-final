import { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';

dotenv.config();

export function requireApiKey(req: Request, res: Response, next: NextFunction) {
  const apiKey = req.header('x-api-key') || req.header('X-API-KEY');
  const expected = process.env.API_KEY;
  if (!expected) {
    // If no API_KEY configured, skip the API key check (useful for local dev).
    // WARNING: skipping the API key check reduces protection; set API_KEY in production.
    console.warn('API key middleware: API_KEY not set, skipping API key validation')
    return next()
  }
  if (!apiKey) return res.status(401).json({ message: 'X-API-KEY header required' });
  if (apiKey !== expected) return res.status(403).json({ message: 'invalid API key' });
  return next();
}
