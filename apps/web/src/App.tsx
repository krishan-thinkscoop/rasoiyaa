import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Clock3,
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
} from 'lucide-react';
import { api } from './api';
import { CustomSelect, Layout, ProductCard, Section } from './components';
import { useStore } from './store';
import type { Product } from './types';
import AdminPage from './AdminPage';
import CustomerPortal from './CustomerPortal';
import CheckoutPage from './CheckoutPage';
import ProductDetailPage from './ProductDetailPage';

function useProducts(query = '') {
  const [data, setData] = useState<{ items: Product[]; total: number }>({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    api<{ items: Product[]; total: number }>(`/products?limit=60${query}`).then(setData).finally(() => setLoading(false));
  }, [query]);
  return { ...data, loading };
}

const Grid = ({ items, loading }: { items: Product[]; loading?: boolean }) => <div className="product-grid">
  {loading ? Array.from({ length: 4 }).map((_, index) => <div className="skeleton" key={index} />) : items.map(product => <ProductCard product={product} key={product._id} />)}
</div>;

const categories = [
  { title: 'Achar', note: 'Sun, spice & slow patience', image: '/assets/products/achar-serving.webp', href: '/collections/achar' },
  { title: 'Laddoos', note: 'Hand-rolled with desi ghee', image: '/assets/products/sweets-serving.webp', href: '/collections/sweets' },
  { title: 'Masalas', note: 'Freshly ground, deeply fragrant', image: '/assets/products/masala-serving.webp', href: '/collections/masala' },
  { title: 'Gift boxes', note: 'A little home, beautifully packed', image: '/assets/products/hamper-hero.webp', href: '/shop?category=Gift+Hampers' },
];

function Home() {
  const { items, loading } = useProducts();
  const { settings } = useStore();
  const best = items.filter(item => item.collections.includes('best-seller')).slice(0, 4);
  const recommended = items.filter(item => item.collections.includes('nanis-recommendation')).slice(0, 4);
  const eyebrow = settings.heroEyebrow === 'Nani ke haathon se bane' ? 'RECIPES INHERITED · INGREDIENTS RESPECTED' : settings.heroEyebrow;
  const title = settings.heroTitle === 'ACHAR · LADOO · MASALE' ? 'The taste you remember. Made for the table you have now.' : settings.heroTitle;
  const subtitle = settings.heroSubtitle === 'Shuddh swaad wala · bina koi milawat ke' ? 'Small-batch achar, laddoos and masalas made from family recipes—honest, generous and ready to make an ordinary meal feel like home.' : settings.heroSubtitle;
  if (!settings.storeEnabled) return <Layout><div className="maintenance"><Leaf /><h1>Rasoiyaa is simmering something special</h1><p>{settings.maintenanceMessage}</p></div></Layout>;
  return <Layout>
    <section className="hero">
      <img className="hero-photo" src="/assets/hero-editorial-v2.webp" alt="Rasoiyaa gift box with homemade achar, laddoos, namkeen and masalas" />
      <div className="hero-overlay" />
      <div className="hero-copy">
        <small>{eyebrow}</small>
        <h1>{title}</h1>
        <p>{subtitle}</p>
        <div className="hero-actions"><Link className="button" to="/shop">Taste the collection</Link><Link className="button ghost" to="/about">Meet the family</Link></div>
        <div className="hero-proof"><span><Star fill="currentColor" />4.8 customer rating</span><span><PackageCheck />Freshly packed</span><span><Truck />Pan-India delivery</span></div>
      </div>
    </section>

    <section className="experience-strip" aria-label="Rasoiyaa promises">
      <div><Leaf /><span><b>No shortcuts</b>Small-batch family recipes</span></div>
      <div><Sparkles /><span><b>Full flavour</b>Ingredients chosen with care</span></div>
      <div><Gift /><span><b>Made to share</b>Everyday and festive gifting</span></div>
      <div><ShieldCheck /><span><b>Simple checkout</b>Cash on delivery available</span></div>
    </section>

    <section className="category-section">
      <div className="category-intro"><small>FOLLOW YOUR CRAVING</small><h2>What feels like home today?</h2><p>Four paths into a kitchen full of familiar aromas.</p></div>
      <div className="category-grid">{categories.map(category => <Link to={category.href} key={category.title} className="category-card"><img src={category.image} alt="" /><span><small>{category.note}</small><b>{category.title}</b><i>Explore collection</i></span></Link>)}</div>
    </section>

    <Section eyebrow="MOST LOVED" title="The jars and boxes people return for" intro="Customer favourites with the kind of flavour that makes room for one more roti." action="/shop?collection=best-seller">
      <Grid items={best.length ? best : items.slice(0, 4)} loading={loading} />
    </Section>

    <section className="editorial-band">
      <div className="editorial-photo"><img src="/assets/rasoiyaa-family.webp" alt="The family behind Rasoiyaa with homemade food" /><span>Our family · Our recipes</span></div>
      <div className="editorial-copy"><small>WHY RASOIYAA EXISTS</small><h2>Food is how our family remembers—and how we stay close.</h2><p>{settings.storyBody}</p><blockquote>“Before it was a brand, it was a jar passed across our own dining table.”</blockquote><Link to="/about" className="text-link">Read our story</Link></div>
    </section>

    <section className="offer-story">
      <div><small>THE MORE, THE MERRIER</small><h2>Build a table worth gathering around.</h2><p>Choose any two products and save {settings.discountTwo}%. Choose three or more and save {settings.discountThree}%. Your saving appears automatically in the bag.</p><Link className="button light" to="/shop">Build your box</Link></div>
      <div className="offer-numbers"><span><b>{settings.discountTwo}%</b><small>on 2 products</small></span><span><b>{settings.discountThree}%</b><small>on 3+ products</small></span></div>
    </section>

    <Section eyebrow="FROM OUR RASOI" title="A few things we would serve first" intro="Comforting, vibrant and made to be passed around." action="/shop?collection=nanis-recommendation">
      <Grid items={recommended.length ? recommended : items.slice(4, 8)} loading={loading} />
    </Section>

    <Testimonials />
    <JournalPreview />
    <Faq />
  </Layout>;
}

