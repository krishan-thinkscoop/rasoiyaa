import mongoose from 'mongoose';
import { config } from './config.js';
import { Product, StoreSettings, User } from './models.js';
import { hashPassword } from './auth.js';
import { seedProducts } from './seedData.js';

export async function seedDatabase(force = false) {
  if (force) await Product.deleteMany({});
  if (await Product.countDocuments() === 0) await Product.insertMany(seedProducts);
  else await Product.bulkWrite(seedProducts.map(product=>({updateOne:{filter:{slug:product.slug},update:{$set:{image:product.image,images:product.images,rating:product.rating,reviewsCount:product.reviewsCount}}}})));
  if (!await User.exists({ email: config.adminEmail })) {
    await User.create({ name: 'Rasoiyaa Admin', email: config.adminEmail, passwordHash: await hashPassword(config.adminPassword), role: 'admin' });
  }
  if (!await User.exists({ email: config.superadminEmail })) {
    await User.create({ name: 'Rasoiyaa Superadmin', email: config.superadminEmail, passwordHash: await hashPassword(config.superadminPassword), role: 'superadmin' });
  }
  await StoreSettings.updateOne({ key: 'storefront' }, { $setOnInsert: { key: 'storefront' } }, { upsert: true });
}

if (process.argv[1]?.endsWith('seed.ts') || process.argv[1]?.endsWith('seed.js')) {
  await mongoose.connect(config.mongoUri);
  await seedDatabase(process.argv.includes('--force'));
  console.log(`Seed complete: ${await Product.countDocuments()} products`);
  await mongoose.disconnect();
}
