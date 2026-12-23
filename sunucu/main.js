/* Deno Deploy girişi: siteyi sunar, abonelikleri Deno KV'de tutar, her dakika bildirim gönderir. */
import {olustur} from './api.js';
let kvP=null;const kv=()=>kvP||(kvP=Deno.openKv(Deno.env.get('KV_YOL')||undefined).catch(e=>{kvP=null;throw e}));
const oz=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join('');
const depo={
  async anahtar(yeni){const d=await kv(),k=['ayar','vapid'],r=await d.get(k);if(r.value)return r.value;const v=await yeni();await d.atomic().check({key:k,versionstamp:null}).set(k,v).commit();return(await d.get(k)).value},
  async al(ep){const r=await(await kv()).get(['abone',await oz(ep)]);return r.value&&{...r.value,_v:r.versionstamp}},
  async yaz(r,eski){const d=await kv(),h=await oz(r.endpoint),k=['abone',h],{_v,...v}=r;const o=await d.get(k);if(eski&&o.versionstamp!==eski._v)return; // bu arada tercih değişmiş
    let a=d.atomic().check(o);if(o.value)a=a.delete(['sira',o.value.next_at,h]);else a=a.sum(['ayar','sayi'],1n);await a.set(k,v).set(['sira',v.next_at,h],1).commit()},
  async sil(ep){const d=await kv(),h=await oz(ep),o=await d.get(['abone',h]);if(o.value)await d.atomic().check(o).delete(['abone',h]).delete(['sira',o.value.next_at,h]).sum(['ayar','sayi'],0xffffffffffffffffn).commit()},
  async say(){return Number((await(await kv()).get(['ayar','sayi'])).value?.value??0n)},
  async siradakiler(now,n){const d=await kv(),L=[];for await(const e of d.list({start:['sira',0],end:['sira',now+1]},{limit:n})){const r=await d.get(['abone',e.key[2]]);if(r.value&&r.value.next_at===e.key[1])L.push({...r.value,_v:r.versionstamp});else await d.delete(e.key)}return L}
};
const S=olustur(depo,{testHost:Deno.env.get('TEST_HOST'),kaynak:['https://ilerisoyomer34-coder.github.io']});
const KOK=new URL('../',import.meta.url),TUR={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json; charset=utf-8',webmanifest:'application/manifest+json',png:'image/png',jpg:'image/jpeg',ics:'text/calendar; charset=utf-8'};
const site=async p=>{if(p==='/')p='/index.html';const m=/^\/((?:icons|takvim|resim)\/)?[\w-]+\.(\w+)$/.exec(p);if(!m||!TUR[m[2]]||/^\/(package|deno)\./.test(p))return new Response('Sayfa yok',{status:404});
  try{return new Response(await Deno.readFile(new URL('.'+p,KOK)),{headers:{'content-type':TUR[m[2]],'cache-control':m[1]?'public, max-age=86400':'no-cache'}})}catch{return new Response('Sayfa yok',{status:404})}};
Deno.cron('vakit bildirimleri','* * * * *',async()=>{const n=await S.calis();if(n)console.log(n+' bildirim işlendi')});
Deno.serve(async q=>{const p=new URL(q.url).pathname;if(p.startsWith('/api/'))try{return await S.api(q)}catch(e){console.error(e);return new Response('{"hata":"sunucu"}',{status:500,headers:{'content-type':'application/json'}})}
  if(Deno.env.get('TEST_HOST')&&p==='/__calis')return new Response(String(await S.calis(+new URL(q.url).searchParams.get('t')||Date.now())));return site(p)});
