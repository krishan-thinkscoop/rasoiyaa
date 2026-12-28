import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { CartDrawer, CustomSelect, ProductCard } from './components';
import ProductReviews from './ProductReviews';
import { mergeCarts, StoreProvider } from './store';
import type { Product } from './types';

vi.stubGlobal('fetch', vi.fn(async (url: string) => ({
  ok: true,
  status: 200,
  json: async () => url.includes('/auth/refresh') ? Promise.reject() : url.includes('/serviceability/') ? ({pincode:'110001',serviceable:true,estimateMinDays:3,estimateMaxDays:7,message:'Delivery is available in 3 to 7 working days.'}) : ({ items: [], total: 0 }),
})));

describe('App', () => {
  beforeEach(() => {localStorage.clear();vi.stubGlobal('scrollTo',vi.fn())});
  afterEach(cleanup);

  it('renders the branded home page', async () => {
    render(<MemoryRouter><StoreProvider><App /></StoreProvider></MemoryRouter>);
    expect(await screen.findByText('घर की खुशबू · बचपन का स्वाद')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'The taste you remember. Ab har table par.' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Bring home the swaad' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'The jars and boxes people return for' })).toBeInTheDocument();
  });

  it('renders password recovery with accessible controls', async () => {
    render(<MemoryRouter initialEntries={['/forgot-password']}><StoreProvider><App /></StoreProvider></MemoryRouter>);
    expect(await screen.findByRole('heading',{name:'Let us help you back in.'})).toBeInTheDocument();
    const submit=screen.getByRole('button',{name:'Send reset link'});
    expect(within(submit.closest('form') as HTMLElement).getByRole('textbox',{name:'Email address'})).toHaveAttribute('type','email');
    expect(submit).toBeInTheDocument();
    expect(screen.getByRole('link',{name:'Back to login'})).toBeInTheDocument();
  });

  it('opens every journal story from the blog index', async () => {
    render(<MemoryRouter initialEntries={['/blogs']}><StoreProvider><App /></StoreProvider></MemoryRouter>);
    const links = await screen.findAllByRole('link', { name: 'Read story' });
    expect(links).toHaveLength(6);
    expect(links[0]).toHaveAttribute('href', '/blogs/why-homemade-achaar-tastes-different');
    fireEvent.click(links[0]);
    expect(screen.getByRole('heading', { name: 'Why homemade achaar tastes different' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the journal' })).toHaveAttribute('href', '/blogs');
    expect(screen.getByRole('link', { name: 'Explore the pantry' })).toHaveAttribute('href', '/shop');
  });

  it('scrolls to the top after every route change', async () => {
    render(<MemoryRouter initialEntries={['/blogs']}><StoreProvider><App /></StoreProvider></MemoryRouter>);
    const link=(await screen.findAllByRole('link',{name:'Read story'}))[0];
    const scrollTo=vi.mocked(window.scrollTo);
    scrollTo.mockClear();
    fireEvent.click(link);
    expect(scrollTo).toHaveBeenCalledWith(0,0);
  });

  it('does not render an empty review section', async () => {
    const product:Product={_id:'p1',title:'Gujiya',slug:'gujiya',subtitle:'',description:'',price:500,compareAt:600,image:'/test.jpg',images:[],category:'Sweets',collections:[],flavors:[],features:[],rating:4.8,reviewsCount:250,available:true,options:[],variants:[]};
    render(<MemoryRouter><StoreProvider><ProductReviews product={product}/></StoreProvider></MemoryRouter>);
    await waitFor(()=>expect(vi.mocked(fetch).mock.calls.some(([url])=>String(url).includes('/products/gujiya/reviews'))).toBe(true));
    expect(screen.queryByRole('heading',{name:'Reviews from Ghar ke Swaad homes'})).not.toBeInTheDocument();
    expect(screen.queryByText('Be the first verified reviewer')).not.toBeInTheDocument();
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
    const select = screen.getByLabelText('Pack size for Test Ladoo');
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
    const cartVariants=within(cart).getAllByRole('button',{name:'Change pack size for Test Ladoo'});
    fireEvent.click(cartVariants[0]);
    fireEvent.click(within(cart).getByRole('option',{name:'250gm'}));
    expect(within(cart).getByRole('heading',{name:'20 items'})).toBeInTheDocument();
    expect(within(cart).getAllByRole('article')).toHaveLength(1);
  });

  it('merges guest and account carts by exact SKU without duplicating quantity', () => {
    const product:Product={_id:'p1',title:'Test',slug:'test',subtitle:'',description:'',price:100,compareAt:120,image:'/test.jpg',images:[],category:'Sweets',collections:[],flavors:[],features:[],rating:4.8,reviewsCount:200,available:true,options:[{name:'Size',values:['250 g','500 g']}],variants:[{_id:'v1',title:'250 g',sku:'T-250',price:100,stock:10},{_id:'v2',title:'500 g',sku:'T-500',price:180,stock:10}]};
    const merged=mergeCarts([{product,variantTitle:'250 g',quantity:2}],[{product,variantTitle:'250 g',quantity:1},{product,variantTitle:'500 g',quantity:3}]);
    expect(merged).toHaveLength(2);
    expect(merged.find(line=>line.variantTitle==='250 g')?.quantity).toBe(2);
    expect(merged.find(line=>line.variantTitle==='500 g')?.quantity).toBe(3);
  });

  it('shows removable shop filters and richer sorting', async () => {
    render(<MemoryRouter initialEntries={['/shop?category=Ghee&size=500%20ml&sort=popular']}><StoreProvider><App /></StoreProvider></MemoryRouter>);
    const filters=await screen.findByRole('generic',{name:'Applied filters'});
    expect(within(filters).getByRole('button',{name:'Remove Ghee filter'})).toBeInTheDocument();
    expect(within(filters).getByRole('button',{name:'Remove 500 ml filter'})).toBeInTheDocument();
    expect(screen.getByRole('button',{name:'Sort products'})).toHaveTextContent('Most popular');
    fireEvent.click(within(filters).getByRole('button',{name:'Remove 500 ml filter'}));
    expect(screen.queryByRole('button',{name:'Remove 500 ml filter'})).not.toBeInTheDocument();
  });

  it('checks and remembers a delivery PIN from the header', async () => {
    render(<MemoryRouter><StoreProvider><App /></StoreProvider></MemoryRouter>);
    const delivery=await screen.findByRole('button',{name:'Set delivery PIN code'});
    fireEvent.click(delivery);
    fireEvent.change(screen.getByRole('textbox',{name:'Delivery PIN code'}),{target:{value:'110001'}});
    fireEvent.click(screen.getByRole('button',{name:'Check'}));
    expect(await screen.findByText('Delivery is available in 3 to 7 working days.')).toBeInTheDocument();
    expect(localStorage.getItem('ghar-ke-swaad-delivery-pincode')).toBe('110001');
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
