import { Fragment, Suspense, lazy, useEffect, useLayoutEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  BadgePercent,
  BookOpen,
  CheckCircle2,
  Clock3,
  Eye,
  EyeOff,
  Gift,
  Heart,
  Leaf,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Wallet, MessageCircle } from 'lucide-react';
import { api } from './api';
import { cleanPhone } from './phone';
import { CustomSelect, Layout, ProductCard, Section, money, whatsappLink } from './components';
import { useStore } from './store';
import type { Product } from './types';
import CheckoutPage from './CheckoutPage';
import TrackOrderPage from './TrackOrderPage';
import ProductDetailPage from './ProductDetailPage';
import { SeoRouter } from './Seo';
import { safeSession } from './safeStorage';

// After a new release old chunks disappear. Reload once so the browser picks up the new build.
function lazyPage<T extends { default: React.ComponentType }>(load: () => Promise<T>) {
  return lazy(() => load().then(module => { safeSession.remove('gks-chunk-reload'); return module; }).catch((error: unknown) => {
    if (safeSession.get('gks-chunk-reload')) throw new Error('This page could not be loaded', { cause: error });
    safeSession.set('gks-chunk-reload', '1');
    // Where the browser refuses storage we cannot remember that we already reloaded, so do not reload at all (it would loop).
    if (safeSession.get('gks-chunk-reload') !== '1') throw new Error('This page could not be loaded', { cause: error });
    window.location.reload();
    return new Promise<T>(() => {});
  }));
}
const AdminPage = lazyPage(() => import('./AdminPage'));
const CustomerPortal = lazyPage(() => import('./CustomerPortal'));
const PageLoading = () => <Layout><div className="page-loading" role="status">Loading…</div></Layout>;

function useProducts(query = '') {
  const [data, setData] = useState<{ items: Product[]; total: number }>({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setFailed(false);
    // Sold-out products stay visible (marked, and listed last) so shoppers know they exist and will return.
    api<{ items: Product[]; total: number }>(`/products?limit=60${query}`, { signal: controller.signal })
      .then(result => { setData({ ...result, items: [...result.items.filter(item => item.available), ...result.items.filter(item => !item.available)] }); setLoading(false); })
      .catch(() => { if (!controller.signal.aborted) { setData({ items: [], total: 0 }); setFailed(true); setLoading(false); } });
    return () => controller.abort();
  }, [query, attempt]);
  return { ...data, loading, failed, retry: () => setAttempt(value => value + 1) };
}

function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return <div className="no-results" role="alert"><h2>We could not load the products</h2><p>This is usually a brief connection problem. Please check your internet and try again.</p><button type="button" className="button" onClick={onRetry}>Try again</button></div>;
}

const Grid = ({ items, loading }: { items: Product[]; loading?: boolean }) => <div className="product-grid">
  {loading ? Array.from({ length: 4 }).map((_, index) => <div className="skeleton" key={index} />) : items.map(product => <ProductCard product={product} key={product._id} />)}
</div>;

const categories = [
  { title: 'Achaar', hindi: 'अचार', note: '17 pickles · from ₹369', image: '/assets/photos/cat-achaar.webp', href: '/collections/achar' },
  { title: 'Chutneys', hindi: 'चटनी', note: '4 chutneys · from ₹449', image: '/assets/photos/cat-chutney.webp', href: '/collections/chutney' },
  { title: 'Ghee', hindi: 'घी', note: 'Cow and buffalo · from ₹1,149', image: '/assets/photos/cat-ghee.webp', href: '/collections/ghee' },
  { title: 'Ladoos & sweets', hindi: 'लड्डू और मिठाई', note: '15 sweets · from ₹449', image: '/assets/photos/cat-sweets.webp', href: '/collections/sweets' },
];

const collectionCopy: Record<string, { hindi: string; heading: string; intro: string }> = {
  Achaar: { hindi: 'अचार', heading: 'Achaar, made the slow way.', intro: 'Seventeen homemade pickles, from classic aam and nimbu to rare mungre and lasode. Each one is cured, matured and rested in small batches.' },
  Chutney: { hindi: 'चटनी', heading: 'Chutneys that finish the plate.', intro: 'Sweet mango launji, tangy amla and a proper imli-sonth for chaat. Cooked slowly in small pans, the way they are made at home.' },
  Ghee: { hindi: 'घी', heading: 'Ghee, simmered with patience.', intro: 'Cow ghee and buffalo ghee, cooked slowly in small batches for the aroma you notice the moment the lid opens.' },
  'Homemade Sweets': { hindi: 'लड्डू और मिठाई', heading: 'Ladoos and mithai, made to order.', intro: 'Besan, gond and atta ladoos, panjiri, barfi and gujiya. Roasted slowly in desi ghee and shaped by hand after you order.' },
};


const answerQuestions = [
  ['What is Ghar ke Swaad?', 'Ghar ke Swaad is a family-run Indian food brand making small-batch achaar, chutney, ghee, ladoos and traditional sweets using family recipes and patient preparation methods.'],
  ['What products does Ghar ke Swaad sell?', 'Our catalogue includes mango, lemon, chilli, amla, garlic and mixed vegetable achaar; mango, amla and imli-sonth chutneys; cow and buffalo ghee; handmade ladoos, panjiri, barfi and gujiya.'],
  ['Where does Ghar ke Swaad deliver?', 'We currently deliver only to eligible PIN codes across Chandigarh, Mohali, Panchkula and nearby Tricity areas. You can check a six-digit PIN code before checkout.'],
  ['Which payment method is available?', 'Cash on delivery is currently available. Your complete order total is shown before you place the order.'],
  ['How much does delivery cost?', 'Delivery costs ₹100 when your order is below ₹999 after discounts. It is free at ₹999 or more.'],
  ['How do automatic savings work?', 'Choose any two products for 10% off or any three or more products for 15% off. The saving is calculated automatically in your bag without a coupon code.'],
  ['Are the products vegetarian?', 'Our current catalogue is vegetarian. Each product page provides ingredients, allergen advice, storage guidance and shelf-life information. If the pack label says something different, follow the pack label.'],
  ['Are products made in small batches?', 'Yes. We prepare in small batches so we can stay close to ingredient quality, texture, spice balance and packing. Natural variation between honest batches may occur.'],
  ['How should products be stored?', 'Storage depends on the item. Follow the instructions on the product page and final pack, use a clean dry spoon where relevant, keep containers closed and respect the stated shelf life.'],
  ['Can a food order be returned?', 'Correctly delivered food cannot be returned for a change of mind after opening. Please report missing, incorrect, damaged, leaking, open, stale or unsafe items within 48 hours so we can review and resolve the issue.'],
  ['How can I get order support?', 'Check any order on the Track your order page. Logged-in customers can also open an order-linked support request from their account. You can also email hello@gharkeswaad.in or call +91-9971405181 from Monday to Saturday, 10 AM to 6 PM.'],
  ['Who makes Ghar ke Swaad products?', 'The brand is built around family recipes and food prepared with the standards our founders would use for their own table. Food licence details are printed on the pack.'],
  ['How do I track my order?', 'Open Track your order from the bottom of any page, then enter your order number and the mobile number you gave at checkout. No account is needed. If you have an account, every order and its status is also under My orders.'],
  ['Can I change or cancel my order?', 'Yes, until we start preparing it. Cancel a placed or confirmed order from My orders in your account, or call us with the order number. Once preparation has begun the order cannot be cancelled, because the food is made for you.'],
  ['How long does delivery take?', 'Food is prepared after you order, usually within 1 to 3 working days, and most parcels reach Chandigarh, Mohali and Panchkula within 3 to 7 working days of ordering. The PIN code check shows the estimate for your area.'],
  ['Do I need an account to order?', 'No. You can check out as a guest with your name, phone number and address. An account simply saves your addresses and favourites and keeps your order history in one place.'],
  ['Can I ask for a small change, like less sugar or no bill in a gift?', 'Yes. At checkout there is a box called Note for our kitchen. Write your request there in a line or two, for example less sweet, less oil, or a gift with no bill inside. Food is made after you order, so we will do our best, and we will call you before preparing the order if something is not possible.'],
] as const;

const answerGroups = [
  { id: 'delivery-payment', title: 'Delivery and payment', items: [2, 14, 3, 4, 5] },
  { id: 'food-storage', title: 'Food, ingredients and storage', items: [6, 7, 8] },
  { id: 'orders-support', title: 'Orders, returns and support', items: [15, 16, 12, 13, 9, 10] },
  { id: 'about-us', title: 'About Ghar ke Swaad', items: [0, 1, 11] },
] as const;

