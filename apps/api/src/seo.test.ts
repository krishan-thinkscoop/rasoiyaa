import { describe, expect, it } from 'vitest';
import { buildSeo, injectSeo, leadImageFor, renderSeoHead } from './seo.js';

describe('search metadata',()=>{
  it('creates indexable home metadata with site and store entities',()=>{
    const seo=buildSeo('/','');
    expect(seo.title).toContain('Homemade Achaar');
    expect(seo.canonical).toBe('https://gharkeswaad.in/');
    const head=renderSeoHead(seo);
    expect(head).toContain('WebSite');
    expect(head).toContain('OnlineStore');
    expect(head).toContain('SearchAction');
    expect(head).toContain('SiteNavigationElement');
    expect(head).toContain('OfferCatalog');
    expect(head).toContain('max-image-preview:large');
    expect(head).toContain('/assets/og-share-v3.jpg');
    expect(head).toContain('property="og:image:type" content="image/jpeg"');
    expect(head).toContain('property="og:image:width" content="1200"');
    expect(head).toContain('property="og:image:height" content="630"');
  });

  it('marks filtered catalogue URLs noindex while keeping the shop canonical',()=>{
    const seo=buildSeo('/shop','?sort=price-asc');
    expect(seo.robots).toBe('noindex,follow');
    expect(seo.canonical).toBe('https://gharkeswaad.in/shop');
  });

  it('creates merchant product data without inventing customer review markup',()=>{
    const seo=buildSeo('/products/aam-ka-achaar','',{title:'Aam ka Achaar',slug:'aam-ka-achaar',subtitle:'Traditional mango pickle',description:'Raw mango and spices.',image:'/assets/products/cards/aam-ka-achaar.webp',category:'Achaar',available:true,price:399,ingredients:['Raw mango','Mustard oil','Spices'],allergens:['Mustard'],storageInstructions:'Use a clean, dry spoon.',shelfLife:'Best before 6 months',variants:[{sku:'GKS-AA-250',title:'250 g',price:399,stock:10}]});
    const head=renderSeoHead(seo);
    expect(head).toContain('"Product"');
    expect(head).toContain('GKS-AA-250');
    expect(head).toContain('InStock');
    expect(head).not.toContain('aggregateRating');
    expect(head).not.toContain('"Review"');
    expect(head).toContain('additionalProperty');
    expect(head).toContain('Raw mango');
  });

  it('describes visible catalogue products as a collection item list',()=>{
    const head=renderSeoHead(buildSeo('/collections/ghee','',null,[{title:'Ghar ka Cow Ghee',slug:'cow-ghee',image:'/assets/products/cards/cow-ghee.webp',category:'Ghee',price:799,available:true}]));
    expect(head).toContain('CollectionPage');
    expect(head).toContain('ItemList');
    expect(head).toContain('Ghar ka Cow Ghee');
    expect(head).toContain('https://gharkeswaad.in/products/cow-ghee');
  });

  it('adds ratings only from genuine verified-purchase reviews',()=>{
    const seo=buildSeo('/products/besan-ladoo','',{title:'Besan ke Ladoo',slug:'besan-ladoo',description:'Slow-roasted besan ladoos.',image:'/assets/products/cards/besan-ladoo.webp',category:'Homemade Sweets',available:true,price:399,verifiedReviews:[{rating:5,title:'Tastes like home',body:'Fresh, fragrant and beautifully made.',customerName:'Anita',createdAt:'2026-12-15T10:00:00+05:30'}]});
    const head=renderSeoHead(seo);
    expect(head).toContain('aggregateRating');
    expect(head).toContain('"reviewCount":1');
    expect(head).toContain('"Review"');
    expect(head).toContain('Tastes like home');
  });

  it('publishes a complete answer hub with FAQ structured data',()=>{
    const head=renderSeoHead(buildSeo('/answers',''));
    expect(head).toContain('FAQPage');
    expect(head).toContain('Where does Ghar ke Swaad deliver?');
  });

  it('keeps customer text literal when it contains replacement patterns',()=>{
    const source='<head><meta name="description" content="old"/><meta name="seo-placeholder" content="replace"/><title>Old</title></head><div id="root"></div>';
    const page={...buildSeo('/about',''),title:"Great $& value $' deal",description:'Costs $1 and $` more'};
    const output=injectSeo(source,page);
    expect(output).toContain("<title>Great $&amp; value $' deal</title>");
    expect(output).toContain('content="Costs $1 and $` more"');
    expect(output.match(/<title>/g)).toHaveLength(1);
  });

  it('injects unique title, description and canonical into the initial HTML',()=>{
    const source='<head><meta name="description" content="old"/><meta name="seo-placeholder" content="replace"/><title>Old</title></head>';
    const output=injectSeo(source,buildSeo('/about',''));
    expect(output).toContain('<title>Our Family Kitchen Story | Ghar ke Swaad</title>');
    expect(output).toContain('rel="canonical" href="https://gharkeswaad.in/about"');
    expect(output).not.toContain('seo-placeholder');
  });

  it('places meaningful page content and links in the initial HTML for non-JavaScript crawlers',()=>{
    const source='<head><meta name="description" content="old"/><meta name="seo-placeholder" content="replace"/><title>Old</title></head><body><div id="root"></div></body>';
    const output=injectSeo(source,buildSeo('/answers',''));
    expect(output).toContain('class="seo-fallback"');
    expect(output).toContain('<h1>Ghar ke Swaad Answers</h1>');
    expect(output).toContain('href="/shop"');
  });

  it('preloads the lead photo each page really shows', () => {
    const html = '<html><head><title>x</title><link rel="preload" as="image" href="/assets/photos/hero.webp" imagesrcset="/assets/photos/hero-960.webp 960w" imagesizes="100vw" fetchpriority="high"/></head><body><div id="root"></div></body></html>';
    const seo = buildSeo('/', '');
    expect(leadImageFor('/')).toBe('hero');
    expect(leadImageFor('/shop')).toBe('shop-hero');
    expect(leadImageFor('/collections/achar')).toBe('shop-hero');
    expect(leadImageFor('/products/x', '//evil.example/a.webp')).toBeNull();
    const shop = injectSeo(html, seo, 'shop-hero');
    expect(shop).toContain('href="/assets/photos/hero-960.webp" media="(max-width: 760px)"');
    expect(shop).toContain('href="/assets/photos/hero.webp" media="(min-width: 761px)"');
    expect(shop).not.toContain('imagesrcset');
    expect(leadImageFor('/about')).toBeNull();
    expect(leadImageFor('/products/besan-ladoo', '/assets/products/cards/besan-ladoo.webp')).toBe('/assets/products/cards/besan-ladoo.webp');
    expect(leadImageFor('/products/x', 'https://evil.example/a.webp"><script>')).toBeNull();
    expect(injectSeo(html, seo, 'hero')).toContain('hero-960.webp');
    expect(injectSeo(html, seo, null)).not.toContain('rel="preload"');
    const product = injectSeo(html, seo, '/assets/products/cards/besan-ladoo.webp');
    expect(product).toContain('<link rel="preload" as="image" href="/assets/products/cards/besan-ladoo.webp" fetchpriority="high"/>');
    expect(product).not.toContain('hero.webp');
  });
});
