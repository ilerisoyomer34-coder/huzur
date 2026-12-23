/* HUZUR oyun motoru: 360×560 mantıksal tuval, giriş, ses, çizim yardımcıları */
{
const W=360,H=560,TAU=Math.PI*2;
HZ.G={};                    // oyun tanımları: HZ.G[no] = (s) => ({u,d,down,move,up,key})
let c;                      // etkin 2B bağlam
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, hyp=Math.hypot;
const K={W,H,TAU,clamp,lerp,hyp,
 say(t,x,y,f){c.font='800 20px Figtree,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width/2;x=clamp(x,w+12,W-w-12);c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#123f39';c.strokeText(t,x,y);c.fillStyle=f;c.fillText(t,x,y)},
 circ(x,y,r,f){c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fillStyle=f;c.fill()},
 ell(x,y,a,b,f,r=0){c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,TAU);c.fillStyle=f;c.fill()},
 poly(p,f){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fillStyle=f;c.fill()},
 rr(x,y,w,h,r,f){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()},
 rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)},
 line(x,y,a,b,w,f,cap='round'){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=w;c.strokeStyle=f;c.lineCap=cap;c.stroke()},
 path(p,w,f){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.lineWidth=w;c.strokeStyle=f;c.lineCap=c.lineJoin='round';c.stroke()},
 ring(x,y,r,w,f){c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.lineWidth=w;c.strokeStyle=f;c.stroke()},
 txt(t,x,y,sz,f,al='center',wt=700){c.font=`${wt} ${sz}px Figtree,system-ui,sans-serif`;c.textAlign=al;c.textBaseline='middle';c.fillStyle=f;c.fillText(t,x,y)},
 pill(t,x,y,bg='#fffdf6',fg='#123f39',sz=15){c.font=`700 ${sz}px Figtree,system-ui,sans-serif`;const w=c.measureText(t).width+24;K.rr(x-w/2,y-15,w,30,15,bg);K.txt(t,x,y+1,sz,fg)},
 at(x,y,f,rot=0,sc=1){c.save();c.translate(x,y);if(rot)c.rotate(rot);if(sc!==1)c.scale(sc,sc);f();c.restore()}
};
HZ.K=K;
const{circ,ell,poly,rr,rect,line,path,ring,at}=K;

/* ---- Renk paletleri: yıl sahnesi ---- */
const PAL={
 ada:{a:'#8fd6d8',b:'#e3f3e4',far:'#7fbfb4',mid:'#3f9c86',near:'#1f7a5c',ground:'#e8cf95',sea:'#2f9ab0'},
 vadi:{a:'#a9d8e6',b:'#f3efd2',far:'#9cc6a5',mid:'#5da06d',near:'#2f7a4f',ground:'#8fc07a',sea:'#4aa3b5'},
 'gökyüzü':{a:'#7fb6e8',b:'#f6e6e0',far:'#c9dcf2',mid:'#e9eefb',near:'#ffffff',ground:'#dfe9f7',sea:'#7fb6e8'},
 sahil:{a:'#79c9e0',b:'#fbe7c4',far:'#5fb3c4',mid:'#e9c27d',near:'#d79a4e',ground:'#f0d7a0',sea:'#2a93b0'},
 gece:{a:'#0d2f35',b:'#1d5a52',far:'#1f5147',mid:'#17463d',near:'#103630',ground:'#1f5a4c',sea:'#123f49'}};
