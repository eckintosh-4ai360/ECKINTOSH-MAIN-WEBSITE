import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';

/**
 * Writes a Content-Security-Policy into the built page, so injected markup
 * cannot run script or send data to another server.
 *
 * It is a meta tag rather than a response header because the bundle is inlined
 * into index.html: the policy names the script by its hash, which changes with
 * every build. frame-ancestors only works as a header, so it is in vercel.json.
 */
function buildPolicy(scriptHashes: string[]): string {
  return [
    "default-src 'self'",
    `script-src ${scriptHashes.join(' ') || "'none'"}`,
    // Inline styles: the inlined stylesheet, and style attributes set in JSX.
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    // Any https host: the admin can paste an image or video address from anywhere.
    "img-src 'self' data: https:",
    "media-src 'self' https:",
    "connect-src 'self'",
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join('; ');
}

/** Must come after viteSingleFile(), which is what puts the script in the page. */
export function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const page = bundle['index.html'];
      if (page?.type !== 'asset') throw new Error('content-security-policy: index.html is missing from the build.');

      const html = String(page.source);
      const hashes: string[] = [];
      for (const [, attributes, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
        if (/type="application\/ld\+json"/.test(attributes)) continue;
        if (/\ssrc=/.test(attributes)) throw new Error('content-security-policy: found a script that was not inlined.');
        // Browsers normalise line endings before hashing.
        const digest = createHash('sha256').update(code.replace(/\r\n?/g, '\n')).digest('base64');
        hashes.push(`'sha256-${digest}'`);
      }

      const charset = '<meta charset="UTF-8" />';
      if (!html.includes(charset)) throw new Error('content-security-policy: could not find where to add the policy.');
      page.source = html.replace(
        charset,
        () => `${charset}\n    <meta http-equiv="Content-Security-Policy" content="${buildPolicy(hashes)}" />`
      );
    },
  };
}
