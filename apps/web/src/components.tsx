import {
  ChevronDown,
  Heart,
  Mail,
  MapPin,
  Menu,
  Minus,
  PackageCheck,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  UserRound,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { useStore } from './store';
import type { Product } from './types';

export const money = (n: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
}).format(n);

type SelectOption = { value: string; label: string };

export function CustomSelect({ value, options, onChange, label, disabled = false, className = '' }: {
  value: string; options: SelectOption[]; onChange: (value: string) => void;
  label: string; disabled?: boolean; className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(Math.max(0, options.findIndex(x => x.value === value)));
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (event: MouseEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  useEffect(() => setActive(Math.max(0, options.findIndex(x => x.value === value))), [value, options]);
  const choose = (index: number) => {
    const option = options[index];
    if (!option) return;
    onChange(option.value); setActive(index); setOpen(false);
  };
  const keyboard = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Escape') { setOpen(false); return; }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault(); setOpen(true);
      setActive(current => event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : event.key === 'ArrowDown' ? Math.min(options.length - 1, current + 1) : Math.max(0, current - 1));
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && open) { event.preventDefault(); choose(active); }
  };
  const selected = options.find(x => x.value === value)?.label || options[0]?.label || '';
  return <div ref={root} className={`custom-select ${open ? 'open' : ''} ${className}`.trim()}>
    <button type="button" className="custom-select-trigger" aria-label={label} aria-haspopup="listbox" aria-expanded={open} disabled={disabled} onClick={() => setOpen(v => !v)} onKeyDown={keyboard}>
      <span>{selected}</span><ChevronDown aria-hidden="true" />
    </button>
    {open && <div className="custom-select-menu" role="listbox" aria-label={label}>{options.map((option, index) => <button type="button" role="option" aria-selected={option.value === value} className={option.value === value ? 'selected' : ''} key={option.value} onMouseEnter={() => setActive(index)} onClick={() => choose(index)}><span>{option.label}</span>{option.value === value && <span aria-hidden="true">✓</span>}</button>)}</div>}
  </div>;
}

export function PromoBar() {
  const { settings } = useStore();
  return <div className="promo" role="note"><div><span>{settings.announcement}</span><span>Small-batch recipes · packed with care</span><span>{settings.announcement}</span><span>Small-batch recipes · packed with care</span></div></div>;
}

