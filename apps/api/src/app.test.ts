import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from './app.js';
import { Product, User } from './models.js';

vi.mock('./models.js',()=>({
  Product:{find:vi.fn(),countDocuments:vi.fn(),findOne:vi.fn()},
  User:{exists:vi.fn(),create:vi.fn(),findOne:vi.fn()},
  Order:{create:vi.fn(),find:vi.fn()}, Subscriber:{updateOne:vi.fn()}
}));

describe('Rasoiyaa API',()=>{
  beforeEach(()=>vi.clearAllMocks());
  it('reports health',async()=>{const r=await request(createApp()).get('/api/health');expect(r.status).toBe(200);expect(r.body.ok).toBe(true);});
  it('rejects malformed registration',async()=>{const r=await request(createApp()).post('/api/auth/register').send({name:'A',email:'bad',password:'short'});expect(r.status).toBe(400);});
  it('rejects unknown routes',async()=>{const r=await request(createApp()).get('/api/nope');expect(r.status).toBe(404);});
  it('protects staff analytics',async()=>{const r=await request(createApp()).get('/api/admin/stats');expect(r.status).toBe(401);});
  it('protects superadmin user controls',async()=>{const r=await request(createApp()).get('/api/admin/users');expect(r.status).toBe(401);});
  it('protects customer profile data',async()=>{const r=await request(createApp()).get('/api/account/profile');expect(r.status).toBe(401);});
  it('protects customer cancellation',async()=>{const r=await request(createApp()).post('/api/orders/507f1f77bcf86cd799439011/cancel');expect(r.status).toBe(401);});
  it('protects favourites',async()=>{const r=await request(createApp()).get('/api/account/favourites');expect(r.status).toBe(401);});
  it('protects password changes',async()=>{const r=await request(createApp()).patch('/api/account/password').send({currentPassword:'Password1',newPassword:'NewPassword2'});expect(r.status).toBe(401);});
  it('protects review submission',async()=>{const r=await request(createApp()).post('/api/products/507f1f77bcf86cd799439011/reviews').send({rating:5,title:'Wonderful',body:'A verified review body'});expect(r.status).toBe(401);});
  it('protects customer support history',async()=>{const r=await request(createApp()).get('/api/account/support-requests');expect(r.status).toBe(401);});
  it('protects staff support queue',async()=>{const r=await request(createApp()).get('/api/admin/support-requests');expect(r.status).toBe(401);});
});
