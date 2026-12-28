const { chromium } = require('playwright');

const baseUrl=process.argv[2]||'http://localhost:5173';
const chromePath=process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const failures=[];
const fail=(route,issue,details)=>failures.push({route,issue,...(details?{details}:{})});
const match=(html,pattern)=>html.match(pattern)?.[1]?.trim()||'';

(async()=>{
  const productsResponse=await fetch(`${baseUrl}/api/products?limit=100&available=true`);
  if(!productsResponse.ok)throw new Error(`Product API returned ${productsResponse.status}`);
  const products=(await productsResponse.json()).items;
  const sampleProduct=products[0];
  const publicRoutes=['/','/shop','/collections/achar','/collections/chutney','/collections/ghee','/collections/sweets','/about','/answers','/contact','/blogs','/blogs/why-homemade-achaar-tastes-different','/policies/shipping',`/products/${sampleProduct.slug}`];
  const titles=new Set();
  for(const route of publicRoutes){
    const response=await fetch(`${baseUrl}${route}`);const html=await response.text();
    if(response.status!==200)fail(route,`HTTP ${response.status}`);
    const title=match(html,/<title>([^<]+)<\/title>/i);const description=match(html,/<meta name="description" content="([^"]+)"\/>/i);const canonical=match(html,/<link rel="canonical" href="([^"]+)"\/>/i);const robots=match(html,/<meta name="robots" content="([^"]+)"\/>/i);
    if(!title||title==='Homemade Achaar, Ghee, Chutney & Ladoo | Ghar ke Swaad'&&route!=='/')fail(route,'Missing unique server-rendered title',title);
    if(titles.has(title))fail(route,'Duplicate title',title);titles.add(title);
    if(description.length<80||description.length>180)fail(route,'Meta description length is outside 80 to 180 characters',description.length);
    if(canonical!==`${baseUrl}${route}`)fail(route,'Canonical mismatch',canonical);
    if(!robots.includes('index,follow'))fail(route,'Public page is not indexable',robots);
    if(!html.includes('property="og:title"')||!html.includes('name="twitter:card"'))fail(route,'Social metadata missing');
    if(!route.startsWith('/products/')&&!route.startsWith('/blogs/')&&(!html.includes('/assets/og-share-v3.jpg')||!html.includes('property="og:image:type" content="image/jpeg"')||!html.includes('property="og:image:width" content="1200"')||!html.includes('property="og:image:height" content="630"')))fail(route,'WhatsApp family-photo metadata missing');
    if(!html.includes('class="seo-fallback"')||!html.includes('<h1>'))fail(route,'Crawler-visible page summary missing');
    const scripts=[...html.matchAll(/<script id="seo-jsonld-\d+"[^>]*type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    if((route==='/'||route.startsWith('/products/')||route.startsWith('/blogs/'))&&!scripts.length)fail(route,'Expected structured data is missing');
    for(const script of scripts){try{JSON.parse(script[1])}catch(error){fail(route,'Invalid JSON-LD',error.message)}}
    if(route.startsWith('/products/')){
      for(const signal of ['"offers"','"image"','"priceCurrency":"INR"','"availability"','"shippingDetails"'])if(!html.includes(signal))fail(route,`Product rich-result signal missing: ${signal}`);
      if(!html.includes('"additionalProperty"'))fail(route,'Product answer facts are missing from structured data');
    }
    if((route==='/shop'||route.startsWith('/collections/'))&&!html.includes('"ItemList"'))fail(route,'Catalogue ItemList structured data missing');
    if(route==='/'&&(!html.includes('"SearchAction"')||!html.includes('"SiteNavigationElement"')||!html.includes('"OfferCatalog"')))fail(route,'Home entity and answer-engine graph is incomplete');
    if(route==='/answers'&&!html.includes('"FAQPage"'))fail(route,'FAQ structured data missing');
  }
  const filtered=await fetch(`${baseUrl}/shop?sort=price-asc`);const filteredHtml=await filtered.text();
  if(!filteredHtml.includes('content="noindex,follow"'))fail('/shop?sort=price-asc','Filtered URL is indexable');
  if(!filteredHtml.includes('rel="canonical" href="https://gharkeswaad.in/shop"'))fail('/shop?sort=price-asc','Filtered URL canonical is wrong');
  const accountHtml=await (await fetch(`${baseUrl}/account`)).text();if(!accountHtml.includes('content="noindex,follow"'))fail('/account','Private account page is indexable');
  const missing=await fetch(`${baseUrl}/definitely-not-a-page`);if(missing.status!==404)fail('/definitely-not-a-page','Unknown route does not return HTTP 404',missing.status);
  const robots=await (await fetch(`${baseUrl}/robots.txt`)).text();if(!robots.includes(`Sitemap: ${baseUrl}/sitemap.xml`)||!robots.includes('Disallow: /api/')||robots.includes('Disallow: /account')||!robots.includes('User-agent: OAI-SearchBot')||!robots.includes('User-agent: ChatGPT-User'))fail('/robots.txt','Search and AI crawler rules are incomplete or conflicting',robots);
  const shareImagePath='/assets/og-share-v3.jpg';const shareImage=await fetch(`${baseUrl}${shareImagePath}`,{headers:{'user-agent':'WhatsApp/2.24'}});if(!shareImage.ok||!shareImage.headers.get('content-type')?.includes('image/jpeg')||Number(shareImage.headers.get('content-length')||0)>300*1024)fail(shareImagePath,'WhatsApp family photo is inaccessible, incorrectly typed, or larger than 300 KB');
  const llms=await (await fetch(`${baseUrl}/llms.txt`)).text();if(!llms.includes('# Ghar ke Swaad')||!llms.includes('/answers')||!llms.includes('/llms-full.txt'))fail('/llms.txt','LLM discovery file is incomplete');
  const llmsFull=await (await fetch(`${baseUrl}/llms-full.txt`)).text();if(!llmsFull.includes('## Product catalogue')||!llmsFull.includes(sampleProduct.title)||!llmsFull.includes(`/products/${sampleProduct.slug}`))fail('/llms-full.txt','Detailed product reference is incomplete');
  const rssResponse=await fetch(`${baseUrl}/rss.xml`);const rss=await rssResponse.text();if(!rssResponse.ok||!rssResponse.headers.get('content-type')?.includes('xml')||!rss.includes('<rss version="2.0">'))fail('/rss.xml','Journal feed is invalid');
  const sitemapResponse=await fetch(`${baseUrl}/sitemap.xml`);const sitemap=await sitemapResponse.text();if(!sitemapResponse.headers.get('content-type')?.includes('xml'))fail('/sitemap.xml','Wrong sitemap content type');
  for(const route of publicRoutes)if(!sitemap.includes(`<loc>${baseUrl}${route}</loc>`))fail('/sitemap.xml','Canonical route missing',route);
  if((sitemap.match(/<url>/g)||[]).length!==products.length+21)fail('/sitemap.xml','Unexpected URL count',(sitemap.match(/<url>/g)||[]).length);

  const browser=await chromium.launch({headless:true,executablePath:chromePath});const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.goto(`${baseUrl}/shop`,{waitUntil:'networkidle'});await page.locator('.product-card .product-info > a').first().click();await page.waitForURL('**/products/**');await page.locator('.product-page').waitFor();
  const clientMeta=await page.evaluate(()=>({title:document.title,canonical:document.querySelector('link[rel="canonical"]')?.getAttribute('href'),productSchema:[...document.querySelectorAll('script[type="application/ld+json"]')].some(node=>node.textContent?.includes('Product'))}));
  if(!clientMeta.title.includes(sampleProduct.title))fail('client-navigation','Product title did not update after SPA navigation',clientMeta);
  if(clientMeta.canonical!==`${baseUrl}/products/${sampleProduct.slug}`)fail('client-navigation','Canonical did not update after SPA navigation',clientMeta);
  if(!clientMeta.productSchema)fail('client-navigation','Product JSON-LD did not update after SPA navigation');
  await browser.close();
  console.log(JSON.stringify({baseUrl,products:products.length,routes:publicRoutes.length,sitemapUrls:(sitemap.match(/<url>/g)||[]).length,failures},null,2));
  if(failures.length)process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1});
