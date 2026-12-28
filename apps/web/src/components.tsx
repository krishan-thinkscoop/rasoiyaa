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
  X, MessageCircle } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { useDialogFocus } from './dialogFocus';
import { api } from './api';
import { useStore } from './store';
import type { Product } from './types';
import { calculateCart, lineCompareAt, lineUnitPrice, selectedVariant } from './pricing';

/** WhatsApp chat link for the shop, or '' when the shop has not set a WhatsApp number. */
export const whatsappLink = (number: string | undefined, text = 'Namaste, I have a question about Ghar ke Swaad.') =>
  number && /^[6-9]\d{9}$/.test(number) ? `https://wa.me/91${number}?text=${encodeURIComponent(text)}` : '';

export const money = (n: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2,
}).format(n);

const cardPattern = /^\/assets\/products\/cards\/([a-z0-9-]+)\.webp$/;
/** Responsive sources for catalogue photos that have a generated 480px variant. */
export const cardSources = (image: string) => {
  const match = image.match(cardPattern);
  if (!match || match[1].endsWith('-detail')) return {};
  return { srcSet: `/assets/products/cards/${match[1]}-480.webp 480w, ${image} 900w` };
};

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

function DeliveryLocation() {
  const { deliveryPincode, serviceability, checkDelivery, clearDelivery } = useStore();
  const [open,setOpen]=useState(false);const[value,setValue]=useState(deliveryPincode);const[error,setError]=useState('');const[checking,setChecking]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  useEffect(()=>setValue(deliveryPincode),[deliveryPincode]);
  useEffect(()=>{const close=(event:MouseEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false)};document.addEventListener('mousedown',close);return()=>document.removeEventListener('mousedown',close)},[]);
  const submit=async(event:FormEvent)=>{event.preventDefault();if(!/^\d{6}$/.test(value)){setError('Enter a valid 6-digit PIN code');return}setChecking(true);setError('');try{await checkDelivery(value)}catch(e){setError((e as Error).message)}finally{setChecking(false)}};
  return <div className="delivery-location" ref={root}>
    <button type="button" className="delivery-trigger" aria-label={deliveryPincode?`Delivery location ${deliveryPincode}`:'Set delivery PIN code'} aria-expanded={open} onClick={()=>setOpen(current=>!current)}><MapPin/><span><small>Deliver to</small><b>{deliveryPincode||'Add PIN'}</b></span></button>
    {open&&<div className="delivery-popover"><small>CHECK DELIVERY</small><h3>Where should we send the swaad?</h3><p>We currently serve Chandigarh, Mohali, Panchkula and nearby Tricity areas.</p><form onSubmit={submit}><input aria-label="Delivery PIN code" inputMode="numeric" pattern="[0-9]{6}" title="Enter a 6-digit PIN code" maxLength={6} value={value} onChange={event=>setValue(event.target.value.replace(/\D/g,'').slice(0,6))} placeholder="6-digit PIN"/><button className="button" disabled={checking}>{checking?'Checking…':'Check'}</button></form>{serviceability&&serviceability.pincode===deliveryPincode&&<div className={serviceability.serviceable?'delivery-result available':'delivery-result unavailable'} role="status">{serviceability.message}</div>}{error&&<div className="delivery-result unavailable" role="alert">{error}</div>}{deliveryPincode&&<button type="button" className="delivery-clear" onClick={()=>{clearDelivery();setValue('');setError('')}}>Clear delivery location</button>}</div>}
  </div>;
}

