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

const mfaKey = () => crypto.createHash('sha256').update(config.refreshSecret).digest();
export function encryptMfaSecret(secret: string) {
  const iv=crypto.randomBytes(12);const cipher=crypto.createCipheriv('aes-256-gcm',mfaKey(),iv);const encrypted=Buffer.concat([cipher.update(secret,'utf8'),cipher.final()]);
  return `${iv.toString('base64url')}.${cipher.getAuthTag().toString('base64url')}.${encrypted.toString('base64url')}`;
}
export function decryptMfaSecret(value: string) {
  const [iv,tag,encrypted]=value.split('.');if(!iv||!tag||!encrypted)throw new Error('Invalid MFA secret');const decipher=crypto.createDecipheriv('aes-256-gcm',mfaKey(),Buffer.from(iv,'base64url'));decipher.setAuthTag(Buffer.from(tag,'base64url'));
  return Buffer.concat([decipher.update(Buffer.from(encrypted,'base64url')),decipher.final()]).toString('utf8');
}

export function createAccessToken(user: { id: string; role: string; email: string }) {
  return jwt.sign({ sub: user.id, role: user.role, email: user.email }, config.accessSecret, { expiresIn: '15m', issuer: 'ghar-ke-swaad' });
}

export function createRefreshToken(userId: string) {
  return jwt.sign({ sub: userId, jti: crypto.randomUUID() }, config.refreshSecret, { expiresIn: '30d', issuer: 'ghar-ke-swaad' });
}

export function createMfaChallenge(user: { id: string; role: string; email: string }) {
  // A challenge only proves the password step. It carries no role and its own audience, so it can never pass as an access token.
  return jwt.sign({ sub:user.id, purpose:'staff-mfa' }, config.accessSecret, { expiresIn:'5m', issuer:'ghar-ke-swaad', audience:'staff-mfa' });
}

export function verifyMfaChallenge(token:string){const payload=jwt.verify(token,config.accessSecret,{issuer:'ghar-ke-swaad',audience:'staff-mfa'}) as jwt.JwtPayload;if(payload.purpose!=='staff-mfa'||!payload.sub)throw new Error('Invalid MFA challenge');return payload;}

export async function issueSession(user: any, res: Response) {
  const refreshToken = createRefreshToken(String(user._id));
  user.refreshTokens = [...(user.refreshTokens || []).filter((t: any) => t.expiresAt > new Date()), {
    tokenHash: hashToken(refreshToken), expiresAt: new Date(Date.now() + 30 * 864e5)
  }].slice(-5);
  await user.save();
  res.cookie('refreshToken', refreshToken, { httpOnly: true, sameSite: 'lax', secure: !config.devMode, path: '/api/auth', maxAge: 30 * 864e5 });
  return createAccessToken({ id: String(user._id), role: user.role, email: user.email });
}

/** Reads an access token. Anything minted for another purpose (such as an MFA challenge) is refused. */
function readAccessToken(token: string): AuthUser {
  const payload = jwt.verify(token, config.accessSecret, { issuer: 'ghar-ke-swaad' }) as jwt.JwtPayload;
  if (payload.purpose || payload.aud || typeof payload.sub !== 'string' || typeof payload.role !== 'string') throw new Error('Not an access token');
  return payload as unknown as AuthUser;
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const value = req.headers.authorization;
  if (!value?.startsWith('Bearer ')) return res.status(401).json({ message: 'Authentication required' });
  try { req.auth = readAccessToken(value.slice(7)); next(); }
  catch { res.status(401).json({ message: 'Access token is invalid or expired' }); }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const value = req.headers.authorization;
  if (value?.startsWith('Bearer ')) {
    try { req.auth = readAccessToken(value.slice(7)); } catch { /* guest checkout */ }
  }
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => ['admin','superadmin'].includes(req.auth?.role || '') ? next() : res.status(403).json({ message: 'Admin access required' }));
}

export function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => req.auth?.role === 'superadmin' ? next() : res.status(403).json({ message: 'Superadmin access required' }));
}

/** How long a just-used refresh cookie is still honoured. Two tabs opening together both send the same cookie; that is not theft. */
const REFRESH_GRACE_MS = 20_000;

export async function rotateRefresh(raw: string, res: Response, attempt = 0): Promise<{ user: any; accessToken: string }> {
  const payload = jwt.verify(raw, config.refreshSecret, { issuer: 'ghar-ke-swaad' }) as jwt.JwtPayload;
  const user = await User.findById(payload.sub).select('+passwordHash');
  const found = user?.refreshTokens?.find((t: any) => t.tokenHash === hashToken(raw) && t.expiresAt > new Date());
  if (!user || !found) throw new Error('Invalid refresh token');
  if (found.usedAt && Date.now() - new Date(found.usedAt).getTime() > REFRESH_GRACE_MS) {
    // An old cookie coming back long after it was replaced means it was copied: end every session.
    user.refreshTokens.splice(0, user.refreshTokens.length);
    await user.save();
    throw new Error('Refresh token reuse detected');
  }
  if (!found.usedAt) found.usedAt = new Date();
  try {
    return { user, accessToken: await issueSession(user, res) };
  } catch (error) {
    // Another request saved this account in the same instant: read it again and carry on.
    if (error instanceof Error && error.name === 'VersionError' && attempt < 3) return rotateRefresh(raw, res, attempt + 1);
    throw error;
  }
}
