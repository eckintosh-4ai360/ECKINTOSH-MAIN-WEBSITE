import { createHash, createHmac, randomBytes, timingSafeEqual } from 'crypto';
import type express from 'express';
import jwt from 'jsonwebtoken';
import { query } from './db';

/**
 * The admin session: a signed, httpOnly cookie checked against the database on
 * every request, so resetting the password signs every existing session out.
 */

const COOKIE_NAME = 'eckintosh_admin_session';
const SESSION_SECONDS = 7 * 24 * 60 * 60;
const MIN_SECRET_LENGTH = 32;
// Shipped in this repository's history, so anyone could sign a session with it.
const LEAKED_SECRET = 'development-only-change-this-secret';

const isDeployed = Boolean(process.env.VERCEL) || process.env.NODE_ENV === 'production';

export type AdminUser = {
  sub: string;
  email: string;
};

type SessionToken = AdminUser & { key: string };

/**
 * Returns null when a deployment has no usable secret. Admin sign-in is then
 * refused, rather than signed with a value an attacker could know, while the
 * public site keeps working.
 */
function resolveSecret(): string | null {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured && configured !== LEAKED_SECRET) {
    if (configured.length < MIN_SECRET_LENGTH) {
      console.warn(`[auth] JWT_SECRET is under ${MIN_SECRET_LENGTH} characters. Replace it with a longer random value.`);
    }
    return configured;
  }
  if (isDeployed) {
    console.error('[auth] JWT_SECRET is not set. Admin sign-in is disabled until it is.');
    return null;
  }
  console.warn('[auth] JWT_SECRET is not set. Using a temporary one, so admin sessions end when this process restarts.');
  return randomBytes(32).toString('hex');
}

const secret = resolveSecret();

/** Changes whenever the password does, without revealing anything about the hash. */
function sessionKey(passwordHash: string, signingSecret: string): string {
  return createHmac('sha256', signingSecret).update(passwordHash).digest('base64url');
}

function safeEqual(a: string, b: string): boolean {
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

function refuse(res: express.Response, status: number, error: string) {
  res.status(status).json({ error });
}

/** Middleware: answers 503 while the server has no secret to sign sessions with. */
export function requireAuthConfigured(_req: express.Request, res: express.Response, next: express.NextFunction) {
  if (!secret) {
    refuse(res, 503, 'Admin sign-in is not configured on this server.');
    return;
  }
  next();
}

export function startAdminSession(res: express.Response, user: AdminUser, passwordHash: string) {
  if (!secret) throw new Error('JWT_SECRET is not set.');
  const payload: SessionToken = { sub: user.sub, email: user.email, key: sessionKey(passwordHash, secret) };
  res.cookie(COOKIE_NAME, jwt.sign(payload, secret, { algorithm: 'HS256', expiresIn: SESSION_SECONDS }), {
    httpOnly: true,
    sameSite: 'strict',
    secure: isDeployed,
    maxAge: SESSION_SECONDS * 1000,
    path: '/',
  });
}

export function endAdminSession(res: express.Response) {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: 'strict', secure: isDeployed, path: '/' });
}

function readToken(token: string, signingSecret: string): SessionToken | null {
  try {
    const decoded = jwt.verify(token, signingSecret, { algorithms: ['HS256'] });
    if (typeof decoded === 'string' || typeof decoded.sub !== 'string' || typeof decoded.key !== 'string') return null;
    return decoded as unknown as SessionToken;
  } catch {
    return null;
  }
}

export async function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (!secret) {
    refuse(res, 503, 'Admin sign-in is not configured on this server.');
    return;
  }

  const cookie = req.cookies?.[COOKIE_NAME];
  if (typeof cookie !== 'string' || !cookie) {
    refuse(res, 401, 'Admin login required.');
    return;
  }

  const token = readToken(cookie, secret);
  if (token) {
    const result = await query<{ email: string; password_hash: string }>(
      'select email, password_hash from admin_users where id::text = $1 limit 1',
      [token.sub]
    );
    const user = result.rows[0];
    if (user && safeEqual(token.key, sessionKey(user.password_hash, secret))) {
      res.locals.admin = { sub: token.sub, email: user.email } satisfies AdminUser;
      next();
      return;
    }
  }

  endAdminSession(res);
  refuse(res, 401, 'Admin session expired.');
}