function Home() {
  const { items, loading, failed, retry } = useProducts();
  const { settings } = useStore();
  const best = items.filter(item => item.available && item.collections.includes('best-seller')).slice(0, 4);
  const recommended = items.filter(item => item.available && item.collections.includes('family-recommendation')).slice(0, 4);
  const eyebrow = settings.heroEyebrow === 'Nani ke haathon se bane' ? 'घर की खुशबू · बचपन का स्वाद' : settings.heroEyebrow;
  const title = settings.heroTitle === 'ACHAR · LADOO · MASALE' ? 'The taste you remember. Ab har table par.' : settings.heroTitle;
  const subtitle = settings.heroSubtitle === 'Shuddh swaad wala · bina koi milawat ke' ? 'Small-batch achaar, chutney, ghee aur ladoos. Family recipes se, dil se banaye. Bas dabba kholo, aur ghar thoda paas aa jaaye.' : settings.heroSubtitle;
  if (!settings.storeEnabled) return <Layout><div className="maintenance"><Leaf /><h1>Ghar ke Swaad is simmering something special</h1><p>{settings.maintenanceMessage}</p><p className="maintenance-sub">We are not taking new orders for the moment. Orders already placed are safe and will be delivered.</p><div className="maintenance-actions"><Link className="button" to="/track-order">Track an order</Link><Link className="button ghost" to="/shop">See the pantry</Link></div><p className="maintenance-help">Need us? Call {settings.supportPhone || '+91-9971405181'} or write to {settings.supportEmail || 'hello@gharkeswaad.in'}.</p></div></Layout>;
  return <Layout>
    <section className="hero">
      <img className="hero-photo" src="/assets/photos/hero.webp" srcSet="/assets/photos/hero-960.webp 960w, /assets/photos/hero.webp 1920w" sizes="100vw" width={1920} height={1080} fetchPriority="high" alt="A jar of homemade mango achaar with ladoos, chutney, ghee, raw mangoes and lemons on a kitchen table" />
      <div className="hero-overlay" />
      <div className="hero-copy">
        <small className="hero-eyebrow">{eyebrow}</small>
        <h1>{title}</h1>
        <p>{subtitle}</p>
        <div className="hero-actions"><Link className="button" to="/shop">Bring home the swaad</Link><Link className="button ghost" to="/about">Meet the family</Link></div>
        <div className="hero-proof"><span><Leaf />Made at home in small batches</span><span><Wallet />Cash on delivery</span><span><Truck />Chandigarh Tricity delivery</span></div>
      </div>
    </section>

    <section className="experience-strip" aria-label="Why order from Ghar ke Swaad">
      <div><Leaf /><span><b>Made at home</b>Small batches, family recipes</span></div>
      <div><BadgePercent /><span><b>Buy 2, save {settings.discountTwo}%</b>Buy 3 or more, save {settings.discountThree}%</span></div>
      <div><Truck /><span><b>Free delivery from {money(settings.freeShippingThreshold)}</b>Across Chandigarh Tricity</span></div>
      <div><Wallet /><span><b>Pay on delivery</b>No advance payment needed</span></div>
    </section>

    <section className="category-section">
      <div className="category-intro"><small>SHOP BY CATEGORY</small><h2>What feels like home today?</h2><p>Four shelves from one family kitchen. Pick a category to see everything in it.</p></div>
      <div className="category-grid">{categories.map(category => <Link to={category.href} key={category.title} className="category-card"><img src={category.image} srcSet={`${category.image.replace('.webp', '-480.webp')} 480w, ${category.image} 900w`} sizes="(max-width: 760px) 80vw, 25vw" alt="" loading="lazy" width={900} height={1125} /><span><em lang="hi">{category.hindi}</em><b>{category.title}</b><small>{category.note}</small><i>Shop {category.title.toLowerCase()}</i></span></Link>)}</div>
    </section>

    <Section eyebrow="BEST SELLERS" title="The jars and boxes people return for" intro="Start here if this is your first order. These are the recipes our family gets asked for most." action="/shop?collection=best-seller" actionLabel="See all best sellers">
      {failed ? <LoadFailed onRetry={retry} /> : <Grid items={best.length ? best : items.slice(0, 4)} loading={loading} />}
    </Section>

    <section className="how-section" aria-labelledby="how-heading">
      <header><small>HOW IT IS MADE</small><h2 id="how-heading">Slow food, made the way it is at home</h2><p>No factory line and no shortcuts. Every order goes through the same four steps our family has always followed.</p></header>
      <div className="how-photos"><img src="/assets/photos/making-achaar-640.webp" width={640} height={427} loading="lazy" alt="Raw mango drying on cloth beside pickling spices" /><img src="/assets/photos/making-ladoo-640.webp" width={640} height={427} loading="lazy" alt="Besan roasting in ghee in an iron kadhai" /><img src="/assets/photos/packing-640.webp" width={640} height={427} loading="lazy" alt="Jars and boxes being packed for delivery" /></div><ol className="how-steps">
        <li><h3>Chosen by hand</h3><p>Mangoes, lemons, chillies and grains are picked in season and sorted one by one.</p></li>
        <li><h3>Cooked in small batches</h3><p>Spices are ground fresh, flour is roasted slowly in desi ghee and nothing is hurried.</p></li>
        <li><h3>Given time</h3><p>Achaar rests until the masala settles. Ladoos and mithai are made fresh after you order.</p></li>
        <li><h3>Packed with care</h3><p>Sealed, leak-protected and sent to your door in Chandigarh, Mohali or Panchkula.</p></li>
      </ol>
    </section>

    <section className="editorial-band">
      <div className="editorial-photo"><img src="/assets/photos/home-table.webp" srcSet="/assets/photos/home-table-720.webp 720w, /assets/photos/home-table.webp 1254w" sizes="(max-width: 760px) 100vw, 50vw" width={1254} height={1254} loading="lazy" alt="Our dining table at home: besan ladoos on a steel plate, an open jar of mango achaar, a bowl of ghee and two cups of chai" /><span>Our table · Our recipes</span></div>
      <div className="editorial-copy"><small>WHY GHAR KE SWAAD EXISTS</small><h2>{!settings.storyTitle || settings.storyTitle.startsWith('Legacy in a Jar') ? 'Food is how our family remembers, and how we stay close.' : settings.storyTitle}</h2><p>{settings.storyBody}</p><blockquote>“Before it was a brand, it was a jar passed across our own dining table.”</blockquote><Link to="/about" className="text-link">Read our story</Link></div>
    </section>

    <section className="offer-story">
      <div className="offer-copy"><small>THODA APNE LIYE · THODA SABKE LIYE</small><h2>Bring more swaad to the table.</h2><p>Pick any two favourites and save {settings.discountTwo}%. Add one more and save {settings.discountThree}%. No coupon, no calculation. The better price appears automatically in your bag.</p><div className="offer-actions"><Link className="button light" to="/shop">Choose your favourites</Link><span>Mix achaar, ghee, chutney and mithai</span></div></div>
      <div className="offer-builder" aria-label="Automatic bundle savings">
        <div className="offer-photos"><figure><img src="/assets/products/cards/aam-ka-achaar-480.webp" loading="lazy" decoding="async" width={480} height={552} alt="Aam ka achaar"/></figure><figure><img src="/assets/products/cards/atta-dry-fruit-ladoo-480.webp" loading="lazy" decoding="async" width={480} height={552} alt="Atta dry fruit ladoo"/></figure><figure><img src="/assets/products/cards/aam-meethi-chutney-480.webp" loading="lazy" decoding="async" width={480} height={552} alt="Aam ki meethi chutney"/></figure></div>
        <div className="offer-savings"><span className="offer-savings-label">Your bag gets better as you add favourites</span><div className="offer-savings-track"><article><i>2</i><span><small>favourites</small><b>{settings.discountTwo}% off</b></span></article><article className="best"><i>3+</i><span><small>favourites</small><b>{settings.discountThree}% off</b></span></article></div></div>
        <p><ShieldCheck/> No code needed · applied in your bag</p>
      </div>
    </section>

    {!failed && <Section eyebrow="FAMILY PICKS" title="A few things we would serve first" intro="The sweet pickles and festive mithai our own family reaches for." action="/shop?collection=family-recommendation" actionLabel="See all family picks">
      <Grid items={recommended.length ? recommended : items.slice(4, 8)} loading={loading} />
    </Section>}

    <Testimonials />
    <OrderingBand />
    <JournalPreview />
    <Faq />
  </Layout>;
}

function Testimonials() {
  const reviews = [
    ['Mona', 'It is very tasty and spicy too. Love this!'],
    ['Vamika Choudhary', 'The aam ka achaar was mind blowing, ekdum bachpan wala taste.'],
    ['Amita Kapoor', 'Just like the homemade pickles I remember from childhood.'],
    ['Swati Arora', 'The ladoos feel like they are made with so much love.'],
  ];
  return <section className="testimonials">
    <div className="testimonials-heading"><small>WHAT CUSTOMERS SAY</small><h2>“Ekdum ghar jaisa.”</h2><p><Star fill="currentColor" /> Words from people who have ordered from us</p></div>
    <div className="testimonial-grid">{reviews.map((review, index) => <article className={index === 1 ? 'featured' : ''} key={review[0]}><span className="testimonial-mark" aria-hidden="true">“</span><p>{review[1]}</p><b>{review[0]}</b><small>Ghar ke Swaad customer</small></article>)}</div>
  </section>;
}

function OrderingBand() {
  const { settings } = useStore();
  return <section className="promise-band" aria-labelledby="ordering-heading">
    <div><small>ORDERING IS SIMPLE</small><h2 id="ordering-heading">From our kitchen to your door in three steps</h2><p>We currently deliver to Chandigarh, Mohali, Panchkula and nearby Tricity PIN codes. Check your PIN code from the top of any page before you order.</p><Link className="button" to="/shop">Start your order</Link></div>
    <ul>
      <li><PackageCheck aria-hidden="true" /><div><b>1. Fill your bag</b><span>Mix achaar, chutney, ghee and sweets. Savings are applied automatically.</span></div></li>
      <li><Wallet aria-hidden="true" /><div><b>2. Choose cash on delivery</b><span>No card and no advance. Delivery is {money(settings.shippingFee)}, free from {money(settings.freeShippingThreshold)}.</span></div></li>
      <li><Truck aria-hidden="true" /><div><b>3. We pack and deliver</b><span>Usually at your door within {settings.deliveryEstimateMinDays} to {settings.deliveryEstimateMaxDays} working days.</span></div></li>
    </ul>
  </section>;
}

function JournalPreview() {
  // Same titles as the articles themselves, so the link says what the page delivers.
  const entries = ['why-homemade-achaar-tastes-different', 'which-achaar-goes-with-which-meal', 'how-to-store-achaar-chutney-and-ghee']
    .map(slug => journalPosts.find(post => post.slug === slug))
    .filter((post): post is (typeof journalPosts)[number] => Boolean(post))
    .map(post => ({ slug: post.slug, title: post.title, image: post.image.replace('.webp', '-640.webp'), tag: post.category }));
  return <section className="journal-preview"><div className="journal-heading"><div><small>THE GHAR KE SWAAD JOURNAL</small><h2>Stories with something simmering underneath</h2></div><Link to="/blogs">Read the journal</Link></div><div>{entries.map(entry => <Link to={`/blogs/${entry.slug}`} key={entry.title}><img src={entry.image} alt="" loading="lazy" /><small>{entry.tag}</small><h3>{entry.title}</h3><span>Read story</span></Link>)}</div></section>;
}