function Testimonials() {
  const reviews = [
    ['Mona', 'It is very tasty and spicy too — love this!'],
    ['Vamika Choudhary', 'The hing aam achar was mind blowing, ekdum bachpan wala taste.'],
    ['Amita Kapoor', 'Just like the homemade pickles I remember from childhood.'],
    ['Swati Arora', 'The laddoos feel like they are made with so much love.'],
  ];
  return <section className="testimonials">
    <div className="testimonials-heading"><small>LET THE TABLE TALK</small><h2>“Ekdum ghar jaisa.”</h2><p><Star fill="currentColor" /> 4.8 average customer rating</p></div>
    <div className="testimonial-grid">{reviews.map((review, index) => <article className={index === 1 ? 'featured' : ''} key={review[0]}><span>★★★★★</span><p>“{review[1]}”</p><b>{review[0]}</b><small>Verified customer</small></article>)}</div>
  </section>;
}

function JournalPreview() {
  const entries = [
    { title: 'Why good achar refuses to be rushed', image: '/assets/products/achar-hero.webp', tag: 'THE CRAFT OF ACHAR' },
    { title: 'The desi ghee laddoo as a love language', image: '/assets/products/sweets-hero.webp', tag: 'FOOD & MEMORY' },
    { title: 'A masala dabba built for everyday cooking', image: '/assets/products/masala-hero.webp', tag: 'FROM THE RASOI' },
  ];
  return <section className="journal-preview"><div className="journal-heading"><div><small>THE RASOIYAA JOURNAL</small><h2>Stories with something simmering underneath</h2></div><Link to="/blogs">Read the journal</Link></div><div>{entries.map(entry => <Link to="/blogs" key={entry.title}><img src={entry.image} alt="" /><small>{entry.tag}</small><h3>{entry.title}</h3><span>Read story</span></Link>)}</div></section>;
}

