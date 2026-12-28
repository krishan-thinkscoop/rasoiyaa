import { describe, expect, it } from 'vitest';
import { phonesMatch, toTrackedOrder, trackRequestSchema } from './track.js';

describe('guest order tracking', () => {
  it('normalises the order number and phone', () => {
    expect(trackRequestSchema.parse({ orderNumber: ' gks395012547 ', phone: '+91 98765 00000' })).toEqual({ orderNumber: 'GKS395012547', phone: '9876500000' });
    expect(trackRequestSchema.safeParse({ orderNumber: 'ABC1', phone: '9876500000' }).success).toBe(false);
    expect(trackRequestSchema.safeParse({ orderNumber: 'GKS395012547', phone: '12345' }).success).toBe(false);
  });

  it('matches phones regardless of formatting', () => {
    expect(phonesMatch('+91-98765 00000', '9876500000')).toBe(true);
    expect(phonesMatch('9876500001', '9876500000')).toBe(false);
    expect(phonesMatch(undefined, '9876500000')).toBe(false);
  });

  it('never exposes personal details', () => {
    const view = toTrackedOrder({ orderNumber: 'GKS1', status: 'shipped', total: 499, trackingUrl: 'javascript:alert(1)', statusHistory: [{ status: 'placed', at: '2026-12-27', note: 'Internal note' }], lines: [{ title: 'Aam ka Achaar', variantTitle: '400 g', quantity: 1 }], address: { phone: '9876500000', city: 'Chandigarh', pincode: '160017' } });
    const text = JSON.stringify(view);
    expect(text).not.toContain('9876500000');
    expect(text).not.toContain('Internal note');
    expect(view.trackingUrl).toBe('');
    expect(view.deliveryArea).toBe('Chandigarh 160017');
    expect(view.items).toHaveLength(1);
  });
});
