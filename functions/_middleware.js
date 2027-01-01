import {getCookie,verifySession,noStoreHeaders} from './auth-utils.js';

const openPaths=new Set(['/login.html','/login']);

export async function onRequest(context){
  const {request,env}=context;
  const url=new URL(request.url);
  if(openPaths.has(url.pathname)||url.pathname.startsWith('/api/auth/'))return context.next();
  if(!await verifySession(getCookie(request),env.AUTH_SECRET||'')){
    if(request.method==='GET'||request.method==='HEAD')return new Response(null,{status:302,headers:{...noStoreHeaders(),'Location':new URL('/login.html',url).toString()}});
    return new Response('Unauthorized',{status:401,headers:noStoreHeaders()});
  }
  const response=await context.next();
  const headers=new Headers(response.headers);
  for(const [name,value] of Object.entries(noStoreHeaders()))headers.set(name,value);
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
