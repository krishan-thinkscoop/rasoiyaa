import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { cacheControlFor, compressedJson, compressedStatic, isHashedAsset } from './staticCompress.js';

const root = mkdtempSync(path.join(os.tmpdir(), 'gks-static-'));
mkdirSync(path.join(root, 'assets'));
const script = 'console.log("namaste");\n'.repeat(400);
writeFileSync(path.join(root, 'assets', 'index-AbCd1234.js'), script);
writeFileSync(path.join(root, 'assets', 'photo.webp'), 'not text');
writeFileSync(path.join(root, 'robots.txt'), 'User-agent: *\n');
mkdirSync(path.join(root, '.hidden'));
writeFileSync(path.join(root, '.hidden', 'manifest.json'), '{"secret":true}');
const app = express().use(compressedStatic(root)).use((_req, res) => { res.status(404).send('fell through'); });

describe('compressed static files', () => {
  it('knows which files carry a content hash', () => {
    expect(isHashedAsset('/assets/index-AbCd1234.js')).toBe(true);
    expect(isHashedAsset('/assets/photos/hero.webp')).toBe(false);
    expect(isHashedAsset('/assets/og-share-v3.jpg')).toBe(false);
    expect(cacheControlFor('/assets/index-AbCd1234.css')).toContain('immutable');
    expect(cacheControlFor('/robots.txt')).toBe('public, max-age=86400');
  });

  it('serves a built script compressed, with a year of caching', async () => {
    const res = await request(app).get('/assets/index-AbCd1234.js').set('Accept-Encoding', 'gzip');
    expect(res.status).toBe(200);
    expect(res.headers['content-encoding']).toBe('gzip');
    expect(res.headers['cache-control']).toContain('immutable');
    expect(res.headers.vary).toContain('Accept-Encoding');
    expect(Number(res.headers['content-length'])).toBeLessThan(script.length / 5);
    expect(res.text).toBe(script);
    const again = await request(app).get('/assets/index-AbCd1234.js').set('Accept-Encoding', 'gzip').set('If-None-Match', String(res.headers.etag));
    expect(again.status).toBe(304);
    const weak = await request(app).get('/assets/index-AbCd1234.js').set('Accept-Encoding', 'gzip').set('If-None-Match', `W/${String(res.headers.etag)}`);
    expect(weak.status).toBe(304);
  });

  it('leaves images, missing files, odd paths and clients without compression to the next handler', async () => {
    expect((await request(app).get('/assets/photo.webp').set('Accept-Encoding', 'gzip')).status).toBe(404);
    expect((await request(app).get('/assets/missing-AbCd1234.js').set('Accept-Encoding', 'gzip')).status).toBe(404);
    expect((await request(app).get('/..%2F..%2Fetc%2Fpasswd.txt').set('Accept-Encoding', 'gzip')).status).toBe(404);
    expect((await request(app).get('/robots.txt').set('Accept-Encoding', 'identity')).status).toBe(404);
    expect((await request(app).get('/.hidden/manifest.json').set('Accept-Encoding', 'gzip')).status).toBe(404);
  });

  it('compresses large JSON answers and leaves small ones alone', async () => {
    const api = express().use(compressedJson());
    const big = { items: Array.from({ length: 200 }, (_, index) => ({ title: 'Aam ka Achaar', index })) };
    api.get('/big', (_req, res) => { res.json(big); });
    api.get('/small', (_req, res) => { res.json({ ok: true }); });
    const large = await request(api).get('/big').set('Accept-Encoding', 'gzip');
    expect(large.headers['content-encoding']).toBe('gzip');
    expect(large.body).toEqual(big);
    expect(Number(large.headers['content-length'])).toBeLessThan(JSON.stringify(big).length / 4);
    expect((await request(api).get('/small').set('Accept-Encoding', 'gzip')).headers['content-encoding']).toBeUndefined();
    const plain = await request(api).get('/big').set('Accept-Encoding', 'identity');
    expect(plain.headers['content-encoding']).toBeUndefined();
    expect(plain.body).toEqual(big);
  });
});
