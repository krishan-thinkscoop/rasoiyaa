import mongoose from 'mongoose';
import { config } from './config.js';
import { Order, Product, Review, StoreSettings, User } from './models.js';
import { planSeedWrite, selectSeedWrites } from './seedPlan.js';
import { hashPassword } from './auth.js';
import { seedProducts } from './seedData.js';

/** Ratings shown in the shop come only from reviews customers actually wrote. */
export async function refreshProductRatings() {
  const summaries = await Review.aggregate<{ _id: unknown; rating: number; count: number }>([{ $group: { _id: '$product', rating: { $avg: '$rating' }, count: { $sum: 1 } } }]);
  const reviewed = summaries.map(summary => summary._id);
  await Product.updateMany({ _id: { $nin: reviewed } }, { $set: { rating: 0, reviewsCount: 0 } });
  if (summaries.length) await Product.bulkWrite(summaries.map(summary => ({ updateOne: { filter: { _id: summary._id }, update: { $set: { rating: Math.round(summary.rating * 100) / 100, reviewsCount: summary.count } } } })));
}

export async function seedDatabase(force = false) {
  if (force) await Product.deleteMany({});
  const [adminEditedSlugs, storefront] = force ? [[], null] : await Promise.all([Product.find({ adminEdited: true }).distinct('slug'), StoreSettings.findOne({ key: 'storefront' }).select('retiredSeedSlugs').lean()]);
  // Databases created by the first version of the app have products with no owner mark and no pack sizes.
  // Back then the catalogue came only from the seed, so those products are the seed's.
  if (!force) await Product.updateMany({ managedBy: { $exists: false } }, { $set: { managedBy: 'seed' } });
  const withoutPackSizes = new Set<string>(force ? [] : await Product.find({ $or: [{ variants: { $exists: false } }, { variants: { $size: 0 } }] }).distinct('slug') as string[]);
  const writable = selectSeedWrites(seedProducts, { adminEditedSlugs: adminEditedSlugs as string[], retiredSlugs: storefront?.retiredSeedSlugs ?? [] });
  if (writable.length) await Product.bulkWrite(writable.map(product => {
    const plan = planSeedWrite(product as unknown as Record<string, unknown> & { slug: string }, { repairCommerce: withoutPackSizes.has(product.slug) });
    return { updateOne: { filter: plan.filter, update: plan.update, upsert: true } };
  }));
  // Retire only catalogue items this seed used to own. Products added or edited in the admin panel are left alone.
  await Product.updateMany({ managedBy: 'seed', adminEdited: { $ne: true }, slug: { $nin: seedProducts.map(product => product.slug) } }, { $set: { available: false } });
  await refreshProductRatings();
  // The default passwords are printed in the README. Never create a staff account with one on a live site.
  const defaultStaffPassword = !config.devMode && (config.adminPassword === 'ChangeMe123!' || config.superadminPassword === 'SuperChangeMe123!');
  if (defaultStaffPassword) console.warn('Seed: SEED_ADMIN_PASSWORD and SEED_SUPERADMIN_PASSWORD are not set, so no staff accounts were created. Set both and restart.');
  if (!defaultStaffPassword && !await User.exists({ email: config.adminEmail })) {
    await User.create({ name: 'Ghar ke Swaad Admin', email: config.adminEmail, passwordHash: await hashPassword(config.adminPassword), role: 'admin', emailVerified: true });
  }
  if (!defaultStaffPassword && !await User.exists({ email: config.superadminEmail })) {
    await User.create({ name: 'Ghar ke Swaad Superadmin', email: config.superadminEmail, passwordHash: await hashPassword(config.superadminPassword), role: 'superadmin', emailVerified: true });
  }
  await User.updateMany({ role: { $in: ['admin','superadmin'] } }, { $set: { emailVerified: true } });
  await StoreSettings.updateOne(
    { key: 'storefront' },
    // Written once. After that the admin Storefront tab owns these values.
    { $setOnInsert: { key: 'storefront',
      supportEmail: 'hello@gharkeswaad.in', freeShippingThreshold: 999, shippingFee: 100,
      serviceablePincodePrefixes: '160001,160002,160003,160004,160009,160011,160012,160014,160015,160017,160018,160019,160020,160022,160023,160025,160026,160030,160036,160047,160055,160059,160062,160063,160064,160065,160066,160067,160068,160069,160070,160071,160074,160101,160103,160104,134102,134107,134109,134112,134113,134114,134115,134116,134117,134118,140201,140301,140306,140307,140308,140506,140507,140603,140604',
      announcement: 'Buy 2 products, get 10% off · Now delivering across Chandigarh Tricity · Pay cash on delivery'
    } },
    { upsert: true }
  );
  // Older orders did not record which product page each line came from. Fill that in once so customers can review what they bought.
  const linesMissingSlug = await Order.find({ lines: { $elemMatch: { slug: { $exists: false } } } }).select('lines').limit(500);
  if (linesMissingSlug.length) {
    const slugById = new Map((await Product.find().select('slug').lean()).map(product => [String(product._id), product.slug]));
    for (const order of linesMissingSlug) {
      for (const line of order.lines) if (!line.slug) line.slug = slugById.get(String(line.product)) ?? '';
      await order.save();
    }
  }
  // One-time tidy-up: older databases still hold placeholder hero text that the site never showed.
  // Replace each placeholder with the text the storefront displays, so the admin form matches the site.
  const legacyCopy: Array<[string, string, string]> = [
    ['heroEyebrow', 'Nani ke haathon se bane', 'घर की खुशबू · बचपन का स्वाद'],
    ['heroTitle', 'ACHAR · LADOO · MASALE', 'The taste you remember. Ab har table par.'],
    ['heroSubtitle', 'Shuddh swaad wala · bina koi milawat ke', 'Small-batch achaar, chutney, ghee aur ladoos. Family recipes se, dil se banaye. Bas dabba kholo, aur ghar thoda paas aa jaaye.'],
    ['storyTitle', 'Legacy in a Jar - Handcrafted Traditions, One Bite at a Time!', 'Food is how our family remembers, and how we stay close.'],
  ];
  for (const [field, legacy, current] of legacyCopy) await StoreSettings.updateOne({ key: 'storefront', [field]: legacy }, { $set: { [field]: current } });
}

if (process.argv[1]?.endsWith('seed.ts') || process.argv[1]?.endsWith('seed.js')) {
  await mongoose.connect(config.mongoUri);
  await seedDatabase(process.argv.includes('--force'));
  console.log(`Seed complete: ${await Product.countDocuments()} products`);
  await mongoose.disconnect();
}
