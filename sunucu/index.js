/* HUZUR bildirim sunucusu: abonelikleri tutar, her dakika zamanı gelen vakitleri gönderir.
   Namaz kayıtları buraya hiç gelmez; yalnızca bildirim adresi, konum ve tercihler saklanır. */
import '../core.js';
import {vapidKeys, sendPush} from './push.js';
const HZ=globalThis.HZ;
const BATCH=25, LATE=20*60e3, MAX_SUBS=2000;

const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
let ready=null;
const init=db=>ready||(ready=(async()=>{await db.batch([
  db.prepare('CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY,v TEXT NOT NULL)'),
  db.prepare('CREATE TABLE IF NOT EXISTS subs(endpoint TEXT PRIMARY KEY,p256dh TEXT NOT NULL,auth TEXT NOT NULL,pref TEXT NOT NULL,next_at INTEGER NOT NULL,next TEXT NOT NULL,fails INTEGER NOT NULL DEFAULT 0,test_at INTEGER NOT NULL DEFAULT 0,created INTEGER NOT NULL)'),
  db.prepare('CREATE INDEX IF NOT EXISTS subs_next ON subs(next_at)')])})().catch(e=>{ready=null;throw e}));
const keys=async db=>{let r=await db.prepare("SELECT v FROM meta WHERE k='vapid'").first();
  if(!r){await db.prepare("INSERT OR IGNORE INTO meta(k,v) VALUES('vapid',?)").bind(JSON.stringify(await vapidKeys())).run();r=await db.prepare("SELECT v FROM meta WHERE k='vapid'").first()}return JSON.parse(r.v)};

/* Yalnızca tarayıcıların kendi bildirim servisleri kabul edilir */
const okEndpoint=(u,env)=>{try{const x=new URL(u),h=x.hostname;if(env.TEST_PUSH_HOST&&x.host===env.TEST_PUSH_HOST)return true;
  return x.protocol==='https:'&&!x.port&&u.length<1200&&(h==='fcm.googleapis.com'||h.endsWith('.push.apple.com')||h.endsWith('.push.services.mozilla.com')||h.endsWith('.notify.windows.com'))}catch{return false}};
const num=(v,a,b,d)=>Number.isFinite(+v)?Math.min(b,Math.max(a,+v)):d;
const cleanPref=p=>({t:String(p?.t||'').slice(0,40),lat:Math.round(num(p?.lat,34,43,41.0082)*1000)/1000,lon:Math.round(num(p?.lon,24,47,28.9784)*1000)/1000,
  adj:Array.from({length:6},(_,i)=>Math.round(num(p?.adj?.[i],-30,30,0))),v:HZ.P.filter(q=>!Array.isArray(p?.v)||p.v.includes(q)),once:[0,5,10,15,30,45].includes(+p?.once)?+p.once:0,etk:!!p?.etk});

/* Bir abonenin sıradaki bildirimi */
export const nextFor=(p,ms)=>{const c=HZ.clock(ms),L=[],abs=(n,m)=>n*864e5+(m-HZ.TZ*60)*6e4;
  for(let i=0;i<3;i++){const n=c.n+i,t=HZ.times(n,p.lat,p.lon,p.adj),k=HZ.key(n);
    for(const q of p.v){const m=t[HZ.PV[q]],ad=q==='ogle'&&HZ.dow(n)===4?'Cuma':HZ.PN[q];L.push({at:abs(n,m),q,k,t:`${ad} vakti girdi`,b:`${p.t?p.t+', ':''}${HZ.hm(m)}`});
      if(p.once)L.push({at:abs(n,m-p.once),q,k,on:1,t:`${ad} vaktine ${p.once} dakika`,b:`${p.t?p.t+', ':''}${HZ.hm(m)}`})}
    const s=p.etk&&HZ.specialOn(k);if(s){let m=630;while(HZ.V.some(v=>Math.abs(t[v]-m)<10))m+=15;L.push({at:abs(n,m),k,e:1,t:s.ad,b:`Günün oyunu bu güne özel: ${s.oyun}`})}}
  return L.filter(x=>x.at>ms).sort((a,b)=>a.at-b.at)[0]||{at:ms+864e5,bos:1}};

