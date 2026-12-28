const ORIGIN='https://gharkeswaad.in';
const BRAND='Ghar ke Swaad';
const privateTitle=(path:string)=>path.startsWith('/checkout')?'Checkout':path.startsWith('/login')?'Log in or create an account':path.startsWith('/forgot-password')?'Reset your password':path.startsWith('/verify-email')?'Verify your email':path.startsWith('/admin')?'Store admin':'Your account';
const LOGO=`${ORIGIN}/assets/ghar-ke-swaad-logo-v1.png`;
const DEFAULT_IMAGE=`${ORIGIN}/assets/og-share-v3.jpg`;

export type SeoProduct={
  title:string;slug:string;englishName?:string;hindiName?:string;subtitle?:string;description?:string;image?:string;images?:string[];
  category?:string;available?:boolean;price:number;variants?:Array<{sku?:string;title?:string;price?:number;stock?:number;netQuantity?:string}>;
  ingredients?:string[];allergens?:string[];storageInstructions?:string;shelfLife?:string;preparationTime?:string;
  verifiedReviews?:Array<{rating:number;title:string;body:string;customerName:string;createdAt?:Date|string}>;
};
export type SeoListingProduct={title:string;slug:string;image?:string;category?:string;price?:number;available?:boolean};

type SeoPage={title:string;description:string;canonical:string;robots?:string;image?:string;imageWidth?:number;imageHeight?:number;imageMime?:string;type?:'website'|'article'|'product';jsonLd?:unknown[];heading?:string;facts?:string[];links?:Array<[string,string]>};

const absolute=(value='')=>value.startsWith('http')?value:`${ORIGIN}${value.startsWith('/')?value:`/${value}`}`;
const compact=(value:string,max=160)=>value.replace(/\s+/g,' ').trim().slice(0,max);
const breadcrumb=(items:Array<[string,string?]>)=>({
  '@context':'https://schema.org','@type':'BreadcrumbList',
  itemListElement:items.map(([name,path],index)=>({'@type':'ListItem',position:index+1,name,...(path?{item:absolute(path)}:{})}))
});

export const answerQuestions=[
  ['What is Ghar ke Swaad?','Ghar ke Swaad is a family-run Indian food brand making small-batch achaar, chutney, ghee, ladoos and traditional sweets using family recipes and patient preparation methods.'],
  ['What products does Ghar ke Swaad sell?','The catalogue includes mango, lemon, chilli, amla, garlic and mixed vegetable achaar; mango, amla, imli and sonth chutneys; cow and buffalo ghee; handmade ladoos, panjiri, barfi and gujiya.'],
  ['Where does Ghar ke Swaad deliver?','Ghar ke Swaad currently delivers only to eligible PIN codes across Chandigarh, Mohali, Panchkula and nearby Tricity areas. Customers can check a six-digit PIN code before checkout.'],
  ['Which payment method is available?','Cash on delivery is currently the available payment method. The final order total is shown before the customer places the order.'],
  ['How much does delivery cost?','Delivery costs ₹100 when your order is below ₹999 after discounts. It is free at ₹999 or more.'],
  ['How do automatic savings work?','Two products receive 10% off and three or more products receive 15% off. The saving is calculated automatically in the bag without a coupon code.'],
  ['Are the products vegetarian?','The current Ghar ke Swaad catalogue is vegetarian. Product pages provide ingredients, allergen advice, storage guidance and shelf-life information. If the pack label says something different, follow the pack label.'],
  ['Are products made in small batches?','Yes. Products are prepared in small batches so the team can stay close to ingredient quality, texture, spice balance and packing. Natural variation between honest batches may occur.'],
  ['How should products be stored?','Storage depends on the item. Customers should follow the storage instructions on the product page and final pack, use a clean dry spoon where relevant, keep containers closed and respect the stated shelf life.'],
  ['Can a food order be returned?','Correctly delivered food cannot be returned for a change of mind after opening. Customers should report missing, incorrect, damaged, leaking, open, stale or unsafe items within 48 hours for review and resolution.'],
  ['How can customers get order support?','Anyone can check an order on the Track your order page with the order number and mobile number. Logged-in customers can open an order-linked support request from their account. They can also email hello@gharkeswaad.in or call +91-9971405181 from Monday to Saturday, 10 AM to 6 PM.'],
  ['Who makes Ghar ke Swaad products?','The brand is built around family recipes and food prepared with the standards the founders would use for their own table. Food licence details are printed on the pack.'],
  ['How can customers track an order?','Customers can open the Track your order page, enter the order number and the mobile number given at checkout, and see the current status. No account is needed.'],
  ['Can an order be changed or cancelled?','An order can be cancelled until preparation begins, from My orders in the customer account or by calling with the order number. Once preparation has begun it cannot be cancelled because the food is made to order.'],
  ['How long does delivery take?','Food is prepared after ordering, usually within 1 to 3 working days, and most parcels reach Chandigarh, Mohali and Panchkula within 3 to 7 working days of ordering.'],
  ['Is an account needed to order?','No. Customers can check out as a guest with a name, phone number and address. An account saves addresses and favourites and keeps the order history in one place.'],
  ['Can I ask for a small change, like less sugar or no bill in a gift?', 'Yes. At checkout there is a box called Note for our kitchen. Write your request there in a line or two, for example less sweet, less oil, or a gift with no bill inside. Food is made after you order, so we will do our best, and we will call you before preparing the order if something is not possible.'],
] as const;

