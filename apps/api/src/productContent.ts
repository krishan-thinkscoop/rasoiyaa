// Per-product storefront copy. Keyed by product slug and merged into the seed catalogue.
// Ingredient lists name the main ingredients of each traditional recipe; the printed pack label stays authoritative.

export type TasteNote = { label: string; level: number };

export type ProductContent = {
  englishName: string;
  hindiName: string;
  subtitle: string;
  description: string;
  story: string;
  features: string[];
  ingredients: string[];
  taste: TasteNote[];
  shelfLife?: string;
  storageInstructions?: string;
  pairings: string[];
  serving: string;
  flavors: string[];
  allergens?: string[];
};

const achaarTaste = (teekha: number, khatta: number, meetha: number): TasteNote[] => [
  { label: 'Teekha (heat)', level: teekha },
  { label: 'Khatta (tang)', level: khatta },
  { label: 'Meetha (sweet)', level: meetha }
];

const sweetTaste = (meetha: number, ghee: number, crunch: number): TasteNote[] => [
  { label: 'Meetha (sweet)', level: meetha },
  { label: 'Ghee richness', level: ghee },
  { label: 'Crunch', level: crunch }
];

const gheeTaste = (aroma: number, richness: number, grain: number): TasteNote[] => [
  { label: 'Aroma', level: aroma },
  { label: 'Richness', level: richness },
  { label: 'Danedaar (grainy) texture', level: grain }
];

