/* HUZUR service worker: çevrimdışı çalışma ve bildirimler */
const V='huzur-7',CORE=['./','style.css','data.js','core.js','pusula.js','hadis.js','ayar.js','art.js','engine.js','games1.js','games2.js','games3.js','games4.js','ilceler.json','dunya.json','push.js','app.js','manifest.webmanifest','resim/kandil.jpg','resim/cami.jpg','resim/hilal.jpg','resim/kabe.jpg','icons/192.png','icons/180.png'];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='yazi').map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open('yazi').then(async c=>{const h=await c.match(q);if(h)return h;const r=await fetch(q);if(r.ok||r.type==='opaque')c.put(q,r.clone());return r}));return}
  if(u.origin!==location.origin||/\/(api|takvim)\//.test(u.pathname))return;
  // Önce ağ (güncel sürüm), olmazsa kayıtlı kopya
  e.respondWith((async()=>{const c=await caches.open(V),k=q.mode==='navigate'?'./':q;try{const r=await Promise.race([fetch(q.mode==='navigate'?new Request(q.url,{cache:'no-cache',credentials:'same-origin'}):new Request(q,{cache:'no-cache'})),new Promise((_,n)=>setTimeout(n,3500))]);if(r.ok)c.put(k,r.clone());return r}catch{return await c.match(k,{ignoreSearch:true})||fetch(q)}})())});
addEventListener('push',e=>{let m={};try{m=e.data.json()}catch{}
  const o={body:m.b||'Vakit bilgisini görmek için dokun',icon:'icons/192.png',badge:'icons/badge.png',tag:m.g||'vakit',renotify:true,lang:'tr',data:{q:m.q||null,k:m.k||null},timestamp:Date.now()};
  if(m.q)o.actions=[{action:'kildim',title:'Kıldım'}];
  e.waitUntil(registration.showNotification(m.t||'Huzur',o))});
addEventListener('notificationclick',e=>{e.notification.close();const d=e.notification.data||{},h=e.action==='kildim'&&d.q&&d.k?`isaret-${d.q}-${d.k}`:'bugun';
  e.waitUntil((async()=>{const w=(await clients.matchAll({type:'window',includeUncontrolled:true}))[0];if(w){w.postMessage({ac:h});return w.focus()}return clients.openWindow('./#'+h)})())});