const faqSchema=(questions:readonly (readonly [string,string])[])=>({'@context':'https://schema.org','@type':'FAQPage',mainEntity:questions.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))});

const pages:Record<string,{title:string;description:string}>={
  '/':{title:'Homemade Achaar, Ghee, Chutney & Ladoo | Ghar ke Swaad',description:'Shop small-batch homemade achaar, chutney, cow and buffalo ghee, ladoos and traditional sweets. Family recipes with cash on delivery across Chandigarh Tricity.'},
  '/track-order':{title:'Track Your Order | Ghar ke Swaad',description:'Check the status of your Ghar ke Swaad order with your order number and mobile number. No account needed.'},
  '/shop':{title:'Shop Homemade Indian Food Online | Ghar ke Swaad',description:'Explore homemade achaar, chutneys, pure ghee, ladoos, barfi, panjiri and gujiya. Small batches, honest ingredients and delivery across Chandigarh Tricity.'},
  '/about':{title:'Our Family Kitchen Story | Ghar ke Swaad',description:'Meet the family behind Ghar ke Swaad and discover why our small-batch achaar, ghee, chutneys and sweets are made slowly, honestly and with care.'},
  '/contact':{title:'Contact Ghar ke Swaad | Order & Product Support',description:'Talk to the Ghar ke Swaad team about orders, ingredients, gifting and delivery across Chandigarh, Mohali and Panchkula.'},
  '/blogs':{title:'The Ghar ke Swaad Journal | Indian Food Stories',description:'Read thoughtful stories about homemade achaar, traditional ghee, handmade ladoos, food gifting and the family kitchen rituals behind familiar Indian flavours.'},
  '/answers':{title:'Ghar ke Swaad Answers | Products, Delivery & Ordering',description:'Clear answers about Ghar ke Swaad products, ingredients, delivery across Chandigarh Tricity, cash on delivery, savings, storage and order support.'},
  '/collections/achar':{title:'Homemade Achaar Online | Ghar ke Swaad',description:'Shop small-batch mango, lemon, chilli, amla, garlic and mixed vegetable achaar made with family recipes and delivered across Chandigarh Tricity.'},
  '/collections/chutney':{title:'Homemade Chutney Online | Ghar ke Swaad',description:'Shop sweet, tangy and spicy homemade mango, amla, imli and sonth chutneys prepared in small batches for everyday Indian meals.'},
  '/collections/ghee':{title:'Pure Cow & Buffalo Ghee Online | Ghar ke Swaad',description:'Shop aromatic cow ghee and rich buffalo ghee prepared patiently for dal, roti, sweets and everyday home cooking.'},
  '/collections/sweets':{title:'Homemade Ladoo, Barfi & Gujiya Online | Ghar ke Swaad',description:'Shop handmade atta, gond, besan, moong dal, dry fruit and nariyal ladoos, panjiri, barfi and gujiya made in small batches.'},
  '/policies/shipping':{title:'Shipping & Delivery Policy | Ghar ke Swaad',description:'Read preparation times, delivery charges, free delivery thresholds and Chandigarh Tricity PIN code availability for Ghar ke Swaad orders.'},
  '/policies/refund':{title:'Cancellation, Replacement & Refund Policy | Ghar ke Swaad',description:'Understand order cancellation, damaged or incorrect delivery support, replacements and cash on delivery refund handling.'},
  '/policies/privacy':{title:'Privacy Policy | Ghar ke Swaad',description:'Learn how Ghar ke Swaad collects, protects and uses account, order, delivery and support information.'},
  '/policies/terms':{title:'Terms of Purchase | Ghar ke Swaad',description:'Read the terms covering order acceptance, prices, availability, cash on delivery, substitutions and responsible use of Ghar ke Swaad.'}
};