function Faq() {
  const questions = [
    ['What does Rasoiyaa make?', 'Homemade Indian pickles, laddoos, masalas, combos and festive gift hampers shaped by family recipes.'],
    ['Is everything actually made in small batches?', 'Yes. We prepare in small batches using traditional methods so flavour, texture and freshness receive the attention they deserve.'],
    ['Do you deliver across India?', 'Yes. We ship across India, and delivery is complimentary above ₹500.'],
    ['How do the automatic savings work?', 'Choose any two products for 10% off or any three for 15% off. Your saving appears automatically in the bag.'],
    ['Can I pay when my order arrives?', 'Yes. Cash on delivery is available during this launch.'],
  ];
  return <section className="faq-section"><div className="faq-heading"><small>GOOD TO KNOW</small><h2>Before your first bite</h2><p>Everything we would want to know before ordering food for our own family.</p></div><div className="faq">{questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>;
}

function Shop() {
  const [params] = useSearchParams();
  const query = useMemo(() => {
    const next = new URLSearchParams();
    for (const key of ['q', 'category', 'collection', 'flavor', 'sort']) { const value = params.get(key); if (value) next.set(key, value); }
    return next.toString() ? `&${next}` : '';
  }, [params]);
  const { items, total, loading } = useProducts(query);
  const navigate = useNavigate();
  const sort = (value: string) => {
    const next = new URLSearchParams(params);
    value ? next.set('sort', value) : next.delete('sort');
    navigate(`/shop?${next}`);
  };
  const active = params.get('category') || params.get('flavor') || '';
  return <Layout>
    <section className="page-head shop-head"><div><small>THE RASOIYAA PANTRY</small><h1>{params.get('q') ? `Results for “${params.get('q')}”` : 'Choose what the table is missing.'}</h1><p>{total} small-batch products, each made with a story behind it.</p></div></section>
    <nav className="collection-chips" aria-label="Shop collections"><Link className={!active ? 'active' : ''} to="/shop">Everything</Link>{['Achar', 'Homemade Sweets', 'Masala', 'Combos', 'Gift Hampers', 'Snacks'].map(value => <Link className={active === value ? 'active' : ''} key={value} to={`/shop?category=${encodeURIComponent(value)}`}>{value}</Link>)}</nav>
    <div className="shop-layout"><aside><small>BROWSE</small><h3>Collections</h3>{['Achar', 'Homemade Sweets', 'Masala', 'Combos', 'Gift Hampers', 'Snacks'].map(value => <Link className={active === value ? 'active' : ''} key={value} to={`/shop?category=${encodeURIComponent(value)}`}>{value}</Link>)}<h3>Flavour mood</h3>{['Chatpata', 'Spicy', 'Sweet'].map(value => <Link className={active === value ? 'active' : ''} key={value} to={`/shop?flavor=${value}`}>{value}</Link>)}</aside><section className="catalog"><div className="catalog-top"><div><b>{total}</b><span> products</span></div><CustomSelect className="sort-select" label="Sort products" value={params.get('sort') || ''} onChange={sort} options={[{ value: '', label: 'Featured first' }, { value: 'price-asc', label: 'Price, low to high' }, { value: 'price-desc', label: 'Price, high to low' }, { value: 'title', label: 'Alphabetically' }]} /></div><Grid items={items} loading={loading} /></section></div>
  </Layout>;
}

function Collection() {
  const { kind } = useParams();
  const map: Record<string, string> = { achar: 'Achar', sweets: 'Homemade Sweets', masala: 'Masala', combos: 'Combos' };
  return <Navigate replace to={`/shop?category=${encodeURIComponent(map[kind || ''] || 'Achar')}`} />;
}

function ProductPage() { return <ProductDetailPage />; }

function Login() {
  const { login, register, user } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [google, setGoogle] = useState(false);
  const navigate = useNavigate();
  useEffect(() => { api<{ googleOAuthEnabled: boolean }>('/config').then(config => setGoogle(config.googleOAuthEnabled)); }, []);
  if (user) return <Navigate to="/account" />;
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError('');
    try { mode === 'login' ? await login(form.email, form.password) : await register(form.name, form.email, form.password); navigate('/account'); }
    catch (requestError) { setError((requestError as Error).message); }
  };
  return <Layout><section className="auth-shell">
    <div className="auth-visual"><img src="/assets/products/achar-serving.webp" alt="Rasoiyaa homemade achar at a warm family table" /><div><small>YOUR PLACE AT OUR TABLE</small><h2>Good food feels even better when it remembers you.</h2><p>Save favourites, track orders and make every return to Rasoiyaa a little easier.</p></div></div>
    <div className="auth-card"><img src="/assets/rasoiyaa-logo.webp" alt="Rasoiyaa" /><small>{mode === 'login' ? 'WELCOME BACK' : 'JOIN THE FAMILY'}</small><h1>{mode === 'login' ? 'Come back to the table.' : 'Make yourself at home.'}</h1><p>{mode === 'login' ? 'Log in to see your orders, saved flavours and delivery details.' : 'Create your account for a more personal Rasoiyaa experience.'}</p><form onSubmit={submit}>{mode === 'register' && <label>Full name<input autoComplete="name" required value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} /></label>}<label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} /></label><label>Password<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={8} value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} /></label>{error && <div className="error" role="alert">{error}</div>}<button className="button full">{mode === 'login' ? 'Log in to Rasoiyaa' : 'Create my account'}</button></form>{google && <a className="button google" href="/api/auth/google">Continue with Google</a>}<button className="link-button auth-switch" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'New to Rasoiyaa? Create an account' : 'Already part of the family? Log in'}</button><div className="auth-reassurance"><ShieldCheck />Your account details stay private and protected.</div></div>
  </section></Layout>;
}