HZ.PAL=PAL;
const grad=(a,b,y=H)=>{const g=c.createLinearGradient(0,0,0,y);g.addColorStop(0,a);g.addColorStop(1,b);return g};
K.grad=grad;
K.stars=(n=26,t=0)=>{for(let i=0;i<n;i++){const x=(i*97.3)%W,y=(i*61.7)%300,a=.5+.5*Math.sin(t*1.4+i);c.globalAlpha=.35+.55*a;circ(x,y,i%5?1.1:2,'#f8e6b6')}c.globalAlpha=1};
K.moon=(x,y,r,f='#f0cb7b',bg='#174c46')=>{c.beginPath();c.arc(x,y,r,-.5,3.6);c.arc(x-r*.36,y-r*.36,r*.93,3.25,-.15,true);c.closePath();c.fillStyle=f;c.fill()};
K.cloud=(x,y,s,f='#ffffffcc')=>{ell(x,y,s,s*.38,f);circ(x-s*.35,y-s*.2,s*.36,f);circ(x+s*.2,y-s*.32,s*.45,f)};
K.hills=(y,f,off,amp,len)=>{c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=12)c.lineTo(x,y+Math.sin((x+off)/len)*amp+Math.sin((x+off)/len*.47+2)*amp*.7);c.lineTo(W,H);c.closePath();c.fillStyle=f;c.fill()};
/* Yan görünüş manzarası */
K.scene=(p,sc,t=0,off=0,base=430)=>{
  rect(0,0,W,H,grad(p.a,p.b,base));
  if(p===PAL.gece){K.stars(34,t);K.moon(292,84,30)}else{circ(286,86,30,'#fff3c9');K.cloud((60-off*.05)%440+(((60-off*.05)%440)<-60?440:0),120,34);K.cloud(((250-off*.08)%460+460)%460-50,180,26,'#ffffff99')}
  if(sc==='ada'||sc==='sahil'){rect(0,base-70,W,H,p.sea);K.hills(base-74,p.far,off*.15,10,70);rect(0,base-52,W,H,p.sea);for(let i=0;i<6;i++)line(((i*83-off*.3)%420+420)%420-40,base-34+i*7,((i*83-off*.3)%420+420)%420-12,base-34+i*7,2,'#ffffff55')}
  else if(sc==='gökyüzü'){for(let i=0;i<7;i++)K.cloud(((i*77-off*.2)%480+480)%480-60,base-40+(i%3)*22,60,i%2?p.far:p.mid)}
  else{K.hills(base-90,p.far,off*.12,26,64);K.hills(base-40,p.mid,off*.25+80,20,52)}
};
/* ---- Nesneler (s ≈ yarıçap) ---- */
const star5=(s,f)=>{const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?s*.48:s;p.push([Math.cos(a)*r,Math.sin(a)*r])}poly(p,f)};
const flower=(s,f,n=6,m='#f3c64f')=>{for(let i=0;i<n;i++){const a=i*TAU/n;ell(Math.cos(a)*s*.55,Math.sin(a)*s*.55,s*.44,s*.3,f,a)}circ(0,0,s*.3,m)};
const lantern=(s,f)=>{ring(0,-s*.95,s*.2,s*.12,'#7a5320');rr(-s*.4,-s*.8,s*.8,s*.22,s*.08,'#7a5320');c.beginPath();c.moveTo(-s*.42,-s*.58);c.quadraticCurveTo(-s*.95,0,-s*.42,s*.6);c.lineTo(s*.42,s*.6);c.quadraticCurveTo(s*.95,0,s*.42,-s*.58);c.closePath();c.fillStyle=f;c.fill();ell(0,.05*s,s*.26,s*.4,'#fff3c4');line(-s*.3,-s*.5,-s*.3,s*.5,s*.07,'#7a532088');line(s*.3,-s*.5,s*.3,s*.5,s*.07,'#7a532088');rr(-s*.45,s*.56,s*.9,s*.2,s*.08,'#7a5320')};
const candy=(s,f)=>{poly([[-s*1.05,-s*.45],[-s*.4,0],[-s*1.05,s*.45]],f);poly([[s*1.05,-s*.45],[s*.4,0],[s*1.05,s*.45]],f);circ(0,0,s*.6,f);c.lineWidth=s*.13;c.strokeStyle='#ffffffaa';c.beginPath();c.arc(0,0,s*.36,.4,3);c.stroke()};
const leaf=(x,y,a,b,r)=>ell(x,y,a,b,'#3b9a55',r);
const SP={
 yıldız:s=>star5(s,'#f3c64f'),fener:(s,f='#e0573e')=>lantern(s,f),şeker:(s,f='#d9507a')=>candy(s,f),çiçek:(s,f='#e56b8c')=>flower(s,f),
 elma:s=>{circ(-s*.3,.05*s,s*.62,'#d8432f');circ(s*.3,.05*s,s*.62,'#d8432f');circ(0,s*.2,s*.62,'#d8432f');line(0,-s*.4,s*.1,-s*.85,s*.14,'#6b4226');leaf(s*.4,-s*.75,s*.34,s*.17,-.5);ell(-s*.45,-s*.15,s*.12,s*.22,'#ffffff77',.5)},
 armut:s=>{circ(0,s*.3,s*.66,'#b8c93d');ell(0,-s*.3,s*.4,s*.55,'#b8c93d');line(0,-s*.75,s*.12,-s*1.05,s*.13,'#6b4226');leaf(s*.4,-s*.9,s*.3,s*.15,-.4)},
 portakal:s=>{circ(0,0,s*.8,'#f0922b');leaf(s*.25,-s*.8,s*.36,s*.17,-.4);circ(-s*.25,-s*.25,s*.15,'#ffffff66')},
 üzüm:s=>{for(const[x,y]of[[-.5,-.3],[0,-.35],[.5,-.3],[-.25,.1],[.25,.1],[0,.5]])circ(x*s,y*s,s*.33,'#7a4fa3');line(0,-s*.6,0,-s*.95,s*.12,'#6b4226');leaf(s*.32,-s*.8,s*.34,s*.2,-.2)},
 kiraz:s=>{path([[-s*.4,s*.2],[s*.1,-s*.8],[s*.45,s*.3]],s*.1,'#3b7a3f');circ(-s*.42,s*.35,s*.4,'#b3203a');circ(s*.45,s*.42,s*.4,'#c92b47');leaf(s*.4,-s*.75,s*.34,s*.17,.2)},
 muz:s=>{c.beginPath();c.moveTo(-s*.8,-s*.5);c.quadraticCurveTo(-s*.5,s*.9,s*.85,s*.35);c.quadraticCurveTo(-s*.05,s*.3,-s*.5,-s*.6);c.closePath();c.fillStyle='#f2cf3f';c.fill();rr(-s*.85,-s*.72,s*.36,s*.22,s*.05,'#7a5a25')},
 yakıt:s=>{rr(-s*.5,-s*.75,s,s*1.5,s*.4,'#2aa38f');rr(-s*.5,-s*.2,s,s*.45,0,'#fff3c9');poly([[0.1*s,-s*.18],[-s*.25,s*.08],[0,s*.08],[-s*.1,s*.24],[s*.25,-s*.03],[0,-s*.03]],'#e0573e')},
 inci:s=>{circ(0,0,s*.75,'#f7efe6');circ(-s*.2,-s*.25,s*.22,'#fff')},
 taş:s=>{poly([[-s,s*.6],[-s*.75,-s*.25],[-s*.1,-s*.75],[s*.65,-s*.4],[s,s*.6]],'#7d8580');poly([[-s*.1,-s*.75],[s*.65,-s*.4],[s*.2,-s*.05],[-s*.4,-s*.15]],'#a3aba4')},
 kütük:s=>{rr(-s,-s*.5,s*1.7,s,s*.45,'#8a5a33');circ(s*.62,0,s*.5,'#d9b07c');ring(s*.62,0,s*.28,s*.08,'#a87a48')},
 kasa:s=>{rr(-s*.8,-s*.8,s*1.6,s*1.6,s*.15,'#c08848');path([[-s*.62,-s*.62],[s*.62,s*.62]],s*.16,'#9a6a32');path([[s*.62,-s*.62],[-s*.62,s*.62]],s*.16,'#9a6a32');c.strokeStyle='#9a6a32';c.lineWidth=s*.16;c.strokeRect(-s*.7,-s*.7,s*1.4,s*1.4)},
 çam:s=>{rect(-s*.13,s*.5,s*.26,s*.5,'#6b4a2b');poly([[0,-s*1.3],[s*.55,-s*.35],[-s*.55,-s*.35]],'#2c7a57');poly([[0,-s*.85],[s*.72,s*.15],[-s*.72,s*.15]],'#24694a');poly([[0,-s*.35],[s*.85,s*.62],[-s*.85,s*.62]],'#1d5a3f')},
 palmiye:s=>{path([[0,s],[s*.1,0],[-s*.05,-s*.6]],s*.2,'#96683a');for(const a of[-2.7,-2,-1.2,-.4,.2])ell(Math.cos(a)*s*.5-s*.05,-s*.6+Math.sin(a)*s*.3,s*.55,s*.17,'#2f8a5a',a)},
 ağaç:s=>{rect(-s*.14,s*.2,s*.28,s*.8,'#7a5230');circ(0,-s*.2,s*.72,'#2f8a5a');circ(-s*.45,s*.05,s*.42,'#2f8a5a');circ(s*.45,s*.05,s*.42,'#267a4e')},
 hediye:s=>{rr(-s*.75,-s*.5,s*1.5,s*1.2,s*.1,'#d9507a');rect(-s*.14,-s*.5,s*.28,s*1.2,'#f6dd9b');rr(-s*.85,-s*.65,s*1.7,s*.35,s*.08,'#c23d66');ell(-s*.3,-s*.8,s*.3,s*.16,'#f6dd9b',.4);ell(s*.3,-s*.8,s*.3,s*.16,'#f6dd9b',-.4)},
 anahtar:s=>{ring(-s*.45,0,s*.36,s*.2,'#e9b43c');line(-s*.1,0,s*.8,0,s*.2,'#e9b43c');line(s*.5,0,s*.5,s*.35,s*.18,'#e9b43c');line(s*.75,0,s*.75,s*.3,s*.18,'#e9b43c')},
 sandık:s=>{rr(-s*.9,-s*.2,s*1.8,s*.95,s*.1,'#9a6232');rr(-s*.9,-s*.75,s*1.8,s*.6,s*.25,'#b87a42');rect(-s*.9,-s*.22,s*1.8,s*.14,'#e9b43c');rr(-s*.18,-s*.32,s*.36,s*.42,s*.06,'#e9b43c')},
 harita:s=>{rr(-s*.75,-s*.6,s*1.5,s*1.2,s*.1,'#f1dcae');path([[-s*.5,s*.3],[-s*.1,-s*.1],[s*.2,s*.15],[s*.45,-s*.3]],s*.1,'#c2553d')},
 meteor:s=>{circ(0,0,s*.8,'#8c5a45');circ(-s*.25,-s*.2,s*.2,'#6e4334');circ(s*.3,s*.2,s*.16,'#6e4334')},
 kristal:s=>{poly([[0,-s],[s*.55,-s*.2],[0,s],[-s*.55,-s*.2]],'#4fc4b7');poly([[0,-s],[s*.55,-s*.2],[0,-s*.05]],'#9ae6db')},
 top:s=>{circ(0,0,s,'#fff');circ(0,0,s*.34,'#23302d');for(let i=0;i<5;i++){const a=i*TAU/5-1.57;circ(Math.cos(a)*s*.86,Math.sin(a)*s*.86,s*.2,'#23302d')}},
 basket:s=>{circ(0,0,s,'#e0762c');c.strokeStyle='#5a2c12';c.lineWidth=s*.1;c.beginPath();c.arc(0,0,s*.96,0,TAU);c.moveTo(-s,0);c.lineTo(s,0);c.moveTo(0,-s);c.lineTo(0,s);c.stroke()},
 balon:(s,f='#d8432f')=>{ell(0,0,s*.82,s,f);poly([[0,s*.92],[s*.16,s*1.2],[-s*.16,s*1.2]],f);path([[0,s*1.2],[s*.1,s*1.6],[-s*.05,s*2]],1.4,'#ffffffaa');ell(-s*.3,-s*.35,s*.14,s*.26,'#ffffff77',.4)},
 hilal:s=>K.moon(0,0,s*.9),bulut:s=>K.cloud(0,0,s),
 bayrak:(s,f='#d8432f')=>{line(0,s,0,-s,s*.14,'#4b4038');poly([[0,-s],[s*.95,-s*.65],[0,-s*.25]],f)}
};
HZ.SP=SP;
K.spr=(n,x,y,s,f,rot=0)=>at(x,y,()=>SP[n](s,f),rot);
K.car=(x,y,s,f,rot=0,img)=>at(x,y,()=>{ell(0,s*.08,s*.68,s*1.12,'#00000033');rr(-s*.72,-s*.72,s*.22,s*.42,3,'#20262a');rr(s*.5,-s*.72,s*.22,s*.42,3,'#20262a');rr(-s*.72,s*.35,s*.22,s*.42,3,'#20262a');rr(s*.5,s*.35,s*.22,s*.42,3,'#20262a');rr(-s*.58,-s,s*1.16,s*2,s*.38,f);rr(-s*.42,-s*.45,s*.84,s*.4,s*.12,'#d6eef2');rr(-s*.4,s*.35,s*.8,s*.26,s*.1,'#20404a');rect(-s*.08,-s,s*.16,s*.5,'#ffffff88');rr(-s*.5,-s*.97,s*.22,s*.12,2,'#fff3c4');rr(s*.28,-s*.97,s*.22,s*.12,2,'#fff3c4');if(img)c.drawImage(img,-s*.42,-s*.32,s*.84,s*.84)},rot);
K.plane=(x,y,s,f,rot,img)=>at(x,y,()=>{ell(-s*.1,-s*.05,s*1.25,s*.42,f);poly([[-s*1.2,0],[-s*1.6,-s*.75],[-s*1.1,-s*.7],[-s*.75,-s*.1]],f);if(img)c.drawImage(img,-s*.35,-s*.98,s*.95,s*.95);poly([[-s*.1,s*.05],[-s*.75,s*.6],[-s*.35,s*.6],[s*.4,s*.08]],'#f6dd9b');circ(s*1.15,-s*.05,s*.14,'#7a5320');ell(s*1.25,-s*.05,s*.07,s*.5*Math.abs(Math.sin(performance.now()/40))+2,'#fff8')},rot);
/* Koşan karakter: ayak hizası y */
K.hero=(img,x,y,s,ph=0,col='#1f7a5c',o={})=>at(x,y,()=>{const a=Math.sin(ph)*.7;if(!o.air)ell(0,0,s*.5,s*.12,'#00000030');
  if(o.duck){c.translate(0,s*.15);c.scale(1.05,.62)}
  const L=(dx,r)=>at(dx,-s*.45,()=>{rr(-s*.09,0,s*.18,s*.42,s*.08,'#2f4858');rr(-s*.09,s*.33,s*.3,s*.13,s*.06,'#e9b949')},r);
  L(-s*.12,o.air?.5:a);L(s*.12,o.air?-.7:-a);at(-s*.22,-s*.85,()=>rr(-s*.07,0,s*.14,s*.36,s*.07,col),o.air?2.4:-a);rr(-s*.26,-s*.95,s*.52,s*.56,s*.18,col);c.drawImage(img,-s*.52,-s*1.78,s*1.04,s*1.04);at(s*.22,-s*.85,()=>rr(-s*.07,0,s*.14,s*.36,s*.07,col),o.air?-2.4:a)},o.rot||0);