const articles:Record<string,{title:string;description:string;image:string}>={
  '/blogs/why-homemade-achaar-tastes-different':{title:'Why Homemade Achaar Tastes Different | Ghar ke Swaad',description:'Discover how seasonal produce, spice balance, sunlight and patient resting give homemade Indian achaar its unmistakable flavour.',image:'/assets/photos/making-achaar.webp'},
  '/blogs/comfort-of-a-desi-ghee-ladoo':{title:'The Comfort of a Desi Ghee Ladoo | Ghar ke Swaad',description:'A story about slow roasting, warm ghee, handmade texture and why a traditional ladoo can feel like care made edible.',image:'/assets/photos/making-ladoo.webp'},
  '/blogs/why-traditionally-prepared-ghee-smells-different':{title:'Why Traditional Ghee Smells Different | Ghar ke Swaad',description:'Learn how patient heating, toasted milk solids and careful timing create the warm nutty aroma of traditionally prepared ghee.',image:'/assets/photos/making-ghee.webp'},
  '/blogs/what-makes-a-gift-feel-personal':{title:'What Makes a Food Gift Feel Personal | Ghar ke Swaad',description:'Thoughtful Indian food gifting begins with attention, familiar flavours and a gift that becomes part of the recipient’s table.',image:'/assets/photos/gift.webp'},
  '/blogs/which-achaar-goes-with-which-meal':{title:'Which Achaar Goes With Which Meal | Ghar ke Swaad',description:'A practical guide to pairing mango, lemon, chilli and sweet winter pickles with dal rice, khichdi, parathas, curd rice and travel food.',image:'/assets/photos/thali.webp'},
  '/blogs/how-to-store-achaar-chutney-and-ghee':{title:'How to Store Achaar, Chutney and Ghee | Ghar ke Swaad',description:'Simple home habits that keep homemade achaar, chutney, ghee and ladoos fresh: dry spoons, closed jars, cool cupboards and when to refrigerate.',image:'/assets/photos/packing.webp'}
};

