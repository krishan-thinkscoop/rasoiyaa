import { Check, Heart, Leaf, MapPin, PackageCheck, ShieldCheck, Sparkles, Truck, Utensils, X, ZoomIn } from 'lucide-react';
import { useEffect, useState, type FormEvent, useRef } from 'react';
import { useDialogFocus } from './dialogFocus';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, NetworkError, ServerError } from './api';
import { Layout, ProductCard, firstAvailableVariant, money } from './components';
import ProductReviews from './ProductReviews';
import { useStore } from './store';
import type { Product } from './types';
import { lineCompareAt, selectedVariant } from './pricing';
import { ProductSeo } from './Seo';

const categorySlugFor = (category: string) => category === 'Achaar' ? 'achar' : category === 'Homemade Sweets' ? 'sweets' : category.toLowerCase();

function DeliveryCheck() {
  const { deliveryPincode, serviceability, checkDelivery } = useStore();
  const [value, setValue] = useState(deliveryPincode);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(value)) { setError('Enter a valid 6-digit PIN code.'); return; }
    setChecking(true); setError('');
    try { await checkDelivery(value); } catch (requestError) { setError((requestError as Error).message); } finally { setChecking(false); }
  };
  const result = serviceability && serviceability.pincode === value ? serviceability : null;
  return <div className="pdp-delivery">
    <div className="pdp-delivery-head"><MapPin aria-hidden="true" /><div><b>Check delivery to your home</b><span>We deliver across Chandigarh, Mohali, Panchkula and nearby Tricity areas.</span></div></div>
    <form onSubmit={handleSubmit}>
      <input aria-label="Your PIN code" aria-describedby="pdp-delivery-status" inputMode="numeric" maxLength={6} placeholder="Enter 6-digit PIN" value={value} onChange={event => setValue(event.target.value.replace(/\D/g, '').slice(0, 6))} />
      <button type="submit" disabled={checking}>{checking ? 'Checking…' : 'Check PIN'}</button>
    </form>
    <div id="pdp-delivery-status">
      {error && <p className="pdp-delivery-result no" role="alert">{error}</p>}
      {!error && result && <p className={result.serviceable ? 'pdp-delivery-result yes' : 'pdp-delivery-result no'} role="status">{result.message}</p>}
    </div>
  </div>;
}

function TasteProfile({ product }: { product: Product }) {
  if (!product.taste?.length) return null;
  return <div className="taste-profile" aria-label="Taste profile">
    {product.taste.map(note => <div className="taste-row" key={note.label}>
      <span>{note.label}</span>
      <div className="taste-dots" role="img" aria-label={`${note.label}: ${note.level} out of 5`}>{[1, 2, 3, 4, 5].map(step => <i key={step} className={step <= note.level ? 'on' : ''} />)}</div>
    </div>)}
  </div>;
}