export function Header() {
  const { cart, setCartOpen, user } = useStore();
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    nav(`/shop?q=${encodeURIComponent(q)}`);
    setSearch(false);
  };
  const closeMobile = () => setMobile(false);
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  return <>
    <PromoBar />
    <header className="header">
      <button className="icon mobile" onClick={() => setMobile(true)} aria-label="Open menu"><Menu /></button>
      <Link to="/" className="brand" aria-label="Rasoiyaa home"><img src="/assets/rasoiyaa-logo.webp" alt="Rasoiyaa" /></Link>
      <nav className={mobile ? 'nav open' : 'nav'} aria-label="Primary navigation">
        {mobile && <button className="nav-close" onClick={closeMobile} aria-label="Close menu"><X /></button>}
        <NavLink to="/" onClick={closeMobile}>Home</NavLink>
        <div className="nav-drop"><NavLink to="/shop" onClick={closeMobile}>Shop <ChevronDown size={14} /></NavLink><div>
          <Link to="/collections/achar" onClick={closeMobile}>Achar collection</Link>
          <Link to="/collections/combos" onClick={closeMobile}>Curated combos</Link>
          <Link to="/collections/sweets" onClick={closeMobile}>Homemade sweets</Link>
          <Link to="/collections/masala" onClick={closeMobile}>Masala blends</Link>
        </div></div>
        <div className="nav-drop"><span>Shop by mood <ChevronDown size={14} /></span><div>
          <Link to="/shop?flavor=Chatpata" onClick={closeMobile}>Chatpata</Link>
          <Link to="/shop?flavor=Spicy" onClick={closeMobile}>Spicy</Link>
          <Link to="/shop?flavor=Sweet" onClick={closeMobile}>Sweet</Link>
        </div></div>
        <NavLink to="/about" onClick={closeMobile}>Our story</NavLink>
        <NavLink to="/blogs" onClick={closeMobile}>Journal</NavLink>
        {user && ['admin', 'superadmin'].includes(user.role) && <NavLink to="/admin" onClick={closeMobile}>Admin</NavLink>}
      </nav>
      <div className="header-actions">
        <button className="icon" onClick={() => setSearch(v => !v)} aria-label={search ? 'Close search' : 'Search'}><Search /></button>
        <Link className="icon account" to={user ? '/account' : '/login'} aria-label="Account"><UserRound /><small>{user ? user.name.split(' ')[0] : 'Log in'}</small></Link>
        <button className="icon cart-button" onClick={() => setCartOpen(true)} aria-label={`Bag with ${cartCount} items`}><ShoppingBag /><small>Bag</small>{cartCount > 0 && <b>{cartCount}</b>}</button>
      </div>
    </header>
    {mobile && <button className="nav-backdrop" aria-label="Close menu" onClick={closeMobile} />}
    {search && <form className="searchbar" onSubmit={submit} role="search"><Search aria-hidden="true" /><input aria-label="Search products" autoFocus value={q} onChange={event => setQ(event.target.value)} placeholder="Search achar, laddoos, masalas…" /><button className="button">Search</button><button type="button" onClick={() => setSearch(false)} aria-label="Close search"><X /></button></form>}
    <CartDrawer />
  </>;
}

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, setQty, remove, clear, settings } = useStore();
  const subtotal = cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const rate = count >= 3 ? settings.discountThree : count >= 2 ? settings.discountTwo : 0;
  const discount = Math.round(subtotal * rate / 100);
  const afterDiscount = subtotal - discount;
  const threshold = settings.freeShippingThreshold;
  const shipping = afterDiscount >= threshold ? 0 : settings.shippingFee;
  const total = afterDiscount + shipping;
  return <div className={cartOpen ? 'drawer-layer show' : 'drawer-layer'} onClick={() => setCartOpen(false)}>
    <aside className="drawer" role="dialog" aria-modal="true" aria-label="Shopping bag" onClick={event => event.stopPropagation()}>
      <div className="drawer-head"><div><small>YOUR RASOIYAA BAG</small><h2>{count ? `${count} item${count === 1 ? '' : 's'}` : 'Your bag'}</h2></div><div>{cart.length > 0 && <button className="clear-cart" onClick={clear}>Clear</button>}<button onClick={() => setCartOpen(false)} aria-label="Close cart"><X /></button></div></div>
      <div className="shipping-progress"><p className="shipping-note">{afterDiscount >= threshold ? 'Free delivery is yours.' : `${money(Math.max(0, threshold - afterDiscount))} away from free delivery`}</p><div className="progress"><span style={{ width: `${Math.min(100, afterDiscount / Math.max(1, threshold) * 100)}%` }} /></div></div>
      {!cart.length ? <div className="empty"><div className="empty-icon"><ShoppingBag /></div><h3>Nothing in your bag yet</h3><p>Start with a jar of something unforgettable.</p><Link to="/shop" onClick={() => setCartOpen(false)} className="button">Explore the collection</Link></div> : <>
        <div className="cart-lines">{cart.map(line => <article key={line.product._id + line.variantTitle}><img src={line.product.image} alt="" /><div><h3>{line.product.title}</h3><small>{line.variantTitle}</small><strong>{money(line.product.price)}</strong><div className="qty"><button aria-label={`Decrease ${line.product.title} ${line.variantTitle}`} onClick={() => setQty(line.product._id, line.quantity - 1, line.variantTitle)}><Minus /></button><span>{line.quantity}</span><button disabled={line.quantity >= 20} aria-label={line.quantity >= 20 ? `Maximum quantity reached for ${line.product.title} ${line.variantTitle}` : `Increase ${line.product.title} ${line.variantTitle}`} onClick={() => setQty(line.product._id, line.quantity + 1, line.variantTitle)}><Plus /></button></div><button className="link-button" onClick={() => remove(line.product._id, line.variantTitle)}>Remove</button></div></article>)}</div>
        <div className="drawer-total"><div className="cart-breakdown"><p><span>Subtotal</span><b>{money(subtotal)}</b></p>{discount > 0 && <p className="saved"><span>Automatic saving ({rate}%)</span><b>-{money(discount)}</b></p>}<p><span>Delivery</span><b>{shipping ? money(shipping) : 'Complimentary'}</b></p></div><div><span>Estimated total</span><strong>{money(total)}</strong></div><small>Taxes included · Cash on delivery</small><Link to="/checkout" onClick={() => setCartOpen(false)} className="button full">Continue to checkout</Link></div>
      </>}
    </aside>
  </div>;
}

