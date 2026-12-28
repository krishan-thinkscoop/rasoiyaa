import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, setAccessToken } from './api';

const reply = (status: number, body?: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response;

describe('api login renewal', () => {
  afterEach(() => { vi.unstubAllGlobals(); setAccessToken(null); });

  it('renews an expired login once, however many requests notice together', async () => {
    let refreshes = 0;
    vi.stubGlobal('fetch', vi.fn(async (url: string, options?: RequestInit) => {
      if (url === '/api/auth/refresh') { refreshes += 1; await new Promise(resolve => setTimeout(resolve, 5)); return reply(200, { accessToken: 'fresh' }); }
      const sent = new Headers(options?.headers).get('Authorization');
      return sent === 'Bearer fresh' ? reply(200, { path: url }) : reply(401, { message: 'expired' });
    }));
    setAccessToken('stale');
    const results = await Promise.all([api<{ path: string }>('/account/orders'), api<{ path: string }>('/account/favourites'), api<{ path: string }>('/account/support')]);
    expect(results.map(result => result.path)).toEqual(['/api/account/orders', '/api/account/favourites', '/api/account/support']);
    expect(refreshes).toBe(1);
  });

  it('treats "no login to renew" as logged out, with a readable message', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => url === '/api/auth/refresh' ? reply(204) : reply(401, { message: 'Authentication required' })));
    await expect(api('/account/orders')).rejects.toThrow('Authentication required');
  });

  it('keeps the owner\'s message when the store is paused, and hides other server faults', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => reply(503, { message: 'Our kitchen is taking a short break.' })));
    await expect(api('/orders', { method: 'POST', body: '{}' })).rejects.toThrow('Our kitchen is taking a short break.');
    vi.stubGlobal('fetch', vi.fn(async () => reply(500, { message: 'MongoServerError: E11000 at db-internal:27017' })));
    await expect(api('/orders', { method: 'POST', body: '{}' })).rejects.toThrow('Something went wrong on our side. Please try again in a moment.');
  });

  it('shows our own full-sentence validation message as it is', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => reply(400, { message: 'Please check the submitted details', issues: { formErrors: [], fieldErrors: { lines: ['One order can have up to 40 items. For a bigger order, please call us.'] } } })));
    await expect(api('/orders', { method: 'POST', body: '{}' })).rejects.toThrow(/^One order can have up to 40 items\. For a bigger order, please call us\.$/);
  });
});
