import 'dotenv/config';
import mongoose from 'mongoose';

const slugs=['aam-ka-achaar','nimbu-meetha-achaar','nimbu-khatta-achaar','hari-mirch-achaar','gajar-achaar','gajar-mirch-mix-achaar','adrak-achaar','kachchi-haldi-achaar','lal-mirch-achaar','gobhi-gajar-shalgam-meetha-achaar','gajar-meetha-achaar','gobhi-meetha-achaar','shalgam-meetha-achaar','mungre-achaar','lehsun-achaar','amla-achaar','lasode-achaar','aam-meethi-chutney','aam-meethi-teekhi-chutney','amla-chutney','imli-sonth-chutney','buffalo-ghee','cow-ghee','atta-dry-fruit-ladoo','gond-ladoo','besan-ladoo','roasted-chana-ladoo','moong-dal-ladoo','dates-dry-fruit-ladoo','nariyal-ladoo','panjiri','alsi-ladoo','methi-ladoo','panjiri-ladoo','chane-ki-barfi','khoye-ki-barfi','besan-ki-barfi','homemade-gujiya'];
const uri=process.env.MONGODB_URI||process.env.MONGO_URI;
if(!uri)throw new Error('MONGODB_URI is required');
await mongoose.connect(uri);
const products=mongoose.connection.collection('products');
for(const slug of slugs){
  const image=`/assets/products/cards/${slug}.webp`;
  const detail=`/assets/products/cards/${slug}-detail.webp`;
  const result=await products.updateOne({slug},{$set:{image,images:[image,detail]}});
  if(result.matchedCount!==1)throw new Error(`Product not found: ${slug}`);
}
console.log(`Updated ${slugs.length} product galleries`);
await mongoose.disconnect();
