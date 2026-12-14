import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { config } from './config.js';
import { User } from './models.js';

export type AuthUser = { sub: string; role: 'customer' | 'admin' | 'superadmin'; email: string };
declare global { namespace Express { interface Request { auth?: AuthUser } } }

export const hashPassword = (value: string) => bcrypt.hash(value, 12);
export const verifyPassword = (value: string, hash: string) => bcrypt.compare(value, hash);
export const hashToken = (value: string) => crypto.createHash('sha256').update(value).digest('hex');

export function createAccessToken(user: { id: string; role: string; email: string }) {
  return jwt.sign({ sub: user.id, role: user.role, email: user.email }, config.accessSecret, { expiresIn: '15m', issuer: 'rasoiyaa' });
}

export function createRefreshToken(userId: string) {
  return jwt.sign({ sub: userId, jti: crypto.randomUUID() }, config.refreshSecret, { expiresIn: '30d', issuer: 'rasoiyaa' });
}

export async function issueSession(user: any, res: Response) {
  const refreshToken = createRefreshToken(String(user._id));
  user.refreshTokens = [...(user.refreshTokens || []).filter((t: any) => t.expiresAt > new Date()), {
    tokenHash: hashToken(refreshToken), expiresAt: new Date(Date.now() + 30 * 864e5)
  }].slice(-5);
  await user.save();
  res.cookie('refreshToken', refreshToken, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/api/auth', maxAge: 30 * 864e5 });
  return createAccessToken({ id: String(user._id), role: user.role, email: user.email });
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const value = req.headers.authorization;
  if (!value?.startsWith('Bearer ')) return res.status(401).json({ message: 'Authentication required' });
  try { req.auth = jwt.verify(value.slice(7), config.accessSecret, { issuer: 'rasoiyaa' }) as AuthUser; next(); }
  catch { res.status(401).json({ message: 'Access token is invalid or expired' }); }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const value = req.headers.authorization;
  if (value?.startsWith('Bearer ')) {
    try { req.auth = jwt.verify(value.slice(7), config.accessSecret, { issuer: 'rasoiyaa' }) as AuthUser; } catch { /* guest checkout */ }
  }
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => ['admin','superadmin'].includes(req.auth?.role || '') ? next() : res.status(403).json({ message: 'Admin access required' }));
}

export function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => req.auth?.role === 'superadmin' ? next() : res.status(403).json({ message: 'Superadmin access required' }));
}

export async function rotateRefresh(raw: string, res: Response) {
  const payload = jwt.verify(raw, config.refreshSecret, { issuer: 'rasoiyaa' }) as jwt.JwtPayload;
  const user = await User.findById(payload.sub).select('+passwordHash');
  const found = user?.refreshTokens?.find((t: any) => t.tokenHash === hashToken(raw) && t.expiresAt > new Date());
  if (!user || !found || (found.usedAt && Date.now() - found.usedAt.getTime() > 10_000)) throw new Error('Invalid refresh token');
  if (!found.usedAt) found.usedAt = new Date();
  return { user, accessToken: await issueSession(user, res) };
}
