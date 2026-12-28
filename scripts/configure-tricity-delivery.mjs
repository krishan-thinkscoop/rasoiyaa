import 'dotenv/config';
import mongoose from 'mongoose';

const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
if (!uri) throw new Error('MONGODB_URI is required');

const serviceablePincodePrefixes = [
  '160001','160002','160003','160004','160009','160011','160012','160014','160015','160017',
  '160018','160019','160020','160022','160023','160025','160026','160030','160036','160047',
  '160055','160059','160062','160063','160064','160065','160066','160067','160068','160069',
  '160070','160071','160074','160101','160103','160104','134102','134107','134109','134112',
  '134113','134114','134115','134116','134117','134118','140201','140301','140306','140307',
  '140308','140506','140507','140603','140604'
].join(',');

await mongoose.connect(uri);
const settings = mongoose.connection.collection('storesettings');
await settings.updateOne(
  { key: 'storefront' },
  { $set: {
    serviceablePincodePrefixes,
    announcement: 'Buy 2 products, get 10% off · Now delivering across Chandigarh Tricity · COD available'
  }, $setOnInsert: { key: 'storefront' } },
  { upsert: true }
);
console.log(`Configured ${serviceablePincodePrefixes.split(',').length} Tricity delivery PIN codes`);
await mongoose.disconnect();
