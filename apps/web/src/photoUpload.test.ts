import { afterEach, describe, expect, it, vi } from 'vitest';
import { setAccessToken, uploadPhoto } from './api';
import { preparePhoto } from './photoUpload';

const reply = (status: number, body?: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response;
const photo = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/webp' });

describe('product photo upload', () => {
  afterEach(() => { vi.unstubAllGlobals(); setAccessToken(null); });

  it('refuses files that are not JPG, PNG or WebP before anything is sent', async () => {
    await expect(preparePhoto(new Blob(['<svg/>'], { type: 'image/svg+xml' }))).rejects.toThrow('Please choose a JPG, PNG or WebP photo.');
    await expect(preparePhoto(new Blob(['hello'], { type: 'application/pdf' }))).rejects.toThrow('Please choose a JPG, PNG or WebP photo.');
  });

  it('sends the picture with its type and the staff login, and returns the saved address', async () => {
    const fetchMock = vi.fn(async (_url: string, _options?: RequestInit) => reply(201, { url: '/uploads/abc123.webp' }));
    vi.stubGlobal('fetch', fetchMock);
    setAccessToken('staff-token');
    await expect(uploadPhoto(photo)).resolves.toBe('/uploads/abc123.webp');
    const [url, options] = fetchMock.mock.calls[0]!;
    expect(url).toBe('/api/admin/uploads');
    expect(options?.body).toBe(photo);
    expect(new Headers(options?.headers).get('Content-Type')).toBe('image/webp');
    expect(new Headers(options?.headers).get('Authorization')).toBe('Bearer staff-token');
  });

  it('shows the server message when a photo is refused, and rejects an odd answer', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => url === '/api/auth/refresh' ? reply(204) : reply(413, { message: 'That is too large to send. Photos can be up to 4 MB; please choose a smaller one.' })));
    await expect(uploadPhoto(photo)).rejects.toThrow('Photos can be up to 4 MB');
    vi.stubGlobal('fetch', vi.fn(async () => reply(201, { url: 'https://elsewhere.example/x.webp' })));
    await expect(uploadPhoto(photo)).rejects.toThrow('could not be uploaded');
  });
});