const homeSchemas=()=>[
  {'@context':'https://schema.org','@type':'WebSite','@id':`${ORIGIN}/#website`,url:`${ORIGIN}/`,name:BRAND,alternateName:['GKS','Ghar Ke Swaad'],inLanguage:'en-IN',publisher:{'@id':`${ORIGIN}/#store`},potentialAction:{'@type':'SearchAction',target:{'@type':'EntryPoint',urlTemplate:`${ORIGIN}/shop?q={search_term_string}`},'query-input':'required name=search_term_string'}},
  {'@context':'https://schema.org','@type':'OnlineStore','@id':`${ORIGIN}/#store`,name:BRAND,url:`${ORIGIN}/`,logo:{'@type':'ImageObject',url:LOGO,width:2200,height:700},image:DEFAULT_IMAGE,email:'hello@gharkeswaad.in',telephone:'+91-9971405181',description:pages['/']!.description,areaServed:['Chandigarh','Mohali','Panchkula'],currenciesAccepted:'INR',paymentAccepted:'Cash on Delivery',knowsAbout:['Homemade Indian achaar','Indian chutney','Cow ghee','Buffalo ghee','Handmade ladoos','Panjiri','Barfi','Gujiya'],contactPoint:{'@type':'ContactPoint',contactType:'customer support',telephone:'+91-9971405181',email:'hello@gharkeswaad.in',availableLanguage:['English','Hindi'],hoursAvailable:{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],opens:'10:00',closes:'18:00'}},hasOfferCatalog:{'@type':'OfferCatalog',name:'Ghar ke Swaad pantry',itemListElement:[{'@type':'OfferCatalog',name:'Homemade Achaar',url:`${ORIGIN}/collections/achar`},{'@type':'OfferCatalog',name:'Homemade Chutney',url:`${ORIGIN}/collections/chutney`},{'@type':'OfferCatalog',name:'Cow and Buffalo Ghee',url:`${ORIGIN}/collections/ghee`},{'@type':'OfferCatalog',name:'Ladoos and Traditional Sweets',url:`${ORIGIN}/collections/sweets`}]},address:{'@type':'PostalAddress',addressLocality:'Ghaziabad',addressRegion:'Uttar Pradesh',addressCountry:'IN'},hasMerchantReturnPolicy:{'@type':'MerchantReturnPolicy',applicableCountry:'IN',returnPolicyCategory:'https://schema.org/MerchantReturnFiniteReturnWindow',merchantReturnDays:2,returnMethod:'https://schema.org/ReturnByMail',returnFees:'https://schema.org/FreeReturn'}},
  {'@context':'https://schema.org','@type':'SiteNavigationElement',name:['Shop','Achaar','Chutney','Ghee','Homemade Sweets','Our Story','Questions and Answers','Journal','Contact'],url:[`${ORIGIN}/shop`,`${ORIGIN}/collections/achar`,`${ORIGIN}/collections/chutney`,`${ORIGIN}/collections/ghee`,`${ORIGIN}/collections/sweets`,`${ORIGIN}/about`,`${ORIGIN}/answers`,`${ORIGIN}/blogs`,`${ORIGIN}/contact`]},
  faqSchema(answerQuestions.slice(0,6))
];