function Checkout() { return <CheckoutPage />; }

function About() {
  return <Layout><div className="about-page">
    <section className="about-hero"><img src="/assets/rasoiyaa-family.webp" alt="The family behind Rasoiyaa, surrounded by homemade food" /><div><small>OUR STORY</small><h1>Some recipes feed you.<br /><em>Some bring you home.</em></h1><p>Rasoiyaa was born from the quiet magic of a family kitchen—the place where love was never announced, only served.</p><Link className="button" to="/shop">Taste our story</Link></div></section>
    <section className="about-letter"><small>A NOTE FROM OUR FAMILY</small><blockquote>“Before Rasoiyaa was a name, it was the sound of a jar opening at the dining table, the fragrance of ghee warming on a winter morning, and someone insisting you take one more laddoo.”</blockquote><p>Those small moments became our inheritance. We created Rasoiyaa so the food that raised us could travel beyond our table—without losing the patience, honesty and human touch that made it unforgettable.</p></section>
    <section className="about-mosaic"><div className="about-mosaic-copy"><small>MADE SLOWLY · SHARED GENEROUSLY</small><h2>Food that remembers where it came from</h2><p>Our pickles rest until the spices find their balance. Our laddoos are shaped in small batches. Our masalas are blended for aroma, not shortcuts. We choose ingredients the way families always have: with care, instinct and respect for the season.</p><div className="about-values"><span><Heart /><b>Family recipes</b><small>Passed down, not manufactured</small></span><span><Clock3 /><b>Patient methods</b><small>Time is part of the recipe</small></span><span><Leaf /><b>Honest ingredients</b><small>Chosen for flavour and integrity</small></span></div></div><div className="about-photo-stack"><img src="/assets/products/achar-serving.webp" alt="Rasoiyaa mango pickle served at the family table" /><img src="/assets/products/sweets-serving.webp" alt="Fresh handmade Rasoiyaa laddoos ready to share" /></div></section>
    <section className="about-memory"><img src="/assets/products/masala-serving.webp" alt="Hand-ground Rasoiyaa spices in a warm Indian kitchen" /><div><small>WHY WE DO THIS</small><h2>Because taste can hold a memory</h2><p>A spoonful of achar can take you back to a summer terrace. A laddoo can sound like wedding laughter. Masala chai can feel like rain against an old window.</p><p>We are not trying to reinvent those memories. We are protecting them—then packing them with enough care to reach your home.</p></div></section>
    <section className="about-promise"><img src="/assets/rasoiyaa-logo.webp" alt="Rasoiyaa" /><small>OUR PROMISE</small><h2>From our rasoi to yours,<br />with nothing missing but the distance.</h2><p>Open a jar. Pass the plate. Call everyone to the table.</p><Link className="button" to="/shop">Bring Rasoiyaa home</Link></section>
  </div></Layout>;
}

