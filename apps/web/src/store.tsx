import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, setAccessToken } from './api';
import type { CartLine, Product, StoreSettings, User } from './types';

type Store={cart:CartLine[];add:(p:Product,variant?:string)=>void;setQty:(id:string,qty:number,variant?:string)=>void;remove:(id:string,variant?:string)=>void;clear:()=>void;cartOpen:boolean;setCartOpen:(v:boolean)=>void;user:User|null;login:(e:string,p:string)=>Promise<void>;register:(n:string,e:string,p:string)=>Promise<void>;updateProfile:(data:Pick<User,'name'|'phone'|'defaultAddress'>)=>Promise<void>;toggleFavourite:(productId:string)=>Promise<void>;updateNotifications:(preferences:{orderUpdates:boolean;offers:boolean})=>Promise<void>;changePassword:(currentPassword:string,newPassword:string)=>Promise<void>;logout:()=>Promise<void>;authReady:boolean;settings:StoreSettings;reloadSettings:()=>Promise<void>};
const StoreContext=createContext<Store|null>(null);
const defaultSettings:StoreSettings={announcement:'Buy 2 Products get 10% off · Free Shipping above ₹500 · COD available',heroEyebrow:'Nani ke haathon se bane',heroTitle:'ACHAR · LADOO · MASALE',heroSubtitle:'Shuddh swaad wala · bina koi milawat ke',storyTitle:'Legacy in a Jar — Handcrafted Traditions, One Bite at a Time!',storyBody:'The comforting taste of childhood memories, brought back through small-batch family recipes.',supportPhone:'+91-9971405181',supportEmail:'hello@rasoiyaa.in',address:'Ghaziabad, Uttar Pradesh, India',freeShippingThreshold:500,shippingFee:60,discountTwo:10,discountThree:15,codMinimum:0,storeEnabled:true,maintenanceMessage:'Our kitchen is taking a short break.'};
let initialSession:Promise<{user:User;accessToken:string}>|null=null;
const restoreSession=()=>initialSession??=api<{user:User;accessToken:string}>('/auth/refresh',{method:'POST'});
export function StoreProvider({children}:{children:ReactNode}){
  const [cart,setCart]=useState<CartLine[]>(()=>{try{return JSON.parse(localStorage.getItem('rasoiyaa-cart')||'[]')}catch{return[]}});
  const [cartOpen,setCartOpen]=useState(false);const [user,setUser]=useState<User|null>(null);const [authReady,setAuthReady]=useState(false);
  const [settings,setSettings]=useState<StoreSettings>(defaultSettings);
  useEffect(()=>localStorage.setItem('rasoiyaa-cart',JSON.stringify(cart)),[cart]);
  useEffect(()=>{restoreSession().then(d=>{setAccessToken(d.accessToken);setUser(d.user)}).catch(()=>{}).finally(()=>setAuthReady(true))},[]);
  const reloadSettings=async()=>{const data=await api<StoreSettings>('/storefront-settings');setSettings({...defaultSettings,...data})};
  useEffect(()=>{reloadSettings().catch(()=>{})},[]);
  const add=(product:Product,variantTitle='Default')=>{setCart(c=>{const found=c.find(x=>x.product._id===product._id&&x.variantTitle===variantTitle);return found?c.map(x=>x===found?{...x,quantity:Math.min(20,x.quantity+1)}:x):[...c,{product,quantity:1,variantTitle}]});setCartOpen(true)};
  const setQty=(id:string,quantity:number,variantTitle?:string)=>setCart(c=>c.map(x=>x.product._id===id&&(!variantTitle||x.variantTitle===variantTitle)?{...x,quantity:Math.min(20,quantity)}:x).filter(x=>x.quantity>0));
  const remove=(id:string,variantTitle?:string)=>setCart(c=>c.filter(x=>!(x.product._id===id&&(!variantTitle||x.variantTitle===variantTitle))));const clear=()=>setCart([]);
  const login=async(email:string,password:string)=>{const d=await api<{user:User;accessToken:string}>('/auth/login',{method:'POST',body:JSON.stringify({email,password})});setAccessToken(d.accessToken);setUser(d.user)};
  const register=async(name:string,email:string,password:string)=>{const d=await api<{user:User;accessToken:string}>('/auth/register',{method:'POST',body:JSON.stringify({name,email,password})});setAccessToken(d.accessToken);setUser(d.user)};
  const updateProfile=async(data:Pick<User,'name'|'phone'|'defaultAddress'>)=>{const updated=await api<User>('/account/profile',{method:'PATCH',body:JSON.stringify(data)});setUser(updated)};
  const toggleFavourite=async(productId:string)=>{if(!user)throw new Error('Please log in to save favourites');const saved=user.favourites?.includes(productId);const updated=await api<User>(`/account/favourites/${productId}`,{method:saved?'DELETE':'POST'});setUser(updated)};
  const updateNotifications=async(notificationPreferences:{orderUpdates:boolean;offers:boolean})=>{const updated=await api<User>('/account/notifications',{method:'PATCH',body:JSON.stringify(notificationPreferences)});setUser(updated)};
  const changePassword=async(currentPassword:string,newPassword:string)=>{const result=await api<{user:User;accessToken:string}>('/account/password',{method:'PATCH',body:JSON.stringify({currentPassword,newPassword})});setAccessToken(result.accessToken);initialSession=null;setUser(result.user)};
  const logout=async()=>{await api('/auth/logout',{method:'POST'});initialSession=null;setAccessToken(null);setUser(null)};
  const value=useMemo(()=>({cart,add,setQty,remove,clear,cartOpen,setCartOpen,user,login,register,updateProfile,toggleFavourite,updateNotifications,changePassword,logout,authReady,settings,reloadSettings}),[cart,cartOpen,user,authReady,settings]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
export const useStore=()=>{const v=useContext(StoreContext);if(!v)throw new Error('StoreProvider missing');return v};
