/* 81 il için abone olunabilir vakit takvimleri üretir: npm run takvim [başlangıç] [bitiş] */
import fs from 'fs';import '../core.js';
const HZ=globalThis.HZ,A=HZ.num(process.argv[2]||HZ.clock().k),B=HZ.num(process.argv[3]||'2027-12-31');
fs.rmSync('takvim',{recursive:true,force:true});fs.mkdirSync('takvim');
const z=(n,m)=>new Date(n*864e5+(m-HZ.TZ*60)*6e4).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',st=z(A,0),g=n=>HZ.key(n).replace(/-/g,'');
const bas=ad=>['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//HUZUR//Vakitler//TR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:'+ad,'X-WR-TIMEZONE:Europe/Istanbul','REFRESH-INTERVAL;VALUE=DURATION:P7D','X-PUBLISHED-TTL:P7D'];
const alarm=(t,d)=>['BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:'+t,'DESCRIPTION:'+d,'END:VALARM'];
for(const c of HZ.cities)for(const on of[0,15]){const L=bas(`Huzur ${c.t}`);
  for(let n=A;n<=B;n++){const t=HZ.times(n,c.lat,c.lon);for(const p of HZ.P){const ad=(p==='ogle'&&HZ.dow(n)===4?'Cuma':HZ.PN[p])+' vakti';L.push('BEGIN:VEVENT',`UID:${g(n)}-${p}-${HZ.slug(c.t)}@huzur`,'DTSTAMP:'+st,'DTSTART:'+z(n,t[HZ.PV[p]]),'DURATION:PT5M','SUMMARY:'+ad,'TRANSP:TRANSPARENT',...alarm('PT0M',ad),...(on?alarm('-PT15M',ad+' 15 dakika sonra'):[]),'END:VEVENT')}}
  L.push('END:VCALENDAR','');fs.writeFileSync(`takvim/${HZ.slug(c.t)}${on?'-15':''}.ics`,L.join('\r\n'))}
const L=bas('Huzur özel günler');for(const s of HZ.special){const n=HZ.num(s.k);L.push('BEGIN:VEVENT',`UID:${s.id}@huzur`,'DTSTAMP:'+st,`DTSTART;VALUE=DATE:${g(n)}`,`DTEND;VALUE=DATE:${g(n+1)}`,'SUMMARY:'+s.ad,'TRANSP:TRANSPARENT',...alarm('PT10H30M',s.ad),'END:VEVENT')}
L.push('END:VCALENDAR','');fs.writeFileSync('takvim/ozel-gunler.ics',L.join('\r\n'));
console.log(fs.readdirSync('takvim').length,'takvim,',HZ.key(A),'–',HZ.key(B));