export function buildSeo(pathname:string,search:string,product?:SeoProduct|null,listingProducts:SeoListingProduct[]=[]):SeoPage{
  const cleanPath=pathname.length>1?pathname.replace(/\/+$/,''):pathname;
  if(product){
    const canonical=`${ORIGIN}/products/${product.slug}`;
    const images=Array.from(new Set([product.image,...(product.images||[])].filter(Boolean))).map(value=>absolute(String(value)));
    const variants=product.variants?.length?product.variants:[{sku:`GKS-${product.slug}`,title:'Default',price:product.price,stock:product.available?1:0}];
    const offerFor=(variant:typeof variants[number])=>({'@type':'Offer',url:`${canonical}?variant=${encodeURIComponent(variant.sku||variant.title||'default')}`,priceCurrency:'INR',price:String(variant.price??product.price),sku:variant.sku||`GKS-${product.slug}`,availability:(product.available&&(variant.stock??1)>0)?'https://schema.org/InStock':'https://schema.org/OutOfStock',itemCondition:'https://schema.org/NewCondition',seller:{'@id':`${ORIGIN}/#store`},shippingDetails:{'@type':'OfferShippingDetails',shippingDestination:{'@type':'DefinedRegion',addressCountry:'IN'},shippingRate:{'@type':'MonetaryAmount',value:'100',currency:'INR'},deliveryTime:{'@type':'ShippingDeliveryTime',handlingTime:{'@type':'QuantitativeValue',minValue:1,maxValue:3,unitCode:'DAY'},transitTime:{'@type':'QuantitativeValue',minValue:3,maxValue:7,unitCode:'DAY'}}}});
    const variantProducts=variants.map(variant=>({'@type':'Product',name:`${product.title} ${variant.title||''}`.trim(),sku:variant.sku||`GKS-${product.slug}`,size:variant.netQuantity||variant.title,image:images,offers:offerFor(variant)}));
    const verifiedReviews=product.verifiedReviews||[];
    const average=verifiedReviews.length?Math.round(verifiedReviews.reduce((sum,review)=>sum+review.rating,0)/verifiedReviews.length*100)/100:0;
    const reviewData=verifiedReviews.map(review=>({'@type':'Review',reviewRating:{'@type':'Rating',ratingValue:review.rating,bestRating:5,worstRating:1},name:review.title,reviewBody:review.body,author:{'@type':'Person',name:review.customerName},datePublished:review.createdAt?new Date(review.createdAt).toISOString().slice(0,10):undefined}));
    const additionalProperty=[product.ingredients?.length?{'@type':'PropertyValue',name:'Ingredients',value:product.ingredients.join(', ')}:null,product.allergens?.length?{'@type':'PropertyValue',name:'Allergen advice',value:product.allergens.join(', ')}:null,product.storageInstructions?{'@type':'PropertyValue',name:'Storage',value:product.storageInstructions}:null,product.shelfLife?{'@type':'PropertyValue',name:'Shelf life',value:product.shelfLife}:null,product.preparationTime?{'@type':'PropertyValue',name:'Preparation time',value:product.preparationTime}:null].filter(Boolean);
    const shared={name:product.title,description:compact(product.description||product.subtitle||'',500),image:images,category:product.category,brand:{'@type':'Brand',name:BRAND},isFamilyFriendly:true,additionalProperty,...(verifiedReviews.length?{aggregateRating:{'@type':'AggregateRating',ratingValue:average,reviewCount:verifiedReviews.length,bestRating:5,worstRating:1},review:reviewData}:{})};
    const schema=variantProducts.length>1?{'@context':'https://schema.org','@type':'ProductGroup',...shared,productGroupID:product.slug,variesBy:'https://schema.org/size',hasVariant:variantProducts}:{'@context':'https://schema.org','@type':'Product',...shared,sku:variantProducts[0]?.sku,offers:variantProducts[0]?.offers};
    return{title:`${product.title}${product.englishName?` (${product.englishName})`:' Online'} | ${BRAND}`,description:compact(`${product.englishName?`Homemade ${product.title} (${product.englishName.toLowerCase()}). `:''}${product.subtitle||product.description||product.title} Cash on delivery across Chandigarh Tricity.`),canonical,image:images[0],type:'product',heading:product.title,facts:[product.subtitle||'',product.ingredients?.length?`Ingredients: ${product.ingredients.join(', ')}`:'',product.allergens?.length?`Allergen advice: ${product.allergens.join(', ')}`:'',product.storageInstructions||'',product.shelfLife||'',product.preparationTime||''].filter(Boolean),links:[['Shop all products','/shop'],['Shipping information','/policies/shipping'],['Returns and refunds','/policies/refund'],['Questions and answers','/answers']],jsonLd:[schema,breadcrumb([['Home','/'],['Shop','/shop'],[product.category||'Products',`/shop?category=${encodeURIComponent(product.category||'')}`],[product.title]])]};
  }
  const article=articles[cleanPath];
  if(article){
    const canonical=`${ORIGIN}${cleanPath}`;
    return{...article,canonical,image:absolute(article.image),type:'article',heading:article.title.replace(` | ${BRAND}`,''),links:[['Read the journal','/blogs'],['Shop homemade food','/shop'],['About our family kitchen','/about']],jsonLd:[{'@context':'https://schema.org','@type':'Article',headline:article.title.replace(` | ${BRAND}`,''),description:article.description,image:absolute(article.image),datePublished:'2026-12-14T09:00:00+05:30',dateModified:'2026-12-15T09:00:00+05:30',author:{'@type':'Organization',name:BRAND,url:`${ORIGIN}/about`},publisher:{'@id':`${ORIGIN}/#store`},mainEntityOfPage:canonical},breadcrumb([['Home','/'],['Journal','/blogs'],[article.title.replace(` | ${BRAND}`,'')]])]};
  }
  const page=pages[cleanPath];
  if(page){
    const canonical=`${ORIGIN}${cleanPath==='/'?'/':cleanPath}`;
    const pageType=cleanPath==='/about'?'AboutPage':cleanPath==='/contact'?'ContactPage':cleanPath==='/shop'||cleanPath.startsWith('/collections/')?'CollectionPage':cleanPath==='/blogs'?'Blog':'WebPage';
    const schemas:unknown[]=[{'@context':'https://schema.org','@type':pageType,'@id':`${canonical}#webpage`,url:canonical,name:page.title,description:page.description,isPartOf:{'@id':`${ORIGIN}/#website`},about:{'@id':`${ORIGIN}/#store`},inLanguage:'en-IN',primaryImageOfPage:{'@type':'ImageObject',url:DEFAULT_IMAGE,width:1200,height:630}}];
    if(cleanPath==='/')schemas.push(...homeSchemas());
    if(cleanPath==='/answers')schemas.push(faqSchema(answerQuestions));
    if(cleanPath!=='/')schemas.push(breadcrumb([['Home','/'],[page.title.split(' | ')[0]||page.title]]));
    if((cleanPath==='/shop'||cleanPath.startsWith('/collections/'))&&listingProducts.length)schemas.push({
      '@context':'https://schema.org','@type':'ItemList',name:page.title.split(' | ')[0],numberOfItems:listingProducts.length,
      itemListElement:listingProducts.map((item,index)=>({
        '@type':'ListItem',position:index+1,url:`${ORIGIN}/products/${item.slug}`,name:item.title,image:item.image?absolute(item.image):undefined,
        item:{'@type':'Product',name:item.title,url:`${ORIGIN}/products/${item.slug}`,image:item.image?absolute(item.image):undefined,category:item.category,offers:{'@type':'Offer',priceCurrency:'INR',price:String(item.price||''),availability:item.available===false?'https://schema.org/OutOfStock':'https://schema.org/InStock'}}
      }))
    });
    const links:Array<[string,string]>=cleanPath==='/'?[['Shop homemade food','/shop'],['Homemade achaar','/collections/achar'],['Pure ghee','/collections/ghee'],['Homemade sweets','/collections/sweets'],['Our family story','/about'],['Questions and answers','/answers'],['Journal','/blogs'],['Contact','/contact']]:[['Home','/'],['Shop','/shop'],['Questions and answers','/answers'],['Contact','/contact']];
    return{...page,canonical,robots:search?'noindex,follow':undefined,image:DEFAULT_IMAGE,imageWidth:1200,imageHeight:630,imageMime:'image/jpeg',type:'website',heading:page.title.split(' | ')[0]||BRAND,links,jsonLd:schemas};
  }
  const privatePage=/^\/(?:account|admin|checkout|login|forgot-password|verify-email|auth)(?:\/|$)/.test(cleanPath);
  return{title:privatePage?`${privateTitle(cleanPath)} | ${BRAND}`:`Page not found | ${BRAND}`,description:privatePage?'Secure Ghar ke Swaad account page.':'The requested page could not be found.',canonical:`${ORIGIN}${cleanPath}`,robots:'noindex,follow',image:DEFAULT_IMAGE,imageWidth:1200,imageHeight:630,imageMime:'image/jpeg',type:'website',jsonLd:[]};
}

