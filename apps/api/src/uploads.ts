import { randomBytes } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';

export const UPLOAD_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/**
 * Says what kind of picture the bytes really are by looking at the file's first bytes.
 * The type the browser claims is never trusted, so a script renamed to .jpg is refused.
 */
export function detectImage(bytes: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (bytes.length < 16) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg';
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (bytes.subarray(0, 4).toString('latin1') === 'RIFF' && bytes.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp';
  return null;
}

/** Saves a product photo under a random name and returns the web path to use for it. */
export async function saveUpload(bytes: Buffer, directory: string): Promise<string> {
  const extension = detectImage(bytes);
  if (!extension) throw new Error('Not a JPG, PNG or WebP picture');
  await fs.mkdir(directory, { recursive: true });
  const name = `${randomBytes(12).toString('hex')}.${extension}`;
  await fs.writeFile(path.join(directory, name), bytes, { flag: 'wx' });
  return `/uploads/${name}`;
}
