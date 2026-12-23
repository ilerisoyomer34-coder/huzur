/* Web Push: VAPID (RFC 8292) ve aes128gcm şifreleme (RFC 8291). Dış kütüphane yok. */
const te=new TextEncoder,S=crypto.subtle;
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').replace(/=+$/,'')),c=>c.charCodeAt(0));
const cat=(...a)=>{const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
export const vapidKeys=async()=>{const k=await S.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);return{pub:b64(await S.exportKey('raw',k.publicKey)),jwk:await S.exportKey('jwk',k.privateKey)}};
const hkdf=async(ikm,salt,info,n)=>new Uint8Array(await S.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},await S.importKey('raw',ikm,'HKDF',false,['deriveBits']),n*8));
export const encrypt=async(text,p256dh,auth)=>{
  const ua=un(p256dh),me=await S.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']),pub=new Uint8Array(await S.exportKey('raw',me.publicKey));
  const peer=await S.importKey('raw',ua,{name:'ECDH',namedCurve:'P-256'},false,[]);
  const secret=new Uint8Array(await S.deriveBits({name:'ECDH',public:peer},me.privateKey,256));
  const ikm=await hkdf(secret,un(auth),cat(te.encode('WebPush: info\0'),ua,pub),32),salt=crypto.getRandomValues(new Uint8Array(16));
  const cek=await hkdf(ikm,salt,te.encode('Content-Encoding: aes128gcm\0'),16),nonce=await hkdf(ikm,salt,te.encode('Content-Encoding: nonce\0'),12);
  const key=await S.importKey('raw',cek,'AES-GCM',false,['encrypt']),ct=new Uint8Array(await S.encrypt({name:'AES-GCM',iv:nonce},key,cat(te.encode(text),new Uint8Array([2]))));
  return cat(salt,new Uint8Array([0,0,16,0,pub.length]),pub,ct)};
const jwts=new Map;
const jwt=async(aud,vk,sub)=>{const c=jwts.get(aud+vk.pub),t=Math.floor(Date.now()/1000);if(c&&c.exp-t>3600)return c.j;const exp=t+12*3600;
  const key=await S.importKey('jwk',vk.jwk,{name:'ECDSA',namedCurve:'P-256'},false,['sign']),h=b64(te.encode('{"typ":"JWT","alg":"ES256"}'))+'.'+b64(te.encode(JSON.stringify({aud,exp,sub})));
  const j=h+'.'+b64(await S.sign({name:'ECDSA',hash:'SHA-256'},key,te.encode(h)));jwts.set(aud+vk.pub,{j,exp});return j};
export const sendPush=async(r,msg,vk,sub)=>{const body=await encrypt(JSON.stringify(msg),r.p256dh,r.auth);
  const x=await fetch(r.endpoint,{method:'POST',body,headers:{ttl:'1200',urgency:'high','content-encoding':'aes128gcm','content-type':'application/octet-stream',authorization:`vapid t=${await jwt(new URL(r.endpoint).origin,vk,sub)}, k=${vk.pub}`}});
  await x.body?.cancel?.();return x.status};
