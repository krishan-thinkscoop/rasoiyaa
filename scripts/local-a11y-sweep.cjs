const { chromium } = require('playwright');
// Local accessibility sweep: missing alt text, unnamed buttons, unlabelled fields, heading order, sideways scroll, small tap targets.
// Usage: node scripts/local-a11y-sweep.cjs [baseUrl]   (prints {} when clean)
const BASE = process.argv[2] || 'http://localhost:5173';
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const out = {};
  for (const [w, h] of [[320, 640], [390, 844], [768, 1024], [1000, 800], [1366, 800]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    for (const path of ['/', '/shop', '/products/aam-ka-achaar', '/about', '/contact', '/answers', '/blogs', '/track-order', '/login', '/forgot-password', '/checkout', '/policies/refund', '/favourites']) {
      await page.goto(BASE + path, { waitUntil: 'networkidle' }).catch(() => {});
      await page.waitForTimeout(500);
      const r = await page.evaluate(() => {
        const vis = e => { const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
        const name = e => (e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.textContent || e.getAttribute('title') || '').trim();
        const issues = [];
        document.querySelectorAll('img').forEach(i => { if (!i.hasAttribute('alt')) issues.push('img no alt ' + i.src.slice(-40)); });
        document.querySelectorAll('button,a[href]').forEach(e => { if (vis(e) && !name(e) && !e.querySelector('img[alt]:not([alt=""])')) issues.push(e.tagName + ' no name ' + e.outerHTML.slice(0, 90)); });
        document.querySelectorAll('input:not([type=hidden]),select,textarea').forEach(e => { if (!vis(e)) return; const ok = e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.closest('label') || (e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`)); if (!ok) issues.push('field no label ' + e.outerHTML.slice(0, 100)); });
        const h1 = document.querySelectorAll('h1').length; if (h1 !== 1) issues.push('h1 count ' + h1);
        let prev = 0; document.querySelectorAll('h1,h2,h3,h4').forEach(h => { if (!vis(h)) return; const l = +h.tagName[1]; if (prev && l > prev + 1) issues.push(`heading jump h${prev}->h${l}: ${h.textContent.slice(0, 40)}`); prev = l; });
        if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('horizontal overflow ' + document.documentElement.scrollWidth);
        document.querySelectorAll('button,a[href],input,select').forEach(e => { if (!vis(e)) return; const b = e.getBoundingClientRect(); if (innerWidth < 500 && (b.width < 24 || b.height < 24) && b.width > 0 && !e.closest('p,li,small,span,label,h1,h2,h3')) issues.push(`small tap ${Math.round(b.width)}x${Math.round(b.height)} ` + (name(e) || e.outerHTML).slice(0, 50)); });
        const ids = {}; document.querySelectorAll('[id]').forEach(e => { ids[e.id] = (ids[e.id] || 0) + 1; }); Object.entries(ids).forEach(([k, v]) => { if (v > 1) issues.push('duplicate id ' + k); });
        return [...new Set(issues)];
      });
      if (r.length) out[`${w} ${path}`] = r.slice(0, 8);
    }
    await page.close();
  }
  console.log(JSON.stringify(out, null, 1));
  await browser.close();
})();
