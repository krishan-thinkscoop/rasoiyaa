/**
 * One-off price change of 28 December 2026: moves the catalogue to the new price list in seedData.ts.
 *
 * The normal start-up seed never touches prices on a shop that is already running, so this is the tool for it.
 * It is safe to run again: a size is changed only while it still carries the old list price, so any price the
 * owner has set by hand in the admin panel is left alone. Stock, photos and text are never touched.
 *
 *   node dist/applyPrices.js            shows what would change
 *   node dist/applyPrices.js --apply    makes the change
 */
import mongoose from 'mongoose';
import { config } from './config.js';
import { Product } from './models.js';
import { seedProducts } from './seedData.js';

/** The price list in force before this change, by product and size. */
const OLD_PRICES: Record<string, Record<string, number>> = {"aam-ka-achaar":{"400 g":399,"800 g":730},"nimbu-meetha-achaar":{"400 g":479,"800 g":870},"nimbu-khatta-achaar":{"400 g":479,"800 g":870},"hari-mirch-achaar":{"400 g":429,"800 g":780},"gajar-achaar":{"400 g":399,"800 g":730},"gajar-mirch-mix-achaar":{"400 g":429,"800 g":780},"adrak-achaar":{"400 g":449,"800 g":820},"kachchi-haldi-achaar":{"400 g":449,"800 g":820},"lal-mirch-achaar":{"400 g":399,"800 g":730},"gobhi-gajar-shalgam-meetha-achaar":{"400 g":429,"800 g":780},"gajar-meetha-achaar":{"400 g":429,"800 g":780},"gobhi-meetha-achaar":{"400 g":429,"800 g":780},"shalgam-meetha-achaar":{"400 g":429,"800 g":780},"mungre-achaar":{"400 g":429,"800 g":780},"lehsun-achaar":{"400 g":449,"800 g":820},"amla-achaar":{"400 g":319,"800 g":580},"lasode-achaar":{"400 g":379,"800 g":690},"aam-meethi-chutney":{"400 g":429,"800 g":780},"aam-meethi-teekhi-chutney":{"400 g":449,"800 g":820},"amla-chutney":{"400 g":399,"800 g":730},"imli-sonth-chutney":{"400 g":399,"800 g":730},"buffalo-ghee":{"500 ml":899,"1 L":1640},"cow-ghee":{"500 ml":999,"1 L":1820},"atta-dry-fruit-ladoo":{"250 g":449,"500 g":820,"1 kg":1500},"gond-ladoo":{"250 g":449,"500 g":820,"1 kg":1500},"besan-ladoo":{"250 g":399,"500 g":730,"1 kg":1340},"roasted-chana-ladoo":{"250 g":699,"500 g":1270,"1 kg":2340},"moong-dal-ladoo":{"250 g":599,"500 g":1090,"1 kg":2010},"dates-dry-fruit-ladoo":{"250 g":499,"500 g":910,"1 kg":1670},"nariyal-ladoo":{"250 g":499,"500 g":910,"1 kg":1670},"panjiri":{"250 g":649,"500 g":1180,"1 kg":2170},"alsi-ladoo":{"250 g":599,"500 g":1090,"1 kg":2010},"methi-ladoo":{"250 g":599,"500 g":1090,"1 kg":2010},"panjiri-ladoo":{"250 g":599,"500 g":1090,"1 kg":2010},"chane-ki-barfi":{"250 g":699,"500 g":1270,"1 kg":2340},"khoye-ki-barfi":{"250 g":750,"500 g":1370,"1 kg":2510},"besan-ki-barfi":{"250 g":699,"500 g":1270,"1 kg":2340},"homemade-gujiya":{"250 g":699,"500 g":1270,"1 kg":2340}};

const apply = process.argv.includes('--apply');

async function main() {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 15_000 });
  let changed = 0, alreadyNew = 0, leftAlone = 0, missing = 0;
  for (const seed of seedProducts) {
    const product = await Product.findOne({ slug: seed.slug });
    if (!product) { missing += 1; console.warn(`not in this shop: ${seed.slug}`); continue; }
    const before: Record<string, number> = {}; const after: Record<string, number> = {};
    for (const variant of product.variants) {
      const title = variant.title ?? '';
      const target = seed.variants?.find(item => item.title === title);
      const oldPrice = OLD_PRICES[seed.slug]?.[title];
      if (!target) { leftAlone += 1; console.warn(`${seed.slug} ${title}: size not in the price list, left alone`); continue; }
      if (variant.price === target.price) { alreadyNew += 1; continue; }
      if (variant.price !== oldPrice) { leftAlone += 1; console.warn(`${seed.slug} ${title}: price ${variant.price} was set by hand (list said ${oldPrice}), left alone`); continue; }
      before[title] = Number(variant.price); after[title] = target.price;
      variant.price = target.price; variant.compareAt = target.compareAt;
      changed += 1;
    }
    if (!Object.keys(after).length) continue;
    // The price shown on shop cards is the first size's price.
    const first = product.variants[0];
    if (first && typeof first.price === 'number') { product.price = first.price; product.compareAt = first.compareAt ?? product.compareAt; }
    console.info(`${seed.slug}: ${Object.keys(after).map(title => `${title} ${before[title]} -> ${after[title]}`).join(', ')}`);
    if (apply) await product.save();
  }
  console.info(`${apply ? 'Changed' : 'Would change'} ${changed} sizes. Already on the new list: ${alreadyNew}. Left alone: ${leftAlone}. Not found: ${missing}.`);
  if (!apply) console.info('Nothing was written. Run again with --apply to make the change.');
  await mongoose.disconnect();
}

main().catch(async (error: unknown) => { console.error('Price change failed', error); await mongoose.disconnect(); process.exit(1); });
