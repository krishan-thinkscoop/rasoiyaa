import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { config } from './config.js';
import { Order, Product, Review, StoreSettings, Subscriber, SupportRequest, User } from './models.js';
import { hashPassword, hashToken, issueSession, optionalAuth, requireAdmin, requireAuth, requireSuperAdmin, rotateRefresh, verifyPassword } from './auth.js';

const cleanUser = (user: any) => ({ id: String(user._id), name: user.name, email: user.email, role: user.role, phone:user.phone||'', defaultAddress:user.defaultAddress||null, favourites:(user.favourites||[]).map(String), notificationPreferences:{orderUpdates:user.notificationPreferences?.orderUpdates!==false,offers:user.notificationPreferences?.offers!==false} });
const authSchema = z.object({ email: z.string().email().max(160), password: z.string().min(8).max(128), name: z.string().min(2).max(80).optional() });
const addressSchema = z.object({ fullName:z.string().min(2), phone:z.string().regex(/^[6-9]\d{9}$/), line1:z.string().min(5), line2:z.string().optional().default(''), city:z.string().min(2), state:z.string().min(2), pincode:z.string().regex(/^\d{6}$/), country:z.string().default('India') });
const orderSchema = z.object({ email:z.string().email(), address:addressSchema, lines:z.array(z.object({ productId:z.string(), quantity:z.number().int().min(1).max(20), variantTitle:z.string().max(120).optional() })).min(1).max(50), coupon:z.string().max(30).optional() });
const settingsSchema = z.object({ announcement:z.string().min(3).max(300),heroEyebrow:z.string().min(2).max(100),heroTitle:z.string().min(2).max(100),heroSubtitle:z.string().min(2).max(180),storyTitle:z.string().min(2).max(180),storyBody:z.string().min(10).max(1000),supportPhone:z.string().min(8).max(20),supportEmail:z.string().email(),address:z.string().min(3).max(200),freeShippingThreshold:z.number().min(0),shippingFee:z.number().min(0),discountTwo:z.number().min(0).max(100),discountThree:z.number().min(0).max(100),codMinimum:z.number().min(0),storeEnabled:z.boolean(),maintenanceMessage:z.string().min(3).max(300) });
const escapeRegex = (value:string) => value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const writeLimiter = rateLimit({ windowMs: 60 * 60_000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false });

