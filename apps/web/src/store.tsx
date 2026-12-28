import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { api, setAccessToken } from './api';
import type { CartLine, Product, Serviceability, StoreSettings, User } from './types';
import { safeLocal } from './safeStorage';

type Store={cart:CartLine[];cartNotice:string;dismissCartNotice:()=>void;refreshCart:(signal?:AbortSignal)=>Promise<void>;add:(p:Product,variant?:string)=>void;setQty:(id:string,qty:number,variant?:string)=>void;changeVariant:(id:string,fromVariant:string,toVariant:string)=>void;remove:(id:string,variant?:string)=>void;clear:()=>void;cartOpen:boolean;setCartOpen:(v:boolean)=>void;deliveryPincode:string;serviceability:Serviceability|null;checkDelivery:(pincode:string)=>Promise<Serviceability>;clearDelivery:()=>void;user:User|null;login:(e:string,p:string)=>Promise<string|null>;verifyMfa:(token:string,code:string)=>Promise<void>;register:(n:string,e:string,p:string)=>Promise<void>;updateProfile:(data:Pick<User,'name'|'phone'|'defaultAddress'>)=>Promise<void>;reloadUser:()=>Promise<void>;toggleFavourite:(productId:string)=>Promise<void>;updateNotifications:(preferences:{orderUpdates:boolean;offers:boolean})=>Promise<void>;changePassword:(currentPassword:string,newPassword:string)=>Promise<void>;logout:()=>Promise<void>;authReady:boolean;settings:StoreSettings;reloadSettings:()=>Promise<void>};
const StoreContext=createContext<Store|null>(null);
const defaultSettings:StoreSettings={announcement:'Buy 2 products, get 10% off · Now delivering across Chandigarh Tricity · Pay cash on delivery',heroEyebrow:'घर की खुशबू · बचपन का स्वाद',heroTitle:'The taste you remember. Ab har table par.',heroSubtitle:'Small-batch achaar, chutney, ghee aur ladoos. Family recipes se, dil se banaye. Bas dabba kholo, aur ghar thoda paas aa jaaye.',storyTitle:'Food is how our family remembers, and how we stay close.',storyBody:'The comforting taste of childhood memories, brought back through small-batch family recipes.',supportPhone:'+91-9971405181',supportEmail:'hello@gharkeswaad.in',address:'Ghaziabad, Uttar Pradesh, India',freeShippingThreshold:999,shippingFee:100,discountTwo:10,discountThree:15,codMinimum:0,serviceablePincodePrefixes:'160001,160002,160003,160004,160009,160011,160012,160014,160015,160017,160018,160019,160020,160022,160023,160025,160026,160030,160036,160047,160055,160059,160062,160063,160064,160065,160066,160067,160068,160069,160070,160071,160074,160101,160103,160104,134102,134107,134109,134112,134113,134114,134115,134116,134117,134118,140201,140301,140306,140307,140308,140506,140507,140603,140604',blockedPincodes:'',deliveryEstimateMinDays:3,deliveryEstimateMaxDays:7,storeEnabled:true,maintenanceMessage:'Our kitchen is taking a short break.'};
let initialSession:Promise<{user:User;accessToken:string}|undefined>|null=null;
const restoreSession=()=>initialSession??=api<{user:User;accessToken:string}|undefined>('/auth/refresh',{method:'POST'});
export const mergeCarts=(local:CartLine[],remote:CartLine[])=>{const merged=new Map<string,CartLine>();for(const line of [...remote,...local]){const key=`${line.product._id}:${line.variantTitle}`;const existing=merged.get(key);const stock=line.product.variants?.find(variant=>variant.title===line.variantTitle)?.stock??20;merged.set(key,{...line,quantity:Math.min(20,stock,Math.max(line.quantity,existing?.quantity??0))})}return[...merged.values()]};
/**
 * Brings a saved bag up to date with the live catalogue: fresh prices and photos, quantities
 * trimmed to what is in stock, and sold-out or withdrawn items taken out. `complete` says the
 * catalogue list was the whole catalogue; only then is a missing product treated as withdrawn.
 */
