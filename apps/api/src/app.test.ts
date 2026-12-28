import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { clientKey, createApp } from './app.js';
import { Order, Product, StoreSettings, SupportRequest, User } from './models.js';
import { createAccessToken } from './auth.js';

vi.mock('./models.js',()=>({
  Product:{find:vi.fn(),countDocuments:vi.fn(),findOne:vi.fn()},
  User:{exists:vi.fn(),create:vi.fn(),findOne:vi.fn()},
  Order:{create:vi.fn(),find:vi.fn(),findById:vi.fn()}, Subscriber:{updateOne:vi.fn()}, PasswordReset:{deleteMany:vi.fn(),create:vi.fn(),findOne:vi.fn()}, EmailVerification:{deleteMany:vi.fn(),create:vi.fn(),findOne:vi.fn()}, AuditLog:{create:vi.fn(),find:vi.fn()}, StoreSettings:{findOne:vi.fn()}, SupportRequest:{create:vi.fn(),exists:vi.fn(),find:vi.fn(),findById:vi.fn(),findByIdAndUpdate:vi.fn()}, Review:{find:vi.fn(),aggregate:vi.fn(),create:vi.fn()}
}));

describe('Ghar ke Swaad API',()=>{
  beforeEach(()=>vi.clearAllMocks());
  it('reports health',async()=>{const r=await request(createApp()).get('/api/health');expect(r.status).toBe(200);expect(r.body.ok).toBe(true);});
  it('treats a missing refresh cookie as a clean guest session',async()=>{const r=await request(createApp()).post('/api/auth/refresh');expect(r.status).toBe(204);});
  it('reports configurable delivery serviceability',async()=>{vi.mocked(StoreSettings.findOne).mockReturnValue({lean:vi.fn().mockResolvedValue({serviceablePincodePrefixes:'160001,160055,134109',blockedPincodes:'160055',deliveryEstimateMinDays:2,deliveryEstimateMaxDays:5})} as any);const available=await request(createApp()).get('/api/serviceability/160001');expect(available.status).toBe(200);expect(available.body).toMatchObject({serviceable:true,estimateMinDays:2,estimateMaxDays:5});const blocked=await request(createApp()).get('/api/serviceability/160055');expect(blocked.status).toBe(200);expect(blocked.body.serviceable).toBe(false);const outside=await request(createApp()).get('/api/serviceability/110001');expect(outside.status).toBe(200);expect(outside.body.serviceable).toBe(false);});
  it('rejects malformed registration',async()=>{const r=await request(createApp()).post('/api/auth/register').send({name:'A',email:'bad',password:'short'});expect(r.status).toBe(400);});
  it('rejects unknown routes',async()=>{const r=await request(createApp()).get('/api/nope');expect(r.status).toBe(404);});
  it('protects staff analytics',async()=>{const r=await request(createApp()).get('/api/admin/stats');expect(r.status).toBe(401);});
  it('protects order operations updates',async()=>{const r=await request(createApp()).patch('/api/admin/orders/507f1f77bcf86cd799439011').send({status:'shipped'});expect(r.status).toBe(401);});
  it('protects order finance exports',async()=>{const r=await request(createApp()).get('/api/admin/orders.csv');expect(r.status).toBe(401);});
  it('rejects unsafe courier tracking links',async()=>{const token=createAccessToken({id:'507f1f77bcf86cd799439011',role:'admin',email:'admin@gharkeswaad.in'});const r=await request(createApp()).patch('/api/admin/orders/507f1f77bcf86cd799439011').set('Authorization',`Bearer ${token}`).send({trackingUrl:'javascript:alert(1)'});expect(r.status).toBe(400);expect(JSON.stringify(r.body)).toContain('Please paste the full tracking link');const words=await request(createApp()).patch('/api/admin/orders/507f1f77bcf86cd799439011').set('Authorization',`Bearer ${token}`).send({trackingUrl:'Local Courier'});expect(words.status).toBe(400);const bare=await request(createApp()).patch('/api/admin/orders/507f1f77bcf86cd799439011').set('Authorization',`Bearer ${token}`).send({trackingUrl:'www.dtdc.in/track/AB123'});expect(bare.status).not.toBe(400);for(const bad of['https://dtdc.in@evil.example/x','https://user:pw@dtdc.in/x']){const r2=await request(createApp()).patch('/api/admin/orders/507f1f77bcf86cd799439011').set('Authorization',`Bearer ${token}`).send({trackingUrl:bad});expect(r2.status).toBe(400);}for(const good of['dtdc.in:8443/t','   ']){const r3=await request(createApp()).patch('/api/admin/orders/507f1f77bcf86cd799439011').set('Authorization',`Bearer ${token}`).send({trackingUrl:good});expect(r3.status).not.toBe(400);}});
  it('accepts a starred prefix in the delivery PIN list',async()=>{vi.mocked(StoreSettings.findOne).mockReturnValue({lean:vi.fn().mockResolvedValue({serviceablePincodePrefixes:'1600*, 134109',blockedPincodes:'16005*'})} as any);expect((await request(createApp()).get('/api/serviceability/160017')).body.serviceable).toBe(true);expect((await request(createApp()).get('/api/serviceability/160055')).body.serviceable).toBe(false);expect((await request(createApp()).get('/api/serviceability/110001')).body.serviceable).toBe(false);});
  it('ignores a lone star or stray words in the PIN lists',async()=>{vi.mocked(StoreSettings.findOne).mockReturnValue({lean:vi.fn().mockResolvedValue({serviceablePincodePrefixes:'160*, *',blockedPincodes:'*, tricity'})} as any);expect((await request(createApp()).get('/api/serviceability/160017')).body.serviceable).toBe(true);expect((await request(createApp()).get('/api/serviceability/110001')).body.serviceable).toBe(false);});
  it('refuses product photos hosted on other sites',async()=>{const token=createAccessToken({id:'507f1f77bcf86cd799439011',role:'admin',email:'admin@gharkeswaad.in'});for(const image of['https://example.com/a.jpg','//example.com/a.jpg','/uploads/../secret.jpg']){const r=await request(createApp()).patch('/api/admin/products/507f1f77bcf86cd799439011').set('Authorization',`Bearer ${token}`).send({image});expect(r.status).toBe(400);}});
  it('tells staff how many orders arrived since a moment, and nobody else',async()=>{expect((await request(createApp()).get('/api/admin/orders/new-count?since=2026-12-28T00:00:00.000Z')).status).toBe(401);const token=createAccessToken({id:'507f1f77bcf86cd799439011',role:'admin',email:'admin@gharkeswaad.in'});expect((await request(createApp()).get('/api/admin/orders/new-count?since=yesterday').set('Authorization',`Bearer ${token}`)).status).toBe(400);});
  it('does not open delivery everywhere when the PIN list is a typing slip',async()=>{vi.mocked(StoreSettings.findOne).mockReturnValue({lean:vi.fn().mockResolvedValue({serviceablePincodePrefixes:'160001;160002',blockedPincodes:''})} as any);expect((await request(createApp()).get('/api/serviceability/110001')).body.serviceable).toBe(false);});
  it('blocks COD reconciliation before delivery',async()=>{vi.mocked(Order.findById).mockResolvedValue({status:'shipped'} as any);const token=createAccessToken({id:'507f1f77bcf86cd799439011',role:'admin',email:'admin@gharkeswaad.in'});const r=await request(createApp()).patch('/api/admin/orders/507f1f77bcf86cd799439011').set('Authorization',`Bearer ${token}`).send({codStatus:'reconciled'});expect(r.status).toBe(409);});
  it('protects superadmin user controls',async()=>{const r=await request(createApp()).get('/api/admin/users');expect(r.status).toBe(401);});
  it('protects privileged audit records',async()=>{const r=await request(createApp()).get('/api/admin/audit-logs');expect(r.status).toBe(401);});
  it('protects customer profile data',async()=>{const r=await request(createApp()).get('/api/account/profile');expect(r.status).toBe(401);});
  it('protects saved delivery addresses',async()=>{const r=await request(createApp()).get('/api/account/addresses');expect(r.status).toBe(401);});
  it('protects verification resend',async()=>{const r=await request(createApp()).post('/api/auth/send-verification');expect(r.status).toBe(401);});
  it('protects customer cancellation',async()=>{const r=await request(createApp()).post('/api/orders/507f1f77bcf86cd799439011/cancel');expect(r.status).toBe(401);});
  it('protects favourites',async()=>{const r=await request(createApp()).get('/api/account/favourites');expect(r.status).toBe(401);});
  it('protects cross-device cart reads',async()=>{const r=await request(createApp()).get('/api/account/cart');expect(r.status).toBe(401);});
  it('protects cross-device cart writes',async()=>{const r=await request(createApp()).put('/api/account/cart').send({lines:[]});expect(r.status).toBe(401);});
  it('protects password changes',async()=>{const r=await request(createApp()).patch('/api/account/password').send({currentPassword:'Password1',newPassword:'NewPassword2'});expect(r.status).toBe(401);});
  it('protects staff MFA setup',async()=>{const r=await request(createApp()).post('/api/account/mfa/setup');expect(r.status).toBe(401);});
  it('protects staff MFA activation',async()=>{const r=await request(createApp()).post('/api/account/mfa/enable').send({code:'123456'});expect(r.status).toBe(401);});
  it('protects review submission',async()=>{const r=await request(createApp()).post('/api/products/507f1f77bcf86cd799439011/reviews').send({rating:5,title:'Wonderful',body:'A verified review body'});expect(r.status).toBe(401);});
  it('protects customer support history',async()=>{const r=await request(createApp()).get('/api/account/support-requests');expect(r.status).toBe(401);});
  it('protects staff support queue',async()=>{const r=await request(createApp()).get('/api/admin/support-requests');expect(r.status).toBe(401);});
  it('creates a public formal request with a trackable ticket reference',async()=>{vi.mocked(SupportRequest.create).mockResolvedValue({} as any);const r=await request(createApp()).post('/api/support-requests').send({name:'Anita Sharma',email:'anita@example.com',phone:'9876543210',category:'ingredient',message:'Please confirm the allergen details for your besan ladoos.',website:''});expect(r.status).toBe(201);expect(r.body.ticketNumber).toMatch(/^GKS-/);expect(SupportRequest.create).toHaveBeenCalledWith(expect.objectContaining({customerName:'Anita Sharma',category:'ingredient'}));});
  it('rejects bot-filled public request honeypots',async()=>{const r=await request(createApp()).post('/api/support-requests').send({name:'Spam Bot',email:'spam@example.com',phone:'',category:'other',message:'This request contains enough characters to pass validation.',website:'filled'});expect(r.status).toBe(400);expect(SupportRequest.create).not.toHaveBeenCalled();});
  it('does not reveal whether a recovery email exists',async()=>{vi.mocked(User.findOne).mockReturnValue({select:vi.fn().mockResolvedValue(null)} as any);const r=await request(createApp()).post('/api/auth/forgot-password').send({email:'nobody@example.com'});expect(r.status).toBe(200);expect(r.body.message).toMatch(/If an account exists/);expect(r.body.resetToken).toBeUndefined();});
  it('rejects an invalid password reset token',async()=>{const {PasswordReset}=await import('./models.js');vi.mocked(PasswordReset.findOne).mockResolvedValue(null as any);const r=await request(createApp()).post('/api/auth/reset-password').send({token:'a'.repeat(64),newPassword:'NewPassword2'});expect(r.status).toBe(400);expect(r.body.message).toMatch(/invalid or has expired/);});
  it('protects review moderation',async()=>{const r=await request(createApp()).get('/api/admin/reviews');expect(r.status).toBe(401);});
  it('keeps customers out of review moderation',async()=>{const token=createAccessToken({id:'507f1f77bcf86cd799439011',role:'customer',email:'customer@gharkeswaad.in'});const r=await request(createApp()).delete('/api/admin/reviews/507f1f77bcf86cd799439012').set('Authorization',`Bearer ${token}`);expect(r.status).toBe(403);});
  it('rejects a malformed order tracking request',async()=>{const r=await request(createApp()).post('/api/orders/track').send({orderNumber:'',phone:'12'});expect(r.status).toBe(400);});
  it('refuses to cancel a delivered order from the staff console',async()=>{vi.mocked(Order.findById).mockResolvedValue({status:'delivered'} as never);const token=createAccessToken({id:'507f1f77bcf86cd799439011',role:'admin',email:'admin@gharkeswaad.in'});const r=await request(createApp()).patch('/api/admin/orders/507f1f77bcf86cd799439011').set('Authorization',`Bearer ${token}`).send({status:'cancelled'});expect(r.status).toBe(409);expect(r.body.message).toMatch(/delivered order cannot be cancelled/i);});

  it('refuses an order that repeats an item or asks for more than one parcel can hold',async()=>{
    const address={fullName:'Asha Rao',phone:'9876500000',line1:'House 12, Sector 17',city:'Chandigarh',state:'Chandigarh',pincode:'160017'};
    const repeated=await request(createApp()).post('/api/orders').send({email:'a@example.com',address,lines:[{productId:'p1',quantity:1,variantTitle:'400 g'},{productId:'p1',quantity:2,variantTitle:'400 g'}]});
    expect(repeated.status).toBe(400);
    const huge=await request(createApp()).post('/api/orders').send({email:'a@example.com',address,lines:[{productId:'p1',quantity:20},{productId:'p2',quantity:20},{productId:'p3',quantity:1}]});
    expect(huge.status).toBe(400);
    expect(JSON.stringify(huge.body)).toContain('up to 40 items');
    const longAddress=await request(createApp()).post('/api/orders').send({email:'a@example.com',address:{...address,line1:'x'.repeat(500)},lines:[{productId:'p1',quantity:1}]});
    expect(longAddress.status).toBe(400);
  });

  it('counts a whole IPv6 household as one visitor for rate limits',()=>{
    expect(clientKey({ip:'2401:4900:1c5a:9f01:aaaa:bbbb:cccc:0001'})).toBe(clientKey({ip:'2401:4900:1c5a:9f01:1111:2222:3333:4444'}));
    expect(clientKey({ip:'2401:4900:1c5a:9f02::1'})).not.toBe(clientKey({ip:'2401:4900:1c5a:9f01::1'}));
    expect(clientKey({ip:'203.0.113.7'})).toBe('203.0.113.7');
  });

  it('only lets staff upload real photos',async()=>{
    const picture=Buffer.concat([Buffer.from('RIFF'),Buffer.alloc(4,1),Buffer.from('WEBP'),Buffer.alloc(32,1)]);
    const guest=await request(createApp()).post('/api/admin/uploads').set('Content-Type','image/webp').send(picture);
    expect(guest.status).toBe(401);
    const customer=createAccessToken({id:'507f1f77bcf86cd799439011',role:'customer',email:'c@example.com'});
    expect((await request(createApp()).post('/api/admin/uploads').set('Authorization',`Bearer ${customer}`).set('Content-Type','image/webp').send(picture)).status).toBe(403);
    const admin=createAccessToken({id:'507f1f77bcf86cd799439011',role:'admin',email:'admin@gharkeswaad.in'});
    const fake=await request(createApp()).post('/api/admin/uploads').set('Authorization',`Bearer ${admin}`).set('Content-Type','image/png').send(Buffer.from('<script>alert(1)</script> pretending to be a picture'));
    expect(fake.status).toBe(400);
    expect(fake.body.message).toContain('not a photo');
    const wrongType=await request(createApp()).post('/api/admin/uploads').set('Authorization',`Bearer ${admin}`).set('Content-Type','image/svg+xml').send('<svg/>');
    expect(wrongType.status).toBe(400);
    const huge=await request(createApp()).post('/api/admin/uploads').set('Authorization',`Bearer ${admin}`).set('Content-Type','image/jpeg').send(Buffer.alloc(4*1024*1024+10,1));
    expect(huge.status).toBe(413);
    expect((await request(createApp()).get('/uploads/does-not-exist.webp')).status).toBe(404);
  });
});
