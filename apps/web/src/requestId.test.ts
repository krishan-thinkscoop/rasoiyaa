import { afterEach, describe, expect, it, vi } from 'vitest';
import { newRequestId } from './CheckoutPage';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('order request id', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('is a proper id on current browsers', () => { expect(newRequestId()).toMatch(UUID); });

  it('still works where crypto.randomUUID is missing (older phones, pages not on https)', () => {
    vi.stubGlobal('crypto', { getRandomValues: (bytes: Uint8Array) => { bytes.forEach((_, index) => { bytes[index] = (index * 37 + 11) % 256; }); return bytes; } });
    expect(newRequestId()).toMatch(UUID);
  });
});
