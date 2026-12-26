/* Kıble pusulası: manyetik sapma ve cihaz yönü */
(()=>{const HZ=globalThis.HZ,D=Math.PI/180,mod=(a,b)=>((a%b)+b)%b;
/* Dünya Manyetik Modeli WMM2025 (NOAA/BGS, kamu malı), 2025-2029. Dizin: n(n+1)/2+m */
const G=[0,-29351.8,-1410.8,-2556.6,2951.1,1649.3,1361,-2404.1,1243.8,453.6,895,799.5,55.7,-281.1,12.1,-233.2,368.9,187.2,-138.7,-142,20.9,64.4,63.8,76.9,-115.7,-40.9,14.9,-60.7,79.5,-77,-8.8,59.3,15.8,2.5,-11.1,14.2,23.2,10.8,-17.5,2,-21.7,16.9,15,-16.8,0.9,4.6,7.8,3,-0.2,-2.5,-13.1,2.4,8.6,-8.7,-12.9,-1.3,-6.4,0.2,2,-1,-0.6,-0.9,1.5,0.9,-2.7,-3.9,2.9,-1.5,-2.5,2.4,-0.6,-0.1,-0.6,-0.1,1.1,-1,-0.2,2.6,-2,-0.2,0.3,1.2,-1.3,0.6,0.6,0.5,-0.1,-0.4,-0.2,-1.3,-0.7],
H=[0,0,4545.4,0,-3133.6,-815.1,0,-56.6,237.5,-549.5,0,278.6,-133.9,212,-375.6,0,45.4,220.2,-122.9,43,106.1,0,-18.4,16.8,48.8,-59.8,10.9,72.7,0,-48.9,-14.4,-1,23.4,-7.4,-25.1,-2.3,0,7.1,-12.6,11.4,-9.7,12.7,0.7,-5.2,3.9,0,-24.8,12.2,8.3,-3.3,-5.2,7.2,-0.6,0.8,10,0,3.3,0,2.4,5.3,-9.1,0.4,-4.2,-3.8,0.9,-9.1,0,0,2.9,-0.6,0.2,0.5,-0.3,-1.2,-1.7,-2.9,-1.8,-2.3,0,-1.3,0.7,1,-1.4,0,0.6,-0.1,0.8,0.1,-1,0.1,0.2],
DG=[0,12,9.7,-11.6,-5.2,-8,-1.3,-4.2,0.4,-15.6,-1.6,-2.4,-6,5.6,-7,0.6,1.4,0,0.6,2.2,0.9,-0.2,-0.4,0.9,1.2,-0.9,0.3,0.9,0,-0.1,-0.1,0.5,-0.1,-0.8,-0.8,0.8,-0.1,0.2,0,0.5,-0.1,0.3,0.2,0,0.2,0,-0.1,0.1,0.3,-0.3,0,0.3,-0.1,0.1,-0.1,0.1,0,0.1,0.1,0,-0.3,0,-0.1,-0.1,0,0,0,0,0,0,0,-0.1,0,0,-0.1,-0.1,-0.1,-0.1,0,0,0,0,0,0,0.1,0,0,0,-0.1,0,-0.1],
DH=[0,0,-21.5,0,-27.7,-12.1,0,4,-0.3,-4.1,0,-1.1,4.1,1.6,-4.4,0,-0.5,2.2,0.4,1.7,1.9,0,0.3,-1.6,-0.4,0.9,0.7,0.9,0,0.6,0.5,-0.8,0,-1,0.6,-0.2,0,-0.2,0.5,-0.4,0.4,-0.5,-0.6,0.3,0.2,0,-0.3,0.3,-0.3,0.3,0.2,-0.1,-0.2,0.4,0.1,0,0,0,-0.2,0.1,-0.1,0.1,0,-0.1,0.2,0,0,0,0.1,0,0.1,0,0,0.1,0,0,0,0,0,0,0,-0.1,0.1,0,0,0,0,0,0,0,-0.1];
/* Pusulanın gösterdiği kuzey ile gerçek kuzey arasındaki açı (doğu +) */
HZ.sapma=(lat,lon,ms=Date.now())=>{const t=Math.min(6,(ms-Date.UTC(2025,0,1))/315576e5),a=6378.137,e2=.00669437999014,sf=Math.sin(lat*D),cf=Math.cos(lat*D),N=a/Math.sqrt(1-e2*sf*sf),px=N*cf,pz=N*(1-e2)*sf,r=Math.hypot(px,pz),st=px/r,ct=pz/r;
  const P=[1],Q=[0];// Schmidt yarı normalize Legendre ve türevi (kutup açısına göre)
  let X=0,Y=0,Z=0;
  for(let n=1;n<=12;n++){const rr=(6371.2/r)**(n+2);for(let m=0;m<=n;m++){const i=n*(n+1)/2+m,j=i-n,k=j-n+1;let p,q;
    if(m===n){const c=n===1?1:Math.sqrt(1-1/(2*n));p=c*st*P[j-1];q=c*(st*Q[j-1]+ct*P[j-1])}
    else{const c=Math.sqrt(n*n-m*m),b=m<n-1?Math.sqrt((n-1)**2-m*m):0;p=((2*n-1)*ct*P[j]-(b?b*P[k]:0))/c;q=((2*n-1)*(ct*Q[j]-st*P[j])-(b?b*Q[k]:0))/c}
    P[i]=p;Q[i]=q;const g=G[i]+t*DG[i],h=H[i]+t*DH[i],cm=Math.cos(m*lon*D),sm=Math.sin(m*lon*D);
    X+=rr*(g*cm+h*sm)*q;Y+=rr*m*(g*sm-h*cm)*p/Math.max(st,1e-9);Z-=(n+1)*rr*(g*cm+h*sm)*p}}
  const psi=Math.atan2(pz,px)-Math.atan2(sf,cf);return Math.atan2(Y,X*Math.cos(psi)-Z*Math.sin(psi))/D};
/* Ekranın cihaza göre dönüşü. iPad'de screen.orientation.angle yatayda 0, dikeyde 90 döner;
   sensör ise hep dik tutuşa göredir. Bu yüzden Apple'da window.orientation, yoksa yön adı kullanılır. */
HZ.ekranAci=(elma,w=globalThis)=>{const s=w.screen?.orientation;if(elma){if(typeof w.orientation==='number')return mod(w.orientation,360);return{'portrait-primary':0,'landscape-primary':90,'portrait-secondary':180,'landscape-secondary':270}[s?.type]??0}return s?.angle??mod(w.orientation||0,360)};
/* Ekranın üst kenarının baktığı yön (cihaz eğikken de), sensörün kendi sıfırına göre */
const ust=(al,be,ga,t)=>{const a=al*D,b=be*D,g=ga*D,s=Math.sin(t*D),c=Math.cos(t*D),
  xE=Math.cos(a)*Math.cos(g)-Math.sin(a)*Math.sin(b)*Math.sin(g),xN=Math.sin(a)*Math.cos(g)+Math.cos(a)*Math.sin(b)*Math.sin(g),yE=-Math.cos(b)*Math.sin(a),yN=Math.cos(a)*Math.cos(b);
  return mod(Math.atan2(s*xE+c*yE,s*xN+c*yN)/D,360)};
/* Olayları gerçek kuzeye göre yöne çevirir. Dönen: {h yön, acc hata payı, egik} ya da {bekle:1} */
HZ.yonOku=()=>{let fark=null,son=null;const y=(a,b)=>mod(a-b+180,360)-180;return(e,t,sap)=>{
  const be=e.beta||0,ga=e.gamma||0,egik=Math.cos(be*D)*Math.cos(ga*D)<.55;
  if(e.webkitCompassHeading!==undefined){const c=e.webkitCompassAccuracy;if(e.webkitCompassHeading===null||e.webkitCompassHeading<0||c<0)return{bekle:1};
    if(e.alpha==null)return{h:mod(e.webkitCompassHeading+t+sap,360),acc:c??null,egik};
    const f=e.webkitCompassHeading-ust(e.alpha,be,ga,0);if(fark===null)fark=f;else if(!egik)fark+=y(f,fark)*.12;
    return{h:mod(ust(e.alpha,be,ga,t)+fark+sap,360),acc:c??null,egik}}
  if(!e.absolute||e.alpha==null)return null;const h=ust(e.alpha,be,ga,t)+sap;son=son===null?h:son+y(h,son)*.25;return{h:mod(son,360),acc:null,egik}}};
})();
