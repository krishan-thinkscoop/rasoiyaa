import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import type { Product } from './types';

const ORIGIN='https://gharkeswaad.in';
const BRAND='Ghar ke Swaad';
const privateTitle=(path:string)=>path.startsWith('/checkout')?'Checkout':path.startsWith('/login')?'Log in or create an account':path.startsWith('/forgot-password')?'Reset your password':path.startsWith('/verify-email')?'Verify your email':path.startsWith('/admin')?'Store admin':'Your account';
const DEFAULT_IMAGE=`${ORIGIN}/assets/og-share-v3.jpg`;
type Meta={title:string;description:string;canonical:string;robots?:string;image?:string;type?:string;jsonLd?:unknown[]};
const answerQuestions=[
  ['What is Ghar ke Swaad?','Ghar ke Swaad is a family-run Indian food brand making small-batch achaar, chutney, ghee, ladoos and traditional sweets using family recipes and patient preparation methods.'],
  ['What products does Ghar ke Swaad sell?','The catalogue includes mango, lemon, chilli, amla, garlic and mixed vegetable achaar; mango, amla and imli-sonth chutneys; cow and buffalo ghee; handmade ladoos, panjiri, barfi and gujiya.'],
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
const faqSchema={'@context':'https://schema.org','@type':'FAQPage',mainEntity:answerQuestions.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))};

const pages:Record<string,Omit<Meta,'canonical'>>={
  '/':{title:'Homemade Achaar, Ghee, Chutney & Ladoo | Ghar ke Swaad',description:'Shop small-batch homemade achaar, chutney, cow and buffalo ghee, ladoos and traditional sweets. Family recipes with cash on delivery across Chandigarh Tricity.',jsonLd:[{'@context':'https://schema.org','@type':'WebSite','@id':`${ORIGIN}/#website`,url:`${ORIGIN}/`,name:BRAND,alternateName:['GKS','Ghar Ke Swaad'],inLanguage:'en-IN'},{'@context':'https://schema.org','@type':'OnlineStore','@id':`${ORIGIN}/#store`,name:BRAND,url:`${ORIGIN}/`,logo:`${ORIGIN}/assets/ghar-ke-swaad-logo-v1.png`,image:DEFAULT_IMAGE,email:'hello@gharkeswaad.in',telephone:'+91-9971405181',areaServed:['Chandigarh','Mohali','Panchkula'],currenciesAccepted:'INR',paymentAccepted:'Cash on Delivery'}]},
  '/track-order':{title:'Track Your Order | Ghar ke Swaad',description:'Check the status of your Ghar ke Swaad order with your order number and mobile number. No account needed.'},
  '/shop':{title:'Shop Homemade Indian Food Online | Ghar ke Swaad',description:'Explore homemade achaar, chutneys, pure ghee, ladoos, barfi, panjiri and gujiya. Small batches, honest ingredients and delivery across Chandigarh Tricity.'},
  '/collections/achar':{title:'Homemade Achaar Online | Ghar ke Swaad',description:'Shop small-batch mango, lemon, chilli, amla, garlic and mixed vegetable achaar made with family recipes and delivered across Chandigarh Tricity.'},
  '/collections/chutney':{title:'Homemade Chutney Online | Ghar ke Swaad',description:'Shop sweet, tangy and spicy homemade mango, amla and imli-sonth chutneys prepared in small batches for everyday Indian meals.'},
  '/collections/ghee':{title:'Pure Cow & Buffalo Ghee Online | Ghar ke Swaad',description:'Shop aromatic cow ghee and rich buffalo ghee prepared patiently for dal, roti, sweets and everyday home cooking.'},
  '/collections/sweets':{title:'Homemade Ladoo, Barfi & Gujiya Online | Ghar ke Swaad',description:'Shop handmade atta, gond, besan, moong dal, dry fruit and nariyal ladoos, panjiri, barfi and gujiya made in small batches.'},
  '/about':{title:'Our Family Kitchen Story | Ghar ke Swaad',description:'Meet the family behind Ghar ke Swaad and discover why our small-batch achaar, ghee, chutneys and sweets are made slowly, honestly and with care.'},
  '/answers':{title:'Ghar ke Swaad Answers | Products, Delivery & Ordering',description:'Clear answers about Ghar ke Swaad products, ingredients, delivery across Chandigarh Tricity, cash on delivery, savings, storage and order support.',jsonLd:[faqSchema]},
  '/contact':{title:'Contact Ghar ke Swaad | Order & Product Support',description:'Talk to the Ghar ke Swaad team about orders, ingredients, gifting and delivery across Chandigarh, Mohali and Panchkula.'},
  '/blogs':{title:'The Ghar ke Swaad Journal | Indian Food Stories',description:'Read thoughtful stories about homemade achaar, traditional ghee, handmade ladoos, food gifting and family kitchen rituals.'},
  '/policies/shipping':{title:'Shipping & Delivery Policy | Ghar ke Swaad',description:'Read preparation times, delivery charges, free delivery thresholds and Chandigarh Tricity PIN code availability.'},
  '/policies/refund':{title:'Cancellation, Replacement & Refund Policy | Ghar ke Swaad',description:'Understand cancellations, damaged or incorrect delivery support, replacements and cash on delivery refunds.'},
  '/policies/privacy':{title:'Privacy Policy | Ghar ke Swaad',description:'Learn how Ghar ke Swaad collects, protects and uses account, order, delivery and support information.'},
  '/policies/terms':{title:'Terms of Purchase | Ghar ke Swaad',description:'Read terms covering order acceptance, prices, availability, cash on delivery and responsible store use.'}
};

