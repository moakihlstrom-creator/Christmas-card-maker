// Style 2: Geometric. Calm shapes, half solid and half drawn in fine lines.
const GEOMETRIC=(()=>{
// name, [ground, form, accent], motif, scale, lines, variation, accents, delay, tempo, text position
const PL=[
['Spruce',['#0f3d2e','#f2efe6','#d4322c'],'spruce',4,9,30,60,60,35,'corners'],
['Berry',['#c4262e','#fbf3ec','#0f3d2e'],'star',2,9,40,50,50,35,'corners'],
['Snow',['#f4f5f2','#12402f','#cf2e2a'],'ornament',4,10,40,50,60,35,'corners'],
['Gold',['#0b2b22','#d9a441','#f5efe0'],'ribbon',4,5,50,40,60,35,'bottom'],
['Frost',['#dce8e2','#b3202a','#12402f'],'spruce',5,7,60,70,70,35,'bottom'],
['Wine',['#7d111d','#f6c9c4','#e9b44c'],'ornament',3,12,60,60,50,35,'bottom'],
['Night',['#121a17','#e5392f','#f3efe4'],'star',3,7,50,40,70,35,'top'],
['Rose',['#f3c3c0','#a3141f','#12402f'],'ribbon',3,7,40,50,50,35,'corners']];
const SL=[['room','Scale','From one large form to several',2,7],['lines','Lines','How fine the line work is',3,16],['chaos','Variation','From strict to free',0,100],['accent','Accents','How often the third colour appears',0,100],['lift','Lift','How far the ornaments glide up and down',0,100],['delay','Delay','How the motion spreads',0,100],['tempo','Tempo','Speed of the motion',15,100]];
const OPT={form:[['spruce','Spruce'],['ornament','Ornament'],['ribbon','Ribbon'],['star','Star']],pos:[['corners','Corners'],['top','Top'],['bottom','Bottom']]};
let S,ox=0,oy=0;

const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const con=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const best=(p,list)=>[...list].sort((a,b)=>con(p,b)-con(p,a))[0];
const ink=()=>{const[p,k]=S.cols;return con(p,k)>=4.5?k:best(p,['#111111','#ffffff'])};
const pair=()=>[ink(),S.cols[0]];

// the same number and settings always give the same card
const rand=(x,y,n)=>{let h=Math.imul(x+911,374761393)^Math.imul(y+677,668265263)^Math.imul(S.seed+n*7919,1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,2246822519);return((h^h>>>16)>>>0)/4294967296};
const ease=f=>f<.5?4*f**3:1-((2-2*f)**3)/2;
// each step rests for a while, then moves
const step=p=>{const n=Math.floor(p);return n+ease(Math.min(1,Math.max(0,(p-n-.25)/.75)))};
const T=Math.PI*2,Q=T/4;
const disc=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,T);g.fill()};
const wedge=(g,x,y,r,a,b,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.arc(x,y,r,a,b);g.closePath();g.fill()};
const arcs=(g,x,y,r0,r1,n,a,b)=>{const h=g.lineWidth/2;for(let i=0;i<=n;i++){const r=r0+(r1-h-r0)*i/n;if(r<=h)continue;g.beginPath();g.arc(x,y,r,a,b);g.stroke()}};
const FORMS={
  // a tree of stacked domes, half solid and half drawn, turning like a paper ornament
  spruce(g,A,P,F,K){
    const n=S.room,c=S.chaos/100,grow=.25+.55*rand(0,0,1),w=[];let sum=0;for(let i=0;i<n;i++){w.push(1+i*grow);sum+=w[i]}
    const top=A.h*.1,k=Math.min((A.h-top)/sum,A.w*(.5+.35*c)/w[n-1]),H=sum*k,cx=A.x+A.w*(rand(0,0,2)<c*.8?(rand(0,0,3)<.5?.34:.66):.5);
    let y=A.y+A.h-H;
    const R=Math.min(A.w,A.h)*(.14+.12*rand(0,0,4)),side=cx>A.x+A.w*.5||(cx===A.x+A.w*.5&&rand(0,0,5)<.5)?-1:1;
    if(S.accent>0)disc(g,side<0?A.x+R:A.x+A.w-R,A.y+R,R,K);
    for(let i=0;i<n;i++){
      const r=w[i]*k,b=y+r,t=step(P(cx,b)),dir=(rand(i,0,6)<c?rand(i,0,7)<.5:i%2)?1:-1;
      g.save();g.translate(cx,b);g.scale(Math.cos(t*Math.PI)*dir||.001,1);
      wedge(g,0,0,r,Math.PI,Math.PI+Q,F);arcs(g,0,0,r*.06,r,S.lines,Math.PI+Q,T);
      g.beginPath();g.moveTo(0,-g.lineWidth/2);g.lineTo(r,-g.lineWidth/2);g.stroke();
      if(rand(i,1,8)<S.accent/100){const q=r*.2;disc(g,-r*.42,-r*.36,q,K)}
      g.restore();y+=r;
    }
    disc(g,cx,A.y+A.h-H-w[0]*k*.3,w[0]*k*.3,S.accent>0?K:F);
  },
  // baubles on threads, each split into solid and drawn parts
  ornament(g,A,P,F,K){
    const n=Math.max(2,Math.round(S.room*(A.w>A.h*1.2?1.5:.8))),c=S.chaos/100,w=[];let sum=0;for(let i=0;i<n;i++){w.push(1+c*2.2*rand(i,0,1));sum+=w[i]}
    let x=A.x;const gap=A.w*.02;
    for(let i=0;i<n;i++){
      const W=(A.w-gap*(n-1))*w[i]/sum,r=Math.min(W/2,A.h*.46),cx=x+W/2,low=A.h-2*r,y0=A.y+r+low*(.12+.88*rand(i,0,2));x+=W+gap;
      // the bauble glides between its highest and lowest point, each column out of step with the next
      const l=S.lift/100,hi=y0-(y0-A.y-r)*l*.92,lo=y0+(A.y+A.h-r-y0)*l,p=P(cx,y0),t=step(p);
      const cy=(hi+lo)/2+(lo-hi)/2*Math.sin((p+i*1.4+rand(i,0,8))*Q);
      g.beginPath();g.moveTo(cx,A.y);g.lineTo(cx,cy-r);g.stroke();
      // a second, smaller bauble where the column leaves room for it
      const room=cy-r-A.y,r2=Math.min(r*.45,(hi-r-A.y)*.3);if(r2>A.w*.03&&rand(i,0,3)<.35+c*.5)disc(g,cx,A.y+room*.5,r2,rand(i,0,4)<S.accent/100?K:F);
      const below=A.y+A.h-lo-r,r3=Math.min(r*.6,below*.4);if(r3>A.w*.05){g.beginPath();g.moveTo(cx,cy+r);g.lineTo(cx,A.y+A.h-2*r3);g.stroke();arcs(g,cx,A.y+A.h-r3,r3*.1,r3,Math.max(2,S.lines>>1),0,T)}
      const k=Math.floor(rand(i,0,5)*4),acc=rand(i,0,6)<S.accent/100;
      g.save();g.translate(cx,cy);g.rotate((Math.floor(rand(i,0,7)*4)+t)*Q);
      if(k===0){wedge(g,0,0,r,0,Math.PI,F);arcs(g,0,0,r*.08,r,S.lines,Math.PI,T);if(acc)disc(g,0,r*.5,r*.24,K)}
      if(k===1){wedge(g,0,0,r,0,Q,F);wedge(g,0,0,r,2*Q,3*Q,F);arcs(g,0,0,r*.08,r,S.lines,Q,2*Q);arcs(g,0,0,r*.08,r,S.lines,3*Q,T);if(acc)disc(g,0,0,r*.26,K)}
      if(k===2){disc(g,0,0,r,F);g.fillStyle=acc?K:S.cols[0];g.beginPath();g.arc(0,-r/2,r/2,0,T);g.fill();g.strokeStyle=S.cols[0];arcs(g,0,r/2,r*.05,r/2,Math.max(2,S.lines>>1),0,T);g.strokeStyle=F}
      if(k===3){arcs(g,0,0,r,r,1,0,T);g.save();g.beginPath();g.arc(0,0,r,0,T);g.clip();for(let j=1;j<S.lines;j++){const y=r*j/S.lines;g.beginPath();g.moveTo(-r,y);g.lineTo(r,y);g.stroke()}g.fillStyle=F;g.fillRect(-r,-r,2*r,r);g.restore();if(acc)disc(g,0,0,r*.36,K)}
      g.restore();
    }
  },
  // one long gift ribbon wandering through a grid of quarter turns
  ribbon(g,A,P,F,K){
    const s0=Math.min(A.w,A.h)/S.room,nx=Math.max(2,Math.round(A.w/s0)),ny=Math.max(2,Math.round(A.h/s0)),s=Math.min(A.w/nx,A.h/ny),X0=A.x+(A.w-nx*s)/2,Y0=A.y+(A.h-ny*s)/2,c=S.chaos/100,L=Math.max(2,Math.round(S.lines/2)),bw=.36;
    for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
      const cx=X0+(x+.5)*s,cy=Y0+(y+.5)*s,base=rand(x,y,1)<.25+c*.35?(x+y+1)&1:(x+y)&1,t=rand(x,y,2)<.35+c*.4?step(P(cx,cy)):0;
      g.save();g.translate(cx,cy);g.rotate((base+t)*Q);
      for(const d of[0,1]){g.save();g.rotate(d*Math.PI);g.translate(-s/2,-s/2);
        if((rand(x,y,3+d)<.5)){g.save();g.strokeStyle=F;g.lineWidth=s*bw;g.beginPath();g.arc(0,0,s/2,0,Q);g.stroke();g.restore()}
        else arcs(g,0,0,s*(.5-bw/2)+g.lineWidth/2,s*(.5+bw/2),L,0,Q);
        g.restore()}
      g.restore();
    }
    for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++)if(rand(x,y,9)<S.accent/220&&x&&y&&x<nx&&y<ny){const px=X0+x*s,py=Y0+y*s;disc(g,px,py,s*(.2+.03*Math.sin(P(px,py)*Q)),K)}
  },
  // four-pointed stars built from quarters that trade places
  star(g,A,P,F,K){
    const s0=Math.min(A.w,A.h)/Math.max(1,S.room-1),nx=Math.max(1,Math.round(A.w/s0)),ny=Math.max(1,Math.round(A.h/s0)),W=A.w/nx,H=A.h/ny,c=S.chaos/100;
    for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
      const cx=A.x+(x+.5)*W,cy=A.y+(y+.5)*H,small=nx*ny>2&&rand(x,y,1)<c*.35,s=Math.min(W,H)/2*(small?.5:1),t=step(P(cx,cy)),m=Math.floor(rand(x,y,2)*3);
      g.save();g.translate(cx,cy);g.rotate(t*Q);
      for(let q=0;q<4;q++){
        g.save();g.rotate(q*Q);
        const solid=m===0?q%2===0:m===1?q!==Math.floor(rand(x,y,3)*4):rand(x*5+q,y,4)<.6;
        if(solid){g.fillStyle=F;g.beginPath();g.moveTo(0,0);g.lineTo(s,0);g.arc(s,s,s,-Q,-2*Q,true);g.closePath();g.fill()}
        else{g.beginPath();g.rect(0,0,s,s);g.save();g.clip();for(let i=0;i<S.lines;i++){g.beginPath();g.arc(s,s,s+s*.4142*i/S.lines+g.lineWidth/2,0,T);g.stroke()}g.restore()}
        if(rand(x*5+q,y,5)<S.accent/130)disc(g,s*.71,s*.71,s*.29,K);
        else if(rand(x*5+q,y,6)<.3+c*.3)arcs(g,s,s,s*.1,s*.86,S.lines,-2*Q,-Q);
        g.restore();
      }
      g.restore();
    }
  }
};
let gp=null;
function grain(g,w,h){
  if(!gp){gp=document.createElement('canvas');gp.width=gp.height=512;const q=gp.getContext('2d');for(let i=0;i<14000;i++){q.fillStyle=i%2?'#fff':'#000';q.globalAlpha=.02+.07*Math.random();q.fillRect(Math.random()*512,Math.random()*512,1.1,1.1)}}
  const k=Math.min(w,h)/900;g.save();g.scale(k,k);g.fillStyle=g.createPattern(gp,'repeat');g.fillRect(0,0,w/k,h/k);g.restore();
}
function draw(g,w,h,ph){
  const m=Math.min(w,h),u=m/100,M=7*u,[B,F,K]=S.cols,f=3.1*u,lh=4*u;
  g.fillStyle=B;g.fillRect(0,0,w,h);
  const A={x:M,y:M,w:w-2*M,h:h-2*M},t=S.txt.map(a=>a.trim());
  if(S.mark){
    g.font=`600 ${f}px "Familjen Grotesk",system-ui,sans-serif`;g.fillStyle=ink();g.textBaseline='alphabetic';
    const put=(i,right,y)=>{g.textAlign=right?'right':'left';g.fillText(t[i],right?w-M:M,y,(w-2*M)*.49)},up=M+f*.75,dn=h-M;
    if(S.pos==='corners'){put(0,0,up);put(1,1,up);put(2,0,dn);put(3,1,dn);A.y+=8*u;A.h-=16*u}
    else if(S.pos==='top'){put(0,0,up);put(1,0,up+lh);put(2,1,up);put(3,1,up+lh);A.y+=12*u;A.h-=12*u}
    else{put(0,0,dn-lh);put(1,0,dn);put(2,1,dn-lh);put(3,1,dn);A.h-=12*u}
  }
  const P=(x,y)=>ph-Math.hypot(x-w/2-ox*m,y-h/2-oy*m)/m*S.delay/60;
  g.save();g.beginPath();g.rect(A.x,A.y,A.w,A.h);g.clip();g.strokeStyle=F;g.lineWidth=Math.max(.9,m*.0026);FORMS[S.form](g,A,P,F,K);g.restore();
  if(S.grain)grain(g,w,h);
}
const pick=a=>a[Math.floor(Math.random()*a.length)],R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const start=(i,seed)=>{const p=PL[i];return{place:p[0],cols:[...p[1]],form:p[2],room:p[3],lines:p[4],chaos:p[5],accent:p[6],delay:p[7],tempo:p[8],pos:p[9],lift:55,o:[0,0],seed}};
const shuffle=(S,seed)=>{const p=pick(PL.filter(q=>q[0]!==S.place)),c=[...p[1]];if(Math.random()<.25)[c[0],c[1]]=[c[1],c[0]];
  const n={...S,place:p[0],cols:c,form:pick(OPT.form.filter(f=>f[0]!==S.form))[0],pos:pick(['corners','corners','top','bottom']),room:R(2,6),lines:R(5,14),chaos:R(10,90),accent:R(25,80),delay:R(20,90),tempo:R(25,50),lift:R(35,90),o:[R(-40,40)/100,R(-50,50)/100],seed};
  return n.form==='star'?{...n,room:R(2,4),accent:R(15,45)}:n};
return{moods:PL,SL,OPT,start,shuffle,pair:c=>{S=c;return pair()},draw:(g,c,w,h,ph,x,y)=>{S=c;ox=x;oy=y;draw(g,w,h,ph)}};
})();
