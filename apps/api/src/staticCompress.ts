import { promises as fs } from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import zlib from 'node:zlib';
import type { RequestHandler } from 'express';

const brotli = promisify(zlib.brotliCompress);
const gzip = promisify(zlib.gzip);

const TEXT_TYPES: Record<string, string> = {
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

/** Vite puts a content hash in the names of the script and style files it builds, so those can be cached for a year. */
export const isHashedAsset = (filePath: string) => /-[A-Za-z0-9_-]{8}\.(?:js|css)$/.test(filePath);

export const cacheControlFor = (filePath: string) => isHashedAsset(filePath) ? 'public, max-age=31536000, immutable' : 'public, max-age=86400';

type Entry = { mtimeMs: number; body: Buffer };

/**
 * Serves the site's script, style and other text files compressed (brotli, else gzip), which makes them about a third of the size.
 * Each file is compressed once and kept in memory. Anything else falls through to the normal static handler.
 */
export function compressedStatic(root: string): RequestHandler {
  const base = path.resolve(root);
  const cache = new Map<string, Entry>();
  return async (req, res, next) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      const type = TEXT_TYPES[path.extname(req.path).toLowerCase()];
      if (!type) return next();
      const accepts = String(req.headers['accept-encoding'] ?? '');
      const encoding = /\bbr\b/.test(accepts) ? 'br' : /\bgzip\b/.test(accepts) ? 'gzip' : null;
      if (!encoding) return next();
      let relative: string;
      try { relative = decodeURIComponent(req.path); } catch { return next(); }
      // Hidden files and folders (names starting with a dot) are never served.
      if (/(^|\/)\./.test(relative)) return next();
      const file = path.resolve(base, `.${relative}`);
      if (file !== base && !file.startsWith(base + path.sep)) return next();
      const stat = await fs.stat(file).catch(() => null);
      if (!stat?.isFile()) return next();
      const key = `${encoding}:${file}`;
      let entry = cache.get(key);
      if (!entry || entry.mtimeMs !== stat.mtimeMs) {
        const raw = await fs.readFile(file);
        const body = encoding === 'br'
          ? await brotli(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: raw.length } })
          : await gzip(raw, { level: 9 });
        entry = { mtimeMs: stat.mtimeMs, body };
        cache.set(key, entry);
      }
      const etag = `"${stat.size.toString(16)}-${Math.round(stat.mtimeMs).toString(16)}-${encoding}"`;
      res.set({ 'Content-Type': type, 'Content-Encoding': encoding, 'Cache-Control': cacheControlFor(file), ETag: etag });
      res.vary('Accept-Encoding');
      const known = String(req.headers['if-none-match'] ?? '').split(',').map(value => value.trim().replace(/^W\//, ''));
      if (known.includes(etag) || known.includes('*')) { res.status(304).end(); return; }
      res.set('Content-Length', String(entry.body.length));
      if (req.method === 'HEAD') { res.end(); return; }
      res.end(entry.body);
    } catch (error) { next(error); }
  };
}

/**
 * Compresses JSON answers larger than about 1 KB (the product list is over 100 KB) for clients that accept gzip.
 * Small answers go out untouched because compressing them saves nothing.
 */
export function compressedJson(): RequestHandler {
  return (req, res, next) => {
    if (!/\bgzip\b/.test(String(req.headers['accept-encoding'] ?? ''))) return next();
    const plainJson = res.json.bind(res);
    res.json = (body?: unknown) => {
      const text = JSON.stringify(body);
      if (text === undefined || text.length < 1024 || res.getHeader('Content-Encoding')) return plainJson(body);
      res.set({ 'Content-Type': 'application/json; charset=utf-8', 'Content-Encoding': 'gzip' });
      res.vary('Accept-Encoding');
      return res.send(zlib.gzipSync(text, { level: 6 }));
    };
    next();
  };
}