function Contact() {
  const { settings } = useStore();
  return <Layout><section className="contact-page"><div className="contact-intro"><small>WE ARE REAL PEOPLE</small><h1>Let’s sort it out over a conversation.</h1><p>Questions about an order, an ingredient or the right gift box? Our team is close to the kitchen and happy to help.</p><div className="contact-photo"><img src="/assets/products/sweets-serving.webp" alt="Fresh Rasoiyaa laddoos on a family table" /><span>Made in Ghaziabad · delivered across India</span></div></div><div className="contact-cards"><a href={`tel:${settings.supportPhone.replace(/\s/g, '')}`}><Phone /><small>CALL US</small><h2>{settings.supportPhone}</h2><p>Monday–Saturday · 10 AM–6 PM</p></a><a href={`mailto:${settings.supportEmail}`}><Mail /><small>WRITE TO US</small><h2>{settings.supportEmail}</h2><p>We usually reply within one working day.</p></a><div><MapPin /><small>OUR KITCHEN</small><h2>Ghaziabad, Uttar Pradesh</h2><p>Our homemade range travels from here to tables across India.</p></div><div><BookOpen /><small>ORDER SUPPORT</small><h2>Already placed an order?</h2><p>Log in and open Help & support to keep the entire conversation with your order.</p><Link className="text-link" to="/login">Go to my account</Link></div></div></section></Layout>;
}

const journalPosts = [
  { title: 'Why homemade achar tastes different', text: 'Sun, spice and patience transform simple seasonal produce into something unforgettable.', image: '/assets/products/achar-hero.webp', category: 'THE CRAFT OF ACHAR', time: '4 min read' },
  { title: 'The comfort of a desi ghee laddoo', text: 'A small sweet with a generous history across Indian family kitchens.', image: '/assets/products/sweets-hero.webp', category: 'FOOD & MEMORY', time: '3 min read' },
  { title: 'Building the perfect masala dabba', text: 'Six essentials that make everyday cooking fragrant and effortless.', image: '/assets/products/masala-hero.webp', category: 'FROM THE RASOI', time: '5 min read' },
  { title: 'What makes a gift feel personal', text: 'Thoughtful food gifting is less about excess and more about a sense of home.', image: '/assets/products/hamper-hero.webp', category: 'GIFTING WELL', time: '4 min read' },
];

function Blogs() {
  return <Layout><section className="journal-page"><header><small>THE RASOIYAA JOURNAL</small><h1>Food stories worth lingering over.</h1><p>Recipes, rituals and the small kitchen wisdom that keeps flavour—and memory—alive.</p></header><article className="journal-feature"><img src={journalPosts[0].image} alt="" /><div><small>{journalPosts[0].category}</small><h2>{journalPosts[0].title}</h2><p>{journalPosts[0].text}</p><span>{journalPosts[0].time}</span><button className="text-link">Read story</button></div></article><div className="blog-grid">{journalPosts.slice(1).map(post => <article key={post.title}><img src={post.image} alt="" /><small>{post.category}</small><h2>{post.title}</h2><p>{post.text}</p><footer><span>{post.time}</span><button className="text-link">Read story</button></footer></article>)}</div></section></Layout>;
}

