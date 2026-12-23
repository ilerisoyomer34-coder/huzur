/* HUZUR oyunları 1–15 */
{
const{G,K,PAL,SP}=HZ,{W,H,TAU,clamp,lerp,hyp,circ,ell,poly,rr,rect,line,path,ring,txt,pill,spr,grad,at}=K;

/* ==== Üç şeritli perspektif koşu: 01 Sonsuz Koşu, 18 Hızlı Matematik ==== */
const lanes=(s,mat)=>{
  const c=HZ.ctx(),HY=190,PY=470;let lane=1,x=1,jump=0,vj=0,v=mat?.36:.46,rows=[],next=.4,ph=0,inv=0,q=null,solved=0,dist=0;
  s.lives=3;s.T=120;s.goal=mat?[6,12,18]:[25,60,100];s.unit=mat?'doğru':'puan';
  const pj=z=>{const k=1/(1+z*3.2);return{k,y:HY+(PY-HY)*(k-.238)/.762}};
  const X=(l,k)=>W/2+(l-1)*108*k;
  const ask=()=>{const lv=Math.min(4,1+Math.floor(solved/4));let a,b,r,t;const o=s.ri(0,lv>1?2:1);
    if(o===2){a=s.ri(2,3+lv);b=s.ri(2,5+lv);r=a*b;t=`${a} × ${b}`}else if(o===1){a=s.ri(6,8+lv*8);b=s.ri(1,a-1);r=a-b;t=`${a} − ${b}`}else{a=s.ri(2,5+lv*7);b=s.ri(2,5+lv*7);r=a+b;t=`${a} + ${b}`}
    const w=new Set([r]);while(w.size<3){const e=r+s.pick([-3,-2,-1,1,2,3,10,-10]);if(e>=0)w.add(e)}
    q={t,r};rows.push({z:1.25,q,op:s.shuf([...w])})};
  const spawn=()=>{if(mat)return ask();
    const free=s.ri(0,2),cells=[0,1,2].map(i=>i===free?(s.r()<.75?'yıldız':null):s.r()<.62?(s.r()<.45?'alçak':'yüksek'):null);rows.push({z:1.25,cells})};
  return{_:()=>({lane,rows,jump,x}),swipe(d){if(d==='sol'&&lane){lane--;s.fx.tık()}if(d==='sağ'&&lane<2){lane++;s.fx.tık()}if(d==='yukarı'&&!mat&&jump===0){vj=4.3;jump=.01;s.fx.zıp()}},
   tap(px){if(mat){lane=px<W/3?0:px>W*2/3?2:1}else if(px<W*.3&&lane)lane--;else if(px>W*.7&&lane<2)lane++;else if(jump===0){vj=4.3;jump=.01;s.fx.zıp()}},
   u(dt){v=Math.min(mat?.52:.86,v+dt*(mat?.0015:.0035));x+=(lane-x)*Math.min(1,dt*14);ph+=dt*13;inv-=dt;dist+=dt*v;if(!mat)s.sc+=dt*.35;
     if(jump>0){vj-=11.5*dt;jump+=vj*dt;if(jump<=0)jump=0}
     next-=dt*v;if(next<=0){spawn();next=mat?1.3:.52}
     for(const r of rows){const o=r.z;r.z-=dt*v;if(o>.02&&r.z<=.02&&!r.done){r.done=1;const l=Math.round(x);
       if(mat){if(r.op[l]===r.q.r){s.sc++;solved++;s.fx.al();s.burst(X(l,1),PY-40);s.say('Doğru',W/2,250)}else{s.hit(X(l,1),PY-40);s.say(`${r.q.t} = ${r.q.r}`,W/2,250)}}
       else{const k=r.cells[l];if(k==='yıldız'){s.sc+=2;s.fx.al();s.burst(X(l,1),PY-50)}else if(k&&inv<=0&&!(k==='alçak'&&jump>.28)){s.hit(X(l,1),PY-30);inv=1.2}}}}
     rows=rows.filter(r=>r.z>-.12)},
   d(){const p=s.p;K.scene(p,s.scene,s.t,s.t*20,HY+60);rect(0,HY,W,H-HY,grad(p.near,p.mid,H));
     poly([[W/2-46,HY],[W/2+46,HY],[W/2+205,H],[W/2-205,H]],'#e9d6a8');
     for(let i=0;i<9;i++){const z=((i/7-dist*1)%1.28+1.28)%1.28,a=pj(z),b=pj(z+.05);if(i%2)continue;poly([[W/2-162*a.k,a.y],[W/2+162*a.k,a.y],[W/2+162*b.k,b.y],[W/2-162*b.k,b.y]],'#dfc88f')}
     for(const l of[-.5,.5])line(W/2+l*108*.238,HY,W/2+l*108*1.35,H,2.500,'#ffffff99');
     for(let i=0;i<8;i++){const z=((i/8*1.28-dist)%1.28+1.28)%1.28,a=pj(z);spr(s.scene==='ada'||s.scene==='sahil'?'palmiye':'çam',W/2+(i%2?1:-1)*220*a.k,a.y-26*a.k,34*a.k)}
     for(const r of[...rows].sort((a,b)=>b.z-a.z)){const a=pj(Math.max(r.z,-.1));if(r.z<-.02&&r.done)continue;
       if(r.op)r.op.forEach((o,i)=>{const X0=X(i,a.k),w=92*a.k,h=74*a.k;rr(X0-w/2,a.y-h,w,h,12*a.k,['#1f7a5c','#c8743a','#2f6fa3'][i]);rr(X0-w/2+5*a.k,a.y-h+5*a.k,w-10*a.k,h-10*a.k,9*a.k,'#fffdf6');txt(o,X0,a.y-h/2,34*a.k,'#123f39','center',800)});
       else r.cells.forEach((k,i)=>{if(!k)return;const X0=X(i,a.k);if(k==='yıldız')spr('yıldız',X0,a.y-34*a.k,20*a.k);else if(k==='alçak')spr('kütük',X0,a.y-15*a.k,32*a.k);else{spr('taş',X0,a.y-30*a.k,44*a.k)}})}
     if(inv<=0||Math.floor(s.t*12)%2)K.hero(s.img,X(x,1),PY-jump*78,52,ph,s.col,{air:jump>0});
     if(mat){const u=rows.find(r=>!r.done);if(u){rr(W/2-104,60,208,64,20,'#fffdf6');txt(u.q.t+' = ?',W/2,93,32,'#123f39','center',800)}}
     else if(s.t<5)pill('Kaydır: şerit değiştir · Yukarı: zıpla',W/2,120,'#fffdf6','#123f39',14)}}};
G[1]=s=>lanes(s,false);G[18]=s=>lanes(s,true);

/* ==== Yarış: 02 Turbo Yarış (3 kontrol kapısı), 30 Büyük Yarış (3 etap) ==== */
const race=(s,big)=>{
  const c=HZ.ctx(),L=big?4300:12600,PY=430,RW=150;let y=0,x=0,v=60,brake=false,tx=0,stage=0,tot=0,inv=0,ph=s.r()*9,wait=1.6,gates=[],done=0;const amp=[1,1.15,1.3];
  const bay=s.skin==='bayram',cv=y=>Math.sin(y/520+ph)*70+Math.sin(y/1130+ph*2)*46;
  const curv=y=>Math.abs(cv(y+160)-2*cv(y+60)+cv(y-40));
  s.unit=bay?'puan':'puan';s.lives=0;let items=[],riv=[];
  const cols=['#d8432f','#2f6fa3','#e9b43c','#8b5fb5'];
  const build=()=>{y=0;v=60;x=tx=0;gates=big?[L]:[L/3,L*2/3,L];items=[];riv=[];for(let k=500;k<L-200;k+=big?300:340){if(bay||s.r()<.5)items.push({y:k,x:s.ri(-48,48)});if(big||s.r()<.35)riv.push({y:k+170,x:s.pick([-42,0,42]),v:s.ri(48,74),f:s.pick(cols)})}};build();
  const fin=()=>{const par=big?122:112;s.sc=Math.max(0,s.sc+Math.round((par*1.6-tot)*2));s.goal=[90,160,198];s.end(`Toplam süre ${tot.toFixed(1)} sn`)};
  const pals=[s.scene,'vadi','sahil'];
  return{_:()=>({x,v,k:curv(y+Math.max(20,v*.9)),k0:curv(y),riv,y,wait}),rep:true,down(px,py){if(py>492)brake=true;else tx=clamp((px-W/2)*.75,-95,95)},move(px,py){if(py<=492)tx=clamp((px-W/2)*.75,-95,95)},up(){brake=false},
   key(k,on){if(k==='sol'&&on)tx=clamp(tx-14,-95,95);if(k==='sağ'&&on)tx=clamp(tx+14,-95,95);if(k==='aşağı'||k==='boşluk')brake=on},
   u(dt){if(wait>0){wait-=dt;return}tot+=dt;inv-=dt;s.info=`${tot.toFixed(0)} sn`;
     const k=curv(y),lim=175-k*4.4,off=Math.abs(x)>RW/2-14;const top=off?55:165;
     v+=(brake?-150:(v<top?46:-120))*dt;v=clamp(v,30,175);if(v>lim+22){const dir=Math.sign(cv(y+60)-(cv(y+160)+cv(y-40))/2)||1;x+=dir*(v-lim-10)*2.2*dt}
     x+=clamp(tx-x,-150*dt,150*dt);x=clamp(x,-105,105);y+=v*dt;s.warn=curv(y+230)>14;
     for(const i of items)if(!i.g&&Math.abs(i.y-y)<18&&Math.abs(i.x-x)<26){i.g=1;s.sc+=bay?4:2;s.fx.al();s.burst(W/2+cv(y)-cv(y)+x,PY)}
     for(const r of riv){r.y+=r.v*dt;if(inv<=0&&Math.abs(r.y-y)<36&&Math.abs(r.x-x)<27){inv=1.4;v=35;s.shake=.25;s.fx.hata();x+=Math.sign(x-r.x||1)*16}}
     if(y>=gates[done]){done++;s.fx.al();s.say(big?`${stage+1}. etap ${tot.toFixed(1)} sn`:done<3?`${done}. kapı geçildi`:'Bitiş');if(big){done=0;stage++;if(stage<3){build();ph=s.r()*9;wait=1.5}else return fin()}else if(done===3)fin()}},
   d(){const p=PAL[big?pals[stage]||'ada':s.scene]||PAL.ada;rect(0,0,W,H,p===PAL['gökyüzü']?'#c4d8ee':p.near==='#d79a4e'?'#edd3a0':p.mid);const base=cv(y),sx=k=>W/2+(cv(k)-base)*1;
     for(let i=0;i<14;i++){const wy=Math.floor(y/90)*90+(i-3)*90,py=PY-(wy-y);const h=HZ.mod(Math.sin(wy*3.7)*999,1);spr(h<.5?'ağaç':'taş',sx(wy)+(h<.25||h>.75?-1:1)*(118+h*46),py,h<.5?24:13)}
     const l=[],r=[],m=[];for(let py=-20;py<=H+20;py+=14){const k=y+(PY-py);l.push([sx(k)-RW/2,py]);r.unshift([sx(k)+RW/2,py]);m.push([sx(k),py,k])}
     poly([...l,...r],'#4a5257');path(l,7,'#f4efe2');path(r,7,'#f4efe2');for(let i=0;i<m.length-1;i++)if(Math.floor(m[i][2]/28)%2===0)line(m[i][0],m[i][1],m[i+1][0],m[i+1][1],4,'#f6dd9b');
     for(let i=0;i<l.length;i++)if(Math.floor((y+(PY-(-20+i*14)))/30)%2)circ(l[i][0],l[i][1],4,'#d8432f');
     for(const g of gates){const py=PY-(g-y);if(py>-40&&py<H+40){const X=sx(g);for(let i=0;i<10;i++)for(let j=0;j<2;j++)rect(X-RW/2+i*15,py+j*10,15,10,(i+j)%2?'#fff':'#23302d');rr(X-RW/2-14,py-46,12,66,4,'#c8743a');rr(X+RW/2+2,py-46,12,66,4,'#c8743a');rr(X-RW/2-14,py-58,RW+28,22,8,'#1f7a5c');txt(g===gates.at(-1)?'BİTİŞ':'KONTROL',X,py-46,13,'#fff')}}
     for(const i of items){const py=PY-(i.y-y);if(!i.g&&py>-30&&py<H+30)spr(bay?'şeker':'yıldız',sx(i.y)+i.x,py,14,bay?s.pick(['#d9507a']):undefined)}
     for(const r of riv){const py=PY-(r.y-y);if(py>-40&&py<H+40)K.car(sx(r.y)+r.x,py,20,r.f)}
     const sl=Math.atan((cv(y+50)-cv(y-10))/60);if(inv<=0||Math.floor(s.t*12)%2)K.car(W/2+x,PY,23,s.col,sl*.8+clamp((tx-x)/160,-.3,.3),s.img);
     rr(16,492,W-32,54,18,brake?'#b3402f':'#d8432f');txt('FREN',W/2,520,20,'#fff');rr(14,14,96,38,14,'#123f39');txt(`${Math.round(v*1.1)} km/s`,62,34,16,'#f6dd9b');
     rr(122,28,W-138,10,5,'#ffffff77');rr(122,28,(W-138)*clamp(y/L,0,1),10,5,'#1f7a5c');for(const g of gates)rect(122+(W-138)*g/L-2,24,3,18,'#123f39');
     if(s.warn)pill('Viraj! Frene bas',W/2,78,'#f6dd9b');if(wait>0){txt(wait>1?'Hazır':'Başla!',W/2,230,42,'#fff','center',800);if(big)pill(`${stage+1}. etap / 3`,W/2,180)}}}};
G[2]=s=>race(s,false);G[30]=s=>race(s,true);

/* ==== 03 Penaltı: üç şut, üç kurtarış ==== */
G[3]=s=>{const c=HZ.ctx();s.goal=[2,4,5];s.unit='başarı';let n=0,st='nişan',t=0,ball={x:180,y:470},from,to,kx=180,kt=180,dive=0,aim=null,cue=0,res='';
  const gx=[52,308],gy=[150,286];const mode=()=>n<3?'şut':'kale';
  const start=()=>{st='nişan';t=0;ball={x:180,y:mode()==='şut'?470:360};kx=kt=180;dive=0;aim=null;res='';cue=0;if(mode()==='kale'){st='bekle';from={x:180,y:360};to={x:s.ri(74,286),y:s.ri(190,270)};}};
  const shoot=(x,y)=>{if(st!=='nişan'||mode()!=='şut')return;from={x:180,y:470};to={x:clamp(x,20,340),y:clamp(y,110,284)};st='uç';t=0;s.fx.zıp();const good=s.r()<.42;kt=good?clamp(to.x+s.ri(-26,26),80,280):s.pick([88,180,272])};
  const fin=ok=>{res=ok?(n<3?'Gol!':'Kurtardın!'):(n<3?'Kaçtı':'Gol yedin');if(ok){s.sc++;s.fx.al();s.burst(ball.x,ball.y)}else s.fx.hata();st='son';t=0;s.log=(s.log||[]).concat(ok)};
  start();
  return{down(x,y){if(mode()==='şut'&&st==='nişan')aim=[x,y];else kt=clamp(x,70,290)},move(x,y){if(mode()==='şut'){if(aim)aim=[x,y]}else kt=clamp(x,70,290)},up(){if(aim&&aim[1]<330)shoot(...aim);aim=null},
   key(k,on){if(!on)return;if(mode()==='şut'){if(k==='sol')shoot(90,220);if(k==='sağ')shoot(270,220);if(k==='yukarı'||k==='boşluk')shoot(180,170)}else kt=clamp(kt+(k==='sol'?-70:k==='sağ'?70:0),70,290)},
   u(dt){t+=dt;s.info=`${Math.min(n+1,6)}/6`;
    if(mode()==='kale'){kx+=clamp(kt-kx,-330*dt,330*dt);if(st==='bekle'&&t>1.2){st='uç';t=0;s.fx.zıp()}}
    if(st==='uç'){const T=mode()==='şut'?.55:.95,k=Math.min(1,t/T);ball.x=lerp(from.x,to.x,k);ball.y=lerp(from.y,to.y,k)-Math.sin(k*Math.PI)*24;if(mode()==='şut')kx+=clamp(kt-kx,-300*dt,300*dt);
      if(k>=1){const inG=to.x>gx[0]+8&&to.x<gx[1]-8&&to.y>gy[0]+8;const sv=Math.abs(kx-to.x)<37&&to.y>gy[0]+22;fin(mode()==='şut'?inG&&!sv:sv)}}
    if(st==='son'&&t>1.35){n++;if(n>=6){s.end(`${s.sc}/6 başarılı vuruş`)}else start()}},
   d(){K.scene(s.p,s.scene,s.t,0,250);rect(0,270,W,H,'#4e9e5b');for(let i=0;i<6;i++)if(i%2)rect(0,270+i*50,W,50,'#469153');c.strokeStyle='#ffffffaa';c.lineWidth=3;c.strokeRect(30,286,300,90);
    rect(gx[0],gy[0],gx[1]-gx[0],gy[1]-gy[0],'#0f3a3222');for(let i=1;i<13;i++)line(gx[0]+i*20,gy[0],gx[0]+i*20,gy[1],1,'#ffffff66');for(let i=1;i<7;i++)line(gx[0],gy[0]+i*20,gx[1],gy[0]+i*20,1,'#ffffff66');path([[gx[0],gy[1]],[gx[0],gy[0]],[gx[1],gy[0]],[gx[1],gy[1]]],8,'#fff');
    const me=mode()==='kale',dv=clamp((kt-kx)/90,-1,1);K.hero(me?s.img:kImg(),kx,gy[1]+6,56,0,me?s.col:'#e9b43c',{rot:dv*.9,air:Math.abs(dv)>.3});
    if(me){const lean=st==='bekle'&&t>.5?(to.x<150?-.22:to.x>210?.22:0):0;K.hero(kImg(),180+(st==='bekle'?0:0),440,64,st==='bekle'?s.t*6:0,'#b33f4a',{rot:lean});}
    else K.hero(s.img,146,506,60,0,s.col);
    if(aim){ring(aim[0],aim[1],18,3,'#f6dd9b');line(180,470,aim[0],aim[1],2,'#f6dd9b99')}
    spr('top',ball.x,ball.y,lerp(9,16,clamp((ball.y-200)/270,0,1)),undefined,s.t*5);
    for(let i=0;i<6;i++){const v=s.log?.[i];circ(105+i*30,60,10,v===undefined?'#ffffff66':v?'#1f7a5c':'#d8432f');if(i===3)line(180,46,180,74,2,'#ffffff99')}
    pill(res||(me?'Kaleci sensin: topa doğru kaydır':'Şut: kalede bir noktaya sürükle, bırak'),W/2,100,'#fffdf6','#123f39',14)}}};
const _k=HZ.charImg('Çelik'),kImg=()=>_k;

/* ==== 04 Ada Parkuru ==== */
G[4]=s=>{s.lives=3;s.goal=[8,16,24];s.unit='ada';s.T=150;const c=HZ.ctx();const rows=[];let cur=0,cam=0,j=null,px=180;
  const mk=i=>i===0?{x:180,w:150,v:0,a:0}:{x:s.ri(80,280),w:Math.max(54,104-i*1.9),v:(i%2?1:-1)*(34+Math.min(74,i*3.1))*(i%6===0?0:1)};for(let i=0;i<=26;i++)rows.push(mk(i));rows[25]={x:180,w:210,v:0};
  const Y=i=>450-i*92+cam;const jump=()=>{if(j||s.over)return;j={t:0,x:px};s.fx.zıp()};
  return{_:()=>({px,n:rows[cur+1],r:rows[cur],j}),down:jump,key(k,on){if(on)jump()},u(dt){for(const r of rows){r.x+=r.v*dt;if(r.x<r.w/2+6&&r.v<0||r.x>W-r.w/2-6&&r.v>0)r.v*=-1}
     const r=rows[cur];if(!j){px+=r.v*dt;px=clamp(px,r.x-r.w/2,r.x+r.w/2)}else{j.t+=dt/.42;if(j.t>=1){const n=rows[cur+1];if(Math.abs(px-n.x)<n.w/2+7){cur++;s.sc=cur;s.fx.al();j=null;if(cur===25){s.sc=26;s.end('Son adaya ulaştın.',3)}}else{const yy=Y(cur+1);j=null;s.hit(px,yy);s.say('Suya düştün',W/2,yy);px=rows[cur].x}}}
     cam+=(cur*92-cam)*Math.min(1,dt*5)},
   d(){const p=s.p;rect(0,0,W,H,grad(p.sea,'#1c6f86'));for(let i=0;i<22;i++){const y=((i*53+cam*.9+s.t*8)%620)-20,x=(i*89)%W;line(x,y,x+22,y,3,'#ffffff33')}
     for(let i=Math.max(0,cur-1);i<Math.min(rows.length-0,cur+6);i++){const r=rows[i];if(i>25)break;const y=Y(i);ell(r.x,y+13,r.w/2+9,21,'#ffffff44');ell(r.x,y+8,r.w/2+3,18,'#caa765');ell(r.x,y+3,r.w/2,16,'#f0d9a2');ell(r.x,y,r.w/2-7,11,'#4fae72');if(r.w>76&&i%3===1)spr('palmiye',r.x+r.w*.32,y-20,22);if(i===25)spr('bayrak',r.x+70,y-24,28)}
     const k=j?j.t:0,y=j?lerp(Y(cur),Y(cur+1),k)-Math.sin(k*Math.PI)*46:Y(cur);K.hero(s.img,px,y+4,46,0,s.col,{air:!!j});if(s.t<4)pill('Sıradaki ada hizana gelince dokun',W/2,110)}}};

/* ==== 05 Uzay Macerası ==== */
G[5]=s=>{s.lives=3;s.goal=[7,12,16];s.unit='kapsül';const c=HZ.ctx(),R=900;let x=0,y=0,vx=0,vy=0,a=-1.57,fuel=100,tg=null,got=0,inv=0,home=false;const N=12,caps=[],roc=[];
  for(let i=0;i<20;i++){const an=i*2.4,r=190+i*42;caps.push({x:Math.cos(an)*r,y:Math.sin(an)*r})}for(let i=0;i<26;i++){const an=s.r()*TAU,r=s.ri(170,R);roc.push({x:Math.cos(an)*r,y:Math.sin(an)*r,vx:s.ri(-22,22),vy:s.ri(-22,22),z:s.ri(14,28),q:s.r()*6})}
  return{_:()=>({x,y,vx,vy,caps,roc,got,fuel,N}),down(px,py){tg=[px-W/2,py-H/2]},move(px,py){tg=[px-W/2,py-H/2]},up(){tg=null},key(k,on){const d={sol:[-90,0],'sağ':[90,0],'yukarı':[0,-90],'aşağı':[0,90]}[k];if(d)tg=on?d:null},
   u(dt){inv-=dt;if(tg&&fuel>0){const l=hyp(...tg)||1;vx+=tg[0]/l*210*dt;vy+=tg[1]/l*210*dt;let d=Math.atan2(tg[1],tg[0])-a;d=Math.atan2(Math.sin(d),Math.cos(d));a+=d*Math.min(1,dt*8);fuel-=dt*2.900}else fuel-=dt*.7;
     const sp=hyp(vx,vy);if(sp>190){vx*=190/sp;vy*=190/sp}vx*=1-dt*.55;vy*=1-dt*.55;x+=vx*dt;y+=vy*dt;
     for(const k of caps)if(!k.g&&hyp(k.x-x,k.y-y)<32){k.g=1;got++;s.sc++;fuel=Math.min(100,fuel+15);s.fx.al();s.burst(W/2,H/2);if(got===N)s.say('İstasyona dönebilirsin',W/2,170)}
     for(const r of roc){r.x+=r.vx*dt;r.y+=r.vy*dt;if(hyp(r.x,r.y)>R+100||hyp(r.x,r.y)<130){r.vx*=-1;r.vy*=-1;r.x+=r.vx*dt*2;r.y+=r.vy*dt*2}if(inv<=0&&hyp(r.x-x,r.y-y)<r.z+15){inv=1.5;vx*=-.6;vy*=-.6;s.hit(W/2,H/2)}}
     if(got>=N&&hyp(x,y)<62)s.end('İstasyona güvenle döndün.',s.sc>=15?3:2);else if(fuel<=0)s.end('Yakıt bitti.');s.info=`Yakıt %${Math.max(0,Math.ceil(fuel))}`},
   d(){rect(0,0,W,H,grad('#0c2233','#1c3f55'));for(let i=0;i<60;i++)circ(HZ.mod(i*131-x*.3,W),HZ.mod(i*77-y*.3,H),i%6?1:2,'#e9f0f2');const X=q=>q-x+W/2,Y=q=>q-y+H/2;
     at(X(0),Y(0),()=>{ring(0,0,46,9,'#9fb4c0');circ(0,0,20,'#d8e4ea');for(let i=0;i<4;i++)line(0,0,Math.cos(i*TAU/4)*46,Math.sin(i*TAU/4)*46,5,'#9fb4c0');circ(0,0,8,got>=N?'#57e0a5':'#f0cb7b')},s.t*.3);
     for(const k of caps)if(!k.g)spr('yakıt',X(k.x),Y(k.y),15,undefined,Math.sin(s.t*2+k.x)*.3);for(const r of roc)spr('meteor',X(r.x),Y(r.y),r.z,undefined,r.q+s.t*.4);
     if(inv<=0||Math.floor(s.t*12)%2)at(W/2,H/2,()=>{if(tg&&fuel>0)poly([[-16,-7],[-30-Math.random()*8,0],[-16,7]],'#f3a53c');poly([[26,0],[4,-14],[-18,-12],[-18,12],[4,14]],'#eef3f4');poly([[-6,-13],[-22,-22],[-18,-10]],s.col);poly([[-6,13],[-22,22],[-18,10]],s.col);c.drawImage(s.img,-13,-13,26,26)},a);
     let b=null,bd=1e9;for(const k of got>=N?[{x:0,y:0}]:caps)if(!k.g){const d=hyp(k.x-x,k.y-y);if(d<bd){bd=d;b=k}}if(b&&bd>150){const q=Math.atan2(b.y-y,b.x-x);at(W/2+Math.cos(q)*70,H/2+Math.sin(q)*70,()=>poly([[10,0],[-6,-7],[-6,7]],got>=N?'#57e0a5':'#f0cb7b'),q)}
     rr(20,18,W-40,14,7,'#ffffff33');rr(20,18,(W-40)*clamp(fuel/100,0,1),14,7,fuel<25?'#e0573e':'#2fc2a4');pill(got<N?`Kapsül ${got}/${N}`:'İstasyona dön',W/2,54)}}};

/* ==== 06 Basketbol ==== */
G[6]=s=>{const c=HZ.ctx();s.goal=[1,3,5];s.unit='basket';let n=0,ang=1.05,st='nişan',b,t=0,hoop,p0,res='',hold=false;const V=610,Gv=520,log=[];
  const next=()=>{hoop={x:s.ri(236,296),y:s.ri(170,250)};p0={x:s.ri(52,96),y:438};b={...p0};st='nişan';t=0;res=''};next();
  const shoot=()=>{if(st!=='nişan')return;b={...p0,vx:Math.cos(ang)*V,vy:-Math.sin(ang)*V};st='uç';t=0;s.fx.zıp()};
  return{_:()=>({st,hoop,p0,V,Gv,set(a){ang=a},shoot}),rep:true,down(x,y){hold=st==='nişan';this.move(x,y)},move(x,y){if(hold)ang=clamp(Math.atan2(p0.y-y,x-p0.x),.45,1.5)},up(){if(hold)shoot();hold=false},key(k,on){if(!on)return;if(k==='yukarı')ang=clamp(ang+.03,.45,1.5);if(k==='aşağı')ang=clamp(ang-.03,.45,1.5);if(k==='boşluk')shoot()},
   u(dt){s.info=`${Math.min(5,n+1)}/5`;t+=dt;if(st==='uç'){for(let i=0;i<4;i++){const d=dt/4,oy=b.y;b.vy+=Gv*d;b.x+=b.vx*d;b.y+=b.vy*d;if(b.x>hoop.x+30&&b.x<hoop.x+48&&b.y>hoop.y-74&&b.y<hoop.y+12&&b.vx>0){b.vx*=-.5;s.fx.tık()}
         if(b.vy>0&&oy<hoop.y&&b.y>=hoop.y){if(Math.abs(b.x-hoop.x)<20){s.sc++;s.fx.al();s.burst(hoop.x,hoop.y+20);res='Basket!';log.push(1);st='son';t=0;b.vx*=.1;break}else if(Math.abs(Math.abs(b.x-hoop.x)-26)<9){b.vy*=-.45;b.vx*=.7;b.y=hoop.y-2;s.fx.tık()}}}
        if(st==='uç'&&(b.y>H||b.x>W+30||b.x<-30)){res='Az kaldı';log.push(0);s.fx.hata();st='son';t=0}}
      else if(st==='son'){b.vy+=Gv*dt*.6;b.y+=b.vy*dt*.5;if(t>1.1){n++;if(n>=5)s.end(`5 atışta ${s.sc} basket`);else next()}}},
   d(){K.scene(s.p,s.scene,s.t,0,400);rect(0,440,W,120,'#c98a4d');for(let i=0;i<6;i++)line(0,460+i*20,W,460+i*20,1.500,'#a86f38');
     line(hoop.x+52,hoop.y-10,hoop.x+52,446,8,'#5b6b70');rr(hoop.x+34,hoop.y-76,10,86,3,'#fff');rr(hoop.x+36,hoop.y-44,5,30,2,'#d8432f');
     K.hero(s.img,p0.x-24,452,62,0,s.col);if(st==='nişan'){let x=p0.x,y=p0.y,vx=Math.cos(ang)*V,vy=-Math.sin(ang)*V;for(let i=0;i<13;i++){x+=vx*.055;y+=vy*.055;vy+=Gv*.055;circ(x,y,4-i*.2,`rgba(255,253,246,${1-i*.065})`)}}
     if(b.y<H+30)spr('basket',b.x,b.y,15,undefined,t*4);line(hoop.x-26,hoop.y,hoop.x+34,hoop.y,5,'#e0573e');for(let i=0;i<5;i++)path([[hoop.x-24+i*12,hoop.y+2],[hoop.x-14+i*7,hoop.y+34]],1.6,'#ffffffcc');line(hoop.x-20,hoop.y+14,hoop.x+20,hoop.y+14,1.500,'#ffffffcc');
     for(let i=0;i<5;i++)circ(120+i*30,60,10,log[i]===undefined?'#ffffff77':log[i]?'#1f7a5c':'#d8432f');pill(res||`Açı ${Math.round(ang*57.3)}° · sürükle ve bırak`,W/2,100)}}};

/* ==== Uçuş: 07 Gökyüzü Pilotu, 21 Denizaltı ==== */
const fly=(s,sub)=>{const c=HZ.ctx();s.lives=3;s.T=110;s.goal=sub?[14,28,42]:[10,20,28];s.unit=sub?'inci':'halka';let y=280,ty=280,vy=0,off=0,inv=0,obj=[],nx=420,py=280,v=sub?105:130;const hil=s.skin==='hilal',gece=s.p===PAL.gece;
  const ph=s.r()*9,gap=o=>{const m=280+Math.sin(o/230+ph)*92+Math.sin(o/97+ph)*24,g=Math.max(86,128-o/420);return[m-g,m+g]};
  return{_:()=>({y,off,obj,gap,v}),rep:true,down(x,q){ty=q},move(x,q){ty=q},key(k,on){if(on&&k==='yukarı')ty-=34;if(on&&k==='aşağı')ty+=34},
   u(dt){ty=clamp(ty,50,510);const o=y;y+=clamp((ty-y)*5,-230,230)*dt;vy=(y-o)/dt;v+=dt*.5;off+=v*dt;inv-=dt;
     while(nx<off+W+60){if(sub){const[a,b]=gap(nx);obj.push({x:nx,y:lerp(a,b,.25+s.r()*.5),r:15,k:'inci'});nx+=s.ri(78,130)}else{py=clamp(py+s.ri(-130,130),90,470);obj.push({x:nx,y:py,r:Math.max(30,46-off/900),k:'halka'});if(s.r()<.55)obj.push({x:nx+95,y:clamp(py+s.pick([-1,1])*s.ri(80,150),60,500),r:26,k:gece?'yıldız':'kuş'});nx+=190}}
     for(const b of obj){const X=b.x-off;if(b.g)continue;if(b.k==='halka'){if(X<96){b.g=1;if(Math.abs(b.y-y)<b.r){s.sc++;b.ok=1;s.fx.al();s.burst(96,b.y)}else b.no=1}}
       else if(hyp(X-96,b.y-y)<b.r+13){b.g=1;if(b.k==='kuş'){if(inv<=0){s.hit(96,y);inv=1.4}}else{s.sc++;b.hide=1;s.fx.al();s.burst(X,b.y)}}}
     obj=obj.filter(b=>b.x>off-70);if(sub&&inv<=0){const[a,b]=gap(off+96),[a2,b2]=gap(off+122);if(y<Math.max(a,a2)+13||y>Math.min(b,b2)-13){s.hit(96,y);inv=1.5;ty=(a+b)/2}}},
   d(){if(sub){rect(0,0,W,H,grad('#2a93a8','#0b3c50'));for(let i=0;i<16;i++)circ(HZ.mod(i*71-off*.4,W+20),H-HZ.mod(i*113+s.t*40,H),2+i%4,'#ffffff44');for(const e of[0,1]){const p=[[0,e?H:0]];for(let x=0;x<=W+10;x+=10)p.push([x,gap(off+x)[e]]);p.push([W+10,e?H:0]);poly(p,'#0f3340');path(p.slice(1,-1),7,'#2c6a63')}for(let k=0;k<7;k++){const wx=Math.floor(off/80)*80+k*80,X=wx-off;const yb=gap(wx)[1];path([[X,yb+4],[X+5*Math.sin(s.t*2+k),yb-14],[X-4,yb-30]],5,k%2?'#3fae7d':'#d9707e')}}
     else{K.scene(s.p,s.scene==='ada'?'ada':s.scene,s.t,off,500)}
     for(const b of obj){const X=b.x-off;if(b.hide||b.no&&0)continue;if(b.k==='halka'){c.globalAlpha=b.no?.3:1;if(hil)at(X,b.y,()=>K.moon(0,0,b.r+4));else{c.beginPath();c.ellipse(X,b.y,b.r*.42,b.r,0,0,TAU);c.lineWidth=8;c.strokeStyle=b.ok?'#57c98f':'#f0a63c';c.stroke();c.lineWidth=2.500;c.strokeStyle='#fff8';c.stroke()}c.globalAlpha=1}else if(b.k==='kuş')K.cloud(X,b.y,28,'#6d7f8c'),path([[X-6,b.y+6],[X+2,b.y+16],[X-3,b.y+17],[X+5,b.y+28]],3,'#f3c64f');else spr(b.k,X,b.y,b.k==='inci'?11:13)}
     if(inv<=0||Math.floor(s.t*12)%2){const r=clamp(vy/420,-.5,.5);if(sub)at(96,y,()=>{ell(0,0,30,16,'#e9b43c');rr(-8,-25,18,14,5,'#e9b43c');line(5,-24,5,-32,3,'#9a6a1f');circ(9,-1,10,'#d6eef2');c.drawImage(s.img,0,-11,19,19);circ(-13,0,5,'#d6eef2');ell(-31,0,3,10*Math.abs(Math.sin(s.t*20))+2,'#9a6a1f')},r);else K.plane(96,y,26,s.col,r,s.img)}
     if(s.t<4)pill(sub?'Parmağını yukarı aşağı kaydır, duvara değme':'Parmağını kaydır, halkaların içinden geç',W/2,H-34,'#fffdf6','#123f39',14)}}};
G[7]=s=>fly(s,false);G[21]=s=>fly(s,true);

/* ==== 08 Dağ Bisikleti ==== */
G[8]=s=>{const c=HZ.ctx();s.lives=3;s.T=120;s.goal=[300,650,950];s.unit='metre';let x=0,v=70,a=0,va=0,L=0,air=0,vy=0,rocks=[],inv=2;const ph=s.r()*9,h=q=>395+Math.sin(q/170+ph)*46+Math.sin(q/71+ph)*13;for(let q=420;q<16000;q+=s.ri(210,360))rocks.push({x:q});
  const hop=()=>{if(air<=0){vy=250;air=.1;s.fx.zıp()}};
  return{_:()=>({a,va,x,rocks,air,h,v}),down(px,py){if(py>478)px<W/3?L=-1:px>W*2/3?L=1:hop();else px<W/2?L=-1:L=1},up(){L=0},key(k,on){if(k==='sol')L=on?-1:0;if(k==='sağ')L=on?1:0;if(on&&(k==='yukarı'||k==='boşluk'))hop()},
   u(dt){inv-=dt;const sl=(h(x+8)-h(x-8))/16;v+=((sl*62)+(78-v)*.5)*dt;v=clamp(v,46,135);x+=v*dt;va+=(a*3.1+sl*1.7+Math.sin(s.t*1.7)*.35+L*5.200-va*1.3)*dt;a+=va*dt;if(air>0){vy-=620*dt;air+=vy*dt;if(air<=0)air=0}s.sc=x/8;
     for(const r of rocks)if(!r.d&&Math.abs(r.x-x)<11){if(air<9&&inv<=0){r.d=1;s.hit(130,h(x)-20);va+=1;inv=1.6}}if(Math.abs(a)>1.15){s.hit(130,h(x)-30);s.say('Denge kaybı',W/2,210);a=0;va=0;inv=1.6}},
   d(){K.scene(s.p,s.scene,s.t,x,380);const X=q=>q-x+130;c.beginPath();c.moveTo(0,H);for(let i=0;i<=W;i+=8)c.lineTo(i,h(x+i-130)+14);c.lineTo(W,H);c.closePath();c.fillStyle='#7a5a38';c.fill();const g=[];for(let i=0;i<=W+8;i+=8)g.push([i,h(x+i-130)+15]);path(g,10,'#4fa066');
     for(const r of rocks)if(X(r.x)>-30&&X(r.x)<W+30)spr('taş',X(r.x),h(r.x)+4,14);const sl=Math.atan((h(x+16)-h(x-16))/32);
     if(inv<=0||Math.floor(s.t*12)%2)at(130,h(x)-air,()=>{for(const q of[-19,19]){ring(q,-2,12,4,'#23302d');for(let i=0;i<3;i++){const w=x/12+i*2.1;line(q-Math.cos(w)*10,-2-Math.sin(w)*10,q+Math.cos(w)*10,-2+Math.sin(w)*10,1.200,'#8a9693')}}path([[-19,-2],[-6,-22],[12,-22],[0,-3],[-19,-2]],3.500,s.col);path([[0,-3],[-6,-24]],3.500,s.col);path([[19,-2],[11,-30],[17,-32]],3.500,'#23302d');at(-5,-24,()=>{rr(-9,-26,18,28,8,s.col);line(4,-18,17,-10,5,s.col);line(0,0,5,18,6,'#2f4858');c.drawImage(s.img,-19,-58,38,38)},a*.9-sl*.4)},sl+a*.35);
     rr(60,66,240,16,8,'#ffffff88');rr(150,66,60,16,8,'#57c98f');circ(clamp(180+a*100,64,296),74,11,Math.abs(a)>.7?'#d8432f':'#123f39');
     const b=(x0,t,on)=>{rr(x0,486,106,56,18,on?'#0d302b':'#123f39dd');txt(t,x0+53,515,16,'#fff')};b(12,'Sola yat',L<0);b(127,'Zıpla',air>0);b(242,'Sağa yat',L>0);if(s.t<4)pill('Göstergeyi yeşilde tut, taşlarda zıpla',W/2,112,'#fffdf6','#123f39',14)}}};

/* ==== Süzülüş: 09 Jet Ski, 23 Kar Kayağı ==== */
const slalom=(s,kar)=>{const c=HZ.ctx();s.lives=5;s.goal=[28,46,60];s.unit='geçiş';let x=180,tx=180,off=0,v=kar?122:116,inv=0,ob=[],n=0,trail=[];const N=66;let gx=180;
  for(let i=0;i<N;i++){const y=420+i*215;gx=clamp(gx+s.ri(-120,120),90,270);if(kar){ob.push({k:'kapı',x:gx,y,w:Math.max(33,48-i*.2),f:i%2?'#d8432f':'#2f6fa3'});ob.push({k:'çam',x:gx<180?s.ri(280,335):s.ri(25,80),y:y+100})}else ob.push({k:'şam',x:clamp(gx,100,260),y,d:s.r()<.5?-1:1})}
  return{_:()=>({x,off,ob}),rep:true,down(p){tx=p},move(p){tx=p},key(k,on){if(on)tx=clamp(tx+(k==='sol'?-32:k==='sağ'?32:0),20,340)},
   u(dt){inv-=dt;v+=dt*.6;off+=v*dt;x+=clamp(tx-x,-270*dt,270*dt);trail.push([x,off]);if(trail.length>50)trail.shift();s.info=`${n}/${N}`;
     for(const o of ob){const y=o.y-off;if(o.g||y>150)continue;if(o.k==='çam'){if(Math.abs(y-150)<16&&Math.abs(o.x-x)<21&&inv<=0){o.g=1;s.hit(x,150);inv=1.2}else if(y<130)o.g=1}else{o.g=1;n++;const ok=o.k==='kapı'?Math.abs(o.x-x)<o.w:(o.d>0?x>o.x+8:x<o.x-8);if(ok){s.sc++;o.ok=1;s.fx.al();s.burst(x,150)}else{s.hit(x,150);s.say(o.k==='kapı'?'Kapı kaçtı':'Yanlış taraf',W/2,220)}if(n===N&&!s.over)s.end('Parkuru bitirdin.')}}},
   d(){if(kar){rect(0,0,W,H,grad('#f7fbfc','#dfeaf0'));for(let i=0;i<14;i++){const y=HZ.mod(i*61-off*1,H+40)-20;ell((i*97)%W,y,30,7,'#cfdee7')}}else{rect(0,0,W,H,grad('#3bb2c4','#1f7f9b'));for(let i=0;i<24;i++){const y=HZ.mod(i*47-off,H+30)-15;path([[(i*83)%W,y],[(i*83)%W+12,y-5],[(i*83)%W+24,y]],3,'#ffffff44')}}
     if(trail.length>2){for(const q of kar?[-6,6]:[0])path(trail.map(p=>[p[0]+q,150+(p[1]-off)]),kar?3:12,kar?'#b7cbd6':'#ffffff55')}
     for(const o of ob){const y=o.y-off;if(y<-60||y>H+60)continue;if(o.k==='kapı'){spr('bayrak',o.x-o.w,y-14,20,o.f);spr('bayrak',o.x+o.w,y-14,20,o.f);line(o.x-o.w,y+4,o.x+o.w,y+4,2,o.ok?'#57c98f':'#00000022')}else if(o.k==='çam')spr('çam',o.x,y-6,24);else{const f=o.d>0?'#d8432f':'#1f7a5c';ell(o.x,y+12,20,6,'#ffffff66');rr(o.x-11,y-26,22,38,9,f);rect(o.x-11,y-12,22,8,'#fff');const q=o.x+o.d*46;at(q,y-6,()=>{circ(0,0,17,'#fffdf6');poly([[8*o.d,0],[-5*o.d,-8],[-5*o.d,8]],f)})}}
     const r=clamp((tx-x)/120,-.5,.5);if(inv<=0||Math.floor(s.t*12)%2)at(x,150,()=>{if(kar){rr(-10,-14,5,42,3,'#c8743a');rr(5,-14,5,42,3,'#c8743a');rr(-13,-12,26,24,10,s.col);line(-13,-4,-20,12,3,'#5b6b70');line(13,-4,20,12,3,'#5b6b70')}else{poly([[0,32],[14,8],[12,-20],[-12,-20],[-14,8]],'#fffdf6');poly([[0,24],[8,6],[-8,6]],s.col);rr(-10,-14,20,16,7,s.col)}c.drawImage(s.img,-19,-24,38,38)},-r);
     if(s.t<4)pill(kar?'Sürükle, bayrakların arasından geç':'Okun gösterdiği taraftan geç',W/2,40)}}};
G[9]=s=>slalom(s,false);G[23]=s=>slalom(s,true);

/* ==== 10 Buz Pateni: izi takip et ==== */
G[10]=s=>{const c=HZ.ctx();s.goal=[50,72,88];s.unit='isabet';let fig=0,p=[],i=0,err=0,cnt=0,on=null,acc=[],wait=0,tr=[];
  const mk=n=>{const q=[],z=s.r()*.5+.8;for(let k=0;k<=150;k++){const t=k/150;let x,y;if(n===0){x=60+240*t;y=300+Math.sin(t*TAU*1.5)*90}else if(n===1){const a=t*TAU-1.57;x=180+Math.sin(a*2)*105*z*.95;y=290+Math.sin(a)*150}else if(n===2){const a=t*TAU*2.6,r=20+t*125;x=180+Math.cos(a)*r;y=290+Math.sin(a)*r}else if(n===3){const a=t*TAU-1.57,r=88+Math.cos(a*5)*46;x=180+Math.cos(a)*r;y=290+Math.sin(a)*r*1.15}else{const a=t*TAU;x=180+Math.sin(a*3)*118;y=290+Math.sin(a*2+.6)*150}q.push([clamp(x,34,326),clamp(y,120,470)])}return q};
  p=mk(0);const hit=(x,y)=>{if(wait>0)return;let b=1e9,bi=i;for(let k=i;k<Math.min(p.length,i+14);k++){const d=hyp(p[k][0]-x,p[k][1]-y);if(d<b){b=d;bi=k}}if(b<34){i=bi;err+=b;cnt++}else{err+=30;cnt++}tr.push([x,y]);if(tr.length>70)tr.shift();if(i>=p.length-2){const a=clamp(108-err/cnt*3.6,10,100);acc.push(a);s.sc=acc.reduce((q,w)=>q+w,0)/acc.length;s.fx.al();s.say(`%${Math.round(a)} isabet`,W/2,90);wait=1.3;on=null}};
  return{down(x,y){if(hyp(x-p[i][0],y-p[i][1])<46){on=[x,y];hit(x,y)}},move(x,y){if(on){const o=on,l=hyp(x-o[0],y-o[1]),n=Math.max(1,Math.ceil(l/7));for(let k=1;k<=n&&on;k++)hit(lerp(o[0],x,k/n),lerp(o[1],y,k/n));if(on)on=[x,y]}},up(){on=null},
   key(k,dn){if(dn&&wait<=0){const q=p[Math.min(p.length-1,i+4)];on=1;hit(q[0]+s.ri(-7,7),q[1]+s.ri(-7,7));on=null}},
   u(dt){s.info=`${Math.min(5,fig+1)}/5`;if(wait>0){wait-=dt;if(wait<=0){fig++;if(fig>=5)return s.end(`Ortalama isabet %${Math.round(s.sc)}`);p=mk(fig);i=0;err=cnt=0;tr=[]}}},
   d(){rect(0,0,W,H,grad('#e6f4f7','#b9dbe6'));for(let k=0;k<9;k++)line((k*61)%W,60+k*57,(k*61)%W+70,40+k*57,2,'#ffffffaa');path(p,26,'#ffffff');path(p,5,'#8fbccb');if(i>1)path(p.slice(0,i+1),10,'#1f7a5c');const e=p.at(-1);spr('bayrak',e[0]+6,e[1]-18,18);const q=p[i];ring(q[0],q[1],24+Math.sin(s.t*5)*3,3,'#e0573e');at(q[0],q[1]-2,()=>{rr(-9,-4,18,18,7,s.col);c.drawImage(s.img,-17,-30,34,34);line(-10,17,10,17,3,'#5b6b70')},0);if(!on)pill(i?'Kaldığın yerden devam et':'Karakteri tut ve izi takip et',W/2,512)}}};

/* ==== 11 Kaykay ==== */
G[11]=s=>{const c=HZ.ctx();s.lives=4;s.goal=[26,56,92];let x=0,v=165,air=false,y=0,vy=0,rot=0,hold=false,n=0,inv=0,spin=0;const N=32,R=[];let q=430;for(let i=0;i<N;i++){R.push({x:q,h:s.ri(34,60)});q+=s.ri(430,560)}
  const gr=X=>{for(const r of R){if(X>r.x&&X<r.x+80)return(X-r.x)/80*r.h}return 0};
  return{_:()=>({air,rot,y,vy,spin}),down(){hold=true},up(){hold=false},key(k,on){hold=on},
   u(dt){inv-=dt;x+=v*dt;v=Math.min(225,v+dt*.55);const r=R[n];if(!air){y=gr(x);if(r&&x>=r.x+78){air=true;y=r.h;vy=300+r.h*1.7;rot=-.35;spin=0;s.fx.zıp()}}
     else{vy-=560*dt;y+=vy*dt;if(hold){rot-=6.200*dt;spin+=6.200*dt}else rot+=(Math.round(rot/TAU)*TAU-rot)*dt*1.1;if(y<=0){y=0;air=false;let a=Math.atan2(Math.sin(rot),Math.cos(rot));if(Math.abs(a)<.62){const f=Math.max(0,Math.round(spin/TAU)),p=1+f*2+(Math.abs(a)<.22?1:0);s.sc+=p;s.fx.al();s.say(f?`${f} tur! +${p}`:`İniş +${p}`,130,300)}else{s.hit(120,430);s.say('Tahta ters indi',W/2,260);inv=1}rot=0;n++;if(n>=N&&!s.over)s.end('Bütün rampaları geçtin.')}}},
   d(){K.scene(s.p,s.scene,s.t,x,400);rect(0,444,W,120,'#6d7a7c');rect(0,444,W,8,'#9aa6a7');for(let i=0;i<8;i++)rect(HZ.mod(i*70-x,W+70)-70,500,36,5,'#f6dd9b');for(const r of R){const X=r.x-x+120;if(X>-120&&X<W+20){poly([[X,444],[X+80,444-r.h],[X+80,444]],'#c8743a');line(X,444,X+80,444-r.h,5,'#f0a63c')}}
     const g=gr(x),t=air?rot:g?-Math.atan(R[n]?R[n].h/80:0):0;if(inv<=0||Math.floor(s.t*12)%2)at(120,436-y,()=>{rr(-28,-4,56,7,3.500,'#23302d');circ(-17,7,5,'#f0a63c');circ(17,7,5,'#f0a63c');line(-8,-5,-5,-20,7,'#2f4858');line(8,-5,4,-20,7,'#2f4858');rr(-12,-42,24,26,9,s.col);line(-10,-34,-24,-28,5,s.col);line(10,-34,24,-38,5,s.col);c.drawImage(s.img,-20,-78,40,40)},t);
     pill(s.t<6?'Havada basılı tut: dön · Bırak: düzelt':`Rampa ${Math.min(N,n+1)}/${N}`,W/2,90,'#fffdf6','#123f39',14)}}};

/* ==== 12 Labirent ==== */
G[12]=s=>{const c=HZ.ctx();s.goal=[90,190,255];s.unit='puan';let lv=0,cw,ch,z,g,p,key,ex,got,steps,best,mv=[],m,vis;const D={sol:[-1,0],'sağ':[1,0],'yukarı':[0,-1],'aşağı':[0,1]};
  const bfs=(a,b)=>{const d=new Map([[a+'',0]]),q=[a];while(q.length){const[x,y]=q.shift();if(x===b[0]&&y===b[1])return d.get(x+','+y);for(const k in D){const[u,w]=D[k];if(open(x,y,u,w)&&!d.has(`${x+u},${y+w}`)){d.set(`${x+u},${y+w}`,d.get(x+','+y)+1);q.push([x+u,y+w])}}}return 999};
  const open=(x,y,u,w)=>{const X=x+u,Y=y+w;return X>=0&&Y>=0&&X<cw&&Y<ch&&g.has(ek(x,y,X,Y))},ek=(a,b,x,y)=>a<x||b<y?`${a},${b},${x},${y}`:`${x},${y},${a},${b}`;
  const build=()=>{cw=[7,9,11][lv];ch=[8,11,13][lv];z=Math.min(320/cw,410/ch);g=new Set;const seen=new Set(['0,0']),st=[[0,0]];while(st.length){const[x,y]=st.at(-1),o=Object.values(D).map(([u,w])=>[x+u,y+w]).filter(([a,b])=>a>=0&&b>=0&&a<cw&&b<ch&&!seen.has(a+','+b));if(!o.length){st.pop();continue}const n=s.pick(o);g.add(ek(x,y,...n));seen.add(n+'');st.push(n)}
    for(let i=0;i<lv*3+3;i++){const x=s.ri(0,cw-2),y=s.ri(0,ch-2);g.add(s.r()<.5?ek(x,y,x+1,y):ek(x,y,x,y+1))}p=[0,0];ex=[cw-1,ch-1];key=s.pick([[cw-1,0],[0,ch-1],[Math.floor(cw/2),s.ri(2,ch-2)]]);got=false;steps=0;mv=[];best=bfs(p,key)+bfs(key,ex)};build();
  const go=k=>{if(mv.length)return;const d=D[k];if(!d)return;let[x,y]=p,n=0;while(open(x,y,...d)){x+=d[0];y+=d[1];mv.push([x,y]);n++;if((x===key[0]&&y===key[1]&&!got)||(x===ex[0]&&y===ex[1]&&got))break;const side=Object.values(D).filter(q=>!(q[0]===d[0]&&q[1]===d[1])&&!(q[0]===-d[0]&&q[1]===-d[1])&&open(x,y,...q)).length;if(side)break}if(n)s.fx.tık()};let acc=0;
  return{swipe:go,tap(px,py){const ox=(W-cw*z)/2,oy=105,dx=px-(ox+(p[0]+.5)*z),dy=py-(oy+(p[1]+.5)*z);go(Math.abs(dx)>Math.abs(dy)?dx>0?'sağ':'sol':dy>0?'aşağı':'yukarı')},
   u(dt){s.info=`${lv+1}/3`;acc+=dt;if(mv.length&&acc>.07){acc=0;p=mv.shift();steps++;if(!got&&p[0]===key[0]&&p[1]===key[1]){got=true;s.fx.al();s.say('Anahtar sende',W/2,90)}if(got&&p[0]===ex[0]&&p[1]===ex[1]){mv=[];const q=Math.round(clamp(best/steps,.2,1)*100);s.sc+=q;s.fx.kazan();s.say(`Yol verimi %${q}`,W/2,300,'#c8743a');lv++;if(lv>=3)s.end('Üç labirenti de çözdün.');else build()}}},
   d(){rect(0,0,W,H,grad(s.p.near,'#123f39'));const ox=(W-cw*z)/2,oy=105;rr(ox-10,oy-10,cw*z+20,ch*z+20,14,'#f6f2e2');const cell=(q,f)=>rr(ox+q[0]*z+2,oy+q[1]*z+2,z-4,z-4,6,f);cell(ex,got?'#bfe6cd':'#e9dcc0');for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const X=ox+x*z,Y=oy+y*z;if(!open(x,y,1,0))line(X+z,Y,X+z,Y+z,4,'#1f6b54');if(!open(x,y,0,1))line(X,Y+z,X+z,Y+z,4,'#1f6b54')}line(ox,oy,ox+cw*z,oy,4,'#1f6b54');line(ox,oy,ox,oy+ch*z,4,'#1f6b54');
     const C=q=>[ox+(q[0]+.5)*z,oy+(q[1]+.5)*z];if(!got)spr('anahtar',...C(key),z*.32);spr(got?'bayrak':'sandık',...C(ex),z*.32);const[X,Y]=C(p);circ(X,Y,z*.44,'#1f7a5c33');c.drawImage(s.img,X-z*.46,Y-z*.5,z*.92,z*.92);pill(got?`Şimdi çıkışa · ${steps} adım`:`Önce anahtarı al · ${steps} adım`,W/2,60)}}};

