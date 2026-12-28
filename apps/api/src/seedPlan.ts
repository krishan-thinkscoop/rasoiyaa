/**
 * Decides which seed fields may be rewritten on every start and which belong
 * to the shop once a product exists.
 *
 * - Content (copy, photos, labels) is refreshed from the seed on each start.
 * - Commerce fields (prices, stock, availability) are written only when the
 *   product is first created, so edits made in the admin panel and stock
 *   reduced by orders survive a restart.
 * - Ratings never come from the seed. They are calculated from real reviews.
 */
const COMMERCE_FIELDS = ['price', 'compareAt', 'variants', 'options', 'available'] as const;
const NEVER_SEEDED = ['rating', 'reviewsCount'] as const;

type SeedRecord = Record<string, unknown> & { slug: string; reviewsCount?: number };

export function planSeedWrite(product: SeedRecord, options: { repairCommerce?: boolean } = {}) {
  const content: Record<string, unknown> = {};
  const commerce: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(product)) {
    if (key === 'slug' || (NEVER_SEEDED as readonly string[]).includes(key)) continue;
    if ((COMMERCE_FIELDS as readonly string[]).includes(key)) commerce[key] = value;
    else content[key] = value;
  }
  // The seed's old review number is kept only as an ordering hint for "Most popular".
  content.popularity = product.reviewsCount ?? 0;
  content.managedBy = 'seed';
  return {
    filter: { slug: product.slug },
    // repairCommerce is for a product left by an older version of the app with no pack sizes at all:
    // it cannot be ordered, so its prices and stock are written once from the seed.
    update: options.repairCommerce
      ? { $set: { ...content, ...commerce }, $setOnInsert: { rating: 0, reviewsCount: 0 } }
      : { $set: content, $setOnInsert: { ...commerce, rating: 0, reviewsCount: 0 } },
  };
}

/**
 * Which seed products may be written on this start.
 * - Retired slugs (deleted by staff) are skipped completely.
 * - Products whose content staff have edited are skipped too: they already
 *   exist, and their content now belongs to the shop.
 */
export function selectSeedWrites<T extends { slug: string }>(products: T[], state: { adminEditedSlugs: string[]; retiredSlugs: string[] }): T[] {
  const skip = new Set([...state.adminEditedSlugs, ...state.retiredSlugs]);
  return products.filter(product => !skip.has(product.slug));
}
