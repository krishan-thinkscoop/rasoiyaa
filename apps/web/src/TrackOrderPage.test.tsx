import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TrackOrderPage from './TrackOrderPage';
import { firstAvailableVariant } from './components';
import { StoreProvider } from './store';
import type { Product } from './types';

const tracked = { orderNumber: 'GKS123456789', status: 'packed', placedAt: '2026-12-27T10:00:00.000Z', total: 499, paymentMethod: 'cod', courierName: '', trackingNumber: '', trackingUrl: '', expectedDelivery: null, deliveryArea: 'Chandigarh 160017', history: [{ status: 'placed', at: '2026-12-27T10:00:00.000Z' }], items: [{ title: 'Aam ka Achaar', variantTitle: '400 g', quantity: 1, image: '' }] };

function mockFetch(track: { ok: boolean; status: number; body: unknown }) {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => url.includes('/orders/track')
    ? { ok: track.ok, status: track.status, json: async () => track.body }
    : { ok: !url.includes('/auth/'), status: url.includes('/auth/') ? 401 : 200, json: async () => ({ items: [], total: 0 }) }));
}

const renderPage = (entry = '/track-order?order=GKS123456789') => render(<MemoryRouter initialEntries={[entry]}><StoreProvider><TrackOrderPage /></StoreProvider></MemoryRouter>);

describe('TrackOrderPage', () => {
  beforeEach(() => { localStorage.clear(); vi.stubGlobal('scrollTo', vi.fn()); });
  afterEach(cleanup);

  it('prefills the order number from the link and shows progress', async () => {
    mockFetch({ ok: true, status: 200, body: tracked });
    renderPage();
    expect(screen.getByLabelText('Order number')).toHaveValue('GKS123456789');
    fireEvent.change(screen.getByLabelText('Mobile number'), { target: { value: '98765 00000' } });
    expect(screen.getByLabelText('Mobile number')).toHaveValue('9876500000');
    fireEvent.click(screen.getByRole('button', { name: 'Track order' }));
    expect(await screen.findByText('Prepared and packed')).toBeInTheDocument();
    expect(screen.getByText('Chandigarh 160017')).toBeInTheDocument();
    expect(screen.getByText('Aam ka Achaar')).toBeInTheDocument();
    expect(screen.getAllByText('Coming up')).toHaveLength(2);
  });

  it('explains when nothing matches', async () => {
    mockFetch({ ok: false, status: 404, body: { message: 'We could not find an order with that number and phone. Please check both and try again.' } });
    renderPage();
    fireEvent.change(screen.getByLabelText('Mobile number'), { target: { value: '9876500000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Track order' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not find an order');
  });
});

describe('firstAvailableVariant', () => {
  const base = { options: [{ name: 'Quantity', values: ['400 g', '800 g'] }] } as unknown as Product;
  it('skips a sold-out pack size', () => {
    expect(firstAvailableVariant({ ...base, variants: [{ title: '400 g', stock: 0 }, { title: '800 g', stock: 4 }] } as unknown as Product)).toBe('800 g');
  });
  it('falls back to the first size when everything is sold out', () => {
    expect(firstAvailableVariant({ ...base, variants: [{ title: '400 g', stock: 0 }, { title: '800 g', stock: 0 }] } as unknown as Product)).toBe('400 g');
  });
});

describe('checkout field helpers', () => {
  it('cleans pasted phone numbers', async () => {
    const { stateForPincode } = await import('./CheckoutPage');
    const { cleanPhone } = await import('./phone');
    expect(cleanPhone('+91 98765 43210')).toBe('9876543210');
    expect(cleanPhone('098765-43210')).toBe('9876543210');
    expect(cleanPhone('9876543210')).toBe('9876543210');
    expect(cleanPhone('98765432109')).toBe('9876543210');
    let typed = '';
    for (const key of '+91 98765 43210') typed = cleanPhone(typed + key);
    expect(typed).toBe('9876543210');
    typed = '';
    for (const key of '919876543210') typed = cleanPhone(typed + key);
    expect(typed).toBe('9876543210');
    typed = '';
    for (const key of '9198765432') typed = cleanPhone(typed + key);
    expect(typed).toBe('9198765432');
    expect(stateForPincode('134109')).toBe('Haryana');
    expect(stateForPincode('140301')).toBe('Punjab');
    expect(stateForPincode('160017')).toBe('Chandigarh');
    expect(stateForPincode('160062')).toBe('Punjab');
    expect(stateForPincode('110001')).toBe('');
  });
});

describe('refreshCartLines', () => {
  const product = (over: Partial<Product>) => ({ _id: 'p1', title: 'Aam ka Achaar', available: true, price: 399, variants: [{ title: '400 g', stock: 5, price: 399 }] , ...over }) as unknown as Product;
  it('updates prices, trims quantity to stock and removes sold-out items', async () => {
    const { refreshCartLines } = await import('./store');
    const old = product({ price: 349 });
    const saved = [{ product: old, variantTitle: '400 g', quantity: 9 }, { product: product({ _id: 'p2', title: 'Besan ke Ladoo' }), variantTitle: '400 g', quantity: 1 }];
    const live = [product({}), product({ _id: 'p2', title: 'Besan ke Ladoo', available: false })];
    const result = refreshCartLines(saved, live, true);
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0].quantity).toBe(5);
    expect(result.lines[0].product.price).toBe(399);
    expect(result.notice).toContain('Besan ke Ladoo is not available right now');
    expect(result.notice).toContain('reduced the quantity of Aam ka Achaar');
  });
  it('keeps unknown items when the catalogue list was partial', async () => {
    const { refreshCartLines } = await import('./store');
    const saved = [{ product: product({ _id: 'p9' }), variantTitle: '400 g', quantity: 1 }];
    expect(refreshCartLines(saved, [], false).lines).toHaveLength(1);
    expect(refreshCartLines(saved, [], true).lines).toHaveLength(0);
  });
});

describe('describeAuditChange', () => {
  it('summarises what changed in plain words', async () => {
    const { describeAuditChange } = await import('./AdminPage');
    expect(describeAuditChange({ before: { status: 'placed', codStatus: 'pending' }, after: { status: 'cancelled', codStatus: 'pending' } })).toBe('Status: placed → cancelled');
    expect(describeAuditChange({ before: { role: 'customer' }, after: { role: 'admin' } })).toBe('Role: customer → admin');
    expect(describeAuditChange({ before: null, after: null })).toBe('');
  });
});
