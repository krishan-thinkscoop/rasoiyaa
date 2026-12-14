type SeedProduct = {
  title: string; slug: string; price: number; image: string; images?: string[]; available?: boolean;
  category?: string; options?: { name: string; values: string[] }[]; collections?: string[];
  rating?: number; reviewsCount?: number;
};

const brandedPhotos: Record<string, string[]> = {
  Achar: ['/assets/products/achar-hero.webp', '/assets/products/achar-serving.webp'],
  'Homemade Sweets': ['/assets/products/sweets-hero.webp', '/assets/products/sweets-serving.webp'],
  Masala: ['/assets/products/masala-hero.webp', '/assets/products/masala-serving.webp'],
  Snacks: ['/assets/products/snacks-hero.webp', '/assets/products/hamper-hero.webp'],
  Combos: ['/assets/products/hamper-hero.webp', '/assets/products/achar-serving.webp', '/assets/products/sweets-serving.webp'],
  'Gift Hampers': ['/assets/products/hamper-hero.webp', '/assets/products/sweets-serving.webp', '/assets/products/masala-serving.webp'],
  Extras: ['/assets/products/hamper-hero.webp', '/assets/products/snacks-hero.webp']
};
const p = (title: string, slug: string, price: number, _legacyImage: string, category = 'Achar', available = true, options: SeedProduct['options'] = [{ name: 'Pack Of', values: ['Pack of 1', 'Pack of 2', 'Pack of 3'] }]): SeedProduct => {
  const images = brandedPhotos[category] ?? brandedPhotos.Achar!;
  return { title, slug, price, image: images[0]!, images, category, available, options };
};

