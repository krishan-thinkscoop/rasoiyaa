import { productContent, type TasteNote } from './productContent.js';

type SeedProduct = {
  hindiName?: string; englishName?: string; subtitle?: string; description?: string; story?: string; features?: string[]; flavors?: string[];
  taste?: TasteNote[]; pairings?: string[]; serving?: string; compareAt?: number;
  title: string; slug: string; price: number; image: string; images?: string[]; available?: boolean;
  category?: string; options?: { name: string; values: string[] }[]; collections?: string[];
  rating?: number; reviewsCount?: number;
  ingredients?: string[];allergens?: string[];vegetarian?: boolean;storageInstructions?: string;shelfLife?: string;preparationTime?: string;manufacturer?: string;fssaiLicense?: string;shippingNotes?: string;returnPolicy?: string;
  variants?: { title:string;sku:string;price:number;compareAt:number;stock:number;netQuantity:string;weightGrams:number;options:Record<string,string> }[];
};

type ProductSeed = {
  title: string;
  slug: string;
  price: number;
  category: 'Achaar' | 'Chutney' | 'Ghee' | 'Homemade Sweets';
  legacySlug?: string;
  options?: SeedProduct['options'];
};

const defaultOptions: Record<ProductSeed['category'], NonNullable<SeedProduct['options']>> = {
  Achaar: [{ name: 'Quantity', values: ['400 g', '800 g'] }],
  Chutney: [{ name: 'Quantity', values: ['400 g', '800 g'] }],
  Ghee: [{ name: 'Quantity', values: ['500 ml', '1 L'] }],
  'Homemade Sweets': [{ name: 'Quantity', values: ['250 g', '500 g', '1 kg'] }]
};