export function Header() {
  const { cart, setCartOpen, user, settings } = useStore();
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!q.trim()) return;
    nav(`/shop?q=${encodeURIComponent(q.trim())}`);
    setSearch(false);
  };
  const closeMobile = () => setMobile(false);
  const navRef = useRef<HTMLElement>(null);
  useDialogFocus(navRef, mobile);
  useEffect(() => {
    if (!mobile && !search) return;
    const handleKey = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') { setMobile(false); setSearch(false); } };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [mobile, search]);
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const cartTotal = calculateCart(cart, settings).total;
  return <>
    <PromoBar />
    <header className="header">
      <button className="icon mobile" onClick={() => setMobile(true)} aria-label="Open menu"><Menu /></button>
      <Link to="/" className="brand" aria-label="Ghar ke Swaad home"><img src="/assets/ghar-ke-swaad-logo-520.webp" width={520} height={173} alt="Ghar ke Swaad" /></Link>
      <nav ref={navRef} className={mobile ? 'nav open' : 'nav'} aria-label="Primary navigation">
        {mobile && <button data-autofocus className="nav-close" onClick={closeMobile} aria-label="Close menu"><X /></button>}
        <NavLink to="/" end onClick={closeMobile}>Home</NavLink>
        <div className="nav-drop"><NavLink to="/shop" onClick={closeMobile}>Shop <ChevronDown size={14} aria-hidden="true" /></NavLink><div>
          <Link to="/collections/achar" onClick={closeMobile}>Achaar<small>Mango, lemon, chilli and 14 more</small></Link>
          <Link to="/collections/chutney" onClick={closeMobile}>Chutneys<small>Sweet mango, amla, imli-sonth</small></Link>
          <Link to="/collections/ghee" onClick={closeMobile}>Ghee<small>Cow and buffalo</small></Link>
          <Link to="/collections/sweets" onClick={closeMobile}>Ladoos & sweets<small>Ladoos, panjiri, barfi, gujiya</small></Link>
          <Link className="nav-all" to="/shop" onClick={closeMobile}>Shop everything</Link>
        </div></div>
        <div className="nav-drop"><span tabIndex={0} role="button" aria-haspopup="true">Shop by taste <ChevronDown size={14} aria-hidden="true" /></span><div>
          <Link to="/shop?flavor=Chatpata" onClick={closeMobile}>Chatpata<small>Tangy and lively</small></Link>
          <Link to="/shop?flavor=Spicy" onClick={closeMobile}>Teekha<small>For those who like heat</small></Link>
          <Link to="/shop?flavor=Sweet" onClick={closeMobile}>Meetha<small>Sweet pickles, chutneys and mithai</small></Link>
        </div></div>
        <NavLink to="/about" onClick={closeMobile}>Our story</NavLink>
        <NavLink to="/blogs" onClick={closeMobile}>Journal</NavLink>
        <NavLink to="/answers" onClick={closeMobile}>Help</NavLink>
        {mobile && <div className="nav-more">
          <Link to="/track-order" onClick={closeMobile}>Track your order</Link>
          <Link to={user ? '/account' : '/login'} onClick={closeMobile}>{user ? 'My account' : 'Log in or sign up'}</Link>
          <Link to="/contact" onClick={closeMobile}>Contact us</Link>
        </div>}
        {user && ['admin', 'superadmin'].includes(user.role) && <NavLink to="/admin" onClick={closeMobile}>Admin</NavLink>}
      </nav>
      <div className="header-actions">
        <DeliveryLocation />
        <button className="icon" onClick={() => setSearch(v => !v)} aria-label={search ? 'Close search' : 'Search'}><Search /></button>
        <Link className="icon account" to={user ? '/account' : '/login'} aria-label="Account"><UserRound /><small>{user ? user.name.split(' ')[0] : 'Log in'}</small></Link>
        <button className="icon cart-button" onClick={() => setCartOpen(true)} aria-label={cartCount ? `Bag with ${cartCount} items, total ${money(cartTotal)}` : 'Bag, empty'}><ShoppingBag /><small>{cartCount ? money(cartTotal) : 'Bag'}</small>{cartCount > 0 && <b>{cartCount}</b>}</button>
      </div>
    </header>
    {mobile && <button className="nav-backdrop" aria-label="Close menu" onClick={closeMobile} />}
    {search && <form className="searchbar" onSubmit={submit} role="search"><Search aria-hidden="true" /><input aria-label="Search products" autoFocus value={q} onChange={event => setQ(event.target.value)} placeholder="Search achaar, chutney, ghee, ladoos…" /><button className="button">Search</button><button type="button" onClick={() => setSearch(false)} aria-label="Close search"><X /></button></form>}
    {search && <div className="search-suggestions"><SearchResults query={q} onPick={() => setSearch(false)} /><div className="search-popular"><span>Popular:</span>{['Aam ka achaar', 'Besan ladoo', 'Cow ghee', 'Nimbu achaar', 'Gujiya', 'Panjiri'].map(term => <Link key={term} to={`/shop?q=${encodeURIComponent(term)}`} onClick={() => setSearch(false)}>{term}</Link>)}</div></div>}
    <CartDrawer />
  </>;
}

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, setQty, changeVariant, remove, clear, settings, cartNotice, dismissCartNotice } = useStore();
  const {subtotal,count,rate,discount,afterDiscount,shipping,total,remaining}=calculateCart(cart,settings);
  const threshold = settings.freeShippingThreshold;
  const drawerRef = useRef<HTMLElement>(null);
  useDialogFocus(drawerRef, cartOpen);
  useEffect(() => {
    if (!cartOpen) return;
    const handleKey = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') setCartOpen(false); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [cartOpen, setCartOpen]);
  const nudge = count === 1 ? `Add 1 more product to save ${settings.discountTwo}%` : count === 2 ? `Add 1 more product to save ${settings.discountThree}% instead of ${settings.discountTwo}%` : '';
  return <div className={cartOpen ? 'drawer-layer show' : 'drawer-layer'} onClick={() => setCartOpen(false)}>
    <aside className="drawer" ref={drawerRef} role="dialog" aria-modal="true" aria-label="Shopping bag" onClick={event => event.stopPropagation()}>
      <div className="drawer-head"><div><small>YOUR GHAR KE SWAAD BAG</small><h2>{count ? `${count} item${count === 1 ? '' : 's'}` : 'Your bag'}</h2></div><div>{cart.length > 0 && <button className="clear-cart" onClick={clear}>Clear</button>}<button data-autofocus onClick={() => setCartOpen(false)} aria-label="Close bag"><X /></button></div></div>
      <div className="shipping-progress"><p className="shipping-note">{afterDiscount >= threshold ? 'Free standard delivery is yours.' : `Add ${money(remaining)} more for free standard delivery`}</p><div className="progress"><span style={{ width: `${Math.min(100, afterDiscount / Math.max(1, threshold) * 100)}%` }} /></div></div>
      {cartNotice && <div className="cart-notice" role="status"><span>{cartNotice}</span><button type="button" onClick={dismissCartNotice} aria-label="Dismiss this notice"><X size={16} /></button></div>}
      {!cart.length ? <div className="empty"><div className="empty-icon"><ShoppingBag /></div><h3>Nothing in your bag yet</h3><p>Start with a jar of something unforgettable.</p><Link to="/shop" onClick={() => setCartOpen(false)} className="button">Explore the collection</Link></div> : <>
        {nudge && <p className="cart-nudge">{nudge}</p>}
        <div className="cart-lines">{cart.map(line => {const stock=selectedVariant(line.product,line.variantTitle)?.stock??20;const max=Math.min(20,stock);const variantValues=line.product.options?.[0]?.values||[];return <article key={line.product._id + line.variantTitle}><img src={line.product.image} {...cardSources(line.product.image)} sizes="112px" width={112} height={130} loading="lazy" alt="" /><div><h3>{line.product.title}</h3>{variantValues.length>1?<CustomSelect className="cart-variant-select" label={`Change pack size for ${line.product.title}`} value={line.variantTitle} onChange={value=>changeVariant(line.product._id,line.variantTitle,value)} options={variantValues.map(value=>({value,label:value}))}/>:<small>{line.variantTitle}</small>}<strong>{money(lineUnitPrice(line))}</strong><div className="qty"><button aria-label={`Decrease ${line.product.title} ${line.variantTitle}`} onClick={() => setQty(line.product._id, line.quantity - 1, line.variantTitle)}><Minus /></button><span>{line.quantity}</span><button disabled={line.quantity >= max} aria-label={line.quantity >= max ? `Maximum quantity reached for ${line.product.title} ${line.variantTitle}` : `Increase ${line.product.title} ${line.variantTitle}`} onClick={() => setQty(line.product._id, line.quantity + 1, line.variantTitle)}><Plus /></button></div><button className="link-button" onClick={() => remove(line.product._id, line.variantTitle)}>Remove</button></div></article>})}</div>
        <div className="drawer-total"><div className="cart-breakdown"><p><span>Subtotal</span><b>{money(subtotal)}</b></p>{discount > 0 && <p className="saved"><span>Automatic saving ({rate}%)</span><b>-{money(discount)}</b></p>}<p><span>Delivery</span><b>{shipping ? money(shipping) : 'Free'}</b></p></div><div><span>Estimated total</span><strong>{money(total)}</strong></div><small>Taxes included · Cash on delivery</small><Link to="/checkout" onClick={() => setCartOpen(false)} className="button full">Continue to checkout</Link></div>
      </>}
    </aside>
  </div>;
}

/** The pack size to preselect: the first one that can actually be bought. */
export function firstAvailableVariant(product: Product): string {
  const values = product.options?.[0]?.values ?? [];
  const available = values.find(value => (product.variants?.find(item => item.title === value)?.stock ?? 1) > 0);
  return available ?? values[0] ?? 'Default';
}

export function ProductCard({ product }: { product: Product }) {
  const { add, user, toggleFavourite } = useStore();
  const nav = useNavigate();
  const [variant, setVariant] = useState(() => firstAvailableVariant(product));
  const chosen=selectedVariant(product,variant);const currentPrice=chosen?.price??product.price;const currentCompare=lineCompareAt(product,variant);const inStock=product.available&&(chosen?.stock??1)>0;
  const saved = user?.favourites?.includes(product._id);
  const discount = currentCompare ? Math.round((1 - currentPrice / currentCompare) * 100) : 0;
  const favourite = async () => { if (!user) return nav('/login'); await toggleFavourite(product._id); };
  return <article className="product-card">
    <button className={saved ? 'favourite-button saved' : 'favourite-button'} onClick={favourite} aria-label={saved ? `Remove ${product.title} from favourites` : `Save ${product.title} to favourites`}><Heart fill={saved ? 'currentColor' : 'none'} /></button>
    <Link to={`/products/${product.slug}`} className="product-image"><img src={product.image} {...cardSources(product.image)} sizes="(max-width: 760px) 46vw, (max-width: 1100px) 31vw, 320px" width={480} height={552} alt={product.title} loading="lazy" decoding="async" />{discount > 0 && inStock && <span>{discount}% off</span>}{!inStock && <em>Sold out</em>}</Link>
    <div className="product-info">
      <div className="product-kicker"><span>{product.category}</span>{(product.reviewsCount ?? 0) > 0 && <span className="rating" aria-label={`Rated ${product.rating} out of 5 from ${product.reviewsCount} ${product.reviewsCount === 1 ? 'review' : 'reviews'}`}><Star fill="currentColor" aria-hidden="true" /> {product.rating} <i>({product.reviewsCount})</i></span>}</div>
      <Link to={`/products/${product.slug}`}><h3>{product.title}</h3></Link>
      <p>{product.subtitle}</p>
      <div className="product-purchase-row"><div className="price"><strong>{money(currentPrice)}</strong>{currentCompare > currentPrice && <del>{money(currentCompare)}</del>}</div>{product.options?.length > 0 && <CustomSelect className="variant-select" label={`Pack size for ${product.title}`} value={variant} onChange={setVariant} options={product.options[0].values.map(value => ({ value, label: value }))} />}</div>
      <button className="button full product-add" disabled={!inStock} onClick={() => add(product, variant)}>{inStock ? 'Add to bag' : product.available ? 'This size is sold out' : 'Sold out for now'}</button>
    </div>
  </article>;
}

export function Section({ title, children, action, actionLabel = 'View collection', eyebrow, intro }: { title: string; children: ReactNode; action?: string; actionLabel?: string; eyebrow?: string; intro?: string }) {
  return <section className="section"><div className="section-title"><div>{eyebrow && <small>{eyebrow}</small>}<h2>{title}</h2>{intro && <p>{intro}</p>}</div>{action && <Link to={action}>{actionLabel}</Link>}</div>{children}</section>;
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
    <section className="footer-newsletter"><div><small>THE GHAR KE SWAAD LETTER</small><h2>Good food stories. First taste of new batches.</h2><p>A thoughtful note from our kitchen, never inbox clutter.</p></div><form onSubmit={submit}><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" type="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="Your email address" /><button>Join the family</button>{message && <small>{message}</small>}</form></section>
    <div className="footer-grid">
      <div className="footer-brand"><img src="/assets/ghar-ke-swaad-logo-520.webp" width={520} height={173} loading="lazy" alt="Ghar ke Swaad" /><p>Family recipes, made slowly and sent from our rasoi to yours.</p><span><MapPin />{settings.address}</span></div>
      <nav aria-label="Shop"><h3>Shop</h3><Link to="/collections/achar">Achaar</Link><Link to="/collections/chutney">Chutneys</Link><Link to="/collections/ghee">Ghee</Link><Link to="/collections/sweets">Ladoos & sweets</Link><Link to="/shop?collection=best-seller">Best sellers</Link><Link to="/shop">Shop everything</Link></nav>
      <nav aria-label="About"><h3>Ghar ke Swaad</h3><Link to="/about">Our story</Link><Link to="/blogs">Journal</Link><Link to="/contact">Contact us</Link><Link to="/login">My account</Link></nav>
      <nav aria-label="Help"><h3>Help</h3><Link to="/answers">Questions & answers</Link><Link to="/policies/shipping">Shipping & delivery</Link><Link to="/track-order">Track your order</Link><Link to="/policies/refund">Returns & refunds</Link><Link to="/policies/privacy">Privacy policy</Link><Link to="/policies/terms">Terms of purchase</Link></nav>
      <div className="footer-contact"><h3>Talk to us</h3><a href={`tel:${settings.supportPhone.replace(/\s/g, '')}`}><Phone />{settings.supportPhone}</a>{whatsappLink(settings.whatsappNumber) && <a href={whatsappLink(settings.whatsappNumber)} target="_blank" rel="noopener noreferrer"><MessageCircle />Chat on WhatsApp</a>}<a href={`mailto:${settings.supportEmail}`}><Mail />{settings.supportEmail}</a><small>Monday–Saturday · 10 AM–6 PM</small></div>
    </div>
    <div className="footer-assurance"><span><Sparkles />Made in small batches</span><span><PackageCheck />Packed with care</span><span><ShieldCheck />Cash on delivery</span><span><Truck />Chandigarh Tricity delivery</span></div>
    <div className="copyright"><span>© {new Date().getFullYear()} Ghar ke Swaad</span><span>Made with patience in India</span></div>
  </footer>;
}

/** Matching products shown under the search box while the customer types. */
function SearchResults({ query, onPick }: { query: string; onPick: () => void }) {
  const term = query.trim();
  const [found, setFound] = useState<{ term: string; items: Product[]; total: number } | null>(null);
  useEffect(() => {
    if (term.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      api<{ items: Product[]; total: number }>(`/products?q=${encodeURIComponent(term)}&limit=5&available=true`, { signal: controller.signal })
        .then(result => setFound({ term, items: result.items, total: result.total }))
        .catch((error: unknown) => { if (!controller.signal.aborted) console.warn('Search suggestions could not load', error); });
    }, 220);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [term]);
  if (term.length < 2 || !found || found.term !== term) return null;
  if (!found.items.length) return <div className="search-results" role="status"><p>No products match "{term}". Try a shorter word, or pick one of the popular searches below.</p></div>;
  return <div className="search-results" aria-label="Matching products">
    <ul>{found.items.map(product => <li key={product._id}><Link to={`/products/${product.slug}`} onClick={onPick}><img src={product.image} alt="" width={48} height={48} loading="lazy" /><span><b>{product.title}</b><small>{product.category} · from {money(product.price)}</small></span></Link></li>)}</ul>
    {found.total > found.items.length && <Link className="search-all" to={`/shop?q=${encodeURIComponent(term)}`} onClick={onPick}>See all {found.total} results</Link>}
  </div>;
}

export function Layout({ children }: { children: ReactNode }) {
  const { settings } = useStore();
  return <><a className="skip-link" href="#main-content">Skip to main content</a><Header />{!settings.storeEnabled && <div className="store-paused" role="status"><b>We are not taking new orders right now.</b> {settings.maintenanceMessage}</div>}<main id="main-content">{children}</main><Footer /></>;
}