const escapeAttribute=(value:string)=>value.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const safeJson=(value:unknown)=>JSON.stringify(value).replace(/</g,'\\u003c');

export function renderSeoHead(seo:SeoPage){
  const image=seo.image||DEFAULT_IMAGE;const robots=seo.robots||'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1';
  return `<link rel="canonical" href="${escapeAttribute(seo.canonical)}"/><link rel="alternate" hreflang="en-IN" href="${escapeAttribute(seo.canonical)}"/><link rel="alternate" hreflang="x-default" href="${escapeAttribute(seo.canonical)}"/><meta name="robots" content="${robots}"/><meta property="og:site_name" content="${BRAND}"/><meta property="og:locale" content="en_IN"/><meta property="og:type" content="${seo.type||'website'}"/><meta property="og:title" content="${escapeAttribute(seo.title)}"/><meta property="og:description" content="${escapeAttribute(seo.description)}"/><meta property="og:url" content="${escapeAttribute(seo.canonical)}"/><meta property="og:image" content="${escapeAttribute(image)}"/><meta property="og:image:secure_url" content="${escapeAttribute(image)}"/>${seo.imageMime?`<meta property="og:image:type" content="${escapeAttribute(seo.imageMime)}"/>`:''}${seo.imageWidth?`<meta property="og:image:width" content="${seo.imageWidth}"/>`:''}${seo.imageHeight?`<meta property="og:image:height" content="${seo.imageHeight}"/>`:''}<meta property="og:image:alt" content="${escapeAttribute(seo.title)}"/><meta name="twitter:card" content="summary_large_image"/><meta name="twitter:title" content="${escapeAttribute(seo.title)}"/><meta name="twitter:description" content="${escapeAttribute(seo.description)}"/><meta name="twitter:image" content="${escapeAttribute(image)}"/>${(seo.jsonLd||[]).map((item,index)=>`<script id="seo-jsonld-${index}" data-server-seo="true" type="application/ld+json">${safeJson(item)}</script>`).join('')}`;
}