/* ---- Ses ---- */
let ac=null;HZ.sound=true;
HZ.beep=(f=660,d=.08,ty='sine',v=.08,to)=>{if(!HZ.sound)return;try{ac=ac||new(globalThis.AudioContext||globalThis.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}};
const FX={al:()=>{HZ.beep(740,.09,'triangle',.1,1180)},hata:()=>HZ.beep(220,.22,'sawtooth',.05,90),zıp:()=>HZ.beep(330,.14,'sine',.09,620),tık:()=>HZ.beep(520,.05,'triangle',.07),kazan:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>HZ.beep(f,.2,'triangle',.09),i*110))};

/* ---- Turu çalıştır ---- */
const mix=(a,b,k)=>{const f=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=f(a),y=f(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};
/* Hava örtüsü */
const hava=(k,t)=>{if(k==='kar')for(let i=0;i<34;i++)circ(HZ.mod(i*71+Math.sin(t*.7+i)*22,W),HZ.mod(i*53+t*(34+i%5*9),H),1.400+i%3,'#ffffffcc');else if(k==='yagmur')for(let i=0;i<30;i++){const x=HZ.mod(i*67-t*90,W+30),y=HZ.mod(i*97+t*(420+i%4*60),H+30)-20;line(x,y,x-3,y+13,1.300,'#e6f3f877')}else if(k==='ruzgar')for(let i=0;i<12;i++)ell(HZ.mod(i*97+t*(46+i%4*14),W+40)-20,HZ.mod(i*131+t*22+Math.sin(t*1.300+i)*26,H),5,2.600,['#d98746cc','#c95f3acc','#e9b43ccc'][i%3],t*2+i);else if(k==='bahar')for(let i=0;i<16;i++)ell(HZ.mod(i*83+Math.sin(t+i)*24,W),HZ.mod(i*61+t*(26+i%4*8),H),4,2.600,['#f7c6d8cc','#ffffffcc','#f6dd9bcc'][i%3],t+i);else if(k==='sis')for(let i=0;i<3;i++)K.cloud(HZ.mod(i*190+t*9,W+260)-130,150+i*130,120,'#ffffff2e')};
HZ.play=(cv,o)=>{ // o: no, seed, skin, gun, scene, char, onHud, onEnd
  c=cv.getContext('2d');const img=HZ.charImg(o.char);
  const rnd=HZ.rng(o.seed);
  const s={hava:o.hava||null,kural:o.kural||'yok',r:rnd,ri:(a,b)=>a+Math.floor(rnd()*(b-a+1)),pick:a=>a[Math.floor(rnd()*a.length)],shuf:a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},
    sc:0,lives:0,T:0,t:0,no:o.no,skin:o.skin,gun:o.gun||0,scene:o.scene||'ada',p:PAL[/^(gece|hilal|fener|yildiz)$/.test(o.skin||'')||o.hava==='gece'?'gece':o.scene]||PAL.ada,img,col:HZ.shirt[o.char],over:false,fx:FX,parts:[],msg:null,goal:null,
    say(t,x=W/2,y=200,col='#fffdf6'){s.parts.push({t,x,y,vy:-34,l:1.1,col})},
    burst(x,y,f='#f3c64f',n=10){for(let i=0;i<n;i++){const a=i*TAU/n;s.parts.push({x,y,vx:Math.cos(a)*90,vy:Math.sin(a)*90,l:.5,f})}},
    hit(x,y){s.lives--;s.shake=.3;FX.hata();s.burst(x,y,'#e0573e');if(s.lives<=0)s.end('Bu tur burada bitti.')},
    end(m,st){if(s.over)return;s.over=true;const g=s.goal||[1,2,3],k=st??(s.sc>=g[2]?3:s.sc>=g[1]?2:s.sc>=g[0]?1:0);if(k)FX.kazan();s.endT=.9;s.res={sc:Math.round(s.sc),st:k,m,u:s.unit||'puan'}}};
  if(o.hava==='gunbatimi')s.p={...s.p,a:'#5a5a9a',b:'#f6b27a',far:'#8a6a86',mid:mix(s.p.mid,'#6a4a5a',.35),near:mix(s.p.near,'#4a3a4a',.35)};if(o.hava==='yagmur')s.p={...s.p,a:'#6f8d99',b:'#c3d2d0',far:'#83a099'};if(o.hava==='sis')s.p={...s.p,a:'#c9d8d6',b:'#eef0e6',far:'#c4d2cb'};if(o.hava==='kar')s.p={...s.p,a:'#9fc0d2',b:'#eef4f5',far:'#cfdfe4',mid:mix(s.p.mid,'#e6eef0',.45),near:mix(s.p.near,'#dfeaec',.4)};
  c.save();const g=HZ.G[o.no](s,K);c.restore();if(s.kural==='kalkan'&&s.lives)s.lives++;let onc=0;
  let raf=0,last=0,dead=false,paused=false,hud='';
  const pt=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)/b.width*W,(e.clientY-b.top)/b.height*H]};
  const ptr=new Map;
  const dn=e=>{e.preventDefault();if(paused||s.over)return;try{cv.setPointerCapture(e.pointerId)}catch{}const p=pt(e);ptr.set(e.pointerId,{x0:p[0],y0:p[1],x:p[0],y:p[1],sw:false});c.save();g.down?.(p[0],p[1],e.pointerId);c.restore()};
  const mv=e=>{const q=ptr.get(e.pointerId);if(!q||paused||s.over)return;const p=pt(e);q.x=p[0];q.y=p[1];g.move?.(p[0],p[1],e.pointerId);
    if(g.swipe&&!q.sw){const dx=q.x-q.x0,dy=q.y-q.y0;if(hyp(dx,dy)>26){q.sw=true;g.swipe(Math.abs(dx)>Math.abs(dy)?(dx>0?'sağ':'sol'):(dy>0?'aşağı':'yukarı'))}}};
  const up=e=>{const q=ptr.get(e.pointerId);if(!q)return;ptr.delete(e.pointerId);if(paused||s.over)return;g.up?.(q.x,q.y,e.pointerId);if(g.tap&&!q.sw&&hyp(q.x-q.x0,q.y-q.y0)<14)g.tap(q.x,q.y)};
  const KM={ArrowLeft:'sol',ArrowRight:'sağ',ArrowUp:'yukarı',ArrowDown:'aşağı',' ':'boşluk',Enter:'tamam'};
  const kd=e=>{const k=KM[e.key];if(!k||paused||s.over||e.target.closest?.('button,input,select'))return;e.preventDefault();if(e.repeat&&!g.rep)return;g.key?.(k,true);if(!g.key){if(g.swipe&&k!=='boşluk')g.swipe(k);else if(g.tap)g.tap(W/2,H/2)}};
  const ku=e=>{const k=KM[e.key];if(k&&!paused&&!s.over)g.key?.(k,false)};
  cv.addEventListener('pointerdown',dn);cv.addEventListener('pointermove',mv);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);addEventListener('keydown',kd);addEventListener('keyup',ku);
  const step=dt=>{if(s.kural==='hizli')dt*=1.1;if(s.kural==='sakin')dt*=.9;
    if(s.over){s.endT-=dt;if(s.endT<=0){stop();o.onEnd(s.res);return}}
    else{s.t+=dt;if(s.T&&s.t>=s.T){g.timeUp?g.timeUp():s.end('Süre doldu.')}else{g.u?.(dt);const f=s.sc-onc;if(f>0&&f<30&&!s.over){if(s.kural==='altin'&&s.t>30&&s.t<60&&o.no!==10)s.sc+=f;else if(s.kural==='hizli'&&o.no!==10&&o.no!==8)s.sc+=f*.15}onc=s.sc}}
    if(s.shake>0)s.shake-=dt;for(const p of s.parts){p.x+=(p.vx||0)*dt;p.y+=(p.vy||0)*dt;p.l-=dt}s.parts=s.parts.filter(p=>p.l>0);
  };
  const draw=()=>{
    const b=cv.getBoundingClientRect(),dpr=Math.min(2.5,devicePixelRatio||1),w=Math.max(1,Math.round(b.width*dpr)),h=Math.max(1,Math.round(b.height*dpr));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    c.setTransform(w/W,0,0,h/H,0,0);if(s.shake>0)c.translate(Math.sin(s.shake*90)*4,0);
    c.save();g.d();c.restore();if(s.hava&&s.hava!=='gunbatimi')hava(s.hava,s.t);if(s.kural==='altin'&&s.t>30&&s.t<60&&!s.over){c.lineWidth=5;c.strokeStyle='#f0cb7b'+(Math.floor(s.t*3)%2?'ff':'99');c.strokeRect(3,3,W-6,H-6)}
    for(const p of s.parts){c.globalAlpha=Math.min(1,p.l*2);p.t?K.say(p.t,p.x,p.y,p.col):circ(p.x,p.y,4,p.f)}c.globalAlpha=1;
    const h2=[s.lives,Math.round(s.sc),s.T?Math.max(0,Math.ceil(s.T-s.t)):-1,s.info||''].join('|');if(h2!==hud){hud=h2;o.onHud?.({lives:s.lives,sc:Math.round(s.sc),left:s.T?Math.max(0,Math.ceil(s.T-s.t)):null,info:s.info||''})}
  };
  const loop=t=>{if(dead)return;raf=requestAnimationFrame(loop);const dt=Math.min(.034,(t-last)/1000||0);last=t;if(!paused)step(dt);if(!dead)draw()};
  const stop=()=>{dead=true;cancelAnimationFrame(raf);cv.removeEventListener('pointerdown',dn);cv.removeEventListener('pointermove',mv);cv.removeEventListener('pointerup',up);cv.removeEventListener('pointercancel',up);removeEventListener('keydown',kd);removeEventListener('keyup',ku)};
  if(!o.manual)raf=requestAnimationFrame(loop);
  return{stop,pause(v=!paused){paused=v;return paused},step,draw,s,g};
};
HZ.ctx=()=>c;HZ.useCtx=x=>{c=x};
}