const articles:Record<string,{title:string;description:string;image:string}>={
  '/blogs/why-homemade-achaar-tastes-different':{title:'Why Homemade Achaar Tastes Different | Ghar ke Swaad',description:'Discover how seasonal produce, spice balance, sunlight and patient resting give homemade Indian achaar its unmistakable flavour.',image:'/assets/photos/making-achaar.webp'},
  '/blogs/comfort-of-a-desi-ghee-ladoo':{title:'The Comfort of a Desi Ghee Ladoo | Ghar ke Swaad',description:'A story about slow roasting, warm ghee, handmade texture and why a traditional ladoo can feel like care made edible.',image:'/assets/photos/making-ladoo.webp'},
  '/blogs/why-traditionally-prepared-ghee-smells-different':{title:'Why Traditional Ghee Smells Different | Ghar ke Swaad',description:'Learn how patient heating, toasted milk solids and careful timing create the warm nutty aroma of traditionally prepared ghee.',image:'/assets/photos/making-ghee.webp'},
  '/blogs/what-makes-a-gift-feel-personal':{title:'What Makes a Food Gift Feel Personal | Ghar ke Swaad',description:'Thoughtful Indian food gifting begins with attention, familiar flavours and a gift that becomes part of the recipient’s table.',image:'/assets/photos/gift.webp'},
  '/blogs/which-achaar-goes-with-which-meal':{title:'Which Achaar Goes With Which Meal | Ghar ke Swaad',description:'A practical guide to pairing mango, lemon, chilli and sweet winter pickles with dal rice, khichdi, parathas, curd rice and travel food.',image:'/assets/photos/thali.webp'},
  '/blogs/how-to-store-achaar-chutney-and-ghee':{title:'How to Store Achaar, Chutney and Ghee | Ghar ke Swaad',description:'Simple home habits that keep homemade achaar, chutney, ghee and ladoos fresh: dry spoons, closed jars, cool cupboards and when to refrigerate.',image:'/assets/photos/packing.webp'}
};