export function refreshCartLines(lines:CartLine[],catalogue:Product[],complete:boolean){
  const byId=new Map(catalogue.map(product=>[product._id,product]));
  const removed:string[]=[];const reduced:string[]=[];const next:CartLine[]=[];
  for(const line of lines){
    const product=byId.get(line.product._id);
    if(!product){if(complete)removed.push(line.product.title);else next.push(line);continue}
    const variant=product.variants?.find(item=>item.title===line.variantTitle);
    const hasVariants=Boolean(product.variants?.length);
    if(!product.available||(hasVariants&&(!variant||variant.stock<1))){removed.push(product.title);continue}
    const max=Math.min(20,variant?.stock??20);
    if(line.quantity>max)reduced.push(product.title);
    next.push({...line,product,quantity:Math.min(line.quantity,max)});
  }
  const parts:string[]=[];
  if(removed.length)parts.push(`${removed.join(', ')} ${removed.length===1?'is':'are'} not available right now and ${removed.length===1?'was':'were'} removed from your bag.`);
  if(reduced.length)parts.push(`We reduced the quantity of ${reduced.join(', ')} to what is left in stock.`);
  return{lines:next,notice:parts.join(' ')};
}
export function StoreProvider({children}:{children:ReactNode}){
  const [cart,setCart]=useState<CartLine[]>(()=>{try{return JSON.parse(safeLocal.get('ghar-ke-swaad-cart')||'[]')}catch{return[]}});
  const [cartOpen,setCartOpen]=useState(false);const [user,setUser]=useState<User|null>(null);const [authReady,setAuthReady]=useState(false);
  const [deliveryPincode,setDeliveryPincode]=useState(()=>safeLocal.get('ghar-ke-swaad-delivery-pincode')||'');
  const [serviceability,setServiceability]=useState<Serviceability|null>(null);
  const [settings,setSettings]=useState<StoreSettings>(defaultSettings);
  const cartSyncReady=useRef(false);
  const [cartNotice,setCartNotice]=useState('');
  const cartRef=useRef(cart);cartRef.current=cart;
  const refreshCart=async(signal?:AbortSignal)=>{
    if(!cartRef.current.length)return;
    const result=await api<{items:Product[];total:number}>('/products?limit=100',{signal});
    if(!result.items.length)return; // An empty catalogue is far more likely a hiccup than a shop with nothing in it: never empty the bag on that.
    const complete=result.total<=result.items.length;
    const refreshed=refreshCartLines(cartRef.current,result.items,complete);
    // Apply to the bag as it is now, not as it was when the request started: a login merge may have landed in between.
    setCart(current=>refreshCartLines(current,result.items,complete).lines);if(refreshed.notice)setCartNotice(refreshed.notice);
  };
  // A bag saved days ago may hold old prices or items that have since sold out. A failed refresh leaves the bag as it was; the server still checks everything when the order is placed.
  useEffect(()=>{const controller=new AbortController();refreshCart(controller.signal).catch(()=>{});return()=>controller.abort()},[]);
  useEffect(()=>safeLocal.set('ghar-ke-swaad-cart',JSON.stringify(cart)),[cart]);
  const mergeAccountCart=async()=>{const remote=await api<CartLine[]>('/account/cart');setCart(current=>mergeCarts(current,remote))};
  useEffect(()=>{restoreSession().then(async d=>{if(d){setAccessToken(d.accessToken);setUser(d.user);await mergeAccountCart()}}).catch(()=>{}).finally(()=>setAuthReady(true))},[]);
  useEffect(()=>{if(!user){cartSyncReady.current=false;return}if(!cartSyncReady.current){cartSyncReady.current=true;return}const timer=window.setTimeout(()=>api('/account/cart',{method:'PUT',body:JSON.stringify({lines:cart.map(line=>({productId:line.product._id,variantTitle:line.variantTitle,quantity:line.quantity}))})}).catch(()=>{}),400);return()=>window.clearTimeout(timer)},[cart,user?.id]);
  const reloadSettings=async()=>{const data=await api<StoreSettings>('/storefront-settings');setSettings({...defaultSettings,...data})};
  useEffect(()=>{reloadSettings().catch(()=>{})},[]);
  const checkDelivery=async(pincode:string)=>{const normalized=pincode.replace(/\D/g,'').slice(0,6);const result=await api<Serviceability>(`/serviceability/${normalized}`);setDeliveryPincode(normalized);setServiceability(result);safeLocal.set('ghar-ke-swaad-delivery-pincode',normalized);return result};
  const clearDelivery=()=>{setDeliveryPincode('');setServiceability(null);safeLocal.remove('ghar-ke-swaad-delivery-pincode')};
  useEffect(()=>{if(/^\d{6}$/.test(deliveryPincode))checkDelivery(deliveryPincode).catch(()=>{})},[]);
  const add=(product:Product,variantTitle='Default')=>{const variant=product.variants?.find(item=>item.title===variantTitle)||product.variants?.[0];if(!product.available||variant?.stock===0)return;setCart(c=>{const found=c.find(x=>x.product._id===product._id&&x.variantTitle===variantTitle);const max=Math.min(20,variant?.stock??20);return found?c.map(x=>x===found?{...x,quantity:Math.min(max,x.quantity+1)}:x):[...c,{product,quantity:1,variantTitle}]});setCartOpen(true)};
  const setQty=(id:string,quantity:number,variantTitle?:string)=>setCart(c=>c.map(x=>x.product._id===id&&(!variantTitle||x.variantTitle===variantTitle)?{...x,quantity:Math.min(20,quantity)}:x).filter(x=>x.quantity>0));
  const changeVariant=(id:string,fromVariant:string,toVariant:string)=>setCart(current=>{
    if(fromVariant===toVariant)return current;
    const source=current.find(line=>line.product._id===id&&line.variantTitle===fromVariant);
    if(!source)return current;
    const variant=source.product.variants?.find(item=>item.title===toVariant);
    if(variant?.stock===0)return current;
    const target=current.find(line=>line.product._id===id&&line.variantTitle===toVariant);
    const max=Math.min(20,variant?.stock??20);
    return current.filter(line=>line!==source&&line!==target).concat({...source,variantTitle:toVariant,quantity:Math.min(max,source.quantity+(target?.quantity??0))});
  });
  const remove=(id:string,variantTitle?:string)=>setCart(c=>c.filter(x=>!(x.product._id===id&&(!variantTitle||x.variantTitle===variantTitle))));const clear=()=>setCart([]);
  const login=async(email:string,password:string)=>{const d=await api<{user?:User;accessToken?:string;mfaRequired?:boolean;mfaToken?:string}>('/auth/login',{method:'POST',body:JSON.stringify({email,password})});if(d.mfaRequired&&d.mfaToken)return d.mfaToken;if(!d.user||!d.accessToken)throw new Error('Unable to start your session');setAccessToken(d.accessToken);setUser(d.user);await mergeAccountCart();return null};
  const verifyMfa=async(mfaToken:string,code:string)=>{const d=await api<{user:User;accessToken:string}>('/auth/mfa/verify',{method:'POST',body:JSON.stringify({mfaToken,code})});setAccessToken(d.accessToken);setUser(d.user);await mergeAccountCart()};
  const register=async(name:string,email:string,password:string)=>{const d=await api<{user:User;accessToken:string}>('/auth/register',{method:'POST',body:JSON.stringify({name,email,password})});setAccessToken(d.accessToken);setUser(d.user);await mergeAccountCart()};
  /* Re-reads the account after a change made outside the profile form (the address book), so checkout sees it. */
  const reloadUser=async()=>{setUser(await api<User>('/account/profile'))};
  const updateProfile=async(data:Pick<User,'name'|'phone'|'defaultAddress'>)=>{const updated=await api<User>('/account/profile',{method:'PATCH',body:JSON.stringify(data)});setUser(updated)};
  const toggleFavourite=async(productId:string)=>{if(!user)throw new Error('Please log in to save favourites');const saved=user.favourites?.includes(productId);const updated=await api<User>(`/account/favourites/${productId}`,{method:saved?'DELETE':'POST'});setUser(updated)};
  const updateNotifications=async(notificationPreferences:{orderUpdates:boolean;offers:boolean})=>{const updated=await api<User>('/account/notifications',{method:'PATCH',body:JSON.stringify(notificationPreferences)});setUser(updated)};
  const changePassword=async(currentPassword:string,newPassword:string)=>{const result=await api<{user:User;accessToken:string}>('/account/password',{method:'PATCH',body:JSON.stringify({currentPassword,newPassword})});setAccessToken(result.accessToken);initialSession=null;setUser(result.user)};
  const logout=async()=>{await api('/auth/logout',{method:'POST'});initialSession=null;setAccessToken(null);setUser(null)};
  const value=useMemo(()=>({cart,cartNotice,dismissCartNotice:()=>setCartNotice(''),refreshCart,add,setQty,changeVariant,remove,clear,cartOpen,setCartOpen,deliveryPincode,serviceability,checkDelivery,clearDelivery,user,login,verifyMfa,register,updateProfile,reloadUser,toggleFavourite,updateNotifications,changePassword,logout,authReady,settings,reloadSettings}),[cart,cartOpen,deliveryPincode,serviceability,user,authReady,settings,cartNotice]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
export const useStore=()=>{const v=useContext(StoreContext);if(!v)throw new Error('StoreProvider missing');return v};
