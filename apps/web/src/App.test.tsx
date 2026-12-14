import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { CartDrawer, CustomSelect, ProductCard } from './components';
import { StoreProvider } from './store';
import type { Product } from './types';

vi.stubGlobal('fetch', vi.fn(async (url: string) => ({
  ok: true,
  status: 200,
  json: async () => url.includes('/auth/refresh') ? Promise.reject() : ({ items: [], total: 0 }),
})));

describe('App', () => {
  beforeEach(() => localStorage.clear());

  it('renders the branded home page', async () => {
    render(<MemoryRouter><StoreProvider><App /></StoreProvider></MemoryRouter>);
    expect(await screen.findByText(/RECIPES INHERITED/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'The jars and boxes people return for' })).toBeInTheDocument();
  });

  it('keeps selected variants as separate cart lines', () => {
    const product: Product = {
      _id: 'p1', title: 'Test Ladoo', slug: 'test-ladoo', subtitle: 'Fresh',
      description: 'Test', price: 399, compareAt: 500, image: '/test.jpg', images: [],
      category: 'Sweets', collections: [], flavors: [], features: [], rating: 4.8,
      reviewsCount: 1, available: true,
      options: [{ name: 'Size', values: ['250gm', '500gm'] }], variants: [],
    };
    const { container } = render(
      <MemoryRouter><StoreProvider><ProductCard product={product} /><CartDrawer /></StoreProvider></MemoryRouter>,
    );
    const select = screen.getByLabelText('Variant for Test Ladoo');
    fireEvent.click(select);
    fireEvent.click(screen.getByRole('option', { name: '500gm' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add to bag' }));
    const cart = container.querySelector('.drawer') as HTMLElement;
    expect(within(cart).getByText('500gm')).toBeInTheDocument();
    fireEvent.click(select);
    fireEvent.click(screen.getByRole('option', { name: '250gm' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add to bag' }));
    expect(within(cart).getByText('250gm')).toBeInTheDocument();
    expect(within(cart).getByRole('heading', { name: '2 items' })).toBeInTheDocument();
    for (let attempt = 0; attempt < 25; attempt += 1) {
      fireEvent.click(screen.getByRole('button', { name: 'Add to bag' }));
    }
    expect(within(cart).getByRole('heading', { name: '21 items' })).toBeInTheDocument();
    expect(within(cart).getByRole('button', { name: /Maximum quantity reached/ })).toBeDisabled();
  });

  it('supports keyboard navigation in branded dropdowns', () => {
    const onChange = vi.fn();
    render(<CustomSelect label="Sort products" value="featured" onChange={onChange} options={[{value:'featured',label:'Featured'},{value:'price',label:'Price, low to high'}]}/>);
    const trigger = screen.getByRole('button', { name: 'Sort products' });
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(trigger, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith('price');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});
