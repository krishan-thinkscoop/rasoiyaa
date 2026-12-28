const { chromium } = require('playwright');

const baseUrl = process.argv[2] || 'http://localhost:5173';
const chromePath = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const viewports = [
  { name: 'desktop', width: 1440, height: 1000 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'mobile', width: 390, height: 844 },
];

(async () => {
const browser = await chromium.launch({ headless: true, executablePath: chromePath });
const productsResponse = await fetch(`${baseUrl}/api/products?limit=60&available=true`);
if (!productsResponse.ok) throw new Error(`Product API returned ${productsResponse.status}`);
const products = await productsResponse.json();
const productRoutes = products.items.map((product) => `/products/${product.slug}`);
const routes = [
  '/', '/shop', '/collections/achar', '/collections/sweets', '/collections/chutney', '/collections/ghee',
  ...productRoutes,
  '/about', '/contact', '/blogs',
  '/blogs/why-homemade-achaar-tastes-different',
  '/blogs/comfort-of-a-desi-ghee-ladoo',
  '/blogs/why-traditionally-prepared-ghee-smells-different',
  '/blogs/what-makes-a-gift-feel-personal',
  '/login', '/forgot-password', '/verify-email', '/checkout', '/account', '/admin',
  '/policies/privacy', '/policies/refund', '/policies/terms', '/policies/shipping', '/does-not-exist',
];

const failures = [];
let checked = 0;
for (const viewport of viewports) {
  const page = await browser.newPage({ viewport });
  page.setDefaultTimeout(10000);
  const runtimeErrors = [];
  page.on('pageerror', (error) => runtimeErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') runtimeErrors.push(message.text());
  });

  for (const route of routes) {
    runtimeErrors.length = 0;
    const response = await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.locator('h1').first().waitFor({state:'visible',timeout:5000}).catch(()=>{});
    checked += 1;
    const result = await page.evaluate(() => ({
      title: document.title,
      h1: document.querySelector('h1')?.textContent?.trim() || '',
      oldBrand: /Ghar ka Swaad|Rasoiyaa|Nani(?:'s)? Pitara/i.test(document.body.innerText),
      brokenImages: [...document.images].filter((image) => image.complete && image.naturalWidth === 0).map((image) => image.src),
      nativeSelects: document.querySelectorAll('select').length,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 2,
      logo: document.querySelector('.brand img')?.getAttribute('src') || '',
      favicon: document.querySelector('link[rel="icon"]')?.getAttribute('href') || '',
    }));
    const expectedStatus=route==='/does-not-exist'?404:200;
    if (!response || response.status() !== expectedStatus) failures.push({ viewport: viewport.name, route, issue: `HTTP ${response?.status() || 'none'}, expected ${expectedStatus}` });
    if (!result.h1) failures.push({ viewport: viewport.name, route, issue: 'Missing H1' });
    if (result.oldBrand) failures.push({ viewport: viewport.name, route, issue: 'Old brand text visible' });
    if (result.brokenImages.length) failures.push({ viewport: viewport.name, route, issue: 'Broken images', details: result.brokenImages });
    if (result.nativeSelects) failures.push({ viewport: viewport.name, route, issue: `${result.nativeSelects} native selects` });
    if (result.overflow) failures.push({ viewport: viewport.name, route, issue: 'Horizontal overflow' });
    if (result.logo && !['/assets/ghar-ke-swaad-logo-v1.webp','/assets/ghar-ke-swaad-logo-520.webp'].includes(result.logo)) failures.push({ viewport: viewport.name, route, issue: `Wrong logo ${result.logo}` });
    if (result.favicon !== '/favicon.svg') failures.push({ viewport: viewport.name, route, issue: 'Missing branded favicon' });
    const relevantRuntimeErrors=route==='/does-not-exist'?runtimeErrors.filter(message=>!message.includes('404 (Not Found)')):runtimeErrors;
    if (relevantRuntimeErrors.length) failures.push({ viewport: viewport.name, route, issue: 'Runtime errors', details: [...relevantRuntimeErrors] });
  }
  console.error(`[qa] ${viewport.name}: route sweep complete`);

  await page.goto(`${baseUrl}/blogs`, { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Read story' }).first().click();
  await page.waitForURL('**/blogs/why-homemade-achaar-tastes-different');
  if (!await page.getByRole('heading', { name: 'Why homemade achaar tastes different' }).isVisible()) {
    failures.push({ viewport: viewport.name, route: '/blogs', issue: 'Story link did not open a readable article' });
  }

  await page.goto(`${baseUrl}${productRoutes[0]}`, { waitUntil: 'networkidle' });
  if(await page.locator('.no-reviews').count())failures.push({viewport:viewport.name,route:productRoutes[0],issue:'Empty review placeholder is visible'});
  await page.getByRole('button', { name: /Zoom .* photo/ }).click();
  if(!await page.getByRole('dialog',{name:/enlarged photo/}).isVisible())failures.push({viewport:viewport.name,route:productRoutes[0],issue:'Product photo zoom did not open'});
  await page.getByRole('button',{name:'Close enlarged photo'}).click();
  console.error(`[qa] ${viewport.name}: journal and zoom complete`);

  await page.goto(`${baseUrl}/shop`, { waitUntil: 'networkidle' });
  await page.evaluate(()=>window.scrollTo(0,Math.min(1200,document.body.scrollHeight-window.innerHeight)));
  await page.locator('.product-card .product-info > a').first().click();
  await page.waitForURL('**/products/**');
  await page.locator('.product-page').waitFor({state:'visible'});
  const productScrollTop=await page.evaluate(()=>window.scrollY);
  if(productScrollTop>2)failures.push({viewport:viewport.name,route:'/shop',issue:'Product navigation did not reset scroll to top',details:productScrollTop});
  console.error(`[qa] ${viewport.name}: route scroll complete`);

  await page.goto(`${baseUrl}/shop`, { waitUntil: 'networkidle' });
  const alignment = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('.product-card')].slice(0, 8);
    const groups = new Map();
    for (const card of cards) {
      const top = Math.round(card.getBoundingClientRect().top);
      if (!groups.has(top)) groups.set(top, []);
      groups.get(top).push(card);
    }
    return [...groups.values()].filter((group) => group.length > 1).map((group) => ({
      prices: group.map((card) => Math.round(card.querySelector('.price')?.getBoundingClientRect().top || 0)),
      buttons: group.map((card) => Math.round(card.querySelector('.product-info > .button')?.getBoundingClientRect().bottom || 0)),
    }));
  });
  for (const row of alignment) {
    if (Math.max(...row.prices) - Math.min(...row.prices) > 2) failures.push({ viewport: viewport.name, route: '/shop', issue: 'Price rows are misaligned', details: row.prices });
    if (Math.max(...row.buttons) - Math.min(...row.buttons) > 2) failures.push({ viewport: viewport.name, route: '/shop', issue: 'Card buttons are misaligned', details: row.buttons });
  }
  console.error(`[qa] ${viewport.name}: card alignment complete`);

  await page.goto(`${baseUrl}/shop?category=Ghee&size=500%20ml&sort=popular`, { waitUntil: 'networkidle' });
  const appliedFilters = page.getByLabel('Applied filters');
  if (!await appliedFilters.isVisible()) failures.push({ viewport: viewport.name, route: '/shop', issue: 'Applied filter chips are missing' });
  if (!await page.getByRole('button', { name: 'Sort products' }).textContent().then(text => text?.includes('Most popular'))) failures.push({ viewport: viewport.name, route: '/shop', issue: 'Popular sort is not selected' });
  const removeSize = page.getByRole('button', { name: 'Remove 500 ml filter' });
  if (!await removeSize.isVisible()) failures.push({ viewport: viewport.name, route: '/shop', issue: 'Pack-size filter cannot be removed individually' });
  else {
    await removeSize.click();
    await page.waitForURL(url => !url.searchParams.has('size'));
  }
  console.error(`[qa] ${viewport.name}: filters complete`);

  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Set delivery PIN code' }).click();
  await page.getByRole('textbox', { name: 'Delivery PIN code' }).fill('160001');
  const deliveryResponse=page.waitForResponse(response=>response.url().includes('/api/serviceability/160001')&&response.ok());
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await deliveryResponse;
  const deliveryResult=page.getByText(/Great news\. We deliver here in \d+ to \d+ working days\./);
  if(!await deliveryResult.waitFor({state:'visible',timeout:4000}).then(()=>true,()=>false))failures.push({viewport:viewport.name,route:'/',issue:'Delivery PIN availability result is missing'});
  await page.getByRole('textbox', { name: 'Delivery PIN code' }).fill('110001');
  const rejectionResponse=page.waitForResponse(response=>response.url().includes('/api/serviceability/110001')&&response.ok());
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await rejectionResponse;
  const rejectionResult=page.getByText(/currently deliver only across Chandigarh, Mohali, Panchkula/i);
  if(!await rejectionResult.waitFor({state:'visible',timeout:4000}).then(()=>true,()=>false))failures.push({viewport:viewport.name,route:'/',issue:'Out-of-area delivery PIN was not rejected'});
  console.error(`[qa] ${viewport.name}: delivery check complete`);

  await page.goto(`${baseUrl}/shop`, { waitUntil: 'networkidle' });
  const variantCard = page.locator('.product-card').filter({ has: page.locator('.variant-select') }).first();
  if (await variantCard.count()) {
    await variantCard.getByRole('button', { name: 'Add to bag' }).click();
    const bagLabel = await page.locator('.cart-button').getAttribute('aria-label');
    if (!bagLabel || !/1 item.*total ₹/i.test(bagLabel)) failures.push({ viewport: viewport.name, route: '/shop', issue: 'Header bag does not expose item count and total', details: bagLabel });
    const cartVariant = page.locator('.cart-variant-select .custom-select-trigger').first();
    if (await cartVariant.count()) {
      const before = (await cartVariant.textContent())?.trim();
      await cartVariant.click();
      const choices = page.locator('.cart-variant-select [role="option"]');
      if (await choices.count() > 1) {
        await choices.nth(1).click();
        const after = (await cartVariant.textContent())?.trim();
        if (before === after) failures.push({ viewport: viewport.name, route: '/shop', issue: 'Variant did not change inside the bag' });
      }
    }
  } else failures.push({ viewport: viewport.name, route: '/shop', issue: 'No product exposes a configurable variant' });
  console.error(`[qa] ${viewport.name}: cart interactions complete`);
  await page.close();
}

await browser.close();
console.log(JSON.stringify({ baseUrl, products: products.items.length, routes: routes.length, viewports: viewports.length, checked, failures }, null, 2));
if (failures.length) process.exitCode = 1;
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