function Faq() {
  return <section className="faq-section"><div className="faq-heading"><small>GOOD TO KNOW</small><h2>Before your first bite</h2><p>Everything we would want to know before ordering food for our own family.</p><Link className="text-link" to="/answers">See every answer</Link></div><div className="faq">{answerQuestions.slice(1,6).map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>;
}

function Answers() {
  return <Layout><section className="answers-page"><header><nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><span aria-current="page">Help</span></nav><small>STRAIGHT FROM OUR RASOI</small><h1>Clear answers, before you order.</h1><p>Products, ingredients, delivery, payment and care guidance, in plain language. If you need help with a particular order, our family is only a message away.</p><div><Link className="button" to="/shop">Explore the pantry</Link><Link className="button ghost" to="/contact">Talk to us</Link></div></header><nav className="answers-jump" aria-label="Help topics">{answerGroups.map(group=><a key={group.id} href={`#${group.id}`}>{group.title}</a>)}</nav><div className="answers-list">{answerGroups.map(group=><section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`}><h2 className="answers-group-title" id={`${group.id}-title`}>{group.title}</h2>{group.items.map((index,position)=>{const [question,answer]=answerQuestions[index];return <article key={question}><span aria-hidden="true">{String(position+1).padStart(2,'0')}</span><div><h3>{question}</h3><p>{answer}</p></div></article>;})}</section>)}</div><aside><div><small>STILL WONDERING?</small><h2>Ask us like you would ask family.</h2><p>Tell us the product, ingredient, allergy or order detail you need help with. We will answer honestly.</p></div><Link className="button light" to="/contact">Contact the kitchen</Link></aside></section></Layout>;
}

function Shop({fixedCategory}:{fixedCategory?:string}={}) {
  const [params] = useSearchParams();
  const query = useMemo(() => {
    const next = new URLSearchParams();
    for (const key of ['q', 'category', 'collection', 'flavor', 'sort', 'minPrice', 'maxPrice', 'size', 'available']) { const value = key==='category'&&fixedCategory?fixedCategory:params.get(key); if (value) next.set(key, value); }
    return next.toString() ? `&${next}` : '';
  }, [params,fixedCategory]);
  const { items, total, loading, failed, retry } = useProducts(query);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const sort = (value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set('sort', value); else next.delete('sort');
    navigate(`${pathname}?${next}`);
  };
  const setFilter=(key:string,value:string)=>{const next=new URLSearchParams(params);value?next.set(key,value):next.delete(key);if(key==='price'){next.delete('price');next.delete('minPrice');next.delete('maxPrice');if(value==='under-500')next.set('maxPrice','499.99');if(value==='500-749'){next.set('minPrice','500');next.set('maxPrice','749.99')}if(value==='750-plus')next.set('minPrice','750')}navigate(`${pathname}?${next}`)};
  const priceFilter=params.get('maxPrice')==='499.99'?'under-500':params.get('minPrice')==='500'?'500-749':params.get('minPrice')==='750'?'750-plus':'';
  const active = fixedCategory || params.get('category') || params.get('flavor') || '';
  const appliedFilters=[
    params.get('q')&&{key:'q',label:`Search: ${params.get('q')}`},
    params.get('category')&&{key:'category',label:params.get('category')!},
    params.get('collection')&&{key:'collection',label:params.get('collection')!.replaceAll('-',' ')},
    params.get('flavor')&&{key:'flavor',label:params.get('flavor')!},
    priceFilter&&{key:'price',label:priceFilter==='under-500'?'Under ₹500':priceFilter==='500-749'?'₹500 to ₹749':'₹750 and above'},
    params.get('size')&&{key:'size',label:params.get('size')!},
    params.get('available')==='true'&&{key:'available',label:'Available now'},
  ].filter(Boolean) as {key:string;label:string}[];
  const clearFilter=(key:string)=>key==='price'?setFilter('price',''):setFilter(key,'');
  const copy=fixedCategory?collectionCopy[fixedCategory]:undefined;
  const pageHeading=params.get('q')?`Results for “${params.get('q')}”`:copy?copy.heading:fixedCategory?`${fixedCategory} made the Ghar ke Swaad way.`:'Choose what the table is missing.';
  const pageIntro=params.get('q')?`${total} ${total===1?'product matches':'products match'} your search.`:copy?copy.intro:fixedCategory?`Explore our small-batch ${fixedCategory.toLowerCase()}, made with family recipes and carefully chosen ingredients.`:`${total||38} homemade achaar, chutneys, ghee and sweets. Buy any 2 and save 10%, or 3 or more and save 15%.`;
  return <Layout>
    <section className="page-head shop-head"><div>{fixedCategory&&<nav className="breadcrumbs light" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><span aria-current="page">{fixedCategory}</span></nav>}<small>THE GHAR KE SWAAD PANTRY</small>{copy&&!params.get('q')&&<span className="shop-hindi" lang="hi">{copy.hindi}</span>}<h1>{pageHeading}</h1><p>{pageIntro}</p></div></section>
    <nav className="collection-chips" aria-label="Shop collections"><Link className={!active ? 'active' : ''} to="/shop">Everything</Link>{[['Achaar','achar'],['Chutney','chutney'],['Ghee','ghee'],['Homemade Sweets','sweets']].map(([value,slug]) => <Link className={active === value ? 'active' : ''} key={value} to={`/collections/${slug}`}>{value}</Link>)}</nav>
    <div className="shop-layout"><aside><h2 className="sr-only">Filter products</h2><small>BROWSE</small><h3>Collections</h3>{['Achaar', 'Chutney', 'Ghee', 'Homemade Sweets'].map(value => <Link className={active === value ? 'active' : ''} key={value} to={`/shop?category=${encodeURIComponent(value)}`}>{value}</Link>)}<h3>Taste</h3>{[['Chatpata','Chatpata (tangy)'],['Spicy','Teekha (spicy)'],['Sweet','Meetha (sweet)']].map(([value,label]) => <Link className={active === value ? 'active' : ''} key={value} to={`/shop?flavor=${value}`}>{label}</Link>)}<h3>Price</h3><CustomSelect label="Filter by price" value={priceFilter} onChange={value=>setFilter('price',value)} options={[{value:'',label:'Any price'},{value:'under-500',label:'Under ₹500'},{value:'500-749',label:'₹500 to ₹749'},{value:'750-plus',label:'₹750 and above'}]}/><h3>Pack size</h3><CustomSelect label="Filter by pack size" value={params.get('size')||''} onChange={value=>setFilter('size',value)} options={[{value:'',label:'Any size'},{value:'250 g',label:'250 g'},{value:'400 g',label:'400 g'},{value:'500 g',label:'500 g'},{value:'500 ml',label:'500 ml'},{value:'800 g',label:'800 g'},{value:'1 kg',label:'1 kg'},{value:'1 L',label:'1 L'}]}/><label className="availability-filter"><input type="checkbox" checked={params.get('available')==='true'} onChange={e=>setFilter('available',e.target.checked?'true':'')}/> Available now</label></aside><section className="catalog"><h2 className="sr-only">Products</h2><div className="mobile-shop-filters"><CustomSelect label="Mobile price filter" value={priceFilter} onChange={value=>setFilter('price',value)} options={[{value:'',label:'Any price'},{value:'under-500',label:'Under ₹500'},{value:'500-749',label:'₹500 to ₹749'},{value:'750-plus',label:'₹750 and above'}]}/><CustomSelect label="Mobile pack size filter" value={params.get('size')||''} onChange={value=>setFilter('size',value)} options={[{value:'',label:'Any size'},{value:'250 g',label:'250 g'},{value:'400 g',label:'400 g'},{value:'500 g',label:'500 g'},{value:'500 ml',label:'500 ml'},{value:'800 g',label:'800 g'},{value:'1 kg',label:'1 kg'},{value:'1 L',label:'1 L'}]}/></div>{appliedFilters.length>0&&<div className="applied-filters" aria-label="Applied filters">{appliedFilters.map(filter=><button aria-label={`Remove ${filter.label} filter`} key={filter.key} onClick={()=>clearFilter(filter.key)}>{filter.label}<span aria-hidden="true">×</span></button>)}<Link to="/shop">Clear all</Link></div>}<div className="catalog-top"><div aria-live="polite">{loading?<span>Loading products…</span>:failed?<span>Products unavailable</span>:<><b>{total}</b><span> {total===1?'product':'products'}</span></>}</div><CustomSelect className="sort-select" label="Sort products" value={params.get('sort') || ''} onChange={sort} options={[{ value: '', label: 'Featured first' }, { value: 'newest', label: 'Newest first' }, { value: 'popular', label: 'Most popular' }, { value: 'price-asc', label: 'Price, low to high' }, { value: 'price-desc', label: 'Price, high to low' }, { value: 'title', label: 'Alphabetically' }]} /></div>{failed?<LoadFailed onRetry={retry}/>:!loading&&!items.length?<div className="no-results"><h2>Nothing matches yet</h2><p>Try a shorter search such as “achaar” or “ladoo”, or remove a filter.</p><Link className="button ghost" to="/shop">See everything</Link></div>:<Grid items={items} loading={loading}/>}<div className="shop-help"><div><h2>Not sure what to pick?</h2><p>Tell us what you like to eat and we will suggest a jar or a box. We reply within one working day.</p></div><Link className="button ghost" to="/contact">Ask the family</Link></div></section></div>
  </Layout>;
}

function Collection() {
  const { kind } = useParams();
  const map: Record<string, string> = { achar: 'Achaar', achaar: 'Achaar', sweets: 'Homemade Sweets', chutney: 'Chutney', ghee: 'Ghee' };
  const category=map[kind||''];
  return category?<Shop fixedCategory={category}/>:<NotFound/>;
}

function ProductPage() { return <ProductDetailPage />; }

function Login() {
  const { login, verifyMfa, register, user } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  // Google sign-in sends people back here with a reason when it could not finish.
  const [error, setError] = useState(() => {
    const reason = new URLSearchParams(window.location.search).get('error');
    if (reason === 'staff-password') return 'Staff accounts with two-step login must use their email, password and authenticator code.';
    if (reason === 'oauth') return 'Google sign-in did not finish. Please try again, or use your email and password.';
    return '';
  });
  const [google, setGoogle] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [mfaToken, setMfaToken] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const navigate = useNavigate();
  useEffect(() => {
    const controller = new AbortController();
    // If this check fails the page still works: the Google button simply stays hidden.
    api<{ googleOAuthEnabled: boolean }>('/config', { signal: controller.signal }).then(config => setGoogle(config.googleOAuthEnabled)).catch(() => { if (!controller.signal.aborted) setGoogle(false); });
    return () => controller.abort();
  }, []);
  // After logging in, go back to where the person came from (for example a review form), but only to a page of this site.
  const requested = new URLSearchParams(window.location.search).get('next') ?? '';
  const next = /^\/(?![\/\\])/.test(requested) ? requested : '';
  if (user) return <Navigate replace to={next || (['admin','superadmin'].includes(user.role) ? '/admin' : '/account')} />;
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError('');
    try { if(mfaToken){await verifyMfa(mfaToken,mfaCode)}else if(mode==='login'){const challenge=await login(form.email,form.password);if(challenge){setMfaToken(challenge);return}}else await register(form.name,form.email,form.password); }
    catch (requestError) { setError((requestError as Error).message); }
  };
  return <Layout><section className="auth-shell">
    <div className="auth-visual"><img src="/assets/photos/thali.webp" width={1200} height={800} alt="An everyday home lunch thali with dal, roti, achaar and a ladoo" /><div><small>YOUR PLACE AT OUR TABLE</small><h2>Good food feels even better when it remembers you.</h2><p>Save favourites, track orders and make every return to Ghar ke Swaad a little easier.</p></div></div>
    <div className="auth-card"><img src="/assets/ghar-ke-swaad-logo-520.webp" alt="Ghar ke Swaad" /><small>{mfaToken?'STAFF VERIFICATION':mode === 'login' ? 'WELCOME BACK' : 'JOIN THE FAMILY'}</small><h1>{mfaToken?'Enter your secure code.':mode === 'login' ? 'Come back to the table.' : 'Make yourself at home.'}</h1><p>{mfaToken?'Open your authenticator app and enter the current six-digit code.':mode === 'login' ? 'Log in to see your orders, favourites and delivery details.' : 'Create your account for a more personal Ghar ke Swaad experience.'}</p><form onSubmit={submit}>{mfaToken?<label>Authenticator code<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" title="Enter the 6-digit code" maxLength={6} required autoFocus value={mfaCode} onChange={event=>setMfaCode(event.target.value.replace(/\D/g,'').slice(0,6))}/></label>:<>{mode === 'register' && <label>Full name<input autoComplete="name" required value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} /></label>}<label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} /></label><label>Password<span className="password-control"><input aria-label="Password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'register' ? 10 : 8} pattern={mode === 'register' ? '(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{10,}' : undefined} title={mode === 'register' ? 'At least 10 characters with an uppercase letter, a lowercase letter and a number' : undefined} aria-describedby={mode === 'register' ? 'password-rule' : undefined} value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff /> : <Eye />}</button></span>{mode === 'register' && <span className="field-hint" id="password-rule">At least 10 characters, with an uppercase letter, a lowercase letter and a number.</span>}</label>{mode === 'login' && <Link className="forgot-link" to="/forgot-password">Forgot your password?</Link>}</>}{error && <div className="error" role="alert">{error}</div>}<button className="button full">{mfaToken?'Verify and continue':mode === 'login' ? 'Log in to Ghar ke Swaad' : 'Create my account'}</button></form>{!mfaToken&&google && <a className="button google" href="/api/auth/google">Continue with Google</a>}{mfaToken?<button className="link-button auth-switch" onClick={()=>{setMfaToken('');setMfaCode('');setError('')}}>Use a different account</button>:<button className="link-button auth-switch" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'New to Ghar ke Swaad? Create an account' : 'Already part of the family? Log in'}</button>}<div className="auth-reassurance"><ShieldCheck />Your account details stay private and protected.</div></div>
  </section></Layout>;
}

function PasswordRecovery() {
  const [params] = useSearchParams();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState(params.get('token') || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const requestReset = async (event: FormEvent) => { event.preventDefault(); setError(''); try { const result = await api<{message:string;resetToken?:string}>('/auth/forgot-password',{method:'POST',body:JSON.stringify({email})}); setMessage(result.message); if (result.resetToken) setToken(result.resetToken); } catch (requestError) { setError((requestError as Error).message); } };
  const resetPassword = async (event: FormEvent) => { event.preventDefault(); setError(''); try { const result=await api<{message:string}>('/auth/reset-password',{method:'POST',body:JSON.stringify({token,newPassword:password})}); setMessage(result.message); setPassword(''); setToken(''); setDone(true); } catch (requestError) { setError((requestError as Error).message); } };
  return <Layout><section className="auth-shell password-recovery"><div className="auth-visual"><img src="/assets/products/cards/atta-dry-fruit-ladoo.webp" alt="Fresh handmade atta dry fruit ladoos" /><div><small>WELCOME BACK</small><h2>A forgotten password should never keep you from the table.</h2><p>Use a secure, single-use reset link to return to your account.</p></div></div><div className="auth-card"><img src="/assets/ghar-ke-swaad-logo-520.webp" alt="Ghar ke Swaad" /><small>ACCOUNT RECOVERY</small><h1>{done ? 'Your password is updated.' : token ? 'Choose a new password.' : 'Let us help you back in.'}</h1><p>{done ? 'You can now log in with your new password.' : token ? 'Use at least 10 characters with uppercase, lowercase and a number.' : 'Enter your account email. If it matches an account, we will email you a reset link.'}</p>{done ? <Link className="button full" to="/login">Log in</Link> : token ? <form onSubmit={resetPassword}><label>New password<span className="password-control"><input aria-label="New password" type={showPassword?'text':'password'} required minLength={10} autoComplete="new-password" value={password} onChange={event=>setPassword(event.target.value)} /><button type="button" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(value=>!value)}>{showPassword?<EyeOff/>:<Eye/>}</button></span></label><button className="button full">Update password</button><button type="button" className="forgot-link" onClick={()=>{setToken('');setError('');setMessage('')}}>Link expired? Request a new one</button></form> : <form onSubmit={requestReset}><label>Email address<input type="email" required autoComplete="email" value={email} onChange={event=>setEmail(event.target.value)} /></label><button className="button full">Send reset link</button></form>}{message&&!done&&<div className="success" role="status">{message}</div>}{error&&<div className="error" role="alert">{error}</div>}{!done&&<Link className="forgot-link back-login" to="/login">Back to login</Link>}</div></section></Layout>;
}

function VerifyEmail() {
  const { reloadUser } = useStore();
  const [params]=useSearchParams();const token=params.get('token')||'';
  const [state,setState]=useState<'checking'|'done'|'failed'|'missing'>(token?'checking':'missing');
  useEffect(()=>{
    if(!token)return;
    let current=true;
    // A link can be opened twice (a second tap, or a mail app previewing it). Once it has worked, a later failure must not undo the good news.
    api<{message:string}>('/auth/verify-email',{method:'POST',body:JSON.stringify({token})}).then(()=>{if(current)setState('done');/* The account page reads the verified flag from the store, so refresh it. */void reloadUser().catch(()=>{/* Not logged in on this device: nothing to refresh. */})}).catch(()=>{if(current)setState(previous=>previous==='done'?previous:'failed')});
    return()=>{current=false};
  },[token]);
  const heading={checking:'Confirming your email…',done:'You are verified.',failed:'This link did not work.',missing:'This link is incomplete.'}[state];
  const detail={checking:'One moment, please.',done:'Thank you. Your email is confirmed.',failed:'The link has expired or was already used. If you have already confirmed your email, just log in. If not, log in and ask for a new link from your account page.',missing:'Please open the full link from the email we sent you.'}[state];
  return <Layout><section className="verification-page"><div className="verification-card">{state==='done'?<CheckCircle2/>:<Mail/>}<small>EMAIL VERIFICATION</small><h1>{heading}</h1><p role="status">{detail}</p>{state!=='checking'&&<Link className="button" to={state==='done'?'/account':'/login'}>{state==='done'?'Open my account':'Back to login'}</Link>}</div></section></Layout>;
}

function Checkout() { return <CheckoutPage />; }

function About() {
  return <Layout><div className="about-page">
    <section className="about-hero"><img src="/assets/photos/home-kitchen.webp" srcSet="/assets/photos/home-kitchen-720.webp 720w, /assets/photos/home-kitchen.webp 1254w" sizes="(max-width: 800px) 100vw, 54vw" width={1254} height={1254} alt="Our home kitchen counter: a ceramic achaar jar tied with muslin, two jars of mango achaar, a steel dabba of ladoos and the masala dabba by the window" /><div><small>OUR STORY</small><h1>Some recipes feed you.<br /><em>Some bring you home.</em></h1><p>Ghar ke Swaad was born from the quiet magic of a family kitchen, the place where love was never announced, only served. It is our attempt to carry that feeling from our table to yours.</p><Link className="button" to="/shop">Taste our story</Link></div></section>
    <section className="about-letter"><small>A NOTE FROM OUR FAMILY</small><blockquote>“Before Ghar ke Swaad was a name, it was the sound of a jar opening at the dining table, the fragrance of ghee warming on a winter morning, and someone insisting you take one more ladoo.”</blockquote><p>Those small moments became our inheritance. Recipes were rarely written down exactly. They lived in a handful of spices, the colour of roasted flour and the confidence to know when a batch needed another day in the sun.</p><p>As our family grew and moved, these foods kept finding their way between homes. A jar travelled after a visit. A box of ladoos arrived before winter. A call began with “Did the parcel reach?” and ended only after everyone had tasted it.</p><p>We created Ghar ke Swaad so the food that raised us could travel beyond our own table, without losing the patience, honesty and human touch that made it unforgettable. This is not nostalgia packaged for display. It is living family food, made to become part of your everyday meals and celebrations.</p></section>
    <section className="about-mosaic"><div className="about-mosaic-copy"><small>MADE SLOWLY · SHARED GENEROUSLY</small><h2>Food that remembers where it came from</h2><p>Our achaar rests until the spices find their balance. Our chutneys are cooked slowly. Our ladoos are shaped in small batches. We choose ingredients the way families always have: with care, instinct and respect for the season.</p><p>Small batches let us stay close to the food. We can notice the fragrance of a spice, the texture of a mango and the exact moment flour is roasted enough. It also means natural variation remains visible. A batch can carry the character of its ingredients without being forced into factory sameness.</p><p>Every recipe must pass a simple test before it leaves our kitchen: would we serve this proudly to our own family? If the answer is not an immediate yes, it is not ready for yours.</p><div className="about-values"><span><Heart /><b>Family recipes</b><small>Passed down, not manufactured</small></span><span><Clock3 /><b>Patient methods</b><small>Time is part of the recipe</small></span><span><Leaf /><b>Honest ingredients</b><small>Chosen for flavour and integrity</small></span></div></div><div className="about-photo-stack"><img src="/assets/products/cards/aam-ka-achaar.webp" loading="lazy" decoding="async" alt="Ghar ke Swaad mango achaar served in a bowl" /><img src="/assets/products/cards/atta-dry-fruit-ladoo.webp" loading="lazy" decoding="async" alt="Fresh handmade Ghar ke Swaad ladoos ready to share" /></div></section>
    <section className="about-memory"><img src="/assets/products/cards/cow-ghee.webp" alt="Traditionally prepared cow ghee in a warm Indian kitchen" /><div><small>WHY WE DO THIS</small><h2>Because taste can hold a memory</h2><p>A spoonful of achaar can take you back to a summer terrace. A ladoo can sound like wedding laughter. Warm ghee can feel like a winter morning at home.</p><p>We know food cannot recreate every detail of the past. But it can recover a feeling: being expected at the table, being given the best piece and being told to eat before the food gets cold.</p><p>That is why our work is not finished when a product tastes good. It must also feel generous, familiar and worthy of sharing. The packing should protect it, the description should tell the truth, and the first bite should make the distance from home feel a little smaller.</p><p>We are not trying to reinvent those memories. We are protecting them, then packing them with enough care to reach your home.</p></div></section>
    <section className="about-promise"><img src="/assets/ghar-ke-swaad-logo-520.webp" alt="Ghar ke Swaad" /><small>OUR PROMISE</small><h2>From our rasoi to yours,<br />with nothing missing but the distance.</h2><p>Open a jar. Pass the plate. Call everyone to the table.</p><Link className="button" to="/shop">Bring Ghar ke Swaad home</Link></section>
  </div></Layout>;
}

function Contact() {
  const { settings } = useStore();
  const [form,setForm]=useState({name:'',email:'',phone:'',category:'ingredient',message:'',website:''});const[sending,setSending]=useState(false);const[result,setResult]=useState('');const[error,setError]=useState('');
  const submit=async(event:FormEvent)=>{event.preventDefault();setSending(true);setError('');setResult('');try{const response=await api<{message:string;ticketNumber:string}>('/support-requests',{method:'POST',body:JSON.stringify(form)});setResult(`${response.message} Your reference is ${response.ticketNumber}.`);setForm({name:'',email:'',phone:'',category:'ingredient',message:'',website:''})}catch(requestError){setError((requestError as Error).message)}finally{setSending(false)}};
  return <Layout><section className="contact-page"><div className="contact-intro"><small>WE ARE REAL PEOPLE</small><h1>Let’s sort it out over a conversation.</h1><p>Questions about an order, an ingredient or what to gift? Our team is close to the kitchen and happy to help.</p><div className="contact-photo"><img src="/assets/products/cards/homemade-gujiya.webp" alt="Fresh Ghar ke Swaad gujiya on a family table" /><span>Made in Ghaziabad · serving Chandigarh Tricity</span></div></div><div className="contact-cards"><a href={`tel:${settings.supportPhone.replace(/\s/g, '')}`}><Phone /><small>CALL US</small><h2>{settings.supportPhone}</h2><p>Monday–Saturday · 10 AM–6 PM</p></a>{whatsappLink(settings.whatsappNumber) && <a href={whatsappLink(settings.whatsappNumber)} target="_blank" rel="noopener noreferrer"><MessageCircle /><small>WHATSAPP</small><h2>Chat with us</h2><p>The quickest way to ask about an order or a product.</p></a>}<a href={`mailto:${settings.supportEmail}`}><Mail /><small>WRITE TO US</small><h2>{settings.supportEmail}</h2><p>We usually reply within one working day.</p></a><div><MapPin /><small>DELIVERY AREA</small><h2>Chandigarh Tricity</h2><p>We currently serve Chandigarh, Mohali, Panchkula and nearby Tricity PIN codes.</p></div><div><BookOpen /><small>ORDER SUPPORT</small><h2>Already placed an order?</h2><p>Check its status with your order number, or log in to keep the whole conversation with your order.</p><Link className="text-link" to="/track-order">Track your order</Link> <Link className="text-link" to="/login">Go to my account</Link></div></div><form className="contact-request" onSubmit={submit}><div><small>FORMAL REQUESTS & FOOD QUESTIONS</small><h2>Write to the kitchen</h2><p>Ask about an ingredient, raise a grievance, request access or correction of your information, or ask us to begin account deletion. You will receive a reference number immediately.</p></div><div className="contact-request-fields"><label>Name<input required minLength={2} maxLength={80} autoComplete="name" value={form.name} onChange={event=>setForm({...form,name:event.target.value})}/></label><label>Email<input required type="email" maxLength={160} autoComplete="email" value={form.email} onChange={event=>setForm({...form,email:event.target.value})}/></label><label>Phone <span>Optional</span><input inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={16} title="Enter a 10-digit Indian mobile number, without +91 or spaces" autoComplete="tel" value={form.phone} onChange={event=>setForm({...form,phone:cleanPhone(event.target.value)})}/></label><label>Request type<CustomSelect label="Choose request type" value={form.category} onChange={category=>setForm({...form,category})} options={[{value:'ingredient',label:'Ingredient or allergen question'},{value:'privacy_access',label:'Access my information'},{value:'data_correction',label:'Correct my information'},{value:'account_deletion',label:'Delete my account'},{value:'grievance',label:'Grievance or escalation'},{value:'other',label:'Something else'}]}/></label><label className="wide">How can we help?<textarea required minLength={20} maxLength={1200} title="Please write at least 20 characters so we can help properly" placeholder="Tell us what happened. Add your order number if you have one." value={form.message} onChange={event=>setForm({...form,message:event.target.value})}/><span>{form.message.trim().length<20?`A sentence or two is enough (at least 20 characters). ${form.message.length}/1200`:`${form.message.length}/1200 characters`}</span></label><label className="contact-honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={event=>setForm({...form,website:event.target.value})}/></label><div className="wide contact-submit">{result&&<p className="success" role="status">{result}</p>}{error&&<p className="error" role="alert">{error}</p>}<button className="button" disabled={sending}>{sending?'Sending…':'Send request'}</button></div></div></form></section></Layout>;
}

const journalPosts = [
  {
    slug: 'why-homemade-achaar-tastes-different',
    headings: { 2: 'The masala and the oil', 4: 'Why no two batches match', 7: 'How to serve and keep it' } as Record<number, string>,
    pullQuote: 'Time does the real work. The jar only keeps it honest.',
    products: ['aam-ka-achaar', 'nimbu-khatta-achaar', 'lehsun-achaar'],
    title: 'Why homemade achaar tastes different',
    text: 'Sun, spice and patience transform simple seasonal produce into something unforgettable.',
    image: '/assets/photos/making-achaar.webp',
    category: 'THE CRAFT OF ACHAAR',
    time: '6 min read',
    paragraphs: [
      'Homemade achaar begins long before a jar is filled. It begins at the market, with someone turning each mango in their palm, looking for the right firmness and listening to instinct built over many summers. Fruit that is too ripe will soften before the spices settle. Fruit that is too young may never open itself fully to the masala. The first recipe is really an act of choosing.',
      'Back in the kitchen, preparation looks almost ceremonial. Mangoes are washed, wiped and allowed to dry completely. Knives, bowls and cloths must be clean and free from moisture. This care is not decorative. A single hurried step can change how the entire batch matures. In a family kitchen, experience lives in these quiet details that rarely appear on a printed recipe card.',
      'Then comes the masala. Mustard, fenugreek, fennel, chilli, turmeric and salt each arrive with a different personality. Some bring heat, some fragrance, some gentle bitterness and some the deep savoury note that keeps you reaching for another bite. They cannot simply be added by volume. The balance changes with the fruit, the weather and the strength of that season’s spices.',
      'Mustard oil carries those flavours into every cut surface, but time does the real work. During the first few days, the jar can taste sharp and separate. Slowly, salt draws moisture from the fruit, spices bloom in the oil and the hardest edges soften. Sunlight adds warmth, not speed. The jar is turned, checked and left alone again. Knowing when not to interfere is part of the craft.',
      'This is why two honest batches may not taste mechanically identical. One may be brighter, another deeper. A rainy week can slow the process. A particularly fragrant crop of fennel can step forward. Homemade food responds to the living ingredients from which it is made. That natural variation is not a flaw to hide. It is the signature of a recipe that has not been flattened for a production line.',
      'When the achaar finally reaches the table, it does more than add spice. It wakes up a simple dal, rescues a hurried paratha and turns curd rice into a complete meal. Often, it also starts a conversation. Someone remembers a terrace lined with jars. Someone else remembers being told not to touch the mango pieces before they were ready.',
      'Every family also develops its own achaar vocabulary. Some prefer the oil bright and fiery. Others wait for the fruit to become tender and mellow. A little jaggery may soften a sharp lemon, while extra fennel can make a mango batch feel almost perfumed. These choices are not deviations from authenticity. They are how a recipe becomes attached to a particular home.',
      'Serving achaar well is wonderfully uncomplicated. Use a clean, dry spoon and take only what the meal needs. Let the jar remain protected from moisture. Pair a bold chilli achaar with something cooling, or a sweet seasonal pickle with a simple savoury breakfast. The contrast is what makes both sides of the plate more interesting.',
      'There is also a lesson in restraint. Achaar is intense because it is designed to be eaten in small amounts. One spoon can supply acidity, heat, salt and fragrance to an otherwise quiet meal. Good achaar does not need to dominate the plate. It needs to make everything beside it feel more awake.',
      'At Ghar ke Swaad, that feeling is what we protect. We use careful preparation, patient resting and small batches because achaar is not only a condiment. It is season, memory and family judgment held together in oil and spice. You can taste the difference because nothing important was asked to hurry.'
    ]
  },
  {
    slug: 'comfort-of-a-desi-ghee-ladoo',
    headings: { 1: 'Patience at the kadhai', 4: 'A ladoo for every season', 6: 'Texture, storage and the right hour' } as Record<number, string>,
    pullQuote: 'The portion may be small, yet the gesture says there is always enough for you here.',
    products: ['besan-ladoo', 'gond-ladoo', 'atta-dry-fruit-ladoo'],
    title: 'The comfort of a desi ghee ladoo',
    text: 'A small sweet with a generous history across Indian family kitchens.',
    image: '/assets/photos/making-ladoo.webp',
    category: 'FOOD & MEMORY',
    time: '6 min read',
    paragraphs: [
      'A desi ghee ladoo rarely enters a room alone. It arrives with a steel dabba, a winter shawl, a visiting relative and the familiar instruction to take one more for later. Even before the first bite, it carries the language of looking after someone. That is why a ladoo can feel more intimate than a grand dessert. It is small enough to fit in a palm and generous enough to hold an entire household’s care.',
      'The making begins with patience at the kadhai. Flour, dal or another base is roasted slowly so the raw smell disappears and a warm, nutty aroma takes its place. Colour is watched closely. The spoon keeps moving. If the flame is too high, the outside darkens before the centre develops. If the roasting stops too early, no amount of sweetness can create the depth that is missing.',
      'Ghee is added by judgment. Too little and the mixture feels dry; too much and it loses structure. The right amount brings the roasted grains together and carries their aroma across the kitchen. Cardamom, nuts, seeds, gond or dried fruit enter at different moments, each chosen for more than decoration. They contribute texture, warmth and the kind of nourishment families have trusted across generations.',
      'There is an important pause before shaping. The mixture must cool enough to hold, but remain warm enough to bind. Hands learn that window better than a timer can. A portion is gathered, pressed and rolled between the palms. Tiny differences remain from one piece to another. Those differences are evidence of a person, not a machine, finishing the recipe.',
      'Ladoos also understand seasons. Gond and methi belong naturally to cold mornings. Nariyal feels festive and bright. Besan can turn an ordinary afternoon into a reason to make chai. Dates and dry fruit offer sweetness with a different rhythm. Across varieties, the intention remains the same: make something satisfying, keep it ready and share it without ceremony.',
      'Perhaps that is why the best ladoo is often eaten standing near the kitchen, before the plate reaches the drawing room. It tastes of roasted grain and ghee, but also of being known. Someone remembered what you like. Someone made enough for you to carry home. Someone will ask tomorrow whether you ate it.',
      'Texture tells its own story. A good ladoo should hold together without becoming heavy or pasty. Ground nuts offer a soft crunch, roasted flour gives body and ghee allows each flavour to open as the ladoo warms in the mouth. This balance is difficult to achieve by formula alone because every flour and every batch of nuts behaves a little differently.',
      'Storage is simple but important. Keep ladoos in a clean, closed container away from heat and moisture, and follow the shelf-life guidance for the specific recipe. A dry hand or utensil protects the remaining pieces. Many ladoos taste even more settled the next day, once cardamom and roasted notes have had time to become friends.',
      'There is no wrong hour for one, but there are especially right ones: beside morning chai, after a long journey, tucked into a school or office dabba, or offered to a guest who insisted they wanted nothing. The portion may be small, yet the gesture says there is always enough for you here.',
      'Our ladoos are made for that exact moment. We roast slowly, shape in small batches and choose ingredients for their flavour rather than their ability to survive shortcuts. The result is not meant to be perfect in the factory sense. It is meant to feel complete in the family sense: warm, honest and impossible to eat without thinking of home.'
    ]
  },
  {
    slug: 'why-traditionally-prepared-ghee-smells-different',
    headings: { 1: 'Where the aroma comes from', 3: 'Cow ghee and buffalo ghee', 5: 'Keeping and using it well' } as Record<number, string>,
    pullQuote: 'We treat time and temperature as ingredients.',
    products: ['cow-ghee', 'buffalo-ghee', 'panjiri'],
    title: 'Why traditionally prepared ghee smells different',
    text: 'Slow preparation protects the nutty aroma that makes warm ghee feel like home.',
    image: '/assets/photos/making-ghee.webp',
    category: 'FROM THE RASOI',
    time: '6 min read',
    paragraphs: [
      'Good ghee announces itself before it is served. A lid opens, a spoon touches hot dal and the fragrance reaches the table first. It is warm, toasted and gently sweet, with a depth that plain fat cannot imitate. For many Indian homes, that aroma is part of the memory of lunch itself.',
      'The fragrance develops while butter is heated and its water slowly leaves. Milk solids settle, then begin to toast. This is the delicate stage. Too much heat can turn them bitter and flatten the finer notes. Too little patience leaves moisture behind and the flavour unfinished. The person at the stove listens to the bubbling, watches the foam and notices the exact change in aroma.',
      'Colour offers another clue. Traditionally prepared ghee is not forced toward one artificial shade. It can range from pale gold to deeper amber depending on the milk, season and method. What matters is clarity, a clean finish and the absence of a burnt taste. Natural variation tells you something real about the ingredients rather than something rehearsed for a shelf.',
      'Cow and buffalo ghee have distinct characters. Cow ghee often feels lighter and more aromatic, while buffalo ghee can have a fuller body and richer mouthfeel. Neither needs exaggerated claims to be valuable. The best choice is the one that suits the food you cook and the flavour your family loves.',
      'A small spoon can transform an everyday meal because aroma shapes taste before food reaches the tongue. Warm ghee carries spices in a tadka, softens a roti, rounds the earthiness of dal and gives panjiri its unmistakable comfort. Used thoughtfully, it does not cover food. It helps the food reveal more of itself.',
      'Storage matters after the ghee leaves the kitchen. A dry spoon protects the jar. A cool place away from direct sunlight preserves its character. There is no need to refrigerate properly prepared ghee in ordinary conditions, but it should always be kept closed and free from moisture. Simple care allows the aroma to remain clean until the last spoonful.',
      'Aroma is also a useful guide in the kitchen. Fresh, well-prepared ghee should smell clean and inviting, never stale or aggressively burnt. Granulation can change with temperature and does not by itself indicate a problem. Ghee may look smooth when warm and become grainy as it cools. That natural movement is part of its character.',
      'Because ghee is concentrated, a little goes a long way. Begin with a small spoon and let heat release its fragrance. Add it at the end of dal, brush it over a hot roti or use it as the foundation for roasting flour. The goal is not excess. It is to place aroma exactly where it can do the most work.',
      'The most revealing test may be the simplest meal. Spoon a little over plain rice with salt, or let it melt into a fresh phulka. Without heavy seasoning, there is nowhere for poor flavour to hide. Good ghee feels round and clean, leaving warmth rather than greasiness behind.',
      'At Ghar ke Swaad, we treat time and temperature as ingredients. Slow preparation is not a nostalgic performance. It is how the nutty aroma, clear texture and gentle finish are created. That is why traditional ghee smells different. It has been given enough attention to become more than butter, and enough patience to feel like home.'
    ]
  },
  {
    slug: 'what-makes-a-gift-feel-personal',
    headings: { 2: 'A hamper with a point of view', 4: 'The note, the timing, the routine', 7: 'Care across diets and distance' } as Record<number, string>,
    pullQuote: 'A good gift should end at the table, not at the unboxing.',
    products: ['homemade-gujiya', 'besan-ki-barfi', 'aam-meethi-chutney'],
    title: 'What makes a gift feel personal',
    text: 'Thoughtful food gifting is less about excess and more about a sense of home.',
    image: '/assets/photos/gift.webp',
    category: 'GIFTING WELL',
    time: '6 min read',
    paragraphs: [
      'A personal gift begins with attention. It says, “I noticed what makes you happy.” That message cannot be manufactured by adding more ribbon or filling a larger box. It comes from choosing something that belongs to the recipient’s life: the achaar they always ask for, the ladoo they associate with winter, or the chutney that turns their Sunday breakfast into a memory.',
      'Food is especially powerful because it does not remain on a shelf. It is opened, passed around and folded into an ordinary day. A jar can join breakfast for weeks. A box of sweets can gather a family around the table that same evening. The gift becomes an experience, and the giver becomes quietly present every time it is shared.',
      'The best food hampers have a point of view. They are not crowded simply to look expensive. A thoughtful selection balances moods and moments: something tangy for parathas, something sweet for chai, something rich for a festive meal and perhaps one unexpected flavour that invites curiosity. Every item earns its place.',
      'Presentation still matters, but warmth matters more. Packaging should protect glass, keep food fresh and make opening the parcel feel considered. It should never make the food feel distant or overproduced. The loveliest reveal is one in which the recipient can imagine the kitchen, the ingredients and the hands behind what they are holding.',
      'A note changes everything. It does not need poetry. “This reminded me of our train journeys” or “Keep the gujiya for yourself before everyone finds it” can make the gift unmistakably personal. Specific memories are more moving than formal greetings because they belong only to the people exchanging them.',
      'Timing is another form of care. Gifts are often most meaningful outside the obvious calendar. Send comfort before an exam, a taste of home after someone moves cities, or a small celebration when a friend has survived a difficult week. Food can say congratulations, take care, I miss you and come home soon without becoming grand or uncomfortable.',
      'The recipient’s routine is worth considering too. A person living alone may enjoy smaller jars and sweets that keep well. A family may prefer a generous mix that can be opened together. Someone who loves breakfast could receive achaar and chutney, while a devoted chai drinker may value a carefully chosen ladoo or barfi more than a crowded assortment.',
      'Dietary care is part of personalisation, not an afterthought. Check ingredients, sweetness preferences and known allergens before choosing. Avoid making health promises on someone else’s behalf. The kindest gift is one the recipient can enjoy with confidence, without having to study the box or quietly pass half of it on.',
      'Distance can make these details matter even more. When you cannot arrive at someone’s door yourself, food carries the warmth of the visit. A familiar flavour can make a new city feel less strange, soften a difficult day or turn an ordinary video call into a shared meal across two tables.',
      'For us, a good gift should end at the table, not at the unboxing. It should invite someone to open a jar, pour chai, call another person into the room and make space for one more plate. That is the standard we use when putting together Ghar ke Swaad selections. The box may travel from us, but the feeling inside it should unmistakably come from you.'
    ]
  },
  {
    slug: 'which-achaar-goes-with-which-meal',
    headings: { 1: 'With dal, rice and khichdi', 3: 'With parathas and breakfast', 5: 'With curd rice, snacks and travel food', 7: 'A simple rule for choosing' } as Record<number, string>,
    pullQuote: 'A quiet plate wants a loud achaar. A rich plate wants a sharp one.',
    products: ['aam-ka-achaar', 'nimbu-meetha-achaar', 'hari-mirch-achaar'],
    title: 'Which achaar goes with which meal',
    text: 'A practical guide to matching mango, lemon, chilli and winter pickles with everyday Indian food.',
    image: '/assets/photos/thali.webp',
    category: 'AT THE TABLE',
    time: '5 min read',
    paragraphs: [
      'Most homes keep more than one jar of achaar for a reason. Each one does a different job on the plate. Some bring heat, some bring sourness, some bring sweetness, and the best meal is usually the one where the pickle supplies exactly what the rest of the food is missing. Once you start thinking this way, choosing a jar becomes easy.',
      'Dal and rice is soft, warm and mild, so it welcomes something bold. A classic aam ka achaar, with its mustard oil and whole spices, is the natural partner. The firm mango pieces give the plate something to bite into, and the oil carries flavour into the rice. A sharp, salty nimbu ka khatta achaar works just as well when you want brightness more than heat.',
      'Khichdi asks for the same treatment, with one difference. It is often eaten when you want something light, so a little goes a long way. A spoon of lemon pickle, or a few pieces of fresh ginger achaar, is enough to wake it up without making the meal heavy.',
      'Parathas are rich with ghee or butter, and richness needs something sharp to cut through it. Hari mirch ka achaar is the traditional answer in many North Indian homes: fresh green chillies in a mustard and lemon masala, eaten a small bite at a time. Stuffed lal mirch ka achaar does the same job with more depth and a touch of fennel.',
      'For a plain breakfast paratha with curd, a sweet pickle is a lovely change. Nimbu ka meetha achaar or a sweet and sour gajar or gobhi pickle sits somewhere between a pickle and a preserve. Children who find the spicy jars too strong often start here.',
      'Curd rice and plain curd are cooling, so they can carry the hottest jar in the house. A fiery chilli or garlic achaar next to cold curd is one of the simplest good meals there is. The curd softens the heat and the pickle keeps the curd from tasting flat.',
      'Snacks and travel food follow their own logic. Mathri, plain poori and thepla keep well and taste even better with a dry-ish, well-matured mango or lemon achaar that will not leak oil everywhere. This is why a small jar of pickle has gone into so many train journeys and tiffin boxes.',
      'If you remember only one rule, let it be contrast. A quiet plate wants a loud achaar. A rich plate wants a sharp one. A spicy meal is better with a sweet pickle than with more chilli. Start with one spicy jar and one sweet or sour jar, and you will be able to dress almost any meal.',
      'Whatever you choose, serve it the same way: a clean, dry spoon, a small amount on the side of the plate, and the jar closed again straight after. Good achaar is strong on purpose. It is there to make everything beside it taste more awake.'
    ]
  },
  {
    slug: 'how-to-store-achaar-chutney-and-ghee',
    headings: { 1: 'Achaar: keep water out', 3: 'Chutney: treat it like fresh food', 4: 'Ghee: cool, dark and dry', 5: 'Ladoos and mithai', 7: 'When to stop eating something' } as Record<number, string>,
    pullQuote: 'Almost every storage problem in a home kitchen begins with a wet spoon.',
    products: ['aam-ka-achaar', 'imli-sonth-chutney', 'cow-ghee'],
    title: 'How to store achaar, chutney and ghee at home',
    text: 'Simple habits that keep homemade pickles, chutneys, ghee and ladoos tasting the way they should.',
    image: '/assets/photos/packing.webp',
    category: 'KITCHEN WISDOM',
    time: '5 min read',
    paragraphs: [
      'Homemade food is made to be eaten fresh, not to sit unchanged for years. That is a large part of why it tastes better, and it is also why a few simple habits at home matter. None of them are difficult. Most are things our grandmothers did without thinking.',
      'For achaar, the enemy is water. Salt, oil and spice protect a pickle very well, but a single wet spoon can introduce moisture and spoil a jar that would otherwise have kept happily. Always use a clean, completely dry spoon, never fingers, and take out only what you need for that meal.',
      'Keep the jar tightly closed and away from the stove and direct steam. Before opening, a cool, dry cupboard is fine. After opening, our labels ask you to refrigerate the jar, which keeps the flavour steady through hot and humid months. If your achaar is made with oil, the pieces should stay under the oil as far as possible. Press them down gently with the dry spoon after serving. A layer of oil on top is normal and is doing its job.',
      'Chutneys are a different kind of food. They hold more moisture and less salt and oil than a pickle, so they behave more like something fresh. Once a jar is opened, keep it in the refrigerator, use a clean dry spoon every time and finish it within the period given on the label.',
      'Ghee is the easiest of all. Keep it in its closed jar in a cool, dark place, and again keep water out. It will turn grainy or firm in winter and soften in summer. That change in texture is natural and does not mean anything is wrong. Avoid dipping a spoon that has touched other food into the jar.',
      'Ladoos and other mithai made in ghee are best kept in an airtight box in a cool, dry place. Close the box properly each time, because air is what makes them lose their freshness and aroma. In hot or humid weather, or for anything made with khoya or milk, follow the storage instructions on the pack closely and refrigerate when it says to.',
      'A few more habits help everything last. Do not leave jars open on the table through a long meal. Do not pour leftovers from a serving bowl back into the main jar. If you buy a large pack, move a week’s worth into a smaller jar for daily use and leave the rest undisturbed.',
      'Finally, trust your senses and the label. If something smells sour when it should not, shows any fuzzy growth, or simply tastes off, do not eat it. The shelf life and storage instructions printed on each pack are the final word for that batch, and if a parcel ever arrives damaged, leaking or open, tell us within 48 hours so we can put it right.'
    ]
  },
];

function Blogs() {
  return <Layout><section className="journal-page"><header><small>THE GHAR KE SWAAD JOURNAL</small><h1>Food stories worth lingering over.</h1><p>Recipes, rituals and the small kitchen wisdom that keeps flavour and memory alive.</p></header><article className="journal-feature"><img src={journalPosts[0].image} alt="Raw mango pieces drying on a cotton cloth beside bowls of pickling spices" /><div><small>{journalPosts[0].category}</small><h2>{journalPosts[0].title}</h2><p>{journalPosts[0].text}</p><span>{journalPosts[0].time}</span><Link className="text-link" to={`/blogs/${journalPosts[0].slug}`}>Read story</Link></div></article><div className="blog-grid">{journalPosts.slice(1).map(post => <article key={post.title}><img src={post.image} alt={`${post.title}, from the Ghar ke Swaad journal`} /><small>{post.category}</small><h2>{post.title}</h2><p>{post.text}</p><footer><span>{post.time}</span><Link className="text-link" to={`/blogs/${post.slug}`}>Read story</Link></footer></article>)}</div></section></Layout>;
}

function BlogStory() {
  const { slug } = useParams();
  const post = journalPosts.find(entry => entry.slug === slug);
  const { items } = useProducts();
  if (!post) return <NotFound />;
  const related = post.products.map(productSlug => items.find(item => item.slug === productSlug)).filter((item): item is Product => Boolean(item));
  const quoteAfter = Math.floor(post.paragraphs.length / 2);
  return <Layout><article className="journal-story"><Link className="journal-back" to="/blogs">Back to the journal</Link><header><small>{post.category}</small><h1>{post.title}</h1><p>{post.text}</p><span>{post.time} · By the Ghar ke Swaad family</span></header><img className="journal-story-image" src={post.image} alt={`${post.title}, photographed in the Ghar ke Swaad kitchen`} width="1200" height="800" /><div className="journal-story-copy">{post.paragraphs.map((paragraph, index) => <Fragment key={paragraph}>{post.headings[index] && <h2>{post.headings[index]}</h2>}<p>{paragraph}</p>{index === quoteAfter && <blockquote>{post.pullQuote}</blockquote>}</Fragment>)}<aside><small>FROM OUR RASOI TO YOURS</small><h2>Ready to taste the story?</h2><Link className="button" to="/shop">Explore the pantry</Link></aside></div></article>{related.length > 0 && <section className="journal-products" aria-labelledby="journal-products-heading"><small>FROM THIS STORY</small><h2 id="journal-products-heading">Taste what you just read about</h2><div className="product-grid">{related.map(item => <ProductCard key={item._id} product={item} />)}</div></section>}<section className="journal-next" aria-labelledby="journal-next-heading"><h2 id="journal-next-heading">Keep reading</h2>{journalPosts.filter(entry => entry.slug !== post.slug).slice(0, 2).map(entry => <Link to={`/blogs/${entry.slug}`} key={entry.slug}><img src={entry.image} alt="" loading="lazy" /><div><small>{entry.category}</small><h3>{entry.title}</h3></div></Link>)}</section></Layout>;
}

const policyContent: Record<string, { title: string; eyebrow: string; intro: string; sections: [string, string][] }> = {
  privacy: { title: 'Privacy, without the fine-print fog.', eyebrow: 'PRIVACY POLICY', intro: 'We collect only what helps us serve your order and account. We do not sell personal information.', sections: [['Information we collect', 'We collect the contact, delivery, order, support and preference information you provide. We also process limited device, security and usage data needed to protect and operate the store.'], ['Why we use it', 'We use information to accept and deliver orders, provide support, prevent fraud, meet legal duties and improve the service. Offers are sent only when you choose to receive them.'], ['Who receives it', 'Authorised staff and essential service providers such as hosting, communications and delivery partners receive only the information needed for their work.'], ['Retention and protection', 'Order and tax records are retained for applicable legal periods. Other information is deleted or anonymised when it is no longer needed. Access is restricted and account credentials are protected.'], ['Your choices', 'Use your profile to correct details and communication preferences. Write to hello@gharkeswaad.in to request access, correction or deletion, subject to lawful record-retention duties.'], ['Grievance contact', 'For privacy questions or complaints, email the Grievance Officer at hello@gharkeswaad.in. We acknowledge complaints promptly and aim to provide a reasoned response within the applicable period.']] },
  refund: { title: 'If something is not right, tell us quickly.', eyebrow: 'CANCELLATIONS, RETURNS & REFUNDS', intro: 'Food needs special care. If a parcel arrives damaged, wrong or unsafe, we deal with it ourselves and quickly.', sections: [['Cancelling an order', 'You can cancel the whole order online while its status is Placed or Confirmed. Once we start preparing your order, it cannot be cancelled, because the food is made for you.'], ['When to contact us', 'Tell us within 48 hours of delivery if an item is missing, wrong, damaged, leaking, open, stale or unsafe. Send the order number and clear photos if you can. If you cannot send photos, call us.'], ['Food safety', 'Food that was delivered correctly cannot be returned after it is opened, or because of a change of mind. Food that comes back to us is never sold again.'], ['How we put it right', 'After we check, we replace the item or refund the amount you paid for it. If only part of an order is affected, the refund covers that part, including its share of any discount.'], ['Refunds for cash-on-delivery orders', 'If a refund is approved, we will ask for a UPI ID or bank account to send it to. We will never ask for your bank password, card PIN or OTP.'], ['Updates and follow-up', 'If you have an account, you can see our replies under Support. If a promised refund or replacement is late, reply to the same request or email hello@gharkeswaad.in.']] },
  terms: { title: 'A straightforward agreement between our kitchen and yours.', eyebrow: 'TERMS OF PURCHASE', intro: 'By ordering from Ghar ke Swaad, you agree to give correct details, use the store fairly and accept your parcel and pay for it in cash on delivery.', sections: [['Our food and its details', 'Ghar ke Swaad prepares and packs its food in a home kitchen in India. Ingredients, allergens, net quantity, storage and shelf life are shown on each product page and on the pack. Food licence details are printed on the pack.'], ['When your order is accepted', 'Your order is accepted once we have checked the current price, stock and your delivery PIN code. We may call or email you if a detail is missing or an item has just sold out.'], ['Prices and your agreement', 'Before you place the order, you see the product prices, the automatic discount, the delivery charge and the total. By placing the order you agree to these amounts. Nothing extra is added without your choice.'], ['If something is not available', 'We do not swap products, ingredients, pack sizes or quantities without asking you. If an item you ordered becomes unavailable, we will contact you to cancel it or agree on another item.'], ['Fair use', 'Please do not misuse accounts, place fake orders or try to break into the store. We may pause activity that looks suspicious while we check it.'], ['Care and support', 'Please follow the storage and allergen information given with each product. Nothing in these terms takes away rights the law gives you. For help or a complaint, email hello@gharkeswaad.in.']] },
  shipping: { title: 'Packed carefully. Sent thoughtfully.', eyebrow: 'SHIPPING & DELIVERY', intro: 'We pack each parcel to travel well. We currently deliver across Chandigarh Tricity.', sections: [['Preparation time', 'Your food is prepared after you order, usually within 1 to 3 working days. It is then packed and handed to the courier.'], ['Delivery charge', 'Delivery costs ₹100 when your order is below ₹999 after discounts. It is free at ₹999 or more. The delivery charge itself does not count towards ₹999.'], ['Where we deliver', 'We deliver to Chandigarh, Mohali, Panchkula and nearby Tricity areas. Enter your PIN code on the website to check before you order.'], ['When it arrives', 'Most orders arrive within 3 to 7 working days of ordering. This includes preparation time. Public holidays, weather and courier delays can add a day or two, and we will tell you if that happens.'], ['Packing', 'We use food-safe, sealed and leak-resistant packing suited to each product.'], ['Changes and missed delivery', 'You can cancel online while the order is Placed or Confirmed. To correct an address, contact us before the order is packed. If a delivery is missed, we will tell you if the courier will try again or the parcel is coming back to us.']] },
};

function Policy() {
  const { type } = useParams();
  const content = policyContent[type || 'privacy'] || policyContent.privacy;
  return <Layout><section className="policy-page"><header><small>{content.eyebrow}</small><h1>{content.title}</h1><p>{content.intro}</p><span>Last updated · 14 December 2026</span></header><div className="policy-body">{content.sections.map(([title, body]) => <section key={title}><CheckCircle2 /><div><h2>{title}</h2><p>{body}</p></div></section>)}<aside><h3>Still have a question?</h3><p>Write to hello@gharkeswaad.in and we will explain anything in plain language.</p><Link className="button" to="/contact">Contact our team</Link></aside></div></section></Layout>;
}

/** Addresses people type from habit. Kept in step with the same list in apps/api/src/app.ts. */
const guessedPaths: Record<string, string> = { '/products': '/shop', '/collections': '/shop', '/store': '/shop', '/cart': '/shop', '/bag': '/shop', '/register': '/login', '/signup': '/login', '/sign-up': '/login', '/signin': '/login', '/faq': '/answers', '/faqs': '/answers', '/help': '/answers', '/blog': '/blogs', '/journal': '/blogs', '/track': '/track-order', '/orders': '/account?tab=orders', '/my-orders': '/account?tab=orders', '/favourites': '/account?tab=favourites', '/favorites': '/account?tab=favourites', '/wishlist': '/account?tab=favourites', '/profile': '/account?tab=profile', '/checkout/success': '/account?tab=orders', '/privacy': '/policies/privacy', '/terms': '/policies/terms', '/shipping': '/policies/shipping', '/refund': '/policies/refund', '/returns': '/policies/refund', '/story': '/about', '/about-us': '/about', '/contact-us': '/contact' };

function NotFound() {
  return <Layout><section className="not-found"><span>404</span><small>THIS JAR IS EMPTY</small><h1>We could not find that flavour.</h1><p>The page may have moved, but the good food is still here.</p><div><Link to="/shop" className="button">Explore the shop</Link><Link to="/" className="button ghost">Back home</Link></div><nav className="not-found-links" aria-label="Popular pages"><Link to="/collections/achar">Achaar</Link><Link to="/collections/sweets">Ladoos & sweets</Link><Link to="/collections/ghee">Ghee</Link><Link to="/answers">Help</Link><Link to="/contact">Contact us</Link></nav></section></Layout>;
}

export default function App() {
  const location = useLocation();
  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const reset=()=>{
      window.scrollTo(0,0);
      document.documentElement.scrollTop=0;
      document.body.scrollTop=0;
    };
    reset();
    // A link to a section (such as #reviews) scrolls itself once its content loads; do not pull it back to the top.
    if(location.hash)return;
    const frame=window.requestAnimationFrame(reset);
    const settle=window.setTimeout(reset,250);
    return ()=>{window.cancelAnimationFrame(frame);window.clearTimeout(settle)};
  }, [location.pathname,location.search]);
  return <><SeoRouter/><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/shop" element={<Shop />} />
    <Route path="/collections/:kind" element={<Collection />} />
    <Route path="/products/:slug" element={<ProductPage />} />
    <Route path="/login" element={<Login />} />
    <Route path="/forgot-password" element={<PasswordRecovery />} />
    <Route path="/verify-email" element={<VerifyEmail />} />
    <Route path="/auth/callback" element={<Navigate to="/account" />} />
    <Route path="/checkout" element={<Checkout />} />
    <Route path="/track-order" element={<TrackOrderPage />} />
    <Route path="/account" element={<Suspense fallback={<PageLoading />}><CustomerPortal /></Suspense>} />
    <Route path="/admin" element={<Suspense fallback={<PageLoading />}><AdminPage /></Suspense>} />
    <Route path="/about" element={<About />} />
    <Route path="/answers" element={<Answers />} />
    <Route path="/contact" element={<Contact />} />
    <Route path="/blogs" element={<Blogs />} />
    <Route path="/blogs/:slug" element={<BlogStory />} />
    <Route path="/policies/:type" element={<Policy />} />
    {Object.entries(guessedPaths).map(([from, to]) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
    <Route path="*" element={<NotFound />} />
  </Routes></>;
}