const absolute=(value='')=>value.startsWith('http')?value:`${ORIGIN}${value}`;
const breadcrumb=(items:Array<[string,string?]>)=>({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map(([name,path],index)=>({'@type':'ListItem',position:index+1,name,...(path?{item:absolute(path)}:{})}))});
const upsertMeta=(selector:string,attribute:string,value:string)=>{let node=document.head.querySelector<HTMLMetaElement>(selector);if(!node){node=document.createElement('meta');document.head.appendChild(node)}node.setAttribute(attribute,value)};
const upsertLink=(selector:string,attributes:Record<string,string>)=>{let node=document.head.querySelector<HTMLLinkElement>(selector);if(!node){node=document.createElement('link');document.head.appendChild(node)}Object.entries(attributes).forEach(([key,value])=>node!.setAttribute(key,value))};
const initialServerCanonicalPath=(()=>{if(typeof document==='undefined')return '';const href=document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;if(!href)return '';try{return new URL(href).pathname}catch{return ''}})();

export function PageSeo({meta}:{meta:Meta}){
  useEffect(()=>{
    document.title=meta.title;
    upsertMeta('meta[name="description"]','content',meta.description);
    upsertMeta('meta[name="robots"]','content',meta.robots||'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1');
    const socialImage=meta.image||DEFAULT_IMAGE;const usesShareCard=!meta.image;
    upsertMeta('meta[property="og:site_name"]','content',BRAND);upsertMeta('meta[property="og:locale"]','content','en_IN');upsertMeta('meta[property="og:type"]','content',meta.type||'website');upsertMeta('meta[property="og:title"]','content',meta.title);upsertMeta('meta[property="og:description"]','content',meta.description);upsertMeta('meta[property="og:url"]','content',meta.canonical);upsertMeta('meta[property="og:image"]','content',socialImage);upsertMeta('meta[property="og:image:secure_url"]','content',socialImage);upsertMeta('meta[property="og:image:alt"]','content',meta.title);
    if(usesShareCard){upsertMeta('meta[property="og:image:type"]','content','image/jpeg');upsertMeta('meta[property="og:image:width"]','content','1200');upsertMeta('meta[property="og:image:height"]','content','630')}else{document.head.querySelectorAll('meta[property="og:image:type"],meta[property="og:image:width"],meta[property="og:image:height"]').forEach(node=>node.remove())}
    upsertMeta('meta[name="twitter:card"]','content','summary_large_image');upsertMeta('meta[name="twitter:title"]','content',meta.title);upsertMeta('meta[name="twitter:description"]','content',meta.description);upsertMeta('meta[name="twitter:image"]','content',meta.image||DEFAULT_IMAGE);
    upsertLink('link[rel="canonical"]',{rel:'canonical',href:meta.canonical});upsertLink('link[rel="alternate"][hreflang="en-IN"]',{rel:'alternate',hreflang:'en-IN',href:meta.canonical});upsertLink('link[rel="alternate"][hreflang="x-default"]',{rel:'alternate',hreflang:'x-default',href:meta.canonical});
    const serverScripts=Array.from(document.head.querySelectorAll<HTMLScriptElement>('script[data-server-seo="true"]'));
    const serverPath=serverScripts.length>0&&initialServerCanonicalPath===window.location.pathname;
    if(!serverPath){
      document.head.querySelectorAll('script[id^="seo-jsonld-"]').forEach(node=>node.remove());
      (meta.jsonLd||[]).forEach((data,index)=>{const script=document.createElement('script');script.id=`seo-jsonld-${index}`;script.dataset.clientSeo='true';script.type='application/ld+json';script.text=JSON.stringify(data).replace(/</g,'\\u003c');document.head.appendChild(script)});
    }
  },[meta]);
  return null;
}