/* ==== 13 Kule Ustası ==== */
G[13]=s=>{const c=HZ.ctx();s.lives=3;s.goal=[10,18,26];s.unit='kat';let b=[{x:180,w:130}],x=60,dir=1,cam=0,fall=null,comb=0;const cols=['#1f7a5c','#c8743a','#2f6fa3','#e9b43c','#a8456b','#3f9c86'];const BH=30,spd=()=>105+b.length*7;
  const drop=()=>{if(s.over)return;const t=b.at(-1),d=x-t.x;if(Math.abs(d)>=t.w){fall={x,w:t.w,y:0,f:cols[b.length%6]};s.hit(x,250);comb=0;return}let w=t.w-Math.abs(d),nx=(x+t.x)/2;if(Math.abs(d)<5){w=t.w;nx=t.x;comb++;if(comb>=3)w=Math.min(130,w+8);s.say('Tam yerinde',W/2,220);s.fx.al()}else{comb=0;s.fx.tık();fall={x:d>0?t.x+t.w/2+Math.abs(d)/2:t.x-t.w/2-Math.abs(d)/2,w:Math.abs(d),y:0,f:cols[b.length%6]}}if(w<9){s.sc=b.length-1;return s.end('Blok çok inceldi.')}b.push({x:nx,w});s.sc=b.length-1;x=dir>0?20:340;if(s.sc>=32)s.end('Kule göğe ulaştı.',3)};
  return{_:()=>({x,t:b.at(-1)}),down:drop,key(k,on){if(on)drop()},u(dt){x+=dir*spd()*dt;if(x>330)dir=-1;if(x<30)dir=1;cam+=(Math.max(0,(b.length-6)*BH)-cam)*Math.min(1,dt*6);if(fall)fall.y+=(200+fall.y*3)*dt},
   d(){K.scene(s.p,s.scene,s.t,0,430+cam*.4);const Y=i=>470-i*BH+cam;rect(0,Y(0)+BH,W,H,s.p.near);const blk=(X,y,w,f)=>{rr(X-w/2,y,w,BH-2,5,f);rect(X-w/2+3,y+3,w-6,5,'#ffffff44');for(let k=X-w/2+14;k<X+w/2-12;k+=22)rr(k,y+11,9,12,4,'#fff3c4aa')};b.forEach((q,i)=>{if(Y(i)<H)blk(q.x,Y(i),q.w,cols[i%6])});blk(x,Y(b.length)-34,b.at(-1).w,cols[b.length%6]);line(x,0,x,Y(b.length)-34,2,'#00000033');if(fall&&fall.y<500)blk(fall.x,Y(b.length-1)+fall.y,fall.w,fall.f);const t=b.at(-1);K.hero(s.img,44,Y(0)+BH+4,44,0,s.col);if(s.t<4)pill('Blok hizaya gelince dokun',W/2,80)}}};