const api=async(req,env,path)=>{
  await init(env.DB);
  if(path==='/api/anahtar'&&req.method==='GET')return json({key:(await keys(env.DB)).pub});
  if(req.method!=='POST')return json({hata:'yok'},404);
  const o=req.headers.get('origin');if(o&&o!==new URL(req.url).origin)return json({hata:'kaynak'},403);
  if(+(req.headers.get('content-length')||0)>6000)return json({hata:'büyük'},413);
  let b;try{const s=await req.text();if(s.length>6000)throw 0;b=JSON.parse(s)}catch{return json({hata:'biçim'},400)}
  const ep=b?.endpoint||b?.sub?.endpoint;if(typeof ep!=='string'||!okEndpoint(ep,env))return json({hata:'adres'},400);
  const now=Date.now();
  if(path==='/api/abone'){const k=b.sub?.keys||{};if(!/^[\w-]{80,100}=*$/.test(k.p256dh||'')||!/^[\w-]{20,30}=*$/.test(k.auth||''))return json({hata:'anahtar'},400);
    const p=cleanPref(b.pref),x=nextFor(p,now),has=await env.DB.prepare('SELECT 1 FROM subs WHERE endpoint=?').bind(ep).first();
    if(!has&&(await env.DB.prepare('SELECT COUNT(*) c FROM subs').first()).c>=MAX_SUBS)return json({hata:'dolu'},503);
    await env.DB.prepare('INSERT INTO subs(endpoint,p256dh,auth,pref,next_at,next,created) VALUES(?,?,?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET p256dh=excluded.p256dh,auth=excluded.auth,pref=excluded.pref,next_at=excluded.next_at,next=excluded.next,fails=0').bind(ep,k.p256dh,k.auth,JSON.stringify(p),x.at,JSON.stringify(x),now).run();
    return json({tamam:1,siradaki:{t:x.t,at:x.at}})}
  if(path==='/api/sil'){await env.DB.prepare('DELETE FROM subs WHERE endpoint=?').bind(ep).run();return json({tamam:1})}
  if(path==='/api/dene'){const r=await env.DB.prepare('SELECT * FROM subs WHERE endpoint=?').bind(ep).first();if(!r)return json({hata:'abone yok'},404);if(now-r.test_at<15e3)return json({hata:'bekle'},429);
    await env.DB.prepare('UPDATE subs SET test_at=? WHERE endpoint=?').bind(now,ep).run();const n=JSON.parse(r.next);
    let s=0;try{s=await sendPush(r,{t:'Bildirimler çalışıyor',b:n.t?`Sıradaki: ${n.t.replace(' girdi','')}, ${HZ.hm(HZ.clock(n.at).min)}`:'Huzur',g:'deneme'},await keys(env.DB),new URL(req.url).origin)}catch(e){console.error(e)}
    return json(s&&s<300?{tamam:1}:{hata:'servis '+s},s&&s<300?200:502)}
  return json({hata:'yok'},404)};

export const run=async(env,now=Date.now())=>{await init(env.DB);
  const{results}=await env.DB.prepare('SELECT * FROM subs WHERE next_at<=? ORDER BY next_at LIMIT ?').bind(now,BATCH).all();if(!results.length)return 0;
  const vk=await keys(env.DB),ops=[];
  await Promise.all(results.map(async r=>{const p=JSON.parse(r.pref),x=JSON.parse(r.next);let st=0;
    if(!x.bos&&now-r.next_at<=LATE)try{st=await sendPush(r,{t:x.t,b:x.b,g:x.e?'ozel':'vakit',q:x.on?null:x.q,k:x.k},vk,env.SITE||'https://github.com/ilerisoyomer34-coder/huzur')}catch{st=599}
    if(st===404||st===410||(st>=400&&r.fails>=20)){ops.push(env.DB.prepare('DELETE FROM subs WHERE endpoint=?').bind(r.endpoint));return}
    if((st===429||st>=500)&&now-r.next_at<4*60e3){ops.push(env.DB.prepare('UPDATE subs SET fails=fails+1 WHERE endpoint=?').bind(r.endpoint));return} // bir sonraki dakika yeniden dene
    const y=nextFor(p,Math.max(now,r.next_at));
    ops.push(env.DB.prepare('UPDATE subs SET next_at=?,next=?,fails=? WHERE endpoint=? AND next_at=?').bind(y.at,JSON.stringify(y),st>=400?r.fails+1:0,r.endpoint,r.next_at))}));
  if(ops.length)await env.DB.batch(ops);return results.length};

export default{
  async fetch(req,env){const p=new URL(req.url).pathname;if(p.startsWith('/api/'))try{return await api(req,env,p)}catch(e){console.error(e);return json({hata:'sunucu'},500)}return env.ASSETS.fetch(req)},
  async scheduled(ev,env,ctx){ctx.waitUntil(run(env))}
};
