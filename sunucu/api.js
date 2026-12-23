/* HUZUR bildirim sunucusu çekirdeği. Depo (KV) dışarıdan verilir.
   Namaz kayıtları buraya hiç gelmez; yalnızca bildirim adresi, konum ve tercihler saklanır. */
import {vapidKeys,sendPush} from './push.js';
import {cleanPref,nextFor} from './plan.js';
const HZ=globalThis.HZ,BATCH=100,LATE=20*60e3,MAX=5000;
export const olustur=(depo,{testHost=null,kaynak=[],site='https://github.com/ilerisoyomer34-coder/huzur'}={})=>{
  let vk=null;const keys=async()=>vk||(vk=await depo.anahtar(vapidKeys));
  const json=(o,s,h)=>new Response(JSON.stringify(o),{status:s||200,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...h}});
  /* Yalnızca tarayıcıların kendi bildirim servisleri kabul edilir */
  const okEp=u=>{try{const x=new URL(u),h=x.hostname;if(testHost&&x.host===testHost)return true;return x.protocol==='https:'&&!x.port&&u.length<1200&&(h==='fcm.googleapis.com'||h.endsWith('.push.apple.com')||h.endsWith('.push.services.mozilla.com')||h.endsWith('.notify.windows.com'))}catch{return false}};
  const api=async(req)=>{const u=new URL(req.url),path=u.pathname,o=req.headers.get('origin'),ayni=!o||o===u.origin||new URL(o).host===(req.headers.get('x-forwarded-host')||req.headers.get('host'));
    if(!ayni&&!kaynak.includes(o))return json({hata:'kaynak'},403);
    const h=ayni?{}:{'access-control-allow-origin':o,'access-control-allow-headers':'content-type','access-control-allow-methods':'GET,POST','vary':'origin'};
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers:h});
    if(path==='/api/anahtar'&&req.method==='GET')return json({key:(await keys()).pub},200,h);
    if(req.method!=='POST')return json({hata:'yok'},404,h);
    let b;try{const s=await req.text();if(s.length>6000)return json({hata:'büyük'},413,h);b=JSON.parse(s)}catch{return json({hata:'biçim'},400,h)}
    const ep=b?.endpoint||b?.sub?.endpoint;if(typeof ep!=='string'||!okEp(ep))return json({hata:'adres'},400,h);const now=Date.now();
    if(path==='/api/abone'){const k=b.sub?.keys||{};if(!/^[\w-]{80,100}=*$/.test(k.p256dh||'')||!/^[\w-]{20,30}=*$/.test(k.auth||''))return json({hata:'anahtar'},400,h);
      const p=cleanPref(b.pref),x=nextFor(p,now),old=await depo.al(ep);if(!old&&await depo.say()>=MAX)return json({hata:'dolu'},503,h);
      await depo.yaz({endpoint:ep,p256dh:k.p256dh,auth:k.auth,pref:p,next_at:x.at,next:x,fails:0,test_at:old?.test_at||0});return json({tamam:1,siradaki:{t:x.t,at:x.at}},200,h)}
    if(path==='/api/sil'){await depo.sil(ep);return json({tamam:1},200,h)}
    if(path==='/api/dene'){const r=await depo.al(ep);if(!r)return json({hata:'abone yok'},404,h);if(now-r.test_at<15e3)return json({hata:'bekle'},429,h);r.test_at=now;await depo.yaz(r);const n=r.next;let s=0;
      try{s=await sendPush(r,{t:'Bildirimler çalışıyor',b:n.t?`Sıradaki: ${n.t.replace(' girdi','')}, ${HZ.hm(HZ.clock(n.at,r.pref.z).min)}`:'Huzur',g:'deneme'},await keys(),site)}catch(e){console.error(e)}
      return json(s&&s<300?{tamam:1}:{hata:'servis '+s},s&&s<300?200:502,h)}
    return json({hata:'yok'},404,h)};
  /* Zamanı gelenleri gönder. Her dakikanın başında çalışır. */
  const calis=async(now=Date.now())=>{const L=await depo.siradakiler(now,BATCH);if(!L.length)return 0;const k=await keys();
    for(let i=0;i<L.length;i+=20)await Promise.all(L.slice(i,i+20).map(async r=>{const x=r.next;let st=0;
      if(!x.bos&&now-r.next_at<=LATE)try{st=await sendPush(r,{t:x.t,b:x.b,g:x.e?'ozel':'vakit',q:x.on?null:x.q,k:x.k},k,site)}catch{st=599}
      if(st===404||st===410||(st>=400&&r.fails>=20))return depo.sil(r.endpoint);
      if((st===429||st>=500)&&now-r.next_at<4*60e3)return depo.yaz({...r,fails:r.fails+1},r); // sonraki dakika yeniden dene
      const y=nextFor(r.pref,Math.max(now,r.next_at));return depo.yaz({...r,next_at:y.at,next:y,fails:st>=400?r.fails+1:0},r)}));
    return L.length};
  return{api,calis}};
