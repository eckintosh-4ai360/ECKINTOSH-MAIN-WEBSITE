import type express from 'express';
import multer from 'multer';
import vercelConfig from '../vercel.json';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Vercel adds these headers itself. Any other host gets the same list from
 * here, read from vercel.json so the two cannot drift apart.
 */
export function securityHeaders(_req: express.Request, res: express.Response, next: express.NextFunction) {
  for (const { key, value } of vercelConfig.headers[0].headers) res.setHeader(key, value);
  next();
}

/** Admin responses carry client contact details, so nothing may cache them. */
export function neverCache(_req: express.Request, res: express.Response, next: express.NextFunction) {
  res.setHeader('Cache-Control', 'no-store');
  next();
}

function isSameOrigin(req: express.Request): boolean {
  const site = req.get('sec-fetch-site');
  if (site) return site === 'same-origin' || site === 'none';

  // Browsers too old for Sec-Fetch-Site still send Origin on a cross-site
  // write. Neither header means it is not a browser, so there is no session
  // cookie being borrowed.
  const origin = req.get('origin');
  if (!origin) return true;
  // The Vite proxy rewrites Host, and browsers leave Sec-Fetch-Site off plain
  // http on a LAN address, so in development the two never match.
  if (!process.env.VERCEL && process.env.NODE_ENV !== 'production') return true;
  try {
    return new URL(origin).host === req.get('host');
  } catch {
    return false;
  }
}

/**
 * Stops another website, including a sibling *.eckintosh.com subdomain (which
 * SameSite cookies treat as our own), from acting through a signed-in admin.
 */
export function blockCrossSiteWrites(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (SAFE_METHODS.has(req.method) || isSameOrigin(req)) {
    next();
    return;
  }
  res.status(403).json({ error: 'This request came from another website and was blocked.' });
}

export class UnsupportedMedia extends Error {}

/** Last in the chain: every failure answers JSON, and never with internals. */
export function handleErrors(
  error: unknown,
  _req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  if (res.headersSent) {
    next(error);
    return;
  }
  if (error instanceof UnsupportedMedia) {
    res.status(415).json({ error: error.message });
    return;
  }
  if (error instanceof multer.MulterError) {
    const tooLarge = error.code === 'LIMIT_FILE_SIZE';
    res.status(tooLarge ? 413 : 400).json({ error: tooLarge ? 'That file is too large.' : 'That upload could not be read.' });
    return;
  }

  const status = Number((error as { status?: unknown } | null)?.status);
  if (status === 413) {
    res.status(413).json({ error: 'That request is too large.' });
  } else if (status >= 400 && status < 500) {
    res.status(status).json({ error: 'That request could not be read.' });
  } else {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}
