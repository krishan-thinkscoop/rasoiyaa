const { chromium } = require('playwright');
// Local colour-contrast sweep (WCAG AA: 4.5 for text, 3 for large text) on solid backgrounds.
// Usage: node scripts/local-contrast-sweep.cjs [baseUrl]   (prints {} when clean)
const BASE = process.argv[2] || 'http://localhost:5173';
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1366, height: 800 } });
  const out = {};
  for (const path of ['/', '/shop', '/products/aam-ka-achaar', '/about', '/contact', '/answers', '/blogs', '/track-order', '/login', '/checkout', '/policies/refund']) {
    await page.goto(BASE + path, { waitUntil: 'networkidle' }).catch(() => {});
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => {
      const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
      const lum = ({ r, g, b }) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const bgOf = el => { let e = el; while (e) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none') return null; const c = parse(s.backgroundColor); if (c && c.a >= 0.95) return c; if (c && c.a > 0.05) return null; e = e.parentElement; } return { r: 255, g: 255, b: 255, a: 1 }; };
      const found = {};
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const t = walker.currentNode.textContent.trim(); if (t.length < 2) continue;
        const el = walker.currentNode.parentElement; const b = el.getBoundingClientRect(); const s = getComputedStyle(el);
        if (!b.width || !b.height || s.visibility === 'hidden' || +s.opacity < 0.9 || el.closest('.sr-only,[aria-hidden="true"],.seo-fallback')) continue;
        const fg = parse(s.color); const bg = bgOf(el); if (!fg || !bg || fg.a < 0.95) continue;
        const [a, c] = [lum(fg), lum(bg)]; const ratio = (Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05);
        const size = parseFloat(s.fontSize); const large = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700);
        if (ratio < (large ? 3 : 4.5)) { const k = `${ratio.toFixed(2)} ${s.color} on rgb(${bg.r},${bg.g},${bg.b}) ${Math.round(size)}px .${(el.className || el.tagName).toString().split(' ')[0]}`; found[k] = t.slice(0, 30); }
      }
      return found;
    });
    if (Object.keys(r).length) out[path] = r;
  }
  console.log(JSON.stringify(out, null, 1));
  await browser.close();
})();