export const seedProducts: SeedProduct[] = [
  p('Aam Achar-bina guthi','aam-achar-bina-guthli',399,'1_31a9cb6f-59b9-4ca8-a45c-b16e37729c03.jpg?v=1793092900'),
  p('Aam Meethi Chutney','aam-meethi-chutney',429,'WhatsAppImage2025-11-10at1.24.30PM.jpg?v=1793094372'),
  p('Aam Punch Combo','aampunch',749,'Aampunch_f5a8c061-d936-4f9c-bfbd-d95a64c70edb.jpg?v=1793093050','Combos',true,[]),
  p('Aam Tigdi','aamtigdi',1149,'WhatsApp_Image_2025-06-11_at_4.06.59_PM.jpg?v=1793097602','Combos',true,[]),
  p('Amla Achar','amla-achar',319,'1_53c0e3ee-e4d6-4e83-8c73-b01ebf45bf44.jpg?v=1737051579','Achar',false),
  p('Bomb Pataka Gift Hamper: Bigger Gifting, Bigger Smiles','bomb-pataka',999,'Bomb_Pataka_-_Nani_ka_PITARA-3779875.jpg?v=1727030299','Gift Hampers',false,[]),
  p('Chatak Chatpata Combo','chatak-chatpata-combo',799,'Gemini_Generated_Image_8jnqji8jnqji8jnq_2b3be33b-a165-4424-af55-59402ff6e9f0.png?v=1793096889','Combos',true,[]),
  p('Chatak Matak Combo','chatakmatak',799,'1_03753f88-083c-49d8-8cb4-b4a928623b2a.jpg?v=1793096744','Combos',true,[]),
  p('Chatak Tigdi','chataktigdi',1249,'WhatsAppImage2026-05-01at11.16.39PM_5.jpg?v=1793097764','Combos',true,[]),
  p('Chotu Pataka Gift Hamper','chotu-pataka-diwali-gift-hamper',199,'Chotu_Pataka_-_Nani_ka_PITARA-3779884.jpg?v=1727030369','Gift Hampers',true,[{name:'Choice of Ladoos',values:['Besan Ladoo','Sooji Ladoo','Aata Ladoo']}]),
  p('Desi Aam Achar','homemade-aam-achar-guthli-wala',399,'WhatsAppImage2026-05-01at11.16.39PM_2.jpg?v=1793094983'),
  p('Desi Chatkara Combo','desichatakaracombo',739,'WhatsAppImage2026-05-01at11.16.38PM_1.jpg?v=1793093900','Combos',true,[]),
  p('Desi Ghee Atta Gond Laddoo','desi-ghee-aata-gond-ladoo',399,'Gemini_Generated_Image_obbkkgobbkkgobbk.png?v=1796893890','Homemade Sweets',true,[{name:'Sweetener',values:['Sugar/Krara','Jaggery']},{name:'Quantity',values:['250gm','500gm','1 kg']},{name:'Packing Option',values:['Plastic Box','Steel Box']}]),
  p('Desi Ghee Besan Ladoo','besan-ladoo',399,'Gemini_Generated_Image_auih4dauih4dauih.png?v=1796901636','Homemade Sweets',true,[{name:'Size',values:['250gm','500gm','1 Kg']},{name:'Sweetener',values:['Sugar','Jaggery']},{name:'Packing Option',values:['Plastic Box','Steel Box']}]),
  p('Fuljhadi Gift Hamper','fuljhadi-diwali-gift-hamper',1499,'diwali-gift-hamper-fuljhadi.jpg?v=1757355009','Gift Hampers',false,[]),
  p('Gift Wrapping','gift-wrapping',0,'gift-wrapper.png?v=1744746666','Extras',false,[]),
  p('Gobi Gajar Shalgam Achar','gobhi-gajar-shalgam-achar',429,'WhatsAppImage2025-11-06at2.26.10PM_790531b8-07cf-4172-98f5-e9590a83b9cb.jpg?v=1762420359','Achar',false,[{name:'Jar Quantity',values:['01 Jar','02 Jar']}]),
  p('Gulabo Gift Hamper','gulabo-diwali-gift-hamper',999,'IMG_5230.jpg?v=1757230013','Gift Hampers',false,[]),
  p('Hari Mirchi Achar','homemade-hari-mirch-achar',429,'1_0e587529-9772-4b7d-b4a6-adf8662153f9.jpg?v=1793095052'),
  p('Hing Aam Achar','hing-aam-achar',429,'1_6e4fa1bf-5db3-4105-92a1-fa8be18d8cce.jpg?v=1793090801'),
  p('Homemade Achar Pitara | अचार पिटारा','homemade-achar-pitara',599,'Homemade_Achar_Pitara_-_Nani_ka_PITARA-3779908.jpg?v=1727030539','Combos',false,[]),
  p('Homemade Chaat Masala','homemade-chaat-masala',349,'1_203f9ce0-7e25-4c5f-ace5-7d4a29f96038.jpg?v=1739818081','Masala',true,[]),
  p('Homemade Chai Masala','homemade-chai-masala',399,'Homemade_Chai_Masala_-_Nani_ka_PITARA-3779914.jpg?v=1727030576','Masala',true,[]),
  p('Homemade Chole Masala','homemade-chole-masala',399,'1_c4066b88-675a-4d1c-9ca9-5759e0d4642b.jpg?v=1739817148','Masala',true,[]),
  p('Homemade Gujjiya (Available Only in Delhi NCR)','best-gujiya-online-delhi-ncr',699,'1_331be66e-4bf8-40e8-bfc1-a710883fbf0e.jpg?v=1739958520','Homemade Sweets',false,[{name:'Size',values:['450gm','1.75 kg']}]),
  p('Karela Achar','homemade-karela-achar',399,'1_b6033ea6-9811-4b14-9ea5-4fb5ca6c4215.jpg?v=1793095503'),
  p('Karonde ka Achar','karonda-achar-online',419,'1_5de6852e-599a-40f4-b248-00cbfba763d5.jpg?v=1793095855'),
  p('Khajoor Ladoo','khajoor-ladoo',399,'COverrr_1.jpg?v=1796902718','Homemade Sweets',true,[{name:'Quantity',values:['250gm','500gm','1 kg']},{name:'Packing Option',values:['Plastic Box','Steel Box']}]),
  p('King Bhai Pitara','rakhi-gift-pitara',1699,'WhatsApp_Image_2025-07-15_at_11.36.08_PM.jpg?v=1752602806','Gift Hampers',false,[]),
  p('Kotambhir Chiwda','kotambhir-chiwda',549,'1_2044449f-fe38-42b9-b239-9145f42b1b5a.jpg?v=1739819971','Snacks',false,[]),
  p('Ladoo Pitara','ladoo-katora',319,'WhatsApp_Image_2025-09-23_at_12.24.07_AM.jpg?v=1758573390','Homemade Sweets',true,[{name:'Type of Ladoo',values:['Khajoor','Besan']}]),
  p('Lal Mirch Achar','lal-mirch-achar',399,'1_a2ebfeba-3fd8-4eed-85a8-06920fe17b6c.jpg?v=1747567253','Achar',false),
  p('Lasode Ka Achar','lasoda-achar-online',379,'WhatsAppImage2025-05-18at3.02.08PM_2.jpg?v=1747562736','Achar',false),
  p('Lauki Barfi','lauki-barfi',750,'Lauki_Barfi_-_Nani_ka_PITARA-3779948.png?v=1727030827','Homemade Sweets',false,[{name:'Size',values:['500gm','1 Kg']}]),
  p('Lehsun Achar','lehsun-achar',449,'1_2492bb1a-9752-4860-a11a-6454e806fb9f.jpg?v=1746647530','Achar',false),
  p('Mango Punch','mangopunch',749,'WhatsAppImage2026-06-27at1.49.09PM.jpg?v=1793096642','Combos',true,[]),
  p('Masala Binge','masalabinge',749,'3_9df3b8d0-fba4-4c35-9727-d55249eef3e9.jpg?v=1775641812','Combos',false,[]),
  p('Masala Punch','masalapunch',1149,'1_2481a392-a418-4722-8857-ba386ee81188.jpg?v=1793096308','Combos',true,[]),
  p('Mirchi Patakha','mirchi-patakha',1249,'Mirchipatakha.jpg?v=1747041272','Combos',false,[]),
  p('Mirchi Twist','mirchitwist',749,'WhatsApp_Image_2026-03-21_at_3.15.33_PM_1.jpg?v=1774086951','Combos',false,[]),
  p('Narkel Naru','narkel-naru',749,'NarkelNaruCoconutLadooDelight.png?v=1797076615','Homemade Sweets',true,[{name:'Size',values:['500gm','1kg']}]),
  p('Nimbu Ka Achar','homemade-nimbu-achar',479,'1_bf38cc72-5765-4681-89ce-6dbac9656016.jpg?v=1793095377'),
  p('Oats Ladoo: A Healthy Bite of Sweetness','healthy-oats-ladoo',649,'OatsKhajoorLadooPresentation.png?v=1797075420','Homemade Sweets',true,[{name:'Size',values:['500gm','1 Kg']}]),
  p('Pyaar Ka Blast Pitara','pyaar-ka-blast-pitara',1199,'12.jpg?v=1752516653','Gift Hampers',true,[]),
  p('Ragi Ladoo','ragi-ladoo',799,'Sesame-SprinkledEnergyLaddus.png?v=1797066488','Homemade Sweets',true,[{name:'Quantity',values:['500gm','1 Kg']}]),
  p('Roasted Channa Ladoo','roasted-channa-ladoo',699,'GoldenRoastedChanaLadooTin.png?v=1797075346','Homemade Sweets',true,[{name:'Net Quantity',values:['500gm','1kg']}]),
  p('Sabji Masala','sabji-masala',379,'WhatsAppImage2024-12-15at12.35.29AM.jpg?v=1734203175','Masala',true,[]),
  p('Shipping Protection','shipping-protection',0,'protection.png?v=1744746667','Extras',false,[]),
  p('Sooji Crunch | No Maida Snack','sooji-crunch',150,'Sooji_Crunch_No_Maida_Snack_-_Nani_ka_PITARA-3779969.jpg?v=1727030983','Snacks',false,[{name:'Quantity',values:['Pack of 1','Pack of 2']}]),
  p('Sutli Bomb Gift Hamper: A Luxurious Festive Experience','sutli-bomb-gift-hamper',799,'Bomb_-_Nani_ka_PITARA-3779975.jpg?v=1727031027','Gift Hampers',false),
  p('Teekha Achar Combo','teekha-combo',779,'teekhaa.jpg?v=1793096543','Combos',true,[]),
  p('Teekha Meetha Tadka','teekhameethatadka',779,'1_c3a8194d-d65d-49bf-a897-b17385cfd797.jpg?v=1793097204','Combos',true,[]),
  p('Teth ka Achar','teth-ka-achar',429,'WhatsAppImage2025-11-06at2.37.19PM.jpg?v=1762421082','Achar',false,[{name:'Jar Quantity',values:['01 Jar','02 Jar']}]),
  p('Triple Tigdi','triple-tigdi',1099,'1_5cf468c5-a538-469b-8bf2-dca95ae4b604.jpg?v=1793097283','Combos',true,[]),
  p('Zingy Spice Combo','chatpata-zing-combo',799,'1_0f560e8b-62c7-4cb5-ac56-5d4a6a684a12.jpg?v=1793096823','Combos',true,[])
].map((item, index) => {
  const best = ['desi-ghee-aata-gond-ladoo','aampunch','hing-aam-achar','khajoor-ladoo'].includes(item.slug);
  const recommended = ['homemade-hari-mirch-achar','desi-ghee-aata-gond-ladoo','aam-achar-bina-guthli','besan-ladoo'].includes(item.slug);
  return {
    ...item,
    subtitle: item.category === 'Achar' ? '400 gm · Chatpata & full of flavour' : item.category === 'Homemade Sweets' ? 'Freshly made with desi ingredients' : 'Handcrafted with love',
    description: `${item.title} is prepared in small batches using traditional family recipes, carefully sourced ingredients and no unnecessary shortcuts.`,
    compareAt: item.price ? Math.ceil(item.price * 1.25 / 10) * 10 : 0,
    collections: [item.category?.toLowerCase().replaceAll(' ', '-') || 'all', ...(best ? ['best-seller'] : []), ...(recommended ? ['nanis-recommendation'] : [])],
    flavors: item.title.toLowerCase().includes('meeth') ? ['Sweet'] : item.title.toLowerCase().includes('mirch') || item.title.toLowerCase().includes('teekha') ? ['Spicy'] : ['Chatpata'],
    features: item.category === 'Homemade Sweets' ? ['Fresh to order','Made with desi ghee'] : ['Small batch','Traditional recipe'],
    rating: Number((4.6 + (index % 5) * 0.08).toFixed(2)), reviewsCount: 200 + (index * 37) % 301,
    variants: [{ title: item.options?.flatMap(o => o.values).slice(0, 1).join(' / ') || 'Default', sku: `RAS-${String(index + 1).padStart(3,'0')}`, price: item.price, stock: item.available ? 50 : 0, options: {} }]
  };
});

export const reviews = [
  ['Mona','It is very tasty and spicy too — love this!'],
  ['Vamika Choudhary','The hing aam achar was mind blowing, ekdum bachpan wala taste.'],
  ['Amita Kapoor','Just like the homemade pickles I remember from childhood.'],
  ['Naina Arora','Crunchy, flavourful and the spices are perfectly balanced.'],
  ['Swati Arora','The laddoos are wonderful and feel like they are made with love.'],
  ['Rashmi','Perfect taste and beautiful packaging. My son loved it too.']
];
