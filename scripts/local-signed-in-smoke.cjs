// Local smoke test of the signed-in screens: opens every account and admin tab and fails on any page crash or console error.
// Uses the local test logins from .env.example. Usage: node scripts/local-signed-in-smoke.cjs [baseUrl]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.argv[2] || 'http://localhost:5173';
const env = Object.fromEntries(fs.readFileSync(path.join(__dirname, '..', '.env.example'), 'utf8').split('\n')
  .filter(line => line.includes('=') && !line.startsWith('#')).map(line => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1).trim()]));

const runs = [
  { who: 'customer', email: env.LOCAL_QA_CUSTOMER_EMAIL, password: env.LOCAL_QA_CUSTOMER_PASSWORD, pages: ['/account', '/account?tab=orders', '/account?tab=orders&status=delivered', '/account?tab=support', '/account?tab=favourites', '/account?tab=addresses', '/account?tab=profile', '/account?tab=security', '/checkout', '/favourites'] },
  { who: 'staff', email: env.SEED_SUPERADMIN_EMAIL, password: env.SEED_SUPERADMIN_PASSWORD, pages: ['/admin', '/admin?tab=orders', '/admin?tab=orders&show=cash', '/admin?tab=orders&show=nonsense', '/admin?tab=support', '/admin?tab=products', '/admin?tab=reviews', '/admin?tab=security', '/admin?tab=storefront', '/admin?tab=users', '/admin?tab=audit'] },
];

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const failures = [];
  let checked = 0;
  for (const run of runs) {
    for (const width of [390, 1366]) {
      const page = await browser.newPage({ viewport: { width, height: 844 } });
      let current = '';
      page.on('pageerror', error => failures.push({ who: run.who, width, page: current, issue: error.message.slice(0, 200) }));
      page.on('console', message => { if (message.type() === 'error' && !/Failed to load resource/.test(message.text())) failures.push({ who: run.who, width, page: current, issue: message.text().slice(0, 200) }); });
      await page.goto(`${BASE}/login`);
      const status = await page.evaluate(async ([email, password]) => (await fetch('/api/auth/login', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }) })).status, [run.email, run.password]);
      if (status !== 200) { failures.push({ who: run.who, width, page: '/login', issue: `Test login returned ${status}` }); await page.close(); continue; }
      for (const target of run.pages) {
        current = target;
        await page.goto(BASE + target, { waitUntil: 'networkidle' });
        await page.waitForTimeout(300);
        checked += 1;
        const heading = await page.locator('h1').first().innerText().catch(() => '');
        if (!heading.trim()) failures.push({ who: run.who, width, page: target, issue: 'No main heading: the page may be blank' });
        // Press every filter chip on the page, so a filter that crashes the screen is caught too.
        for (const chip of await page.locator('.order-filters button').all()) { await chip.click(); await page.waitForTimeout(120); checked += 1; }
        if (!(await page.locator('h1').count())) failures.push({ who: run.who, width, page: target, issue: 'The page went blank after pressing a filter' });
        if (new URL(page.url()).pathname === '/login') failures.push({ who: run.who, width, page: target, issue: 'Sent back to the login page' });
      }
      await page.close();
    }
  }
  console.log(JSON.stringify({ checked, failures }, null, 1));
  await browser.close();
  process.exit(failures.length ? 1 : 0);
})();