/* ==== 14 Meyve Toplama (fener, şeker, yıldız temaları) ==== */
G[14]=s=>{const c=HZ.ctx();s.T=110;s.goal=[25,60,100];const sk=s.skin,CR=[['Kırmızı','#d8432f'],['Yeşil','#2f9a63'],['Mavi','#2f6fa3'],['Sarı','#e9b43c']];
  const kinds=sk==='fener'?CR.map(q=>({ad:q[0]+' fener',n:'fener',f:q[1]})):sk==='seker'?CR.map(q=>({ad:q[0]+' şeker',n:'şeker',f:q[1]})):sk==='yildiz'?[{ad:'Yıldız',n:'yıldız'},{ad:'Hilal',n:'hilal'},{ad:'Kristal',n:'kristal'},{ad:'Fener',n:'fener'}]:['elma','armut','portakal','üzüm','kiraz','muz'].map(n=>({ad:n[0].toLocaleUpperCase('tr')+n.slice(1),n}));
  let x=180,tx=180,it=[],nx=.6,tgt=s.pick(kinds),ch=11,streak=0;const day=s.gun||0;
  return{rep:true,down(p){tx=p},move(p){tx=p},key(k,on){if(on)tx=clamp(tx+(k==='sol'?-40:k==='sağ'?40:0),30,330)},
   u(dt){x+=clamp(tx-x,-420*dt,420*dt);x=clamp(x,38,322);nx-=dt;ch-=dt;if(ch<=0){let n;do n=s.pick(kinds);while(n===tgt);tgt=n;ch=11;s.fx.tık();s.say('Yeni hedef',W/2,170)}
     if(nx<=0){it.push({k:s.r()<.48?tgt:s.pick(kinds),x:s.ri(30,330),y:-20,v:s.ri(105,150)+s.t*.9,q:s.r()*6,w:day?day*16:(sk==='yildiz'?22:0)});nx=Math.max(.34,.72-s.t*.003)}
     for(const i of it){i.y+=i.v*dt;i.x+=Math.sin(i.y/50+i.q)*i.w*dt*2;if(!i.g&&i.y>452&&i.y<484&&Math.abs(i.x-x)<42){i.g=1;if(i.k===tgt){streak++;const p=streak>=5?3:2;s.sc+=p;s.fx.al();s.burst(i.x,455);if(streak===5)s.say('Seri! +3',W/2,220)}else{streak=0;s.sc=Math.max(0,s.sc-2);s.fx.hata();s.say('−2',i.x,430,'#ffd9cf')}}}it=it.filter(i=>!i.g&&i.y<H+30)},
   d(){K.scene(s.p,s.scene,s.t,0,440);rect(0,500,W,60,s.p.near);if(!sk||sk==='meyve'){for(const q of[30,330]){spr('ağaç',q,440,70)}}for(const i of it)spr(i.k.n,i.x,i.y,18,i.k.f,Math.sin(i.y/40)*.25);
     K.hero(s.img,x,557,42,s.t*10*Math.min(1,Math.abs(tx-x)/10),s.col);poly([[x-42,462],[x+42,462],[x+32,494],[x-32,494]],'#b9803f');for(let k=0;k<5;k++)line(x-34+k*17,464,x-28+k*14,492,2,'#8f5d28');rr(x-46,456,92,10,5,'#d9a45c');
     rr(84,16,192,60,20,'#fffdf6');spr(tgt.n,116,46,17,tgt.f);txt(tgt.ad,146,40,18,'#123f39','left',800);rr(146,56,112,6,3,'#dfe8df');rr(146,56,112*clamp(ch/11,0,1),6,3,'#c8743a');if(s.t<4)pill('Yalnızca gösterileni yakala',W/2,108)}}};