export const productContent: Record<string, ProductContent> = {
  'aam-ka-achaar': {
    englishName: 'Mango Pickle',
    hindiName: 'आम का अचार',
    subtitle: 'Raw mango, mustard oil and whole spices. The classic.',
    description: 'Firm raw mango pieces cured with salt, then rested in mustard oil with fennel, fenugreek, mustard and red chilli until the masala clings to every piece. Tangy first, warm at the end, and exactly what a plain paratha is waiting for.',
    story: 'This is the jar our family table was never without. The mangoes are cut with the stone-side shell on, so each piece stays firm and soaks up masala slowly instead of turning soft.',
    features: ['Cut with the guthli shell for a firm bite', 'Rested in mustard oil, not rushed', 'A north Indian family recipe'],
    ingredients: ['Raw mango', 'Mustard oil', 'Salt', 'Fennel (saunf)', 'Fenugreek (methi dana)', 'Mustard seeds (rai)', 'Red chilli', 'Turmeric', 'Nigella (kalonji)', 'Asafoetida (hing)'],
    taste: achaarTaste(3, 4, 0),
    pairings: ['Aloo paratha', 'Dal chawal', 'Mathri', 'Curd rice'],
    serving: 'Serve a small piece on the side of any meal. A little of the oil stirred into dal or khichdi is the family trick.',
    flavors: ['Chatpata']
  },
  'nimbu-meetha-achaar': {
    englishName: 'Sweet Lemon Pickle',
    hindiName: 'नींबू का मीठा अचार',
    subtitle: 'Soft, sun-matured lemon in a sweet and sour syrup.',
    description: 'Whole lemons are cut, salted and left to soften over weeks until the peel turns tender and translucent. Sugar and warm spices then turn the sharpness into a glossy, sweet and sour pickle that even children ask for.',
    story: 'In our home this was the jar that came out when someone had no appetite. One wedge next to plain khichdi and the plate was suddenly interesting again.',
    features: ['Peel matured until soft', 'Sweet and sour, not spicy', 'A favourite with children'],
    ingredients: ['Lemon', 'Sugar', 'Salt', 'Black salt', 'Carom seeds (ajwain)', 'Black pepper', 'Red chilli', 'Asafoetida (hing)'],
    taste: achaarTaste(1, 3, 4),
    pairings: ['Khichdi', 'Poori', 'Plain paratha', 'Dal rice'],
    serving: 'Serve one or two wedges with simple food. The syrup is lovely with khichdi or thepla.',
    flavors: ['Sweet']
  },
  'nimbu-khatta-achaar': {
    englishName: 'Sour Lemon Pickle',
    hindiName: 'नींबू का खट्टा अचार',
    subtitle: 'Sharp, salty, properly sour lemon pickle.',
    description: 'Lemon wedges cured in salt and their own juice with ajwain, black pepper and chilli. The result is bright, salty and mouth-puckering, the way a traditional nimbu ka achaar should be.',
    story: 'This is the old-fashioned one, the kind that sat in a glass jar on the window ledge and got darker and better with every month.',
    features: ['Cured in its own juice', 'Properly sour and salty', 'Gets better as it matures'],
    ingredients: ['Lemon', 'Salt', 'Black salt', 'Carom seeds (ajwain)', 'Black pepper', 'Red chilli', 'Turmeric', 'Asafoetida (hing)'],
    taste: achaarTaste(2, 5, 0),
    pairings: ['Dal chawal', 'Rajma chawal', 'Paratha', 'Pulao'],
    serving: 'A small piece is enough. It cuts through rich food like rajma, chole and stuffed parathas.',
    flavors: ['Chatpata']
  },
  'hari-mirch-achaar': {
    englishName: 'Green Chilli Pickle',
    hindiName: 'हरी मिर्च का अचार',
    subtitle: 'Fresh green chillies in a mustard and lemon masala.',
    description: 'Crisp green chillies are slit and packed with crushed mustard, fennel and salt, then finished with lemon and mustard oil. It is hot, sharp and fragrant, with a clean chilli flavour instead of plain burn.',
    story: 'Someone at every Indian table reaches for the mirchi first. This jar is for that person.',
    features: ['Made with fresh green chillies', 'Crushed mustard (rai) masala', 'For people who like real heat'],
    ingredients: ['Green chilli', 'Mustard oil', 'Mustard seeds (rai)', 'Salt', 'Lemon juice', 'Fennel (saunf)', 'Turmeric', 'Asafoetida (hing)'],
    taste: achaarTaste(5, 3, 0),
    pairings: ['Dal makhani', 'Besan chilla', 'Paratha', 'Chole'],
    serving: 'Serve one chilli with a meal. Chop it into besan chilla batter or a sandwich for extra kick.',
    flavors: ['Spicy']
  },
  'gajar-achaar': {
    englishName: 'Carrot Pickle',
    hindiName: 'गाजर का अचार',
    subtitle: 'Crunchy winter carrot with mustard and chilli.',
    description: 'Winter carrots are cut into batons, sun-dried briefly so they stay crisp, and tossed with crushed mustard, chilli and mustard oil. Fresh, crunchy and lightly sour, it tastes like a north Indian winter lunch.',
    story: 'This is a seasonal pickle. We make it when red winter carrots are at their sweetest, which is why batches are limited.',
    features: ['Seasonal red carrots', 'Stays crunchy', 'Light, fresh rai flavour'],
    ingredients: ['Carrot', 'Mustard oil', 'Mustard seeds (rai)', 'Salt', 'Red chilli', 'Turmeric', 'Asafoetida (hing)'],
    taste: achaarTaste(3, 3, 1),
    pairings: ['Makki ki roti', 'Paratha', 'Dal chawal', 'Kadhi'],
    serving: 'Serve generously as a side, almost like a salad. Best with winter meals such as saag and makki ki roti.',
    flavors: ['Chatpata']
  },
  'gajar-mirch-mix-achaar': {
    englishName: 'Carrot & Green Chilli Pickle',
    hindiName: 'गाजर-मिर्च का मिक्स अचार',
    subtitle: 'Sweet carrot crunch with a green chilli bite.',
    description: 'Carrot batons and green chillies share one jar and one mustard masala. The carrot brings crunch and a little sweetness, the chilli brings heat, and the two balance each other in every spoonful.',
    story: 'Made for homes where one person wants gajar and another wants mirch. Nobody has to choose.',
    features: ['Two pickles in one jar', 'Crunchy texture', 'Medium to hot'],
    ingredients: ['Carrot', 'Green chilli', 'Mustard oil', 'Mustard seeds (rai)', 'Salt', 'Red chilli', 'Turmeric', 'Asafoetida (hing)'],
    taste: achaarTaste(4, 3, 1),
    pairings: ['Paratha', 'Dal chawal', 'Poori sabzi', 'Curd'],
    serving: 'Serve as a side with everyday meals. Pick more carrot or more chilli to suit your plate.',
    flavors: ['Spicy']
  },
  'adrak-achaar': {
    englishName: 'Ginger Pickle',
    hindiName: 'अदरक का अचार',
    subtitle: 'Julienned ginger in lemon and salt. Bright and warming.',
    description: 'Tender ginger is cut into fine strips and cured with lemon juice, salt and a little chilli. It is sharp, warming and clean on the palate, the kind of small side that wakes up a heavy meal.',
    story: 'A spoon of adrak ka achaar before lunch was a habit in many homes. We just like how it makes dal and rice taste.',
    features: ['Tender ginger, finely cut', 'Lemon cured', 'Warming, not oily'],
    ingredients: ['Ginger', 'Lemon juice', 'Salt', 'Green chilli', 'Carom seeds (ajwain)', 'Turmeric', 'Mustard oil'],
    taste: achaarTaste(3, 4, 0),
    pairings: ['Dal chawal', 'Chole bhature', 'Paratha', 'Chaat'],
    serving: 'Serve a pinch on the side of rich food such as chole or rajma. Also good in a sandwich.',
    flavors: ['Chatpata']
  },
  'kachchi-haldi-achaar': {
    englishName: 'Fresh Turmeric Pickle',
    hindiName: 'कच्ची हल्दी का अचार',
    subtitle: 'Fresh raw turmeric with ginger and lemon. A winter jar.',
    description: 'Fresh turmeric root, the kind that appears only for a few winter weeks, is sliced thin with ginger and cured in lemon, salt and mustard oil. Earthy, peppery and brilliantly golden.',
    story: 'Fresh haldi stains everything it touches, including the hands that cut it. We think it is worth it.',
    features: ['Made with fresh turmeric root', 'Seasonal winter batch', 'Earthy and peppery'],
    ingredients: ['Fresh turmeric', 'Ginger', 'Lemon juice', 'Mustard oil', 'Salt', 'Green chilli', 'Mustard seeds (rai)'],
    taste: achaarTaste(3, 3, 0),
    pairings: ['Bajra roti', 'Khichdi', 'Dal chawal', 'Paratha'],
    serving: 'Serve a few slices with a simple meal. It will colour your fingers and plate, which is part of the charm.',
    flavors: ['Chatpata']
  },
  'lal-mirch-achaar': {
    englishName: 'Stuffed Red Chilli Pickle',
    hindiName: 'लाल मिर्च का अचार',
    subtitle: 'Fat red chillies stuffed with a tangy fennel masala.',
    description: 'Thick, fleshy red chillies are slit and filled by hand with fennel, mustard, fenugreek and dry mango powder, then matured in mustard oil. The heat is rounded and fruity, and the stuffing is the best part.',
    story: 'This is the Banarasi-style bharwa mirch that takes an afternoon to stuff and a month to mature. One chilli can carry a whole meal.',
    features: ['Stuffed by hand', 'Fleshy, mild-heat red chillies', 'Tangy fennel and amchur filling'],
    ingredients: ['Red chilli', 'Mustard oil', 'Fennel (saunf)', 'Mustard seeds (rai)', 'Fenugreek (methi dana)', 'Dry mango powder (amchur)', 'Salt', 'Turmeric', 'Asafoetida (hing)'],
    taste: achaarTaste(4, 3, 0),
    pairings: ['Dal chawal', 'Plain paratha', 'Poori', 'Khichdi'],
    serving: 'Break one chilli open and mix the stuffing into dal and rice or spread it on a paratha.',
    flavors: ['Spicy']
  },
  'gobhi-gajar-shalgam-meetha-achaar': {
    englishName: 'Sweet Mixed Vegetable Pickle',
    hindiName: 'गोभी-गाजर-शलगम का मीठा अचार',
    subtitle: 'The Punjabi winter classic. Sweet, sour and warmly spiced.',
    description: 'Cauliflower, carrot and turnip are blanched, sun-dried and cooked into a thick masala of jaggery, vinegar, ginger and garlic. It is sweet, sour and warm all at once, and it turns a plain roti into a meal.',
    story: 'Every Punjabi home has an opinion on this pickle. Ours is that the vegetables must stay firm and the jaggery must never hide the spice.',
    features: ['Punjabi-style winter pickle', 'Jaggery and vinegar base', 'Chunky, firm vegetables'],
    ingredients: ['Cauliflower', 'Carrot', 'Turnip', 'Jaggery', 'Mustard oil', 'Vinegar', 'Ginger', 'Garlic', 'Mustard seeds (rai)', 'Red chilli', 'Garam masala', 'Salt'],
    taste: achaarTaste(2, 3, 4),
    pairings: ['Makki ki roti', 'Paratha', 'Dal chawal', 'Mathri'],
    serving: 'Serve a generous spoonful. It is hearty enough to eat with a roti on its own.',
    flavors: ['Sweet']
  },
  'gajar-meetha-achaar': {
    englishName: 'Sweet Carrot Pickle',
    hindiName: 'गाजर का मीठा अचार',
    subtitle: 'Carrot batons in a jaggery and vinegar masala.',
    description: 'The same sweet and sour jaggery masala as our mixed winter pickle, made only with carrot. The batons stay firm, the syrup turns sticky and the spices stay gentle.',
    story: 'For everyone who used to pick only the carrot pieces out of the mixed achaar jar.',
    features: ['Only carrot, nothing else', 'Jaggery sweetened', 'Mild and child friendly'],
    ingredients: ['Carrot', 'Jaggery', 'Mustard oil', 'Vinegar', 'Ginger', 'Garlic', 'Mustard seeds (rai)', 'Red chilli', 'Salt'],
    taste: achaarTaste(2, 2, 4),
    pairings: ['Paratha', 'Poori', 'Dal chawal', 'Thepla'],
    serving: 'Serve as a sweet side with savoury breakfasts such as paratha or poori.',
    flavors: ['Sweet']
  },
  'gobhi-meetha-achaar': {
    englishName: 'Sweet Cauliflower Pickle',
    hindiName: 'गोभी का मीठा अचार',
    subtitle: 'Cauliflower florets in a thick sweet and sour masala.',
    description: 'Cauliflower florets are blanched, dried and folded into a cooked masala of jaggery, vinegar and warm spices. Each floret holds the masala in its folds, so every bite is fully coated.',
    story: 'Gobhi drinks up masala better than any other vegetable. That is the whole reason this jar exists.',
    features: ['Only cauliflower', 'Masala in every fold', 'Sweet, sour and mild'],
    ingredients: ['Cauliflower', 'Jaggery', 'Mustard oil', 'Vinegar', 'Ginger', 'Garlic', 'Mustard seeds (rai)', 'Red chilli', 'Garam masala', 'Salt'],
    taste: achaarTaste(2, 3, 4),
    pairings: ['Paratha', 'Makki ki roti', 'Dal chawal', 'Poori'],
    serving: 'Serve one or two florets with a meal. Good with plain dal and roti.',
    flavors: ['Sweet']
  },
  'shalgam-meetha-achaar': {
    englishName: 'Sweet Turnip Pickle',
    hindiName: 'शलगम का मीठा अचार',
    subtitle: 'Tender turnip in jaggery, vinegar and spice.',
    description: 'Turnip wedges turn soft and almost fruity once they sit in a jaggery and vinegar masala. This is the most mellow of our sweet winter pickles, with a gentle warmth from ginger and rai.',
    story: 'People who say they do not like shalgam have usually not tried it this way.',
    features: ['Only turnip', 'Soft, mellow texture', 'Sweet with gentle warmth'],
    ingredients: ['Turnip', 'Jaggery', 'Mustard oil', 'Vinegar', 'Ginger', 'Garlic', 'Mustard seeds (rai)', 'Red chilli', 'Salt'],
    taste: achaarTaste(2, 2, 4),
    pairings: ['Paratha', 'Makki ki roti', 'Dal chawal', 'Khichdi'],
    serving: 'Serve a wedge or two with winter meals. It pairs well with saag.',
    flavors: ['Sweet']
  },
  'mungre-achaar': {
    englishName: 'Radish Pod Pickle',
    hindiName: 'मूंगरे का अचार',
    subtitle: 'Radish pods with a peppery crunch. Hard to find, easy to love.',
    description: 'Mungre, the slim green pods of the radish plant, are in season for only a short time. We pickle them with crushed mustard and chilli so they keep their snap and their fresh, peppery flavour.',
    story: 'If you grew up in north India you may remember mungre from your grandmother\'s kitchen. Few shops sell this pickle, so we make it ourselves.',
    features: ['Rare seasonal pickle', 'Crisp radish pods', 'Peppery and fresh'],
    ingredients: ['Radish pods (mungre)', 'Mustard oil', 'Mustard seeds (rai)', 'Salt', 'Red chilli', 'Turmeric', 'Asafoetida (hing)'],
    taste: achaarTaste(3, 3, 0),
    pairings: ['Bajra roti', 'Paratha', 'Dal chawal', 'Kadhi chawal'],
    serving: 'Serve a few pods as a crunchy side. Best with simple dal and roti.',
    flavors: ['Chatpata']
  },
  'lehsun-achaar': {
    englishName: 'Garlic Pickle',
    hindiName: 'लहसुन का अचार',
    subtitle: 'Whole garlic cloves, mellowed in a bold red masala.',
    description: 'Peeled garlic cloves are matured in mustard oil with chilli, fennel and fenugreek until the raw bite softens into something deep, savoury and slightly sweet. Strong, yes, but rounded.',
    story: 'The oil at the bottom of this jar is as valuable as the cloves. Do not let it go to waste.',
    features: ['Whole peeled cloves', 'Bold, savoury masala', 'Flavoured oil worth saving'],
    ingredients: ['Garlic', 'Mustard oil', 'Red chilli', 'Fennel (saunf)', 'Fenugreek (methi dana)', 'Mustard seeds (rai)', 'Salt', 'Turmeric', 'Lemon juice'],
    taste: achaarTaste(4, 2, 0),
    pairings: ['Bajra roti', 'Dal baati', 'Paratha', 'Khichdi'],
    serving: 'Serve two or three cloves with a meal. Mash one into hot dal or spread it on a roti with ghee.',
    flavors: ['Spicy']
  },
  'amla-achaar': {
    englishName: 'Indian Gooseberry Pickle',
    hindiName: 'आंवले का अचार',
    subtitle: 'Indian gooseberry segments in a tangy mustard masala.',
    description: 'Fresh winter amla is steamed until the segments open, then mixed with mustard, fennel, chilli and mustard oil. The fruit keeps its pleasant astringent tang and takes on the warmth of the spices.',
    story: 'Amla season is short, so a year of pickle has to be made in a few weeks. This is that batch.',
    features: ['Fresh winter amla', 'Segments stay firm', 'Tangy and lightly spiced'],
    ingredients: ['Amla (Indian gooseberry)', 'Mustard oil', 'Mustard seeds (rai)', 'Fennel (saunf)', 'Fenugreek (methi dana)', 'Red chilli', 'Turmeric', 'Salt', 'Asafoetida (hing)'],
    taste: achaarTaste(2, 4, 0),
    pairings: ['Paratha', 'Dal chawal', 'Poha', 'Khichdi'],
    serving: 'Serve two or three segments with breakfast or lunch.',
    flavors: ['Chatpata']
  },
  'lasode-achaar': {
    englishName: 'Gunda Berry Pickle',
    hindiName: 'लसोड़े का अचार',
    subtitle: 'Gunda berries in mustard oil. A heritage pickle.',
    description: 'Lasode, also called gunda, are small green berries with a soft, slightly sticky bite. They are blanched and pickled with raw mango, mustard and fennel in the traditional style of Rajasthan and western Uttar Pradesh.',
    story: 'This is one of the old pickles that is slowly disappearing from city kitchens. We keep making it because someone always asks.',
    features: ['Traditional gunda pickle', 'Unique soft texture', 'Hard to find in stores'],
    ingredients: ['Lasoda (gunda)', 'Raw mango', 'Mustard oil', 'Mustard seeds (rai)', 'Fennel (saunf)', 'Fenugreek (methi dana)', 'Red chilli', 'Turmeric', 'Salt'],
    taste: achaarTaste(3, 3, 0),
    pairings: ['Bajra roti', 'Dal baati', 'Paratha', 'Khichdi'],
    serving: 'Serve a few berries on the side. The seed inside is not eaten.',
    flavors: ['Chatpata']
  },
  'aam-meethi-chutney': {
    englishName: 'Sweet Mango Chutney',
    hindiName: 'आम की मीठी चटनी',
    subtitle: 'Raw mango slices cooked slowly into a golden, sweet relish.',
    description: 'Thin slices of raw mango are simmered with sugar, fennel and kalonji until they turn soft, glossy and jam-like. Sweet with a gentle sour edge, this is the launji that makes poori and paratha disappear.',
    story: 'Children in our family ate this straight from the bowl with a spoon. Adults pretended they did not.',
    features: ['Slow cooked in small pans', 'Sweet with a hint of sour', 'Loved by children'],
    ingredients: ['Raw mango', 'Sugar', 'Fennel (saunf)', 'Nigella (kalonji)', 'Salt', 'Red chilli', 'Dry ginger'],
    taste: achaarTaste(1, 2, 5),
    pairings: ['Poori', 'Paratha', 'Mathri', 'Cheese sandwich'],
    serving: 'Spread it on a paratha, serve it with poori or put a spoonful next to a savoury snack.',
    flavors: ['Sweet']
  },
  'aam-meethi-teekhi-chutney': {
    englishName: 'Sweet & Spicy Mango Chutney',
    hindiName: 'आम की मीठी-तीखी चटनी',
    subtitle: 'Sweet mango first, then a slow chilli warmth.',
    description: 'Our mango chutney for people who want a little fire. Raw mango is cooked with sugar and a bolder hand of red chilli and whole spices, so the sweetness arrives first and the heat follows.',
    story: 'This started as one family member adding extra chilli to their own bowl. Eventually it earned its own jar.',
    features: ['Sweet and spicy balance', 'Whole spice tempering', 'Great with fried snacks'],
    ingredients: ['Raw mango', 'Sugar', 'Red chilli', 'Fennel (saunf)', 'Nigella (kalonji)', 'Cumin', 'Salt', 'Dry ginger'],
    taste: achaarTaste(3, 2, 4),
    pairings: ['Samosa', 'Pakora', 'Paratha', 'Mathri'],
    serving: 'Use it as a dip for samosa, pakora or kachori, or serve it with parathas.',
    flavors: ['Spicy', 'Sweet']
  },
  'amla-chutney': {
    englishName: 'Gooseberry Chutney',
    hindiName: 'आंवले की चटनी',
    subtitle: 'Fresh amla ground with herbs. Tangy and lively.',
    description: 'Amla is cooked and ground coarse with green chilli, coriander and roasted cumin into a tangy, savoury chutney. It has the fresh sourness of gooseberry without the sharp raw edge.',
    story: 'A way to enjoy amla every day without making a face.',
    features: ['Savoury, not sweet', 'Coarse, fresh texture', 'Made with winter amla'],
    ingredients: ['Amla (Indian gooseberry)', 'Coriander', 'Green chilli', 'Ginger', 'Roasted cumin', 'Black salt', 'Salt', 'Mustard oil'],
    taste: achaarTaste(2, 4, 0),
    pairings: ['Paratha', 'Dal chawal', 'Chilla', 'Sandwich'],
    serving: 'Serve as a side chutney or spread it inside a sandwich or roll.',
    flavors: ['Chatpata']
  },
  'imli-sonth-chutney': {
    englishName: 'Tamarind & Ginger Chutney',
    hindiName: 'इमली-सोंठ की चटनी',
    subtitle: 'The dark, sweet and sour chaat chutney, done properly.',
    description: 'Tamarind and jaggery are cooked down with dry ginger, roasted cumin and black salt until thick and glossy. This is the sonth that belongs on dahi bhalla, papdi chaat and samosa.',
    story: 'Chaat at home is only as good as its sonth. We cook ours long enough that it coats a spoon.',
    features: ['Tamarind and jaggery base', 'Thick, pourable texture', 'Made for chaat'],
    ingredients: ['Tamarind', 'Jaggery', 'Dry ginger (sonth)', 'Roasted cumin', 'Black salt', 'Red chilli', 'Salt'],
    taste: achaarTaste(1, 4, 4),
    pairings: ['Dahi bhalla', 'Samosa', 'Papdi chaat', 'Aloo tikki'],
    serving: 'Drizzle over chaat and dahi vada or use it as a dip for samosa and pakora.',
    flavors: ['Sweet', 'Chatpata']
  },
  'buffalo-ghee': {
    englishName: 'Homemade Buffalo Ghee',
    hindiName: 'घर का भैंस का घी',
    subtitle: 'White, rich and danedaar. The ghee for mithai and parathas.',
    description: 'Made from buffalo milk and cooked slowly until the milk solids toast and settle. Buffalo ghee is naturally paler, richer and more granular than cow ghee, with a full, creamy flavour.',
    story: 'This is the ghee our halwa, panjiri and ladoos are made with. It is the same one we use at home.',
    features: ['Slow cooked in small batches', 'Naturally white and grainy', 'Made from buffalo milk'],
    ingredients: ['Buffalo milk fat'],
    taste: gheeTaste(4, 5, 5),
    pairings: ['Paratha', 'Halwa', 'Dal baati', 'Ladoos'],
    serving: 'Use it for parathas, halwa and mithai, or add a spoon to hot dal and rice. It sets grainy when cool, which is natural.',
    flavors: []
  },
  'cow-ghee': {
    englishName: 'Homemade Cow Ghee',
    hindiName: 'घर का गाय का घी',
    subtitle: 'Golden, aromatic and light. The everyday ghee.',
    description: 'Made from cow milk and simmered patiently until it turns clear and golden with a nutty aroma. Lighter in body than buffalo ghee and wonderful on rotis, dal and khichdi.',
    story: 'A spoon of this on hot dal is the fastest way we know to make a simple meal feel cared for.',
    features: ['Slow cooked in small batches', 'Golden colour, nutty aroma', 'Made from cow milk'],
    ingredients: ['Cow milk fat'],
    taste: gheeTaste(5, 4, 3),
    pairings: ['Roti', 'Dal tadka', 'Khichdi', 'Rice'],
    serving: 'Brush on hot rotis, finish dal with a spoonful or use it for tadka. Colour and texture change with temperature, which is natural.',
    flavors: []
  },
  'atta-dry-fruit-ladoo': {
    englishName: 'Whole Wheat & Dry Fruit Ladoo',
    hindiName: 'आटा ड्राई फ्रूट लड्डू',
    subtitle: 'Roasted whole wheat, desi ghee and plenty of nuts.',
    description: 'Whole wheat flour is roasted slowly in desi ghee until it smells nutty, then bound with sweetener, almonds, cashews and melon seeds. A wholesome, filling ladoo with a soft, grainy bite.',
    story: 'This is the ladoo that travelled in steel dabbas to hostels and new homes. One with a glass of milk counted as breakfast.',
    features: ['Slow-roasted atta', 'Made with desi ghee', 'Loaded with dry fruit'],
    ingredients: ['Whole wheat flour (atta)', 'Desi ghee', 'Sugar or jaggery', 'Almonds', 'Cashews', 'Melon seeds', 'Cardamom'],
    taste: sweetTaste(3, 4, 3),
    pairings: ['Morning chai', 'Warm milk', 'Tiffin box', 'Travel snack'],
    serving: 'Have one with chai or warm milk. It is filling enough to work as a quick breakfast.',
    flavors: ['Sweet'],
    allergens: ['Contains wheat (gluten), milk and tree nuts', 'Prepared in a kitchen that handles sesame and peanuts']
  },
  'gond-ladoo': {
    englishName: 'Edible Gum Ladoo',
    hindiName: 'गोंद के लड्डू',
    subtitle: 'The winter ladoo. Crackly edible gum, atta and ghee.',
    description: 'Edible gum (gond) is puffed in hot ghee until crisp, crushed and mixed with roasted atta, nuts and warm spices. Every bite has a light crackle. A north Indian winter tradition.',
    story: 'When the weather turned cold, a dabba of gond ke ladoo appeared in our kitchen without anyone asking. It still does.',
    features: ['Puffed gond for crunch', 'Traditional winter recipe', 'Made with desi ghee'],
    ingredients: ['Edible gum (gond)', 'Whole wheat flour (atta)', 'Desi ghee', 'Sugar or jaggery', 'Almonds', 'Cashews', 'Melon seeds', 'Dry ginger', 'Cardamom'],
    taste: sweetTaste(3, 5, 4),
    pairings: ['Warm milk', 'Morning chai', 'Winter breakfast', 'Gifting'],
    serving: 'Traditionally eaten one a day with warm milk on winter mornings.',
    flavors: ['Sweet'],
    allergens: ['Contains wheat (gluten), milk and tree nuts', 'Prepared in a kitchen that handles sesame and peanuts']
  },
  'besan-ladoo': {
    englishName: 'Gram Flour Ladoo',
    hindiName: 'बेसन के लड्डू',
    subtitle: 'Slow-roasted gram flour that melts in the mouth.',
    description: 'Besan is roasted in desi ghee on a low flame for a long time, until it turns deep golden and loses every trace of rawness. Sweetened, scented with cardamom and rolled by hand.',
    story: 'The only secret to besan ladoo is patience at the kadhai. There is no shortcut, so we do not take one.',
    features: ['Roasted slowly on low flame', 'Melt-in-mouth texture', 'Made with desi ghee'],
    ingredients: ['Gram flour (besan)', 'Desi ghee', 'Sugar', 'Cardamom', 'Almonds', 'Pistachios'],
    taste: sweetTaste(4, 5, 1),
    pairings: ['Evening chai', 'Festive thali', 'Gifting', 'After meals'],
    serving: 'Serve at room temperature with chai. A classic for Diwali and pooja thalis.',
    flavors: ['Sweet'],
    allergens: ['Contains milk and tree nuts', 'Prepared in a kitchen that handles wheat, sesame and peanuts']
  },
  'roasted-chana-ladoo': {
    englishName: 'Roasted Gram Ladoo',
    hindiName: 'भुने चने के लड्डू',
    subtitle: 'Roasted chana ground fine. Nutty, light and satisfying.',
    description: 'Roasted Bengal gram is ground into a fine flour (sattu style) and bound with ghee, sweetener and cardamom. The flavour is toasty and nutty, and the ladoo feels lighter than most.',
    story: 'A quieter ladoo than besan or gond, and often the first to finish.',
    features: ['Made from roasted chana', 'Toasty, nutty flavour', 'Lighter texture'],
    ingredients: ['Roasted Bengal gram (bhuna chana)', 'Desi ghee', 'Sugar or jaggery', 'Cardamom', 'Almonds'],
    taste: sweetTaste(3, 3, 2),
    pairings: ['Evening chai', 'Tiffin box', 'Post-workout snack', 'Travel snack'],
    serving: 'Have one as a mid-morning or evening snack with chai.',
    flavors: ['Sweet'],
    allergens: ['Contains milk and tree nuts', 'Prepared in a kitchen that handles wheat, sesame and peanuts']
  },
  'moong-dal-ladoo': {
    englishName: 'Moong Lentil Ladoo',
    hindiName: 'मूंग दाल के लड्डू',
    subtitle: 'Roasted yellow moong and ghee. Grainy, rich and festive.',
    description: 'Yellow moong dal is roasted until fragrant, ground coarse and cooked with desi ghee, sweetener and cardamom. It has the grainy richness of moong dal halwa in a ladoo you can hold.',
    story: 'If you love moong dal halwa but not the hour of stirring, this is for you.',
    features: ['Coarse, grainy texture', 'Tastes like moong dal halwa', 'Made with desi ghee'],
    ingredients: ['Yellow moong dal', 'Desi ghee', 'Sugar', 'Cardamom', 'Almonds', 'Pistachios'],
    taste: sweetTaste(4, 5, 2),
    pairings: ['Festive thali', 'Evening chai', 'Gifting', 'After meals'],
    serving: 'Serve at room temperature. Warm for a few seconds if you want it closer to halwa.',
    flavors: ['Sweet'],
    allergens: ['Contains milk and tree nuts', 'Prepared in a kitchen that handles wheat, sesame and peanuts']
  },
  'dates-dry-fruit-ladoo': {
    englishName: 'Date & Nut Ladoo',
    hindiName: 'खजूर ड्राई फ्रूट लड्डू',
    subtitle: 'Sweetened only with dates. Packed with nuts.',
    description: 'Soft dates are ground and mixed with roasted almonds, cashews, pistachios and seeds, then rolled. No sugar is added. The sweetness comes from the dates themselves.',
    story: 'We wanted a sweet that an entire family could share, including those who prefer less sugar.',
    features: ['No added sugar', 'Sweetness from dates only', 'Dense with nuts and seeds'],
    ingredients: ['Dates', 'Almonds', 'Cashews', 'Pistachios', 'Melon seeds', 'Desi ghee', 'Poppy seeds', 'Cardamom'],
    taste: sweetTaste(3, 2, 4),
    pairings: ['Morning chai', 'Tiffin box', 'Pre-workout bite', 'Gifting'],
    serving: 'Have one as a snack at any time of day. Dates contain natural sugars.',
    flavors: ['Sweet'],
    allergens: ['Contains tree nuts and milk', 'Prepared in a kitchen that handles wheat, sesame and peanuts']
  },
  'nariyal-ladoo': {
    englishName: 'Coconut Ladoo',
    hindiName: 'नारियल के लड्डू',
    subtitle: 'Soft, milky coconut ladoos with a hint of cardamom.',
    description: 'Fresh grated coconut is cooked gently with milk and sugar until it comes together, then rolled in more coconut. Soft, moist and lightly scented with cardamom.',
    story: 'The whitest, gentlest sweet in our kitchen, and the one made for every pooja.',
    features: ['Fresh grated coconut', 'Soft and moist', 'A pooja and festival favourite'],
    shelfLife: 'Best before 10 days from packing',
    storageInstructions: 'Contains khoya. Keep refrigerated in an airtight box.',
    ingredients: ['Coconut', 'Milk solids (khoya)', 'Sugar', 'Cardamom', 'Pistachios'],
    taste: sweetTaste(4, 2, 1),
    pairings: ['Festive thali', 'Pooja prasad', 'Evening chai', 'Gifting'],
    serving: 'Serve at room temperature. Keep refrigerated and eat fresh.',
    flavors: ['Sweet'],
    allergens: ['Contains coconut, milk and tree nuts', 'Prepared in a kitchen that handles wheat, sesame and peanuts']
  },
  'panjiri': {
    englishName: 'Roasted Wheat & Nut Mix',
    hindiName: 'पंजीरी',
    subtitle: 'Loose, roasted atta with ghee, nuts and seeds.',
    description: 'Whole wheat flour roasted in desi ghee and tossed with edible gum, makhana, almonds, melon seeds and warm spices. Eaten by the spoonful, panjiri is one of the oldest comfort foods of north India.',
    story: 'Panjiri was made in our family for winters, for new mothers and for anyone who needed looking after.',
    features: ['Traditional north Indian recipe', 'Eaten by the spoonful', 'Makhana, gond and nuts'],
    ingredients: ['Whole wheat flour (atta)', 'Desi ghee', 'Sugar or jaggery', 'Edible gum (gond)', 'Fox nuts (makhana)', 'Almonds', 'Cashews', 'Melon seeds', 'Dry ginger', 'Carom seeds (ajwain)'],
    taste: sweetTaste(3, 4, 4),
    pairings: ['Warm milk', 'Morning chai', 'Winter breakfast', 'Travel snack'],
    serving: 'Have two or three spoonfuls with warm milk in the morning.',
    flavors: ['Sweet'],
    allergens: ['Contains wheat (gluten), milk and tree nuts', 'Prepared in a kitchen that handles sesame and peanuts']
  },
  'alsi-ladoo': {
    englishName: 'Flaxseed Ladoo (Pinni)',
    hindiName: 'अलसी के लड्डू',
    subtitle: 'Roasted flaxseed and jaggery. Dark, nutty and hearty.',
    description: 'Flaxseeds are roasted until they pop, ground and combined with atta, ghee, jaggery and nuts. The flavour is deep and nutty, with the earthy sweetness of jaggery.',
    story: 'Alsi ki pinni is a Punjabi winter staple. It is less sweet than most ladoos and more interesting for it.',
    features: ['Roasted flaxseed (alsi)', 'Sweetened with jaggery', 'Traditional winter pinni'],
    ingredients: ['Flaxseed (alsi)', 'Whole wheat flour (atta)', 'Desi ghee', 'Jaggery', 'Almonds', 'Edible gum (gond)', 'Dry ginger'],
    taste: sweetTaste(2, 4, 3),
    pairings: ['Warm milk', 'Morning chai', 'Winter breakfast', 'Tiffin box'],
    serving: 'Have one with warm milk or chai on a winter morning.',
    flavors: ['Sweet'],
    allergens: ['Contains wheat (gluten), milk and tree nuts', 'Prepared in a kitchen that handles sesame and peanuts']
  },
  'methi-ladoo': {
    englishName: 'Fenugreek Ladoo',
    hindiName: 'मेथी के लड्डू',
    subtitle: 'A traditional winter ladoo with a pleasant bitter edge.',
    description: 'Fenugreek seeds are soaked, ground and roasted with atta, ghee, jaggery and nuts. Methi brings a gentle bitterness that balances the sweetness, the way elders have always liked it.',
    story: 'This is an acquired taste and a much loved one. Most people remember it from a grandparent\'s tin.',
    features: ['Classic winter recipe', 'Bittersweet flavour', 'Sweetened with jaggery'],
    ingredients: ['Fenugreek seeds (methi dana)', 'Whole wheat flour (atta)', 'Desi ghee', 'Jaggery', 'Edible gum (gond)', 'Almonds', 'Dry ginger'],
    taste: sweetTaste(2, 4, 3),
    pairings: ['Warm milk', 'Morning chai', 'Winter breakfast'],
    serving: 'Traditionally eaten one a day with warm milk in winter. Expect a mild bitterness.',
    flavors: ['Sweet'],
    allergens: ['Contains wheat (gluten), milk and tree nuts', 'Prepared in a kitchen that handles sesame and peanuts']
  },
  'panjiri-ladoo': {
    englishName: 'Panjiri Ladoo with Nuts',
    hindiName: 'पंजीरी के लड्डू',
    subtitle: 'All the goodness of panjiri, rolled into a ladoo.',
    description: 'Our panjiri of roasted atta, gond, makhana and nuts, bound with a little more ghee and shaped by hand. Easier to carry, easier to share and just as comforting.',
    story: 'Made for people who love panjiri but want something they can drop in a tiffin.',
    features: ['Panjiri in ladoo form', 'Easy to carry and share', 'Made with desi ghee'],
    ingredients: ['Whole wheat flour (atta)', 'Desi ghee', 'Sugar or jaggery', 'Edible gum (gond)', 'Fox nuts (makhana)', 'Almonds', 'Cashews', 'Melon seeds', 'Dry ginger'],
    taste: sweetTaste(3, 4, 4),
    pairings: ['Warm milk', 'Morning chai', 'Tiffin box', 'Travel snack'],
    serving: 'Have one with warm milk or chai.',
    flavors: ['Sweet'],
    allergens: ['Contains wheat (gluten), milk and tree nuts', 'Prepared in a kitchen that handles sesame and peanuts']
  },
  'chane-ki-barfi': {
    englishName: 'Chana Dal Fudge',
    hindiName: 'चने की बर्फ़ी',
    subtitle: 'Chana dal cooked down with ghee into a rich, grainy barfi.',
    description: 'Chana dal is soaked, ground and roasted in desi ghee for a long time, then set with sugar and cardamom and cut into squares. Dense, grainy and deeply nutty.',
    story: 'A festive barfi from the old style of mithai making, where the dal is roasted by hand until the ghee separates.',
    features: ['Made from chana dal', 'Dense, grainy texture', 'Cut by hand'],
    shelfLife: 'Best before 10 days from packing',
    storageInstructions: 'Contains khoya. Keep refrigerated in an airtight box.',
    ingredients: ['Chana dal', 'Desi ghee', 'Sugar', 'Milk solids (khoya)', 'Cardamom', 'Pistachios'],
    taste: sweetTaste(4, 5, 2),
    pairings: ['Festive thali', 'Evening chai', 'Gifting', 'After meals'],
    serving: 'Serve at room temperature. One square is rich enough.',
    flavors: ['Sweet'],
    allergens: ['Contains milk and tree nuts', 'Prepared in a kitchen that handles wheat, sesame and peanuts']
  },
  'khoye-ki-barfi': {
    englishName: 'Milk Fudge (Mawa Barfi)',
    hindiName: 'खोये की बर्फ़ी',
    subtitle: 'Milk, reduced for hours until it becomes barfi.',
    description: 'Fresh milk is simmered and stirred until it thickens into khoya, then sweetened lightly and set. Soft, milky and delicate, with nothing to hide behind.',
    story: 'The simplest mithai we make and the one that shows the quality of the milk most clearly.',
    features: ['Made from fresh khoya', 'Soft, milky texture', 'Lightly sweetened'],
    shelfLife: 'Best before 7 days from packing',
    storageInstructions: 'Contains fresh khoya. Keep refrigerated in an airtight box and bring to room temperature before serving.',
    ingredients: ['Milk solids (khoya)', 'Sugar', 'Cardamom', 'Pistachios'],
    taste: sweetTaste(4, 3, 0),
    pairings: ['Festive thali', 'Pooja prasad', 'Gifting', 'After meals'],
    serving: 'Serve at room temperature. Keep refrigerated and eat fresh.',
    flavors: ['Sweet'],
    allergens: ['Contains milk and tree nuts', 'Prepared in a kitchen that handles wheat, sesame and peanuts']
  },
  'besan-ki-barfi': {
    englishName: 'Gram Flour Fudge',
    hindiName: 'बेसन की बर्फ़ी',
    subtitle: 'Golden roasted besan set into soft, fudgy squares.',
    description: 'Gram flour is roasted in desi ghee to a deep gold, then cooked with sugar syrup and set in a tray. Softer and fudgier than a besan ladoo, with the same roasted aroma.',
    story: 'If besan ladoo is the everyday favourite, this is its dressed-up festival cousin.',
    features: ['Slow-roasted besan', 'Soft, fudgy bite', 'Made with desi ghee'],
    ingredients: ['Gram flour (besan)', 'Desi ghee', 'Sugar', 'Cardamom', 'Almonds', 'Pistachios'],
    taste: sweetTaste(4, 5, 1),
    pairings: ['Festive thali', 'Evening chai', 'Gifting', 'After meals'],
    serving: 'Serve at room temperature with chai.',
    flavors: ['Sweet'],
    allergens: ['Contains milk and tree nuts', 'Prepared in a kitchen that handles wheat, sesame and peanuts']
  },
  'homemade-gujiya': {
    englishName: 'Sweet Khoya Pastry',
    hindiName: 'घर की गुजिया',
    subtitle: 'Crisp, flaky pastry filled with khoya, coconut and nuts.',
    description: 'Each gujiya is rolled, filled with sweetened khoya, coconut and dry fruit, pleated by hand and fried slowly until crisp and golden. The festival sweet that tastes like Holi at home.',
    story: 'Making gujiya was always a family job. Someone rolled, someone filled and someone pleated the edges. We still make them that way.',
    features: ['Pleated by hand', 'Khoya and dry fruit filling', 'Made fresh to order'],
    shelfLife: 'Best before 10 days from packing',
    storageInstructions: 'Contains khoya. Keep refrigerated in an airtight box.',
    ingredients: ['Refined wheat flour (maida)', 'Milk solids (khoya)', 'Sugar', 'Desi ghee', 'Coconut', 'Almonds', 'Cashews', 'Raisins', 'Cardamom'],
    taste: sweetTaste(4, 4, 4),
    pairings: ['Festive thali', 'Evening chai', 'Holi and Diwali', 'Gifting'],
    serving: 'Serve at room temperature. Keep refrigerated and eat within the best-before date.',
    flavors: ['Sweet'],
    allergens: ['Contains wheat (gluten), milk, coconut and tree nuts', 'Prepared in a kitchen that handles sesame and peanuts']
  }
};
