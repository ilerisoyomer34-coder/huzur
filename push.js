/* HUZUR bildirim aboneliği (tarayıcı tarafı) */
{
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{return null}};
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const app=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const live=location.protocol==='https:'||location.hostname==='localhost';
const kok=()=>HZ.sunucu||'./';
const post=async(p,b)=>{const r=await fetch(kok()+'api/'+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}),j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.hata||r.status);return j};
const un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const same=(a,b)=>a&&a.byteLength===b.length&&new Uint8Array(a).every((x,i)=>x===b[i]);
let reg=null,server=null,sub=null,hazir=false;
const P=HZ.push={ios,app,next:null,hata:false,
  async init(){if(!live||globalThis.claude?.use)return P;hazir=true;if(!('serviceWorker'in navigator))return P;try{reg=await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready}catch{return P}
    try{const r=await fetch(kok()+'api/anahtar');server=r.ok?(await r.json()).key:null;P.hata=r.status===500&&/json/.test(r.headers.get('content-type')||'');ls('huzur.sunucu',server?'1':null)}catch{server=ls('huzur.sunucu')?'?':null}
    try{sub=await reg.pushManager?.getSubscription()}catch{}return P},
  /* yok | takvim (bildirim sunucusu yok: telefon takvimi) | kur (iPhone: önce ana ekrana ekle) | kapali | acik | engelli */
  state(){if(!hazir)return'yok';if(!reg||!server)return'takvim';if(!('PushManager'in window)||!('Notification'in window))return ios&&!app()?'kur':'takvim';if(Notification.permission==='denied')return'engelli';return sub&&Notification.permission==='granted'&&ls('huzur.bildirim')?'acik':'kapali'},
  async enable(pref){const z=await Notification.requestPermission();if(z!=='granted')throw Error('izin');const k=un((await(await fetch(kok()+'api/anahtar')).json()).key);
    sub=await reg.pushManager.getSubscription();if(sub&&!same(sub.options?.applicationServerKey,k)){await sub.unsubscribe();sub=null}
    sub=sub||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k});await P.send(pref);return P.next},
  async send(pref){const j=await post('abone',{sub:sub.toJSON(),pref});P.next=j.siradaki;ls('huzur.bildirim',JSON.stringify({p:JSON.stringify(pref),e:sub.endpoint,t:Date.now()}))},
  /* Şehir ya da tercih değişince veya günde bir kez sunucudaki planı yenile */
  async sync(pref){if(P.state()!=='acik')return;let o={};try{o=JSON.parse(ls('huzur.bildirim'))}catch{}if(o.p===JSON.stringify(pref)&&o.e===sub.endpoint&&Date.now()-o.t<72e6)return;await P.send(pref)},
  async disable(){const e=sub?.endpoint;ls('huzur.bildirim',null);try{await sub?.unsubscribe()}catch{}sub=null;if(e)await post('sil',{endpoint:e}).catch(()=>{})},
  test:()=>post('dene',{endpoint:sub.endpoint})};
}
