const encoder=new TextEncoder();
const cookieName='__Host-ceiling_session';
const sessionLifetime=8*60*60;

export function getCookie(request,name=cookieName){
  const cookie=request.headers.get('Cookie')||'';
  for(const entry of cookie.split(';')){
    const separator=entry.indexOf('=');
    if(separator<0)continue;
    if(entry.slice(0,separator).trim()===name)return entry.slice(separator+1).trim();
  }
  return '';
}

export function safeEqual(left,right){
  const a=encoder.encode(String(left??'')),b=encoder.encode(String(right??''));
  let difference=a.length^b.length;
  const length=Math.max(a.length,b.length);
  for(let i=0;i<length;i++)difference|=(a[i]||0)^(b[i]||0);
  return difference===0;
}

function encodeBytes(bytes){
  let binary='';
  for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
  return btoa(binary).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
}

function decodeBytes(value){
  const normalized=value.replace(/-/g,'+').replace(/_/g,'/');
  const binary=atob(normalized+'='.repeat((4-normalized.length%4)%4));
  return Uint8Array.from(binary,character=>character.charCodeAt(0));
}

async function signature(payload,secret){
  const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode(payload)));
}

export async function createSession(username,secret){
  const now=Math.floor(Date.now()/1000);
  const payload=encodeBytes(encoder.encode(JSON.stringify({sub:username,iat:now,exp:now+sessionLifetime})));
  return `${payload}.${encodeBytes(await signature(payload,secret))}`;
}

export async function verifySession(token,secret){
  if(!token||!secret)return false;
  const [payload,encodedSignature,extra]=token.split('.');
  if(!payload||!encodedSignature||extra)return false;
  try{
    const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
    if(!await crypto.subtle.verify('HMAC',key,decodeBytes(encodedSignature),encoder.encode(payload)))return false;
    const session=JSON.parse(new TextDecoder().decode(decodeBytes(payload)));
    const now=Math.floor(Date.now()/1000);
    return typeof session.sub==='string'&&session.sub.length>0&&Number.isInteger(session.exp)&&session.exp>now&&Number.isInteger(session.iat)&&session.iat<=now+60;
  }catch(e){return false}
}

export function sessionCookie(token){return `${cookieName}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${sessionLifetime}`}
export function clearSessionCookie(){return `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`}
export function noStoreHeaders(){return {'Cache-Control':'private, no-store, max-age=0','Pragma':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'}}
export function sameOrigin(request){
  const origin=request.headers.get('Origin');
  return origin===new URL(request.url).origin;
}