function RelatedProducts({ product }: { product: Product }) {
  const [items, setItems] = useState<Product[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    api<{ items: Product[] }>(`/products?limit=40&available=true&category=${encodeURIComponent(product.category)}`, { signal: controller.signal })
      .then(data => setItems(data.items.filter(item => item._id !== product._id)))
      .catch(() => setItems([]));
    return () => controller.abort();
  }, [product._id, product.category]);
  if (!items.length) return null;
  const sameFlavour = items.filter(item => item.flavors.some(flavour => product.flavors.includes(flavour)));
  const picks = [...sameFlavour, ...items.filter(item => !sameFlavour.includes(item))].slice(0, 4);
  return <section className="section related-products" aria-labelledby="related-heading">
    <div className="section-title"><div><small>FROM THE SAME SHELF</small><h2 id="related-heading">More {product.category.toLowerCase()} you may like</h2><p>Add any two products for 10% off, or three or more for 15% off. The saving is applied in your bag.</p></div><Link to={`/collections/${categorySlugFor(product.category)}`}>View all {product.category.toLowerCase()}</Link></div>
    <div className="product-grid">{picks.map(item => <ProductCard product={item} key={item._id} />)}</div>
  </section>;
}

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState('');
  const [variant, setVariant] = useState('Default');
  const [selectedImage, setSelectedImage] = useState('');
  const [zoomed, setZoomed] = useState(false);
  const [offline, setOffline] = useState(false);
  const { add, user, toggleFavourite, settings } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    setProduct(null);
    api<Product>(`/products/${slug}`, { signal: controller.signal }).then(item => {
      setProduct(item);
      setSelectedImage(item.image);
      const requested = searchParams.get('variant');
      const requestedVariant = item.variants?.find(value => value.sku === requested || value.title === requested);
      setVariant(requestedVariant?.title || firstAvailableVariant(item));
    }).catch((cause: unknown) => { if (controller.signal.aborted) return; const temporary = cause instanceof NetworkError || cause instanceof ServerError; setOffline(temporary); setError(temporary ? cause.message : 'We could not find this product.'); });
    return () => controller.abort();
  }, [slug]);
  useEffect(() => {
    document.body.classList.add('has-pdp-sticky');
    return () => document.body.classList.remove('has-pdp-sticky');
  }, []);
  const lightboxRef = useRef<HTMLDivElement>(null);
  useDialogFocus(lightboxRef, zoomed);
  useEffect(() => {
    if (!zoomed) return;
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setZoomed(false); };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [zoomed]);

  if (error && offline) return <Layout><section className="not-found" role="alert"><small>PLEASE TRY AGAIN</small><h1>We could not load this page</h1><p>{error}</p><div><button type="button" className="button" onClick={() => window.location.reload()}>Try again</button><Link className="button ghost" to="/">Back home</Link></div></section></Layout>;
  if (error) return <Layout><section className="not-found"><span>404</span><small>THIS BOWL IS EMPTY</small><h1>{error}</h1><p>It may be resting between batches, but the rest of the kitchen is ready.</p><div><Link className="button" to="/shop">Explore the shop</Link><Link className="button ghost" to="/">Back home</Link></div></section></Layout>;
  if (!product) return <Layout><div className="loading-page pdp-loading" role="status" aria-label="Loading product"><div className="skeleton" /><div><div className="skeleton line" /><div className="skeleton line short" /><div className="skeleton line" /></div></div></Layout>;

  const saved = user?.favourites?.includes(product._id);
  const gallery = Array.from(new Set([product.image, ...(product.images || [])])).filter(Boolean);
  const chosen = selectedVariant(product, variant);
  const currentPrice = chosen?.price ?? product.price;
  const currentCompare = lineCompareAt(product, variant) ?? currentPrice;
  const inStock = product.available && (chosen?.stock ?? 1) > 0;
  const otherSizeInStock = product.available && (product.variants ?? []).some(item => item.title !== variant && Number(item.stock) > 0);
  const categorySlug = categorySlugFor(product.category);
  const savingPercent = currentCompare > currentPrice ? Math.round((1 - currentPrice / currentCompare) * 100) : 0;
  const handleVariant = (value: string) => {
    setVariant(value);
    const sku = product.variants?.find(item => item.title === value)?.sku;
    const url = new URL(window.location.href);
    if (sku) url.searchParams.set('variant', sku); else url.searchParams.delete('variant');
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}`);
  };
  const handleFavourite = () => { if (user) void toggleFavourite(product._id); else navigate(`/login?next=${encodeURIComponent(window.location.pathname)}`); };
  const activeImage = selectedImage || product.image;

  return <Layout>
    <ProductSeo product={product} />
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><Link to={`/collections/${categorySlug}`}>{product.category}</Link><span>/</span><span aria-current="page">{product.title}</span></nav>
    <div className="product-page">
      <div className="gallery">
        <button className="gallery-main" onClick={() => setZoomed(true)} aria-label={`Zoom ${product.title} photo`}><img src={activeImage} width={900} height={900} fetchPriority="high" alt={`${product.title}, view ${Math.max(1, gallery.indexOf(activeImage) + 1)}`} /><span><ZoomIn /> Zoom</span></button>
        {gallery.length > 1 && <div className="thumbs" aria-label={`${product.title} photos`}>
          {gallery.map((image, index) => <button key={image} className={activeImage === image ? 'selected' : ''} onClick={() => setSelectedImage(image)} aria-label={`View ${product.title} photo ${index + 1}`} aria-pressed={activeImage === image}><img src={image} alt="" loading="lazy" /></button>)}
        </div>}
        <ul className="gallery-promises">
          <li><Leaf aria-hidden="true" /><span><b>Made at home</b>Small batches, family recipe</span></li>
          <li><ShieldCheck aria-hidden="true" /><span><b>Honest ingredients</b>Main ingredients listed on this page</span></li>
          <li><PackageCheck aria-hidden="true" /><span><b>Packed to order</b>Sealed and leak-protected</span></li>
        </ul>
      </div>
      <div className="product-detail">
        <div className="pdp-kicker"><small>{product.category}</small>{product.vegetarian !== false && <span className="veg-badge"><i aria-hidden="true" />100% vegetarian</span>}</div>
        <h1>{product.title}</h1>
        {(product.hindiName || product.englishName) && <p className="pdp-hindi">{product.hindiName && <span lang="hi">{product.hindiName}</span>}{product.englishName && <em>{product.englishName}</em>}</p>}
        <p className="pdp-subtitle">{product.subtitle}</p>
        <div className="detail-price"><strong>{money(currentPrice)}</strong>{currentCompare > currentPrice && <><del aria-label={`MRP ${money(currentCompare)}`}>{money(currentCompare)}</del><span>Save {savingPercent}%</span></>}</div>
        <p className="tax">Price for {chosen?.netQuantity || variant}. Inclusive of all taxes.</p>
        {product.options?.map((option, optionIndex) => <div className="option" key={option.name} role="group" aria-label={`Choose ${option.name.toLowerCase()}`}>
          <label>Pack size</label>
          <div>{option.values.map(value => {
            const optionVariant = product.variants?.find(item => item.title === value);
            const disabled = optionIndex === 0 && optionVariant?.stock === 0;
            const base = product.variants?.[0];
            const packSaving = optionVariant && base && base.weightGrams && optionVariant.weightGrams && optionVariant.weightGrams > base.weightGrams ? Math.round(base.price * optionVariant.weightGrams / base.weightGrams - optionVariant.price) : 0;
            return <button disabled={disabled} aria-pressed={optionIndex === 0 && variant === value} className={optionIndex === 0 && variant === value ? 'selected' : ''} onClick={() => optionIndex === 0 && handleVariant(value)} key={value}><b>{value}{disabled ? ' · Sold out' : ''}</b>{optionVariant && !disabled && <em>{money(optionVariant.price)}</em>}{packSaving > 0 && !disabled && <i className="pack-saving">Save {money(packSaving)}</i>}</button>;
          })}</div>
        </div>)}
        <div className="product-cta">
          <button className="button full big" disabled={!inStock} onClick={() => add(product, variant)}>{inStock ? `Add ${variant} to bag · ${money(currentPrice)}` : 'Sold out'}</button>
          <button className={saved ? 'detail-favourite saved' : 'detail-favourite'} aria-label={saved ? 'Remove from favourites' : 'Save to favourites'} onClick={handleFavourite}><Heart fill={saved ? 'currentColor' : 'none'} /></button>
        </div>
        {!inStock && <p className="sold-out-note" role="status">{product.available && otherSizeInStock ? <>This pack size is sold out. Another size is available above.</> : <>We make small batches, so this one has run out for now. <Link className="text-link" to={`/shop?category=${encodeURIComponent(product.category)}`}>See similar {product.category.toLowerCase()}</Link> or <Link className="text-link" to="/contact">ask when the next batch is due</Link>.</>}</p>}
        <p className="pdp-offer"><Sparkles aria-hidden="true" /><span><b>Buy any 2 products and save {settings.discountTwo}%.</b> Buy 3 or more and save {settings.discountThree}%. No code needed.</span></p>
        <ul className="pdp-assurance">
          <li><Truck aria-hidden="true" />Free delivery from {money(settings.freeShippingThreshold)}</li>
          <li><ShieldCheck aria-hidden="true" />Cash on delivery</li>
          <li><PackageCheck aria-hidden="true" />Damaged? Tell us within 48 hours</li>
        </ul>
        <DeliveryCheck />

        <section className="description" aria-labelledby="pdp-about">
          <h2 id="pdp-about">What it tastes like</h2>
          <p>{product.description}</p>
          <TasteProfile product={product} />
          {product.features?.length > 0 && <ul className="pdp-features">{product.features.map(feature => <li key={feature}><Check aria-hidden="true" />{feature}</li>)}</ul>}
        </section>

        {(product.pairings?.length || product.serving) && <section className="pdp-serve" aria-labelledby="pdp-serve-heading">
          <h2 id="pdp-serve-heading"><Utensils aria-hidden="true" />How to enjoy it</h2>
          {product.serving && <p>{product.serving}</p>}
          {product.pairings && product.pairings.length > 0 && <><span className="pdp-serve-label">Goes well with</span><ul>{product.pairings.map(pairing => <li key={pairing}>{pairing}</li>)}</ul></>}
        </section>}

        {product.story && <blockquote className="pdp-story"><span>From our kitchen</span>{product.story}</blockquote>}

        <div className="product-facts">
          <details open><summary>Ingredients & allergens</summary><p>{product.ingredients?.join(', ')}.</p><p><b>Allergen advice:</b> {product.allergens?.join('. ')}.</p><p className="pdp-note">The printed label on your pack is the final reference for ingredients and allergens.</p></details>
          <details><summary>Storage & shelf life</summary><p>{product.storageInstructions}</p><p><b>{product.shelfLife}</b></p><p><Link className="text-link" to="/blogs/how-to-store-achaar-chutney-and-ghee">Read our simple storage guide</Link></p></details>
          <details><summary>Dispatch & delivery</summary><p>{product.preparationTime}.</p><p>{product.shippingNotes}</p><p>Delivery costs {money(settings.shippingFee)} and is free on orders of {money(settings.freeShippingThreshold)} or more after discounts.</p></details>
          <details><summary>Made by & food licence</summary><p>{product.manufacturer}</p><p>{product.fssaiLicense}</p><p>Net quantity: {chosen?.netQuantity || variant}. Product code: {chosen?.sku || 'GKS'}.</p></details>
          <details><summary>Replacement & refund policy</summary><p>{product.returnPolicy}</p><p><Link className="text-link" to="/policies/refund">Read the full policy</Link></p></details>
        </div>
      </div>
    </div>
    {zoomed && <div className="image-lightbox" ref={lightboxRef} role="dialog" aria-modal="true" aria-label={`${product.title} enlarged photo`} onClick={() => setZoomed(false)}><button aria-label="Close enlarged photo"><X /></button><img src={activeImage} alt={`${product.title} enlarged`} onClick={event => event.stopPropagation()} /></div>}
    <ProductReviews product={product} />
    <RelatedProducts product={product} />
    <div className="pdp-sticky" aria-hidden={!inStock}>
      <div><b>{product.title}</b><span>{variant} · {money(currentPrice)}</span></div>
      <button className="button" disabled={!inStock} tabIndex={-1} onClick={() => add(product, variant)}>{inStock ? 'Add to bag' : 'Sold out'}</button>
    </div>
  </Layout>;
}
