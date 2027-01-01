import {createSession,noStoreHeaders,safeEqual,sameOrigin,sessionCookie} from '../../auth-utils.js';

export async function onRequestPost({request,env}){
  if(!sameOrigin(request))return new Response('Forbidden',{status:403,headers:noStoreHeaders()});
  if(!env.AUTH_USERNAME||!env.AUTH_PASSWORD||!env.AUTH_SECRET)return new Response('Authentication is not configured',{status:503,headers:noStoreHeaders()});
  let raw,body;
  try{raw=await request.text();if(raw.length>4096)return new Response('Request too large',{status:413,headers:noStoreHeaders()});body=JSON.parse(raw)}catch(e){return new Response('Invalid request',{status:400,headers:noStoreHeaders()})}
  if(typeof body?.username!=='string'||typeof body?.password!=='string'||body.username.length>128||body.password.length>1024)return new Response('Invalid credentials',{status:401,headers:noStoreHeaders()});
  if(!safeEqual(body.username,env.AUTH_USERNAME)||!safeEqual(body.password,env.AUTH_PASSWORD))return new Response('Invalid credentials',{status:401,headers:noStoreHeaders()});
  const token=await createSession(env.AUTH_USERNAME,env.AUTH_SECRET);
  const headers=new Headers(noStoreHeaders());
  headers.set('Content-Type','application/json; charset=utf-8');
  headers.append('Set-Cookie',sessionCookie(token));
  return new Response(JSON.stringify({ok:true}),{status:200,headers});
}