/* ==== 15 Hafıza Kartları (bahçe temaları) ==== */
G[15]=s=>{const c=HZ.ctx();s.goal=[70,120,160];let lv=0,cards=[],sel=[],lock=0,mvs=0,pairs,left,cols,rows,cw,ch,oy;const sk=s.skin;
  const fl=(f,n=6,m)=>(z)=>{SP['çiçek'](z,f);if(n===5)SP['çiçek'](z*.55,'#fffdf6')};const sp=(n,f)=>z=>SP[n](z,f);
  const sets={bahce:[sp('çiçek','#e56b8c'),sp('çiçek','#f0a63c'),sp('çiçek','#8b5fb5'),sp('çiçek','#fffdf6'),fl('#d8432f',5),fl('#2f6fa3',5),sp('ağaç'),sp('fener'),sp('kiraz'),sp('çam')],gul:[fl('#c92b47',5),fl('#e56b8c',5),sp('çiçek','#f3d9a8'),sp('çiçek','#fffdf6'),sp('çiçek','#c92b47'),fl('#f0a63c',5),fl('#8b5fb5',5),sp('fener','#2f9a63'),sp('ağaç'),sp('elma')],gece:[sp('hilal'),sp('yıldız'),sp('fener'),sp('fener','#2f9a63'),sp('kristal'),sp('inci'),sp('bulut'),sp('çam'),sp('çiçek','#8b5fb5'),sp('kitap'in SP?'kitap':'harita')]};
  const set=sets[sk]||['elma','armut','üzüm','muz','yıldız','anahtar','palmiye','hediye','kristal','balon'].map(n=>sp(n));
  const build=()=>{cols=4;rows=lv?5:4;pairs=cols*rows/2;left=pairs;cw=74;ch=lv?78:88;oy=lv?100:110;cards=s.shuf([...Array(pairs*2).keys()].map(i=>({k:i%pairs,o:0,m:0,a:0})));sel=[];mvs=0};build();
  const pick=i=>{const q=cards[i];if(lock>0||!q||q.m||q.o)return;q.o=1;sel.push(i);s.fx.tık();if(sel.length===2){mvs++;const[a,b]=sel.map(j=>cards[j]);if(a.k===b.k){a.m=b.m=1;sel=[];left--;s.sc+=8;s.fx.al();const X=(W-cols*(cw+8)+8)/2+(i%cols)*(cw+8)+cw/2;s.burst(X,oy+Math.floor(i/cols)*(ch+8)+ch/2);if(!left){s.sc+=Math.max(0,Math.round((pairs*2.300-mvs)*3));lock=1.200}}else lock=.85}};
  let cur=0;return{down(x,y){const X=x-(W-cols*(cw+8)+8)/2,Y=y-oy,a=Math.floor(X/(cw+8)),b=Math.floor(Y/(ch+8));if(a>=0&&a<cols&&b>=0&&b<rows)pick(cur=b*cols+a)},key(k,on){if(!on)return;const d={sol:-1,'sağ':1,'yukarı':-cols,'aşağı':cols}[k];if(d)cur=HZ.mod(cur+d,cards.length);else pick(cur)},
   u(dt){s.info=`${mvs} hamle`;for(const q of cards)q.a+=((q.o||q.m?1:0)-q.a)*Math.min(1,dt*12);if(lock>0){lock-=dt;if(lock<=0){if(!left){lv++;if(lv>1)s.end('Bütün eşleri buldun.');else build()}else{for(const i of sel)cards[i].o=0;sel=[]}}}},
   d(){K.scene(s.p,s.scene,s.t,0,470);cards.forEach((q,i)=>{const X=(W-cols*(cw+8)+8)/2+(i%cols)*(cw+8)+cw/2,Y=oy+Math.floor(i/cols)*(ch+8)+ch/2,k=Math.abs(q.a*2-1),f=q.a>.5;at(X,Y,()=>{c.scale(Math.max(.04,k),1);c.globalAlpha=q.m?.75:1;rr(-cw/2,-ch/2+3,cw,ch,13,'#00000026');if(f){rr(-cw/2,-ch/2,cw,ch,13,q.m?'#ddf1e4':sk==='gece'?'#2c6a63':'#fdf8ea');set[q.k](22)}else{rr(-cw/2,-ch/2,cw,ch,13,'#1f6b54');rr(-cw/2+6,-ch/2+6,cw-12,ch-12,9,'#287f65');c.rotate(.785);c.strokeStyle='#f0cb7b';c.lineWidth=2;c.strokeRect(-11,-11,22,22);c.rotate(.785);c.strokeRect(-11,-11,22,22)}});if(i===cur&&s.kb)ring(X,Y,30,2,'#fff')});c.globalAlpha=1;pill(`Tahta ${lv+1}/2 · ${left} çift kaldı`,W/2,60)}}};
}