const policyContent: Record<string, { title: string; eyebrow: string; intro: string; sections: [string, string][] }> = {
  privacy: { title: 'Privacy, without the fine-print fog.', eyebrow: 'PRIVACY POLICY', intro: 'We collect only what helps us serve your order and your account. We never sell personal information.', sections: [['What we collect', 'Contact, delivery and order information that you share with us, plus the minimum technical information needed to keep the website secure.'], ['How we use it', 'To process orders, provide support, improve the store and send offers only when you have chosen to receive them.'], ['Your choices', 'You can update account details and communication preferences from your profile, or write to us for access or deletion requests.']] },
  refund: { title: 'If something is not right, tell us quickly.', eyebrow: 'RETURNS & REFUNDS', intro: 'Food deserves special care. We handle damaged, incorrect or unsafe deliveries personally and promptly.', sections: [['Eligible concerns', 'Contact us within 48 hours when an item arrives damaged, incorrect, open or unsafe. Include clear photographs so we can help quickly.'], ['Food safety', 'For safety reasons, correctly delivered and opened food cannot be returned for a change of mind.'], ['Our resolution', 'Depending on the concern, we may replace the item, issue store credit or arrange an appropriate refund.']] },
  terms: { title: 'A straightforward agreement between our kitchen and yours.', eyebrow: 'TERMS OF SERVICE', intro: 'By ordering from Rasoiyaa, you agree to provide accurate details, use the store fairly and receive your cash-on-delivery parcel.', sections: [['Orders', 'An order is confirmed after our system accepts it. We may contact you to verify delivery information or availability.'], ['Pricing', 'Current product prices, automatic multi-buy savings and delivery charges are shown before you place the order.'], ['Responsible use', 'Do not misuse accounts, attempt unauthorised access or interfere with the store and its services.']] },
  shipping: { title: 'Packed carefully. Sent thoughtfully.', eyebrow: 'SHIPPING & EXCHANGE', intro: 'We prepare each parcel to travel well and keep you informed from confirmation to delivery.', sections: [['Processing', 'Orders are normally prepared within 1–3 working days. Small-batch or festive products can occasionally need longer.'], ['Delivery', 'Timelines depend on destination and courier service. Delivery is complimentary when your discounted order value crosses the displayed threshold.'], ['Changes', 'Placed or confirmed orders can be cancelled online. For address changes, contact support before the parcel is packed.']] },
};

function Policy() {
  const { type } = useParams();
  const content = policyContent[type || 'privacy'] || policyContent.privacy;
  return <Layout><section className="policy-page"><header><small>{content.eyebrow}</small><h1>{content.title}</h1><p>{content.intro}</p><span>Last updated · 14 December 2026</span></header><div className="policy-body">{content.sections.map(([title, body]) => <section key={title}><CheckCircle2 /><div><h2>{title}</h2><p>{body}</p></div></section>)}<aside><h3>Still have a question?</h3><p>Write to hello@rasoiyaa.in and we will explain anything in plain language.</p><Link className="button" to="/contact">Contact our team</Link></aside></div></section></Layout>;
}

function NotFound() {
  return <Layout><section className="not-found"><span>404</span><small>THIS JAR IS EMPTY</small><h1>We could not find that flavour.</h1><p>The page may have moved, but the good food is still here.</p><div><Link to="/shop" className="button">Explore the shop</Link><Link to="/" className="button ghost">Back home</Link></div></section></Layout>;
}

export default function App() {
  const location = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);
  return <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/shop" element={<Shop />} />
    <Route path="/collections/:kind" element={<Collection />} />
    <Route path="/products/:slug" element={<ProductPage />} />
    <Route path="/login" element={<Login />} />
    <Route path="/auth/callback" element={<Navigate to="/account" />} />
    <Route path="/checkout" element={<Checkout />} />
    <Route path="/account" element={<CustomerPortal />} />
    <Route path="/admin" element={<AdminPage />} />
    <Route path="/about" element={<About />} />
    <Route path="/contact" element={<Contact />} />
    <Route path="/blogs" element={<Blogs />} />
    <Route path="/policies/:type" element={<Policy />} />
    <Route path="*" element={<NotFound />} />
  </Routes>;
}
