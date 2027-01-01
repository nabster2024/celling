import {clearSessionCookie,noStoreHeaders,sameOrigin} from '../../auth-utils.js';

export async function onRequestPost({request}){
  if(!sameOrigin(request))return new Response('Forbidden',{status:403,headers:noStoreHeaders()});
  const headers=new Headers(noStoreHeaders());
  headers.set('Content-Type','application/json; charset=utf-8');
  headers.append('Set-Cookie',clearSessionCookie());
  return new Response(JSON.stringify({ok:true}),{status:200,headers});
}
