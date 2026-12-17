// Style 1: Overprint. Flat inks that blend where they overlap.
const OVERPRINT=(()=>{
// name, [paper, four inks], motif, scale, overlap, variation, dots, sway, tempo, text position, type
const PL=[
['Workshop',['#ece8e0','#d23a2e','#1c6b4a','#e0a030','#20306b'],'bauble',4,55,50,40,60,30,'bottom','sans'],
['Nordic',['#f4f1ea','#e0453a','#7fb6c9','#1f4e79','#f0b8b0'],'forest',5,60,50,30,60,30,'bottom','sans'],
['Candy',['#fbeef0','#e5304b','#f58ba0','#2f8f6b','#ffc247'],'letters',4,45,40,40,60,30,'bottom','serif'],
['Moss',['#eef0e6','#14553a','#5fa36a','#c9d36b','#d9452f'],'forest',4,55,60,30,60,30,'corners','sans'],
['Citrus',['#faf3e3','#ee6c2b','#f4b12f','#2a7f62','#b3223a'],'stars',4,60,50,30,60,30,'bottom','sans'],
['Snow',['#ffffff','#d6252e','#12613f','#8fc1dd','#1b2452'],'letters',4,60,60,30,60,30,'corners','sans'],
['Berry',['#f3e7ea','#8f1d4b','#e2506b','#f0a35a','#2d5d57'],'bauble',6,75,70,20,60,30,'top','serif'],
['Midnight',['#10162e','#e5484d','#2fa37c','#e9a63a','#4b74e0'],'forest',6,70,60,60,60,30,'corners','sans'],
['Evergreen',['#12392b','#e23b2c','#f3efe2','#e6a93a','#7fb59a'],'forest',5,60,50,30,60,30,'top','serif'],
['Velvet',['#6d1220','#e9b04a','#f2c4bd','#f6efe6','#d8483c'],'bauble',3,65,60,30,60,30,'bottom','serif']];
const SL=[['scale','Scale','From a few large forms to many',2,9],['overlap','Overlap','How much the inks print over each other',0,100],['chaos','Variation','From orderly to playful',0,100],['dots','Dots','Loose dots across the card',0,100],['sway','Movement','How far everything travels',0,100],['tempo','Tempo','Speed of the motion',10,90]];
const OPT={form:[['letters','Letters'],['forest','Forest'],['bauble','Baubles'],['stars','Stars']],type:[['sans','Sans'],['serif','Serif']],pos:[['corners','Corners'],['top','Top'],['bottom','Bottom']]};
const WORDS=['GOD JUL','JOLLY','PEACE','CHEER','SNOW','GLAD','2027','SLEIGH','LIGHT'];
let S,ox=0,oy=0;

const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const con=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const best=(p,list)=>[...list].sort((a,b)=>con(p,b)-con(p,a))[0];
const ink=()=>{const p=S.cols[0],k=best(p,S.cols.slice(1));return con(p,k)>=5?k:best(p,['#141414','#ffffff'])};
const pair=()=>[ink(),S.cols[0]];

// the same number and settings always give the same card
const rand=(x,y,n)=>{let h=Math.imul(x+911,374761393)^Math.imul(y+677,668265263)^Math.imul(S.seed+n*7919,1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,2246822519);return((h^h>>>16)>>>0)/4294967296};
const T=Math.PI*2,Q=T/4,SANS='"Archivo Black","Arial Black",sans-serif',SERIF='"Abril Fatface","Bodoni 72",Georgia,serif';
const face=()=>S.type==='serif'?SERIF:SANS;
const ease=f=>f<.5?4*f**3:1-((2-2*f)**3)/2;
const step=p=>{const n=Math.floor(p);return n+ease(Math.min(1,Math.max(0,(p-n-.2)/.8)))};
const wave=p=>Math.sin(p*Q);
// four inks in an order that depends on the card's number; neighbours always differ
const tint=i=>{const o=[1,2,3,4];for(let k=3;k>0;k--){const j=Math.floor(rand(k,0,90)*(k+1));[o[k],o[j]]=[o[j],o[k]]}return S.cols[o[((i%4)+4)%4]]};
const poly=(g,pts)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
const FORMS={
  // each word keeps to its own line; only letters in the same word print over each other
  letters(g,A,P){
    const words=(S.word.trim().toUpperCase()||'JOY').split(/\s+/).map(w=>[...w]),c=S.chaos/100,sw=S.sway/100,rows=words.length,gap=A.h*.05,rh=(A.h-gap*(rows-1))/rows,v=.04+.32*S.overlap/100;
    let hue=-1;
    words.forEach((ch,r)=>{
      g.font=`100px ${face()}`;
      const M=ch.map(l=>{const b=g.measureText(l);return{l,left:b.actualBoundingBoxLeft,w:b.actualBoundingBoxLeft+b.actualBoundingBoxRight,up:b.actualBoundingBoxAscent,down:b.actualBoundingBoxDescent}});
      const lap=M.map((a,i)=>i?Math.min(a.w,M[i-1].w)*v:0),total=M.reduce((a,b,i)=>a+b.w-lap[i],0),up=Math.max(...M.map(a=>a.up)),down=Math.max(0,...M.map(a=>a.down)),tall=up+down;
      // as wide as the card allows, stretched a little taller when there is room
      const room=1+.3*Math.max(c,sw),sy=Math.min(rh/tall/room,A.w/total*1.6),sx=Math.min(A.w/total,sy),H=tall*sy,free=Math.min((rh-H)/2,H*.2);
      let x=A.x+(A.w-total*sx)/2;const base=A.y+r*(rh+gap)+(rh-H)/2+up*sy;
      M.forEach((a,i)=>{
        // a random ink for every letter, never the same as the one before
        const n=Math.floor(rand(r,i,5)*(hue<0?4:3));hue=hue>=0&&n>=hue?n+1:n;
        x-=lap[i]*sx;const side=(i%2?1:-1)*(rand(r,0,2)<.5?1:-1),y=base+free*(side*c*.5+wave(P(x,base)+i*.9)*sw*.5);
        g.save();g.translate(x+a.left*sx,y);g.scale(sx,sy);g.fillStyle=S.cols[1+hue];g.textAlign='left';g.textBaseline='alphabetic';g.fillText(a.l,0,0);g.restore();
        x+=a.w*sx;
      });
    });
  },
  // cut-paper trees that slide past one another
  forest(g,A,P,m){
    const n=S.scale+1,c=S.chaos/100,sw=S.sway/100,foot=A.y+A.h,gap=A.w/n;
    for(let i=0;i<n;i++){
      const tall=.5+.5*rand(i,0,10),p=P(A.x+(i+.5)*gap,foot)+i*.9,H=A.h*(.45+.5*(c*tall+(1-c)*(i%2?.9:.55)))*(1+.07*sw*wave(p*1+1)),W=Math.min(gap*(1.05+S.overlap/100*1.5),H*.85);
      const x=Math.max(A.x+W*.46,Math.min(A.x+A.w-W*.46,A.x+(i+.5)*gap+(rand(i,0,11)-.5)*gap*.5*c+wave(p)*gap*.55*sw)),kind=Math.floor((i*.618+rand(0,0,12))%1*4),y0=foot-H;
      g.fillStyle=tint(i);const trunk=H*.09,h=H-trunk;
      if(kind===0){g.beginPath();for(let t=0;t<3;t++){const a=y0+h*[0,.24,.5][t],b=y0+h*[.42,.7,1][t],w=W/2*[.56,.78,1][t];g.moveTo(x,a);g.lineTo(x+w,b);g.lineTo(x-w,b);g.closePath()}g.fill()}
      if(kind===1)poly(g,[[x,y0],[x+W*.42,y0+h],[x-W*.42,y0+h]]);
      if(kind===2){g.beginPath();const r=Math.min(W/2,h/2.2);let y=y0+h;for(let t=0;t<9&&y>y0+2;t++){const q=Math.min(r*Math.pow(.78,t),y-y0);g.moveTo(x-q,y);g.arc(x,y,q,Math.PI,T);g.closePath();y-=q}g.fill()}
      if(kind===3){g.beginPath();g.moveTo(x,y0);g.bezierCurveTo(x+W*.5,y0+h*.45,x+W*.5,y0+h,x,y0+h);g.bezierCurveTo(x-W*.5,y0+h,x-W*.5,y0+h*.45,x,y0);g.fill()}
      g.fillStyle=tint(i+1);g.fillRect(x-m*.009,foot-trunk*(kind===3?3.4:1.6),m*.018,trunk*(kind===3?3.4:1.6));
    }
  },
  // big baubles gliding up and down on their threads
  bauble(g,A,P,m){
    const n=S.scale,c=S.chaos/100,sw=S.sway/100,ws=[];let sum=0;for(let i=0;i<n;i++){ws.push(1+1.3*c*rand(i,0,20));sum+=ws[i]}
    let x=A.x;for(let i=0;i<n;i++){
      const W=A.w*ws[i]/sum,r=Math.min(W/2*(1+S.overlap/100*.95),A.h*.27),cx=Math.max(A.x+r,Math.min(A.x+A.w-r,x+W/2));x+=W;
      const top=A.y+r*1.35,bot=A.y+A.h-r,mid=top+(bot-top)*((i%2?.28:.72)*(1-c)+c*rand(i,0,21)),hi=mid-(mid-top)*sw,lo=mid+(bot-mid)*sw,p=P(cx,A.y+A.h/2);
      const cy=(hi+lo)/2+(lo-hi)/2*Math.sin((p+i*1.45+rand(i,0,22)*c)*Q),a=tint(i),b=tint(i+1+(i>>2)),kind=Math.floor((i*.618+rand(0,0,23))%1*5),turn=S.sway?step(p+i*.3)*Q:0;
      g.fillStyle=ink();const y0=S.mark&&S.pos!=='bottom'?A.y:0;g.fillRect(cx-m*.0016,y0,m*.0032,Math.max(0,cy-r*1.16-y0));g.fillStyle=b;g.fillRect(cx-r*.15,cy-r*1.17,r*.3,r*.24);
      g.save();g.translate(cx,cy);g.rotate(turn);g.fillStyle=a;g.beginPath();g.arc(0,0,r,0,T);
      if(kind===2)g.arc(0,0,r*.5,T,0,true);g.fill();
      if(kind===1){g.fillStyle=b;g.beginPath();g.arc(0,0,r,0,Math.PI);g.fill()}
      if(kind===2){g.fillStyle=b;g.beginPath();g.arc(0,0,r*.32,0,T);g.fill()}
      if(kind===3){g.fillStyle=b;g.beginPath();g.arc(0,0,r,0,T);g.clip();for(let j=-3;j<4;j+=2)g.fillRect(-r,j*r/4-r/8,2*r,r/4)}
      if(kind===4){g.fillStyle=b;g.beginPath();g.arc(r*.5,0,r*.5,0,T);g.fill()}
      g.restore();
    }
  },
  // paper stars turning on top of each other
  stars(g,A,P){
    const n=S.scale+1,ratio=A.w/A.h,cols=Math.max(1,Math.round(Math.sqrt(n*ratio))),rows=Math.ceil(n/cols),c=S.chaos/100,sw=S.sway/100,cw=A.w/cols,rh=A.h/rows;
    for(let i=0;i<n;i++){
      const row=Math.floor(i/cols),inRow=row===rows-1?n-row*cols:cols,col=i-row*cols,R=Math.min(Math.max(cw,rh)*.5*(1+S.overlap/100*.55),A.w*.47,A.h*.47)*(1-.45*c*rand(i,0,30));
      let x=A.x+A.w/2+(col-(inRow-1)/2)*cw+(rand(i,0,31)-.5)*cw*.6*c,y=A.y+(row+.5)*rh+(rand(i,0,32)-.5)*rh*.4*c;const p=P(x,y);
      x+=wave(p+i)*cw*.12*sw;y+=wave(p+i+1)*rh*.12*sw;x=Math.max(A.x+R,Math.min(A.x+A.w-R,x));y=Math.max(A.y+R,Math.min(A.y+A.h-R,y));
      const k=[4,5,8,6,12][Math.floor((i*.618+rand(0,0,33))%1*5)],q=[.3,.45,.5,.5,.7][[4,5,8,6,12].indexOf(k)],t=S.sway?step(p)*Q*(i%2?-1:1):0,pts=[];
      for(let j=0;j<k*2;j++){const a=j*Math.PI/k-Q+t,l=j%2?R*q:R;pts.push([x+Math.cos(a)*l,y+Math.sin(a)*l])}
      g.fillStyle=tint(i);poly(g,pts);
      if(rand(i,0,34)<.6){g.fillStyle=tint(i+1);g.beginPath();g.arc(x,y,R*q*.55,0,T);g.fill()}
    }
  }
};
let gp=null;
function grain(g,w,h){
  if(!gp){gp=document.createElement('canvas');gp.width=gp.height=700;const q=gp.getContext('2d'),r=Math.random;for(let i=0;i<26000;i++){q.fillStyle=i%2?'#fff':'#000';q.globalAlpha=.02+.09*r();q.fillRect(r()*700,r()*700,1+r()*.8,1)}}
  const k=Math.min(w,h)/900;g.save();g.scale(k,k);g.fillStyle=g.createPattern(gp,'repeat');g.fillRect(0,0,w/k,h/k);g.restore();
}
function draw(g,w,h,ph){
  const m=Math.min(w,h),u=m/100,M=6*u,B=S.cols[0],K=ink(),A={x:M,y:M,w:w-2*M,h:h-2*M},t=S.txt.map(a=>a.trim().toUpperCase());
  g.fillStyle=B;g.fillRect(0,0,w,h);g.textAlign='left';g.textBaseline='alphabetic';
  let type=()=>{};
  if(S.mark){
    const small=`${2.5*u}px ${SANS}`;
    if(S.pos==='corners'){
      A.y+=7*u;A.h-=14*u;
      type=()=>{g.font=small;const put=(i,r,y)=>{g.textAlign=r?'right':'left';g.fillText(t[i],r?w-M:M,y,(w-2*M)*.49)};put(0,0,M+1.9*u);put(1,1,M+1.9*u);put(2,0,h-M);put(3,1,h-M)};
    }else{
      g.font=`100px ${face()}`;const fs=t[2]?Math.min((w-2*M)/g.measureText(t[2]).width*100,15*u):0,cap=fs*.72,H=cap+(t[0]||t[1]?5.2*u:0)+(t[3]?5.6*u:0),y0=S.pos==='top'?M:h-M-H;
      if(S.pos==='top')A.y+=H+3*u;A.h-=H+3*u;
      type=()=>{let y=y0;g.textAlign='left';if(t[0]||t[1]){g.font=small;g.fillText(t[0],M,y+1.9*u,(w-2*M)*.49);g.textAlign='right';g.fillText(t[1],w-M,y+1.9*u,(w-2*M)*.49);g.textAlign='left';y+=5.2*u}
        if(fs){g.font=`${fs}px ${face()}`;g.fillText(t[2],M-fs*.03,y+cap);y+=cap}
        if(t[3]){g.font=small;g.fillText(t[3],M,y+5.4*u)}};
    }
  }
  const P=(x,y)=>ph-Math.hypot(x-w/2-ox*m,y-h/2-oy*m)/m*.9;
  // light paper: inks darken each other as in print. dark paper: they add light instead
  g.save();g.globalCompositeOperation=lum(B)>.18?'multiply':'screen';
  FORMS[S.form](g,A,P,m,w,h,ph);
  const n=Math.round(S.dots/100*16*Math.sqrt(A.w*A.h)/m);
  for(let i=0;i<n;i++){const r=u*(1.6+2.6*rand(i,0,50)),x=A.x+r+(A.w-2*r)*rand(i,1,50),y=A.y+r+(A.h-2*r)*((i+rand(i,2,50))/n),p=P(x,y)+i*1.3,s=S.sway/100*7*u;g.fillStyle=tint(i+Math.floor(rand(i,3,50)*4));g.beginPath();g.arc(Math.max(r,Math.min(w-r,x+Math.cos(p*Q)*s)),Math.max(A.y+r,Math.min(A.y+A.h-r,y+Math.sin(p*Q)*s)),r,0,T);g.fill()}
  g.restore();
  g.fillStyle=K;g.textBaseline='alphabetic';type();
  if(S.grain)grain(g,w,h);
}
const pick=a=>a[Math.floor(Math.random()*a.length)],R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const start=(i,seed)=>{const p=PL[i];return{place:p[0],cols:[...p[1]],form:p[2],scale:p[3],overlap:p[4],chaos:p[5],dots:p[6],sway:p[7],tempo:p[8],pos:p[9],type:p[10],word:'JOLLY',o:[0,0],seed}};
const shuffle=(S,seed)=>{const p=pick(PL.filter(q=>q[0]!==S.place));return{...S,place:p[0],cols:[...p[1]],form:pick(OPT.form.filter(f=>f[0]!==S.form))[0],type:pick(['sans','serif']),pos:pick(['corners','top','bottom','bottom']),scale:R(3,7),overlap:R(30,95),chaos:R(20,90),dots:pick([0,15,30,45,60]),sway:R(45,85),tempo:R(22,40),o:[0,0],word:WORDS.includes(S.word)?pick(WORDS.filter(x=>x!==S.word)):S.word,seed}};
return{moods:PL,SL,OPT,start,shuffle,pair:c=>{S=c;return pair()},draw:(g,c,w,h,ph,x,y)=>{S=c;ox=x;oy=y;draw(g,w,h,ph)}};
})();
