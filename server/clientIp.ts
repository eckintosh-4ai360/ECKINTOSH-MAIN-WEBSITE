import type express from 'express';

/** Trusts the proxy header only on Vercel, which overwrites whatever the client sent. */
export function clientIp(req: express.Request): string {
  const forwarded = process.env.VERCEL ? req.get('x-real-ip') : undefined;
  return forwarded || req.socket.remoteAddress || 'unknown';
}
