let accessToken:string|null=null;
export const setAccessToken=(token:string|null)=>{accessToken=token;};
export async function api<T>(path:string,options:RequestInit={}){
  const headers=new Headers(options.headers);if(options.body)headers.set('Content-Type','application/json');if(accessToken)headers.set('Authorization',`Bearer ${accessToken}`);
  let response=await fetch(`/api${path}`,{...options,headers,credentials:'include'});
  if(response.status===401&&!path.startsWith('/auth/')){const refresh=await fetch('/api/auth/refresh',{method:'POST',credentials:'include'});if(refresh.ok){const data=await refresh.json();setAccessToken(data.accessToken);headers.set('Authorization',`Bearer ${data.accessToken}`);response=await fetch(`/api${path}`,{...options,headers,credentials:'include'});}}
  if(!response.ok){const error=await response.json().catch(()=>({message:'Request failed'}));throw new Error(error.message||'Request failed');}
  return (response.status===204?undefined:await response.json()) as T;
}
