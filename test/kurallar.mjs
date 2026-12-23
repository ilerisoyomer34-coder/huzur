/* npm test: takvim, oyun kilidi, vakit hesabı ve bildirim planı */
import '../data.js';import '../core.js';import {nextFor} from '../sunucu/plan.js';
const HZ=globalThis.HZ;let kotu=0;const ok=(ad,b)=>{console.log(b?'geçti ':'KALDI ',ad);if(!b)kotu++};
for(const r of HZ.selfTest())ok(r.g+': '+r.ad,r.ok);
// Yayımlanmış vakitlerle karşılaştırma (en çok 1 dakika fark)
for(const l of ['2026-12-22 İstanbul 06:47 08:19 13:07 15:26 17:46 19:13','2026-12-04 Ankara 06:17 07:47 12:44 15:09 17:31 18:55','2026-12-21 İzmir 06:49 08:17 13:14 15:40 18:00 19:23','2026-12-04 Trabzon 05:51 07:22 12:16 14:39 17:00 18:26']){
  const[k,c,...t]=l.split(' '),C=HZ.city(c),o=HZ.times(HZ.num(k),C.lat,C.lon);ok(`Vakit: ${c} ${k}`,HZ.V.every((v,i)=>Math.abs(o[v]-(+t[i].slice(0,2)*60+ +t[i].slice(3)))<=1))}
const p={t:'İstanbul',lat:41.0082,lon:28.9784,z:'Europe/Istanbul',m:'tr',adj:[0,0,0,0,0,0],v:HZ.P,once:0,etk:true},at=(k,m)=>HZ.num(k)*864e5+(m-180)*6e4;
let x=nextFor(p,at('2026-12-23',19*60+20));ok('Bildirim: yatsıdan sonra yarının sabahı',x.q==='sabah'&&x.k==='2026-12-24');
x=nextFor(p,at('2026-12-25',12*60));ok('Bildirim: cuma öğlesi',x.t==='Cuma vakti girdi');
x=nextFor(p,at('2027-01-04',9*60));ok('Bildirim: Miraç Kandili duyurusu',x.e&&x.t==='Miraç Kandili');
x=nextFor({...p,once:15},at('2026-12-23',12*60));ok('Bildirim: 15 dakika önce hatırlatma',x.on===1&&x.at===at('2026-12-23',HZ.times(HZ.num('2026-12-23'),p.lat,p.lon).ogle-15));
let n=0,t=at('2027-01-01',0),e=at('2028-01-01',0),pr=0;for(;;){const y=nextFor(p,t);if(y.at>=e)break;if(y.at<=pr)throw Error('sıra');pr=t=y.at;n++}
ok(`Bildirim: 2027 boyunca ${n} bildirim, eksik ya da yineleme yok`,n===365*5+HZ.special.length+6);
// Yurt dışı: saat dilimi, yaz saati ve yöntem
import('../hadis.js').then(()=>{
const b={...p,t:'Berlin',lat:52.52,lon:13.4,z:'Europe/Berlin',etk:false};x=nextFor(b,Date.UTC(2027,6,1,9));ok('Yurt dışı: Berlin öğlesi yerel saatle 13.15',HZ.hm(HZ.clock(x.at,b.z).min)==='13:15');
let q=0,u=Date.UTC(2027,2,27),z2=0;while(u<Date.UTC(2027,2,30)){const y=nextFor(b,u);if(y.at<=u)z2++;u=y.at;q++}ok('Yurt dışı: yaz saatine geçişte vakit atlanmaz',q>=15&&!z2);
const s=new Set;let y=0;for(let n=HZ.dn(2027,1,1);n<HZ.dn(2028,1,1);n++){const h=HZ.hadis(n);if(s.has(h.t))y++;s.add(h.t)}ok('Hadis: 2027’nin her gününde ayrı hadis',!y&&s.size===365);
const D=k=>HZ.num(k);ok('Profil: yaş doğum gününde artar',HZ.yas('2012-06-15',D('2027-06-14'))===14&&HZ.yas('2012-06-15',D('2027-06-15'))===15);
ok('Profil: geçersiz ve gelecek tarih reddedilir',HZ.yas('2012-02-31',D('2027-01-01'))===null&&HZ.yas('2030-01-01',D('2027-01-01'))===null&&HZ.yas('2012--',D('2027-01-01'))===null);
ok('Profil: 29 Şubat doğumlu artık olmayan yılda 28 Şubat’ta kutlanır',HZ.dogumGunu('2012-02-29',D('2027-02-28'))&&!HZ.dogumGunu('2012-02-29',D('2028-02-28'))&&HZ.dogumGunu('2012-02-29',D('2028-02-29')));
ok('Profil: ad eki',['Ömer','Ayşe','Murat','Uğur','Gül','Ali'].map(HZ.tamla).join()==='Ömer’in,Ayşe’nin,Murat’ın,Uğur’un,Gül’ün,Ali’nin');
console.log(kotu?kotu+' test kaldı':'Hepsi geçti');process.exit(kotu?1:0)});
