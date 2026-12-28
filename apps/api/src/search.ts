/**
 * Product search helpers. Shoppers type the same food many ways
 * (laddu / ladoo, achar / pickle, nimbu / lemon), so each word is expanded
 * to its known spellings and every word must match somewhere on the product.
 */
const SYNONYM_GROUPS: string[][] = [
  ['ladoo', 'laddu', 'laddoo', 'ladu', 'laddoos', 'ladoos', 'laddus'],
  ['achaar', 'achar', 'pickle', 'pickles', 'aachar'],
  ['chutney', 'chatni', 'chutni', 'chutneys'],
  ['barfi', 'burfi', 'burfee', 'barfee'],
  ['mirch', 'mirchi', 'chilli', 'chili', 'chillies', 'chilies'],
  ['nimbu', 'lemon', 'neembu', 'nimboo', 'lime'],
  ['aam', 'mango', 'mangoes'],
  ['lehsun', 'garlic', 'lahsun', 'lasun'],
  ['adrak', 'ginger'],
  ['gajar', 'carrot', 'carrots'],
  ['gobhi', 'cauliflower', 'gobi'],
  ['shalgam', 'turnip'],
  ['haldi', 'turmeric'],
  ['imli', 'tamarind'],
  ['nariyal', 'coconut'],
  ['besan', 'gram flour'],
  ['ghee', 'ghi'],
  ['mithai', 'sweets', 'mithaai', 'gift', 'gifts', 'gifting', 'hamper', 'diwali', 'festival', 'festive'],
  ['meetha', 'sweet', 'mitha'],
  ['gujiya', 'gujia', 'ghughra'],
  ['panjiri', 'panjeeri'],
  ['spicy', 'teekha', 'tikha', 'teekhi', 'hot'],
  ['chatpata', 'tangy', 'chatpati'],
  ['khoya', 'khoye', 'mawa', 'khoa'],
  ['alsi', 'flaxseed', 'flax'],
  ['methi', 'fenugreek'],
  ['gond', 'gondh', 'edible gum'],
  ['dates', 'khajoor', 'khajur', 'date'],
];

/** Phrases that mean something different from their separate words. */
const PHRASES: Array<[RegExp, string]> = [
  [/\b(sugar[\s-]?free|no sugar|without sugar|sugarless)\b/g, 'no added sugar'],
  [/\bdry[\s-]?fruits?\b/g, 'dry fruit'],
];

const SEARCH_FIELDS = ['title', 'englishName', 'hindiName', 'subtitle', 'category', 'flavors', 'description', 'ingredients'] as const;
const FIELD_WEIGHT: Record<(typeof SEARCH_FIELDS)[number], number> = { title: 10, englishName: 8, hindiName: 8, category: 5, flavors: 4, subtitle: 3, ingredients: 2, description: 1 };

export const escapeSearchRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Splits a query into lowercase words, dropping filler words. */
export function tokenize(raw: string): string[] {
  // Words that describe every product here, or a pack size, say nothing about which product is wanted.
  const filler = new Set(['ka', 'ke', 'ki', 'of', 'the', 'and', 'with', 'for', 'a', 'desi', 'homemade', 'ghar', 'pack', 'jar', 'kg', 'g', 'gm', 'gms', 'gram', 'grams', 'ml', 'l', 'ltr', 'litre', 'liter', 'buy', 'online']);
  const phrased = PHRASES.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), // Control characters (a stray NUL, for one) are not part of any word, and the database refuses them in a pattern.
    raw.replace(/[\u0000-\u001f\u007f]/g, ' ').toLowerCase().slice(0, 80));
  const words = phrased.split(/[\s,]+/).map(word => word.trim()).filter(Boolean);
  const meaningful = words.filter(word => !filler.has(word) && !/^\d+(\.\d+)?(kg|g|gm|ml|l)?$/.test(word));
  return (meaningful.length ? meaningful : words).slice(0, 6);
}

/** Every spelling a shopper might use for one word. */
export function expandTerm(term: string): string[] {
  const group = SYNONYM_GROUPS.find(list => list.includes(term));
  if (group) return group;
  return term.length > 3 && term.endsWith('s') ? [term, term.slice(0, -1)] : [term];
}

/** Mongo filter: every word must match at least one searchable field. */
export function buildSearchFilter(raw: string): Record<string, unknown> | null {
  const tokens = tokenize(raw);
  if (!tokens.length) return null;
  return {
    $and: tokens.map(token => ({
      $or: expandTerm(token).flatMap(term => SEARCH_FIELDS.map(field => ({ [field]: { $regex: escapeSearchRegex(term), $options: 'i' } }))),
    })),
  };
}

type Searchable = Partial<Record<(typeof SEARCH_FIELDS)[number], unknown>>;

/** Higher is more relevant: a title match beats an ingredient mention. */
export function relevance(product: Searchable, raw: string): number {
  return tokenize(raw).reduce((score, token) => {
    const terms = expandTerm(token);
    const best = SEARCH_FIELDS.reduce((max, field) => {
      const value = product[field];
      const text = (Array.isArray(value) ? value.join(' ') : typeof value === 'string' ? value : '').toLowerCase();
      return terms.some(term => text.includes(term)) ? Math.max(max, FIELD_WEIGHT[field]) : max;
    }, 0);
    return score + best;
  }, 0);
}