const products: ProductSeed[] = [
  { title: 'Aam ka Achaar', slug: 'aam-ka-achaar', price: 449, category: 'Achaar', legacySlug: 'homemade-aam-achar-guthli-wala' },
  { title: 'Nimbu ka Meetha Achaar', slug: 'nimbu-meetha-achaar', price: 549, category: 'Achaar', legacySlug: 'homemade-nimbu-achar' },
  { title: 'Nimbu ka Khatta Achaar', slug: 'nimbu-khatta-achaar', price: 549, category: 'Achaar', legacySlug: 'homemade-nimbu-achar' },
  { title: 'Hari Mirch ka Achaar', slug: 'hari-mirch-achaar', price: 479, category: 'Achaar', legacySlug: 'homemade-hari-mirch-achar' },
  { title: 'Gajar ka Achaar', slug: 'gajar-achaar', price: 449, category: 'Achaar' },
  { title: 'Gajar-Mirch Mix Achaar', slug: 'gajar-mirch-mix-achaar', price: 479, category: 'Achaar' },
  { title: 'Adrak ka Achaar', slug: 'adrak-achaar', price: 499, category: 'Achaar' },
  { title: 'Kachchi Haldi ka Achaar', slug: 'kachchi-haldi-achaar', price: 499, category: 'Achaar' },
  { title: 'Lal Mirch ka Achaar', slug: 'lal-mirch-achaar', price: 449, category: 'Achaar', legacySlug: 'lal-mirch-achar' },
  { title: 'Gobhi-Gajar-Shalgam ka Meetha Achaar', slug: 'gobhi-gajar-shalgam-meetha-achaar', price: 479, category: 'Achaar', legacySlug: 'gobhi-gajar-shalgam-achar' },
  { title: 'Gajar ka Meetha Achaar', slug: 'gajar-meetha-achaar', price: 479, category: 'Achaar' },
  { title: 'Gobhi ka Meetha Achaar', slug: 'gobhi-meetha-achaar', price: 479, category: 'Achaar' },
  { title: 'Shalgam ka Meetha Achaar', slug: 'shalgam-meetha-achaar', price: 479, category: 'Achaar' },
  { title: 'Mungre ka Achaar', slug: 'mungre-achaar', price: 479, category: 'Achaar' },
  { title: 'Lehsun ka Achaar', slug: 'lehsun-achaar', price: 499, category: 'Achaar', legacySlug: 'lehsun-achar' },
  { title: 'Amla ka Achaar', slug: 'amla-achaar', price: 369, category: 'Achaar', legacySlug: 'amla-achar' },
  { title: 'Lasode ka Achaar', slug: 'lasode-achaar', price: 429, category: 'Achaar', legacySlug: 'lasoda-achar-online' },
  { title: 'Aam ki Meethi Chutney', slug: 'aam-meethi-chutney', price: 479, category: 'Chutney', legacySlug: 'aam-meethi-chutney' },
  { title: 'Aam ki Meethi-Teekhi Chutney', slug: 'aam-meethi-teekhi-chutney', price: 499, category: 'Chutney' },
  { title: 'Amla ki Chutney', slug: 'amla-chutney', price: 449, category: 'Chutney' },
  { title: 'Imli-Sonth ki Chutney', slug: 'imli-sonth-chutney', price: 449, category: 'Chutney' },
  { title: 'Ghar ka Buffalo Ghee', slug: 'buffalo-ghee', price: 1149, category: 'Ghee' },
  { title: 'Ghar ka Cow Ghee', slug: 'cow-ghee', price: 1299, category: 'Ghee' },
  { title: 'Atta Dry Fruit Ladoo', slug: 'atta-dry-fruit-ladoo', price: 499, category: 'Homemade Sweets', legacySlug: 'desi-ghee-aata-gond-ladoo' },
  { title: 'Gond ke Ladoo', slug: 'gond-ladoo', price: 499, category: 'Homemade Sweets', legacySlug: 'desi-ghee-aata-gond-ladoo' },
  { title: 'Besan ke Ladoo', slug: 'besan-ladoo', price: 449, category: 'Homemade Sweets', legacySlug: 'besan-ladoo' },
  { title: 'Roasted Chana Ladoo', slug: 'roasted-chana-ladoo', price: 749, category: 'Homemade Sweets', legacySlug: 'roasted-channa-ladoo' },
  { title: 'Moong Dal Ladoo', slug: 'moong-dal-ladoo', price: 649, category: 'Homemade Sweets' },
  { title: 'Dates & Dry Fruit Ladoo (No Added Sugar)', slug: 'dates-dry-fruit-ladoo', price: 549, category: 'Homemade Sweets', legacySlug: 'khajoor-ladoo' },
  { title: 'Nariyal Ladoo', slug: 'nariyal-ladoo', price: 549, category: 'Homemade Sweets', legacySlug: 'narkel-naru' },
  { title: 'Panjiri', slug: 'panjiri', price: 699, category: 'Homemade Sweets' },
  { title: 'Alsi ke Ladoo', slug: 'alsi-ladoo', price: 649, category: 'Homemade Sweets' },
  { title: 'Methi ke Ladoo', slug: 'methi-ladoo', price: 649, category: 'Homemade Sweets' },
  { title: 'Panjiri Ladoo', slug: 'panjiri-ladoo', price: 649, category: 'Homemade Sweets' },
  { title: 'Chane ki Barfi', slug: 'chane-ki-barfi', price: 749, category: 'Homemade Sweets' },
  { title: 'Khoye ki Barfi', slug: 'khoye-ki-barfi', price: 799, category: 'Homemade Sweets' },
  { title: 'Besan ki Barfi', slug: 'besan-ki-barfi', price: 749, category: 'Homemade Sweets' },
  { title: 'Homemade Gujiya', slug: 'homemade-gujiya', price: 749, category: 'Homemade Sweets', legacySlug: 'best-gujiya-online-delhi-ncr' }
];

