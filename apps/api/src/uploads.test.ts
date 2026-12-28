import { mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { detectImage, saveUpload } from './uploads.js';

const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(32, 1)]);
const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32, 1)]);
const webp = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4, 1), Buffer.from('WEBP'), Buffer.alloc(32, 1)]);

describe('photo uploads', () => {
  it('recognises real pictures by their first bytes', () => {
    expect(detectImage(jpg)).toBe('jpg');
    expect(detectImage(png)).toBe('png');
    expect(detectImage(webp)).toBe('webp');
  });

  it('refuses anything that is not a picture, whatever it is called', () => {
    expect(detectImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'))).toBeNull();
    expect(detectImage(Buffer.from('<!doctype html><script>alert(1)</script> padding padding'))).toBeNull();
    expect(detectImage(Buffer.from('GIF89a plus some more bytes here'))).toBeNull();
    expect(detectImage(Buffer.alloc(4))).toBeNull();
  });

  it('saves under a random name and returns its web path', async () => {
    const directory = path.join(mkdtempSync(path.join(os.tmpdir(), 'gks-upload-')), 'nested');
    const first = await saveUpload(webp, directory);
    const second = await saveUpload(webp, directory);
    expect(first).toMatch(/^\/uploads\/[0-9a-f]{24}\.webp$/);
    expect(second).not.toBe(first);
    expect(readdirSync(directory)).toHaveLength(2);
    expect(readFileSync(path.join(directory, path.basename(first))).equals(webp)).toBe(true);
    await expect(saveUpload(Buffer.from('not a picture at all, just words'), directory)).rejects.toThrow();
  });
});