const HERO_PRELOAD=/<link rel="preload" as="image" href="\/assets\/photos\/hero\.webp"[^>]*>/;
/**
 * The page template preloads the home hero photo. That only helps pages that show it: product pages preload their own
 * main photo instead, and every other page drops the preload so the phone does not download a photo it never shows.
 */
export function leadImageFor(pathname:string,productImage?:string|null):'hero'|'shop-hero'|string|null{
  if(productImage&&/^\/(?!\/)[\w./-]+\.(?:webp|jpe?g|png|avif)$/.test(productImage))return productImage;
  if(pathname==='/')return 'hero';
  return /^\/(?:shop|collections\/[a-z-]+)\/?$/.test(pathname)?'shop-hero':null;
}
/** The shop header paints the hero as a background: the small copy on phones, the large one otherwise. Preload exactly the one it will use. */
const SHOP_HERO_PRELOAD='<link rel="preload" as="image" href="/assets/photos/hero-960.webp" media="(max-width: 760px)" fetchpriority="high"/><link rel="preload" as="image" href="/assets/photos/hero.webp" media="(min-width: 761px)" fetchpriority="high"/>';
export function injectSeo(html:string,seo:SeoPage,leadImage:'hero'|'shop-hero'|string|null='hero'){
  if(leadImage==='shop-hero')html=html.replace(HERO_PRELOAD,()=>SHOP_HERO_PRELOAD);
  else if(leadImage!=='hero')html=html.replace(HERO_PRELOAD,()=>leadImage?`<link rel="preload" as="image" href="${escapeAttribute(leadImage)}" fetchpriority="high"/>`:'');
  const fallback=`<article class="seo-fallback"><header><a href="/">${BRAND}</a><h1>${escapeAttribute(seo.heading||seo.title.split(' | ')[0]||BRAND)}</h1><p>${escapeAttribute(seo.description)}</p></header>${seo.facts?.length?`<ul>${seo.facts.map(fact=>`<li>${escapeAttribute(fact)}</li>`).join('')}</ul>`:''}${seo.links?.length?`<nav aria-label="Key pages">${seo.links.map(([label,path])=>`<a href="${escapeAttribute(path)}">${escapeAttribute(label)}</a>`).join('')}</nav>`:''}</article>`;
  // Function replacers: product and review text may contain "$&" style sequences that a plain replacement string would expand.
  return html.replace(/<title>.*?<\/title>/s,()=>`<title>${escapeAttribute(seo.title)}</title>`).replace(/<meta name="description" content="[^"]*"\/>/,()=>`<meta name="description" content="${escapeAttribute(seo.description)}"/>`).replace('<meta name="seo-placeholder" content="replace"/>',()=>renderSeoHead(seo)).replace('<div id="root"></div>',()=>`<div id="root">${fallback}</div>`);
}

export const seoConstants={ORIGIN,articles,pages};