export function ProductCard({ product }: { product: Product }) {
  const { add, user, toggleFavourite } = useStore();
  const nav = useNavigate();
  const [variant, setVariant] = useState(product.options?.[0]?.values?.[0] || 'Default');
  const saved = user?.favourites?.includes(product._id);
  const discount = product.compareAt ? Math.round((1 - product.price / product.compareAt) * 100) : 0;
  const favourite = async () => { if (!user) return nav('/login'); await toggleFavourite(product._id); };
  return <article className="product-card">
    <button className={saved ? 'favourite-button saved' : 'favourite-button'} onClick={favourite} aria-label={saved ? `Remove ${product.title} from favourites` : `Save ${product.title} to favourites`}><Heart fill={saved ? 'currentColor' : 'none'} /></button>
    <Link to={`/products/${product.slug}`} className="product-image"><img src={product.image} alt={product.title} loading="lazy" />{discount > 0 && <span>{discount}% off</span>}{!product.available && <em>Sold out</em>}</Link>
    <div className="product-info">
      <div className="product-kicker"><span>{product.category}</span><span className="rating"><Star fill="currentColor" /> {product.rating} <i>{product.reviewsCount}</i></span></div>
      <Link to={`/products/${product.slug}`}><h3>{product.title}</h3></Link>
      <p>{product.subtitle}</p>
      <div className="product-purchase-row"><div className="price"><strong>{money(product.price)}</strong>{product.compareAt > product.price && <del>{money(product.compareAt)}</del>}</div>{product.options?.length > 0 && <CustomSelect className="variant-select" label={`Variant for ${product.title}`} value={variant} onChange={setVariant} options={product.options[0].values.map(value => ({ value, label: value }))} />}</div>
      <button className="button full product-add" disabled={!product.available} onClick={() => add(product, variant)}>{product.available ? 'Add to bag' : 'Currently unavailable'}</button>
    </div>
  </article>;
}

export function Section({ title, children, action, eyebrow, intro }: { title: string; children: ReactNode; action?: string; eyebrow?: string; intro?: string }) {
  return <section className="section"><div className="section-title"><div>{eyebrow && <small>{eyebrow}</small>}<h2>{title}</h2>{intro && <p>{intro}</p>}</div>{action && <Link to={action}>View collection</Link>}</div>{children}</section>;
}

export function Footer() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const { settings } = useStore();
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const response = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      const data = await response.json(); setMessage(data.message); setEmail('');
    } catch { setMessage('Please try again.'); }
  };
  return <footer>
    <section className="footer-newsletter"><div><small>THE RASOIYAA LETTER</small><h2>Good food stories. First taste of new batches.</h2><p>A thoughtful note from our kitchen, never inbox clutter.</p></div><form onSubmit={submit}><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" type="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="Your email address" /><button>Join the family</button>{message && <small>{message}</small>}</form></section>
    <div className="footer-grid">
      <div className="footer-brand"><img src="/assets/rasoiyaa-logo.webp" alt="Rasoiyaa" /><p>Family recipes, made slowly and sent from our rasoi to yours.</p><span><MapPin />{settings.address}</span></div>
      <div><h3>Explore</h3><Link to="/collections/achar">Achar</Link><Link to="/collections/sweets">Homemade sweets</Link><Link to="/collections/masala">Masala blends</Link><Link to="/collections/combos">Curated combos</Link></div>
      <div><h3>Rasoiyaa</h3><Link to="/about">Our story</Link><Link to="/blogs">Journal</Link><Link to="/contact">Contact</Link><Link to="/login">My account</Link></div>
      <div><h3>Help</h3><Link to="/policies/shipping">Shipping & exchange</Link><Link to="/policies/refund">Returns</Link><Link to="/policies/privacy">Privacy</Link><Link to="/policies/terms">Terms</Link></div>
      <div className="footer-contact"><h3>Talk to us</h3><a href={`tel:${settings.supportPhone.replace(/\s/g, '')}`}><Phone />{settings.supportPhone}</a><a href={`mailto:${settings.supportEmail}`}><Mail />{settings.supportEmail}</a><small>Monday–Saturday · 10 AM–6 PM</small></div>
    </div>
    <div className="footer-assurance"><span><Sparkles />Made in small batches</span><span><PackageCheck />Packed with care</span><span><ShieldCheck />Secure checkout</span><span><Truck />Pan-India delivery</span></div>
    <div className="copyright"><span>© 2026 Rasoiyaa</span><span>Made with patience in India</span></div>
  </footer>;
}

export function Layout({ children }: { children: ReactNode }) {
  return <><a className="skip-link" href="#main-content">Skip to main content</a><Header /><main id="main-content">{children}</main><Footer /></>;
}
