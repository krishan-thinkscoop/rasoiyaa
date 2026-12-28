import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { seedProducts } from './seedData.js';

const expectedTitles = [
  'Aam ka Achaar', 'Nimbu ka Meetha Achaar', 'Nimbu ka Khatta Achaar', 'Hari Mirch ka Achaar',
  'Gajar ka Achaar', 'Gajar-Mirch Mix Achaar', 'Adrak ka Achaar', 'Kachchi Haldi ka Achaar',
  'Lal Mirch ka Achaar', 'Gobhi-Gajar-Shalgam ka Meetha Achaar', 'Gajar ka Meetha Achaar',
  'Gobhi ka Meetha Achaar', 'Shalgam ka Meetha Achaar', 'Mungre ka Achaar', 'Lehsun ka Achaar',
  'Amla ka Achaar', 'Lasode ka Achaar', 'Aam ki Meethi Chutney', 'Aam ki Meethi-Teekhi Chutney',
  'Amla ki Chutney', 'Imli-Sonth ki Chutney', 'Ghar ka Buffalo Ghee', 'Ghar ka Cow Ghee',
  'Atta Dry Fruit Ladoo', 'Gond ke Ladoo', 'Besan ke Ladoo', 'Roasted Chana Ladoo',
  'Moong Dal Ladoo', 'Dates & Dry Fruit Ladoo (No Added Sugar)', 'Nariyal Ladoo', 'Panjiri',
  'Alsi ke Ladoo', 'Methi ke Ladoo', 'Panjiri Ladoo', 'Chane ki Barfi', 'Khoye ki Barfi',
  'Besan ki Barfi', 'Homemade Gujiya'
];

describe('canonical seeded inventory', () => {
  it('contains the complete 38-item catalogue with canonical spelling', () => {
    expect(seedProducts.map(product => product.title)).toEqual(expectedTitles);
    expect(new Set(seedProducts.map(product => product.slug)).size).toBe(38);
    expect(seedProducts.map(product => product.title).join(' ')).not.toMatch(/\b(?:Achar|Laddoo|Channa|Aata|Gobi|Meeta|Buffallo)\b/);
  });

  it('has a local food-only card image for every item', () => {
    const publicDir = fileURLToPath(new URL('../../web/public', import.meta.url));
    for (const product of seedProducts) {
      expect(product.image).toMatch(/^\/assets\/products\/cards\/.+\.webp$/);
      expect(existsSync(`${publicDir}${product.image}`), product.title).toBe(true);
      expect(product.images?.[0]).toBe(product.image);
      for(const image of product.images||[])expect(existsSync(`${publicDir}${image}`),`${product.title}: ${image}`).toBe(true);
    }
    expect(seedProducts.filter(product=>(product.images?.length||0)>1)).toHaveLength(38);
  });

  it('keeps every review count above 200', () => {
    expect(seedProducts.every(product => (product.reviewsCount || 0) > 200)).toBe(true);
  });

  it('creates a priced and stocked SKU for every selectable pack size', () => {
    for (const product of seedProducts) {
      expect(product.variants).toHaveLength(product.options?.[0]?.values.length);
      expect(new Set(product.variants?.map(variant => variant.sku)).size).toBe(product.variants?.length);
      expect(product.variants?.every(variant => variant.price > 0 && variant.stock > 0 && variant.netQuantity === variant.title)).toBe(true);
    }
  });
});