export function createApp() {
  const app = express();
  app.disable('etag');
  app.set('trust proxy', 1);
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: config.clientUrl, credentials: true }));
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.use(morgan(process.env.NODE_ENV === 'test' ? 'tiny' : 'dev'));
  app.use('/api',(_req,res,next)=>{res.set('Cache-Control','no-store');next();});
  app.use('/api/auth', rateLimit({ windowMs: 15 * 60_000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false }));

  app.get('/api/health', (_req,res) => res.json({ ok:true, service:'rasoiyaa-api' }));
  app.get('/api/config', (_req,res) => res.json({ googleOAuthEnabled: Boolean(config.googleClientId && config.googleClientSecret) }));
  app.get('/api/storefront-settings', async (_req,res,next) => { try { res.json(await StoreSettings.findOneAndUpdate({key:'storefront'},{$setOnInsert:{key:'storefront'}},{upsert:true,returnDocument:'after'}).lean()); } catch(e){next(e);} });

  app.get('/api/products', async (req,res,next) => {
    try {
      const page = Math.max(1, Number(req.query.page || 1)); const limit = Math.min(60, Math.max(1, Number(req.query.limit || 24)));
      const filter:any = {};
      if (req.query.category) filter.category = req.query.category;
      if (req.query.collection) filter.collections = req.query.collection;
      if (req.query.flavor) filter.flavors = req.query.flavor;
      if (req.query.available === 'true') filter.available = true;
      if (req.query.q) { const query=escapeRegex(String(req.query.q).slice(0,80)); filter.$or = [{title:{$regex:query,$options:'i'}},{description:{$regex:query,$options:'i'}},{category:{$regex:query,$options:'i'}}]; }
      const sort = req.query.sort === 'price-asc' ? {price:1} : req.query.sort === 'price-desc' ? {price:-1} : req.query.sort === 'title' ? {title:1} : {createdAt:-1};
      const [items,total] = await Promise.all([Product.find(filter).sort(sort as any).skip((page-1)*limit).limit(limit).lean(), Product.countDocuments(filter)]);
      res.json({ items,total,page,pages:Math.ceil(total/limit) });
    } catch (e) { next(e); }
  });
  app.get('/api/products/:slug', async (req,res,next) => { try { const item=await Product.findOne({slug:req.params.slug}).lean(); item ? res.json(item) : res.status(404).json({message:'Product not found'}); } catch(e){next(e);} });
  app.get('/api/products/:slug/reviews',optionalAuth,async(req,res,next)=>{try{const product=await Product.findOne({slug:req.params.slug}).select('_id').lean();if(!product)return res.status(404).json({message:'Product not found'});const [items,existing,delivered]=await Promise.all([Review.find({product:product._id}).sort({createdAt:-1}).lean(),req.auth?Review.exists({product:product._id,user:req.auth.sub}):null,req.auth?Order.exists({user:req.auth.sub,status:'delivered','lines.product':product._id}):null]);res.json({items,canReview:Boolean(req.auth&&delivered&&!existing)});}catch(e){next(e);}});
  app.post('/api/products/:productId/reviews',requireAuth,async(req,res,next)=>{try{const productId=z.string().regex(/^[a-f0-9]{24}$/i).parse(req.params.productId);const body=z.object({rating:z.number().int().min(1).max(5),title:z.string().min(3).max(80),body:z.string().min(10).max(600)}).parse(req.body);if(!await Order.exists({user:req.auth!.sub,status:'delivered','lines.product':productId}))return res.status(403).json({message:'Reviews are available after your order is delivered'});const user=await User.findById(req.auth!.sub).select('name');if(!user)return res.status(404).json({message:'Account not found'});const review=await Review.create({product:productId,user:user._id,customerName:user.name,rating:body.rating,title:body.title,body:body.body,verifiedPurchase:true});const summary=await Review.aggregate([{$match:{product:review.product}},{$group:{_id:null,rating:{$avg:'$rating'},count:{$sum:1}}}]);await Product.findByIdAndUpdate(productId,{rating:Math.round((summary[0]?.rating||0)*100)/100,reviewsCount:summary[0]?.count||0});res.status(201).json(review);}catch(e:any){if(e?.code===11000)return res.status(409).json({message:'You have already reviewed this product'});next(e);}});

  app.post('/api/auth/register', async (req,res,next) => { try {
    const body=authSchema.extend({name:z.string().min(2).max(80)}).parse(req.body);
    if (await User.exists({email:body.email.toLowerCase()})) return res.status(409).json({message:'An account already exists for this email'});
    const user=await User.create({name:body.name,email:body.email,passwordHash:await hashPassword(body.password)});
    res.status(201).json({user:cleanUser(user),accessToken:await issueSession(user,res)});
  } catch(e){next(e);} });
  app.post('/api/auth/login', async (req,res,next) => { try {
    const body=authSchema.pick({email:true,password:true}).parse(req.body);
    const user=await User.findOne({email:body.email.toLowerCase()}).select('+passwordHash');
    if (!user?.passwordHash || !await verifyPassword(body.password,user.passwordHash)) return res.status(401).json({message:'Email or password is incorrect'});
    res.json({user:cleanUser(user),accessToken:await issueSession(user,res)});
  } catch(e){next(e);} });
  app.post('/api/auth/refresh', async (req,res) => { try { const data=await rotateRefresh(req.cookies.refreshToken || '',res); res.json({user:cleanUser(data.user),accessToken:data.accessToken}); } catch { res.clearCookie('refreshToken',{path:'/api/auth'}).status(401).json({message:'Session expired'}); } });
  app.post('/api/auth/logout', async (req,res) => { const raw=req.cookies.refreshToken; if(raw){ try { const payload=jwt.verify(raw,config.refreshSecret) as jwt.JwtPayload; await User.updateOne({_id:payload.sub},{$pull:{refreshTokens:{tokenHash:hashToken(raw)}}}); } catch{} } res.clearCookie('refreshToken',{path:'/api/auth'}).status(204).end(); });
  app.get('/api/auth/me',requireAuth,async(req,res)=>{const user=await User.findById(req.auth!.sub); user?res.json(cleanUser(user)):res.status(404).json({message:'Account not found'});});
  app.get('/api/account/profile',requireAuth,async(req,res)=>{const user=await User.findById(req.auth!.sub);user?res.json(cleanUser(user)):res.status(404).json({message:'Account not found'});});
  app.patch('/api/account/profile',requireAuth,async(req,res,next)=>{try{const body=z.object({name:z.string().min(2).max(80),phone:z.union([z.literal(''),z.string().regex(/^[6-9]\d{9}$/)]),defaultAddress:addressSchema.nullable()}).parse(req.body);const user=await User.findByIdAndUpdate(req.auth!.sub,body,{returnDocument:'after',runValidators:true});user?res.json(cleanUser(user)):res.status(404).json({message:'Account not found'});}catch(e){next(e);}});
  app.get('/api/account/favourites',requireAuth,async(req,res,next)=>{try{const user=await User.findById(req.auth!.sub).select('favourites').lean();if(!user)return res.status(404).json({message:'Account not found'});const products=await Product.find({_id:{$in:user.favourites||[]}}).lean();const byId=new Map(products.map(p=>[String(p._id),p]));res.json((user.favourites||[]).map(id=>byId.get(String(id))).filter(Boolean));}catch(e){next(e);}});
  app.post('/api/account/favourites/:productId',requireAuth,async(req,res,next)=>{try{const productId=z.string().regex(/^[a-f0-9]{24}$/i).parse(req.params.productId);if(!await Product.exists({_id:productId}))return res.status(404).json({message:'Product not found'});const user=await User.findByIdAndUpdate(req.auth!.sub,{$addToSet:{favourites:productId}},{returnDocument:'after'});user?res.json(cleanUser(user)):res.status(404).json({message:'Account not found'});}catch(e){next(e);}});
  app.delete('/api/account/favourites/:productId',requireAuth,async(req,res,next)=>{try{const productId=z.string().regex(/^[a-f0-9]{24}$/i).parse(req.params.productId);const user=await User.findByIdAndUpdate(req.auth!.sub,{$pull:{favourites:productId}},{returnDocument:'after'});user?res.json(cleanUser(user)):res.status(404).json({message:'Account not found'});}catch(e){next(e);}});
  app.patch('/api/account/notifications',requireAuth,async(req,res,next)=>{try{const preferences=z.object({orderUpdates:z.boolean(),offers:z.boolean()}).parse(req.body);const user=await User.findByIdAndUpdate(req.auth!.sub,{notificationPreferences:preferences},{returnDocument:'after'});user?res.json(cleanUser(user)):res.status(404).json({message:'Account not found'});}catch(e){next(e);}});
  app.patch('/api/account/password',requireAuth,rateLimit({windowMs:15*60_000,limit:10,standardHeaders:'draft-7',legacyHeaders:false}),async(req,res,next)=>{try{const body=z.object({currentPassword:z.string().min(8).max(128),newPassword:z.string().min(10).max(128).regex(/[A-Z]/,'Add an uppercase letter').regex(/[a-z]/,'Add a lowercase letter').regex(/\d/,'Add a number')}).parse(req.body);const user=await User.findById(req.auth!.sub).select('+passwordHash');if(!user?.passwordHash||!await verifyPassword(body.currentPassword,user.passwordHash))return res.status(400).json({message:'Current password is incorrect'});user.passwordHash=await hashPassword(body.newPassword);user.refreshTokens.splice(0,user.refreshTokens.length);const accessToken=await issueSession(user,res);res.json({user:cleanUser(user),accessToken});}catch(e){next(e);}});

  if (config.googleClientId && config.googleClientSecret) {
    passport.use(new GoogleStrategy({clientID:config.googleClientId,clientSecret:config.googleClientSecret,callbackURL:config.googleCallbackUrl},async(_a,_r,profile,done)=>{try{let user=await User.findOne({$or:[{googleId:profile.id},{email:profile.emails?.[0]?.value}]}); if(!user) user=await User.create({name:profile.displayName,email:profile.emails?.[0]?.value,googleId:profile.id}); else if(!user.googleId){user.googleId=profile.id;await user.save();} done(null,user);}catch(e){done(e as Error);}}));
    app.use(passport.initialize());
    app.get('/api/auth/google',passport.authenticate('google',{scope:['profile','email'],session:false}));
    app.get('/api/auth/google/callback',passport.authenticate('google',{session:false,failureRedirect:`${config.clientUrl}/login?error=oauth`}),async(req,res)=>{await issueSession(req.user,res);res.redirect(`${config.clientUrl}/auth/callback`);});
  }

  app.post('/api/orders',writeLimiter,optionalAuth,async(req,res,next)=>{try{
    const body=orderSchema.parse(req.body); const ids=body.lines.map(l=>l.productId); const products=await Product.find({_id:{$in:ids},available:true});
    if(products.length!==new Set(ids).size) return res.status(400).json({message:'One or more products are unavailable'});
    const lines=body.lines.map(line=>{const product=products.find(p=>String(p._id)===line.productId)!;return {product:product._id,title:product.title,image:product.image,variantTitle:line.variantTitle||'Default',price:product.price,quantity:line.quantity};});
    const settings=await StoreSettings.findOne({key:'storefront'}).lean(); if(settings&&!settings.storeEnabled)return res.status(503).json({message:settings.maintenanceMessage});
    const subtotal=lines.reduce((sum,l)=>sum+(l.price||0)*(l.quantity||0),0); const count=lines.reduce((s,l)=>s+(l.quantity||0),0); const rate=count>=3?(settings?.discountThree??15):count>=2?(settings?.discountTwo??10):0; const autoDiscount=Math.round(subtotal*rate/100); const shipping=subtotal-autoDiscount>=(settings?.freeShippingThreshold??500)?0:(settings?.shippingFee??60);
    if(subtotal-autoDiscount<(settings?.codMinimum??0))return res.status(400).json({message:`COD is available above ₹${settings?.codMinimum}`});
    const order=await Order.create({orderNumber:`RAS${Date.now().toString().slice(-9)}`,user:req.auth?.sub,email:body.email,address:body.address,lines,subtotal,discount:autoDiscount,shipping,total:subtotal-autoDiscount+shipping,paymentMethod:'cod'});
    res.status(201).json(order);
  }catch(e){next(e);}});
  app.get('/api/orders/mine',requireAuth,async(req,res)=>res.json(await Order.find({user:req.auth!.sub}).sort({createdAt:-1}).lean()));
  app.post('/api/orders/:id/cancel',requireAuth,async(req,res,next)=>{try{const order=await Order.findOne({_id:req.params.id,user:req.auth!.sub});if(!order)return res.status(404).json({message:'Order not found'});if(!['placed','confirmed'].includes(order.status))return res.status(409).json({message:'This order is already being prepared and cannot be cancelled online'});order.status='cancelled';await order.save();res.json(order);}catch(e){next(e);}});
  app.get('/api/account/support-requests',requireAuth,async(req,res,next)=>{try{res.json(await SupportRequest.find({user:req.auth!.sub}).sort({createdAt:-1}).lean());}catch(e){next(e);}});
  app.post('/api/orders/:id/support',requireAuth,rateLimit({windowMs:60*60_000,limit:10,standardHeaders:'draft-7',legacyHeaders:false}),async(req,res,next)=>{try{const body=z.object({category:z.enum(['order_status','damaged','incorrect','return','other']),message:z.string().trim().min(10).max(800)}).parse(req.body);const [order,user]=await Promise.all([Order.findOne({_id:req.params.id,user:req.auth!.sub}).lean(),User.findById(req.auth!.sub).select('name email').lean()]);if(!order)return res.status(404).json({message:'Order not found'});if(!user)return res.status(404).json({message:'Account not found'});const duplicate=await SupportRequest.exists({order:order._id,user:user._id,category:body.category,status:{$ne:'resolved'}});if(duplicate)return res.status(409).json({message:'You already have an active request for this issue'});res.status(201).json(await SupportRequest.create({order:order._id,orderNumber:String(order.orderNumber||'Order'),user:user._id,customerName:String(user.name||'Customer'),customerEmail:String(user.email||order.email||'unknown@rasoiyaa.in'),...body}));}catch(e){next(e);}});
  app.post('/api/newsletter',writeLimiter,async(req,res,next)=>{try{const email=z.string().email().parse(req.body.email);await Subscriber.updateOne({email},{$setOnInsert:{email}},{upsert:true});res.status(201).json({message:'Welcome to the Rasoiyaa family!'});}catch(e){next(e);}});

  app.get('/api/admin/orders',requireAdmin,async(_req,res)=>res.json(await Order.find().sort({createdAt:-1}).limit(200).lean()));
  app.patch('/api/admin/orders/:id',requireAdmin,async(req,res,next)=>{try{const status=z.enum(['placed','confirmed','packed','shipped','delivered','cancelled']).parse(req.body.status);res.json(await Order.findByIdAndUpdate(req.params.id,{status},{returnDocument:'after'}));}catch(e){next(e);}});
  app.get('/api/admin/support-requests',requireAdmin,async(_req,res,next)=>{try{res.json(await SupportRequest.find().sort({status:1,createdAt:-1}).limit(300).lean());}catch(e){next(e);}});
  app.patch('/api/admin/support-requests/:id',requireAdmin,async(req,res,next)=>{try{const body=z.object({status:z.enum(['open','in_progress','resolved']),response:z.string().trim().max(800).default('')}).parse(req.body);const request=await SupportRequest.findByIdAndUpdate(req.params.id,body,{returnDocument:'after',runValidators:true});request?res.json(request):res.status(404).json({message:'Support request not found'});}catch(e){next(e);}});
  app.post('/api/admin/products',requireSuperAdmin,async(req,res,next)=>{try{const body=z.object({title:z.string().min(2),slug:z.string().regex(/^[a-z0-9-]+$/),price:z.number().min(0),compareAt:z.number().min(0).optional(),available:z.boolean().default(true),category:z.string().min(2),description:z.string().default(''),image:z.string().url(),collections:z.array(z.string()).default([]),flavors:z.array(z.string()).default([]),features:z.array(z.string()).default([])}).parse(req.body);res.status(201).json(await Product.create(body));}catch(e){next(e);}});
  app.patch('/api/admin/products/:id',requireAdmin,async(req,res,next)=>{try{const safe=z.object({title:z.string().optional(),price:z.number().min(0).optional(),compareAt:z.number().min(0).optional(),available:z.boolean().optional(),category:z.string().optional(),description:z.string().optional(),image:z.string().url().optional()}).parse(req.body);res.json(await Product.findByIdAndUpdate(req.params.id,safe,{returnDocument:'after',runValidators:true}));}catch(e){next(e);}});
  app.delete('/api/admin/products/:id',requireSuperAdmin,async(req,res,next)=>{try{const used=await Order.exists({'lines.product':req.params.id});if(used)return res.status(409).json({message:'Products used by orders cannot be deleted; mark it sold out instead'});const item=await Product.findByIdAndDelete(req.params.id);item?res.status(204).end():res.status(404).json({message:'Product not found'});}catch(e){next(e);}});
  app.get('/api/admin/settings',requireAdmin,async(_req,res,next)=>{try{res.json(await StoreSettings.findOneAndUpdate({key:'storefront'},{$setOnInsert:{key:'storefront'}},{upsert:true,returnDocument:'after'}).lean());}catch(e){next(e);}});
  app.patch('/api/admin/settings',requireSuperAdmin,async(req,res,next)=>{try{const body=settingsSchema.parse(req.body);res.json(await StoreSettings.findOneAndUpdate({key:'storefront'},body,{upsert:true,returnDocument:'after',runValidators:true}).lean());}catch(e){next(e);}});
  app.get('/api/admin/users',requireSuperAdmin,async(_req,res)=>res.json(await User.find().sort({createdAt:-1}).select('name email role createdAt').lean()));
  app.patch('/api/admin/users/:id/role',requireSuperAdmin,async(req,res,next)=>{try{if(req.params.id===req.auth!.sub)return res.status(400).json({message:'You cannot change your own role'});const role=z.enum(['customer','admin','superadmin']).parse(req.body.role);res.json(await User.findByIdAndUpdate(req.params.id,{role},{returnDocument:'after'}).select('name email role createdAt').lean());}catch(e){next(e);}});
  app.get('/api/admin/stats',requireAdmin,async(_req,res,next)=>{try{
    const now=new Date();const start=new Date(now.getFullYear(),now.getMonth()-5,1);
    const [products,available,orders,customers,subscribers,revenue,statuses,monthly,lowStock,supportOpen]=await Promise.all([
      Product.countDocuments(),Product.countDocuments({available:true}),Order.countDocuments(),User.countDocuments({role:'customer'}),Subscriber.countDocuments(),
      Order.aggregate([{$match:{status:{$ne:'cancelled'}}},{$group:{_id:null,total:{$sum:'$total'}}}]),
      Order.aggregate([{$group:{_id:'$status',count:{$sum:1}}}]),
      Order.aggregate([{$match:{createdAt:{$gte:start},status:{$ne:'cancelled'}}},{$group:{_id:{$dateToString:{format:'%Y-%m',date:'$createdAt'}},revenue:{$sum:'$total'},orders:{$sum:1}}},{$sort:{_id:1}}]),
      Product.countDocuments({available:true,'variants.stock':{$lte:10}}),
      SupportRequest.countDocuments({status:{$ne:'resolved'}})
    ]);
    res.json({products,available,orders,customers,subscribers,revenue:revenue[0]?.total||0,lowStock,supportOpen,statuses:Object.fromEntries(statuses.map((x:any)=>[x._id,x.count])),monthly});
  }catch(e){next(e);}});

  if(process.env.NODE_ENV==='production'){
    const webDist=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../web/dist');
    app.use(express.static(webDist,{maxAge:'1d',index:false}));
    app.get(/^(?!\/api(?:\/|$)).*/,(_req,res)=>res.sendFile(path.join(webDist,'index.html')));
  }
  app.use((_req,res)=>res.status(404).json({message:'Route not found'}));
  app.use((err:any,_req:any,res:any,_next:any)=>{if(err instanceof z.ZodError)return res.status(400).json({message:'Please check the submitted details',issues:err.flatten()});console.error(err);res.status(500).json({message:'Something went wrong'});});
  return app;
}