export function SeoRouter(){
  const location=useLocation();
  if(location.pathname.startsWith('/products/'))return null;
  const article=articles[location.pathname];
  if(article){const canonical=`${ORIGIN}${location.pathname}`;return <PageSeo meta={{...article,image:absolute(article.image),canonical,type:'article',jsonLd:[{'@context':'https://schema.org','@type':'Article',headline:article.title.replace(` | ${BRAND}`,''),description:article.description,image:absolute(article.image),datePublished:'2026-12-14T09:00:00+05:30',dateModified:'2026-12-15T09:00:00+05:30',author:{'@type':'Organization',name:BRAND,url:`${ORIGIN}/about`},publisher:{'@id':`${ORIGIN}/#store`},mainEntityOfPage:canonical},breadcrumb([['Home','/'],['Journal','/blogs'],[article.title.replace(` | ${BRAND}`,'')]])]}}/>}
  const page=pages[location.pathname];
  if(page)return <PageSeo meta={{...page,canonical:`${ORIGIN}${location.pathname}`,robots:location.search?'noindex,follow':undefined}}/>;
  const privatePage=/^\/(?:account|admin|checkout|login|forgot-password|verify-email|auth)(?:\/|$)/.test(location.pathname);
  return <PageSeo meta={{title:privatePage?`${privateTitle(location.pathname)} | ${BRAND}`:`Page not found | ${BRAND}`,description:privatePage?'Secure Ghar ke Swaad account page.':'The requested page could not be found.',canonical:`${ORIGIN}${location.pathname}`,robots:'noindex,follow'}}/>;
}

export function ProductSeo({product}:{product:Product}){
  const canonical=`${ORIGIN}/products/${product.slug}`;const images=Array.from(new Set([product.image,...(product.images||[])])).map(absolute);const variants=product.variants?.length?product.variants:[{sku:`GKS-${product.slug}`,title:'Default',price:product.price,stock:product.available?1:0,netQuantity:'Default'}];
  const variantProducts=variants.map(variant=>({'@type':'Product',name:`${product.title} ${variant.title||''}`.trim(),sku:variant.sku||`GKS-${product.slug}`,size:variant.netQuantity||variant.title,image:images,offers:{'@type':'Offer',url:`${canonical}?variant=${encodeURIComponent(variant.sku||variant.title||'default')}`,priceCurrency:'INR',price:String(variant.price??product.price),availability:(product.available&&(variant.stock??1)>0)?'https://schema.org/InStock':'https://schema.org/OutOfStock',itemCondition:'https://schema.org/NewCondition',seller:{'@id':`${ORIGIN}/#store`}}}));
  const description=`${product.englishName?`Homemade ${product.title} (${product.englishName.toLowerCase()}). `:''}${product.subtitle||product.description||product.title} Cash on delivery across Chandigarh Tricity.`.replace(/\s+/g,' ').slice(0,160);
  const additionalProperty=[product.ingredients?.length?{'@type':'PropertyValue',name:'Ingredients',value:product.ingredients.join(', ')}:null,product.allergens?.length?{'@type':'PropertyValue',name:'Allergen advice',value:product.allergens.join(', ')}:null,product.storageInstructions?{'@type':'PropertyValue',name:'Storage',value:product.storageInstructions}:null,product.shelfLife?{'@type':'PropertyValue',name:'Shelf life',value:product.shelfLife}:null,product.preparationTime?{'@type':'PropertyValue',name:'Preparation time',value:product.preparationTime}:null].filter(Boolean);
  const shared={name:product.title,...(product.englishName||product.hindiName?{alternateName:[product.englishName,product.hindiName].filter(Boolean)}:{}),description:product.description||product.subtitle,image:images,category:product.category,brand:{'@type':'Brand',name:BRAND},isFamilyFriendly:true,additionalProperty};
  const productSchema=variantProducts.length>1?{'@context':'https://schema.org','@type':'ProductGroup',...shared,productGroupID:product.slug,variesBy:'https://schema.org/size',hasVariant:variantProducts}:{'@context':'https://schema.org','@type':'Product',...shared,sku:variantProducts[0]?.sku,offers:variantProducts[0]?.offers};
  return <PageSeo meta={{title:`${product.title}${product.englishName?` (${product.englishName})`:' Online'} | ${BRAND}`,description,canonical,image:images[0],type:'product',jsonLd:[productSchema,breadcrumb([['Home','/'],['Shop','/shop'],[product.category,`/collections/${product.category==='Achaar'?'achar':product.category==='Homemade Sweets'?'sweets':product.category.toLowerCase()}`],[product.title]])]}}/>;
}
