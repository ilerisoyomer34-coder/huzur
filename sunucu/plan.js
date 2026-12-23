/* Bir abonenin sıradaki bildirimi ve tercihlerin temizlenmesi */
import '../core.js';
const HZ=globalThis.HZ,num=(v,a,b,d)=>v!=null&&v!==''&&Number.isFinite(+v)?Math.min(b,Math.max(a,+v)):d;
export const cleanPref=p=>({t:String(p?.t||'').slice(0,60),lat:Math.round(num(p?.lat,-85,85,41.0082)*1000)/1000,lon:Math.round(num(p?.lon,-180,180,28.9784)*1000)/1000,
  z:HZ.zoneOk(p?.z)?p.z:'Europe/Istanbul',m:Object.hasOwn(HZ.METHODS,p?.m||'')?p.m:'tr',
  adj:Array.from({length:6},(_,i)=>Math.round(num(p?.adj?.[i],-30,30,0))),v:HZ.P.filter(q=>!Array.isArray(p?.v)||p.v.includes(q)),once:[0,5,10,15,30,45].includes(+p?.once)?+p.once:0,etk:!!p?.etk});
const NAMAZ={sabah:'Sabah namazı',ogle:'Öğle namazı',ikindi:'İkindi namazı',aksam:'Akşam namazı',yatsi:'Yatsı namazı'};
export const nextFor=(p,ms)=>{const c=HZ.clock(ms,p.z),L=[];
  for(let i=0;i<3;i++){const n=c.n+i,t=HZ.times(n,p.lat,p.lon,p.adj,p.z,p.m),k=HZ.key(n),at=m=>HZ.utc(n,m,p.z);
    for(const q of p.v){const m=t[HZ.PV[q]],ad=HZ.vakit(q,n),nm=ad==='Cuma vakti'?'Cuma namazı':NAMAZ[q],y=`${p.t?p.t+', ':''}${HZ.hm(m)}`;
      L.push({at:at(m),q,k,t:`${ad} girdi`,b:`${nm} için vakit girdi. ${y}`});
      if(p.once)L.push({at:at(m)-p.once*6e4,q,k,on:1,t:`${ad.replace(/i$/,'ine')} ${p.once} dakika kaldı`,b:y})}
    const s=p.etk&&HZ.specialOn(k);if(s){let m=630;while(HZ.V.some(v=>Math.abs(t[v]-m)<10))m+=15;L.push({at:at(m),k,e:1,t:s.ad,b:`Günün oyunu bu güne özel: ${s.oyun}`})}}
  return L.filter(x=>x.at>ms).sort((a,b)=>a.at-b.at)[0]||{at:ms+864e5,bos:1}};
