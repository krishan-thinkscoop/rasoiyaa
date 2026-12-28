let accessToken:string|null=null;
export const setAccessToken=(token:string|null)=>{accessToken=token;};
/** Thrown when the browser could not reach the server at all (offline, dropped connection). */
export class NetworkError extends Error{
  constructor(cause:unknown){super('We could not reach the store. Please check your internet connection and try again.',{cause});this.name='NetworkError';}
}
/** Thrown when the server answered but failed (a 5xx): a problem on our side, not a missing page. */
export class ServerError extends Error{
  constructor(message:string){super(message);this.name='ServerError';}
}
/** Runs a fetch and turns the browser's cryptic "Failed to fetch" into a message a shopper can act on. Aborts pass through untouched. */
async function reach(request:()=>Promise<Response>){
  try{return await request();}
  catch(error){if(error instanceof DOMException&&error.name==='AbortError')throw error;if(error instanceof Error&&error.name==='AbortError')throw error;throw new NetworkError(error);}
}
/**
 * Renews the login. The server lets each refresh cookie be used once, so when several requests
 * find the login expired together they must share one renewal, or all but the first would log the customer out.
 */
let refreshing:Promise<string|null>|null=null;
function renewAccessToken(){
  refreshing??=(async()=>{
    try{
      const response=await fetch('/api/auth/refresh',{method:'POST',credentials:'include'});
      // 204 means there is no login to renew.
      if(response.status!==200)return null;
      const data=await response.json() as {accessToken?:string};
      if(!data.accessToken)return null;
      setAccessToken(data.accessToken);
      return data.accessToken;
    }catch(error){console.warn('Could not renew the login',error);return null;}
    finally{window.setTimeout(()=>{refreshing=null},0);}
  })();
  return refreshing;
}
/** Sends one product photo (staff only) and returns the address it can be shown from. */
export async function uploadPhoto(photo:Blob){
  const send=()=>reach(()=>fetch('/api/admin/uploads',{method:'POST',body:photo,credentials:'include',headers:{'Content-Type':photo.type,...(accessToken?{Authorization:`Bearer ${accessToken}`}:{})}}));
  let response=await send();
  if(response.status===401&&await renewAccessToken())response=await send();
  if(!response.ok){const error=await response.json().catch(()=>({message:'The photo could not be uploaded. Please try again.'}));throw new Error(describeError(error));}
  const data=await response.json() as {url?:unknown};
  if(typeof data.url!=='string'||!data.url.startsWith('/uploads/'))throw new Error('The photo could not be uploaded. Please try again.');
  return data.url;
}
export async function api<T>(path:string,options:RequestInit={}){
  const headers=new Headers(options.headers);if(options.body)headers.set('Content-Type','application/json');if(accessToken)headers.set('Authorization',`Bearer ${accessToken}`);
  let response=await reach(()=>fetch(`/api${path}`,{...options,headers,credentials:'include'}));
  if(response.status===401&&!path.startsWith('/auth/')){const renewed=await renewAccessToken();if(renewed){headers.set('Authorization',`Bearer ${renewed}`);response=await reach(()=>fetch(`/api${path}`,{...options,headers,credentials:'include'}));}}
  if(!response.ok){const error=await response.json().catch(()=>({message:response.status>=500?'Something went wrong on our side. Please try again in a moment.':'Request failed'}));/* 503 is what the server sends when the owner has paused the store, with the owner's own message; every other 5xx gets our plain one. */if(response.status>=500)throw new ServerError(response.status===503&&typeof error?.message==='string'&&error.message?error.message:'Something went wrong on our side. Please try again in a moment.');throw new Error(describeError(error));}
  return (response.status===204?undefined:await response.json()) as T;
}
export async function downloadApi(path:string,filename:string){
  const request=async()=>fetch(`/api${path}`,{headers:accessToken?{Authorization:`Bearer ${accessToken}`}:{},credentials:'include'});
  let response=await request();
  if(response.status===401&&await renewAccessToken())response=await request();
  if(!response.ok)throw new Error('Download failed');
  const url=URL.createObjectURL(await response.blob());const anchor=document.createElement('a');anchor.href=url;anchor.download=filename;anchor.click();URL.revokeObjectURL(url);
}

const fieldNames:Record<string,string>={name:'Name',fullName:'Full name',email:'Email',password:'Password',newPassword:'New password',currentPassword:'Current password',phone:'Phone number',line1:'Address',city:'City',state:'State',pincode:'PIN code',address:'Delivery address',message:'Message',subject:'Subject',rating:'Rating',body:'Review'};
/** Turns a validator message into words a shopper would use. */
export function plainIssue(issue:string){
  const small=issue.match(/Too small.*?>=?\s*(\d+)\s*(character|item)?/i);if(small)return small[2]==='item'?`needs at least ${small[1]}`:small[2]?`must be at least ${small[1]} characters`:`must be at least ${small[1]}`;
  const big=issue.match(/Too big.*?<=?\s*(\d+)\s*(character|item)?/i);if(big)return big[2]==='character'?`must be at most ${big[1]} characters`:`must be at most ${big[1]}`;
  if(/invalid email/i.test(issue))return 'is not a valid email address';
  if(/invalid input|expected/i.test(issue))return 'is missing or not in the right format';
  if(/invalid string|pattern|regex/i.test(issue))return 'is not in the right format';
  return /^[A-Z]/.test(issue)?`: ${issue.replace(/\.$/,'')}`.replace(/^: /,'- '):issue;
}
function describeError(error:unknown){
  if(typeof error!=='object'||error===null)return 'Request failed';
  const {message,issues}=error as {message?:unknown;issues?:{formErrors?:string[];fieldErrors?:Record<string,string[]|undefined>}};
  const base=typeof message==='string'&&message?message:'Request failed';
  const first=Object.entries(issues?.fieldErrors??{}).find(([,messages])=>messages?.length);
  if(!first){const formError=issues?.formErrors?.[0];return formError?`${base}: ${plainIssue(formError)}.`:base;}
  const [field,messages]=first;
  // A message we wrote as a whole sentence already says everything; show it as it is.
  const own=messages?.[0]??'';
  if(/^[A-Z].*\s.*\.$/.test(own)&&!/^(Too (small|big)|Invalid)/.test(own))return own;
  return `${base}. ${fieldNames[field]??field} ${plainIssue(messages?.[0]??'')}.`;
}
