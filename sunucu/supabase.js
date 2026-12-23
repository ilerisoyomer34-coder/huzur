/* Supabase Edge Function girişi: abonelikler Postgres'te, dakikalık çağrı pg_cron'dan.
   Derleme: npm run sunucu  →  supabase/functions/huzur/index.ts */
import postgres from 'npm:postgres@3.4.7';
import {olustur} from './api.js';
const E=k=>Deno.env.get(k),sql=postgres(E('SUPABASE_DB_URL'),{max:4,prepare:false,idle_timeout:20,connect_timeout:10});
const satir=r=>r&&{endpoint:r.endpoint,p256dh:r.p256dh,auth:r.auth,pref:r.pref,next_at:+r.next_at,next:r.next,fails:r.fails,test_at:+r.test_at,_v:r.v};
const depo={
  async anahtar(yeni){const al=async()=>(await sql`select deger from huzur.ayar where ad='vapid'`)[0]?.deger;const e=await al();if(e)return e;
    await sql`insert into huzur.ayar values('vapid',${sql.json(await yeni())}) on conflict do nothing`;return al()},
  async al(ep){return satir((await sql`select * from huzur.abone where endpoint=${ep}`)[0])},
  /* eski verilirse yalnızca bu arada değişmediyse yaz */
  async yaz(r,eski){if(eski){await sql`update huzur.abone set next_at=${r.next_at},next=${sql.json(r.next)},fails=${r.fails},v=v+1 where endpoint=${r.endpoint} and v=${eski._v}`;return}
    await sql`insert into huzur.abone(endpoint,p256dh,auth,pref,next_at,next,fails,test_at) values(${r.endpoint},${r.p256dh},${r.auth},${sql.json(r.pref)},${r.next_at},${sql.json(r.next)},${r.fails},${r.test_at})
      on conflict(endpoint) do update set p256dh=excluded.p256dh,auth=excluded.auth,pref=excluded.pref,next_at=excluded.next_at,next=excluded.next,fails=excluded.fails,test_at=excluded.test_at,kilit=0,v=huzur.abone.v+1`},
  async sil(ep){await sql`delete from huzur.abone where endpoint=${ep}`},
  async say(){return(await sql`select count(*)::int n from huzur.abone`)[0].n},
  /* Kilit: üst üste binen iki çağrı aynı bildirimi iki kez göndermesin */
  async siradakiler(now,n){return(await sql`update huzur.abone set kilit=${now} where endpoint in(select endpoint from huzur.abone where next_at<=${now+1000} and kilit<${now-50000} order by next_at limit ${n} for update skip locked) returning *`).map(satir)}
};
const S=olustur(depo,{testHost:E('TEST_HOST'),kaynak:['https://ilerisoyomer34-coder.github.io',E('TEST_KAYNAK')].filter(Boolean)});
let kayit=null;const adres=()=>kayit||(kayit=sql`insert into huzur.ayar values('url',${sql.json(E('SUPABASE_URL')+'/functions/v1/huzur/calis')}) on conflict(ad) do update set deger=excluded.deger`.catch(e=>{kayit=null;throw e}));
Deno.serve(async q=>{const u=new URL(q.url),i=u.pathname.indexOf('/api/'),j=(o,s)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json'}});
  try{
    if(/\/calis$/.test(u.pathname)&&q.method==='POST'){const p=(await sql`select deger from huzur.ayar where ad='cron'`)[0]?.deger;if(!p||q.headers.get('x-huzur')!==p)return j({hata:'yetki'},403);
      const n=await S.calis(E('TEST_HOST')&&+u.searchParams.get('t')||Date.now());return j({n},200)}
    if(i<0)return j({hata:'yok'},404);await adres();u.pathname=u.pathname.slice(i);
    return await S.api(new Request(u,{method:q.method,headers:q.headers,body:q.method==='POST'?await q.text():undefined}));
  }catch(e){console.error(e);return j({hata:'sunucu'},500)}});