export const seedProducts: SeedProduct[] = products.map((item, index) => {
  const image = `/assets/products/cards/${item.slug}.webp`;
  const images = [image, `/assets/products/cards/${item.slug}-detail.webp`];
  const options = item.options || defaultOptions[item.category];
  const sweet = item.category === 'Homemade Sweets';
  const best = ['aam-ka-achaar', 'hari-mirch-achaar', 'gond-ladoo', 'besan-ladoo', 'dates-dry-fruit-ladoo'].includes(item.slug);
  const recommended = ['nimbu-meetha-achaar', 'gobhi-gajar-shalgam-meetha-achaar', 'panjiri', 'homemade-gujiya'].includes(item.slug);
  const content = productContent[item.slug];
  if (!content) throw new Error(`Missing storefront content for ${item.slug}`);
  return {
    ...item,
    image,
    images,
    options,
    available: true,
    hindiName: content.hindiName,
    englishName: content.englishName,
    subtitle: content.subtitle,
    description: content.description,
    story: content.story,
    taste: content.taste,
    pairings: content.pairings,
    serving: content.serving,
    compareAt: Math.ceil(item.price * 1.25 / 10) * 10,
    collections: [item.category.toLowerCase().replaceAll(' ', '-'), ...(best ? ['best-seller'] : []), ...(recommended ? ['family-recommendation'] : [])],
    flavors: content.flavors,
    features: content.features,
    ingredients: content.ingredients,
    // Only name mustard as an ingredient when the recipe lists it; otherwise say the kitchen handles it.
    allergens: content.allergens ?? (item.category === 'Ghee' ? ['Contains milk'] : content.ingredients.some(ingredient => /mustard|sarson|rai\b/i.test(ingredient)) ? ['Contains mustard', 'Prepared in a kitchen that handles sesame, nuts and wheat'] : ['Prepared in a kitchen that handles mustard, sesame, nuts and wheat']),
    vegetarian: true,
    storageInstructions: content.storageInstructions ?? (item.category === 'Ghee' ? 'Keep tightly closed in a cool, dry place. Always use a clean, dry spoon.' : sweet ? 'Keep airtight in a cool, dry place. Refrigerate after opening when stated on the pack.' : 'Keep tightly closed in a cool, dry place. Refrigerate after opening and always use a clean, dry spoon.'),
    shelfLife: content.shelfLife ?? (item.category === 'Ghee' ? 'Best before 9 months from packing' : sweet ? 'Best before 30 days from packing' : item.category === 'Chutney' ? 'Best before 3 months from packing' : 'Best before 6 months from packing'),
    preparationTime: 'Prepared after you order, usually within 1 to 3 working days',
    manufacturer: 'Prepared and packed by Ghar ke Swaad, Ghaziabad, Uttar Pradesh, India',
    fssaiLicense: 'Food licence (FSSAI) details are printed on the pack',
    shippingNotes: item.category === 'Ghee' || item.category === 'Achaar' ? 'Leak-protected packing. We check your PIN code again at checkout.' : 'Food-safe protective packing. We check your PIN code again at checkout.',
    returnPolicy: 'Food items cannot be returned after opening. Report damage, leakage, spoilage, or a wrong item within 48 hours with photographs for replacement or refund review.',
    rating: Number((4.68 + (index % 5) * 0.06).toFixed(2)),
    reviewsCount: 220 + (index * 37) % 281,
    variants: (options[0]?.values || ['Default']).map((title, variantIndex) => {
      const factor = variantIndex === 0 ? 1 : variantIndex === 1 ? 1.82 : 3.35;
      const price = variantIndex === 0 ? item.price : Math.round(item.price * factor / 10) * 10;
      const weightMatch = title.match(/[\d.]+/);
      const amount = Number(weightMatch?.[0] || 0);
      const weightGrams = /kg/i.test(title) ? amount * 1000 : /ml/i.test(title) ? amount : /\bL\b/i.test(title) ? amount * 1000 : amount;
      return {
        title,
        sku: `GKS-${String(index + 1).padStart(3, '0')}-${String(variantIndex + 1).padStart(2, '0')}`,
        price,
        compareAt: Math.ceil(price * 1.25 / 10) * 10,
        stock: 50,
        netQuantity: title,
        weightGrams,
        options: { [options[0]?.name || 'Quantity']: title }
      };
    })
  };
});

export const reviews = [
  ['Mona', 'It is very tasty and spicy too. Love this!'],
  ['Vamika Choudhary', 'The aam ka achaar was mind blowing, ekdum bachpan wala taste.'],
  ['Amita Kapoor', 'Just like the homemade achaar I remember from childhood.'],
  ['Naina Arora', 'Crunchy, flavourful and the spices are perfectly balanced.'],
  ['Swati Arora', 'The ladoos are wonderful and feel like they are made with love.'],
  ['Rashmi', 'Perfect taste and beautiful packaging. My son loved it too.']
];
