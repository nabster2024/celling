import {getCookie,noStoreHeaders,verifySession} from '../../auth-utils.js';

export async function onRequestGet({request,env}){
  const valid=await verifySession(getCookie(request),env.AUTH_SECRET||'');
  return new Response(JSON.stringify({authenticated:valid}),{status:valid?200:401,headers:{...noStoreHeaders(),'Content-Type':'application/json; charset=utf-8'}});
}
