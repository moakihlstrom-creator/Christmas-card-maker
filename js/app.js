// The page: style switch, controls, shuffle, undo, animation and saving. Needs the two style files first.
const $=i=>document.getElementById(i),STYLES={overprint:OVERPRINT,geometric:GEOMETRIC};
const FMT=[['1500x2100','Card'],['1080x1080','Square'],['1920x1080','Wide'],['1080x1920','Story']];
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),newSeed=()=>R(10000,99999);
// The greeting, format and print settings are shared. Everything else belongs to each style.
const START={style:'overprint',txt:['Santa','wishes you all','a Merry Christmas','and a Happy New Year'],mark:true,grain:true,fmt:'1500x2100',
  looks:{overprint:OVERPRINT.start(0,20270),geometric:GEOMETRIC.start(0,20261)}};
let A=JSON.parse(JSON.stringify(START));
try{
  const o=JSON.parse(localStorage.getItem('moa-christmas-card-2'));
  if(o&&STYLES[o.style]&&Array.isArray(o.txt)&&o.txt.length===4&&Object.keys(STYLES).every(k=>o.looks[k].cols.length===START.looks[k].cols.length))
    A={...A,...o,looks:{overprint:{...A.looks.overprint,...o.looks.overprint},geometric:{...A.looks.geometric,...o.looks.geometric}}};
}catch(e){}
// a card saved with a motif that no longer exists starts over with one that does
for(const k in STYLES)if(!STYLES[k].OPT.form.some(f=>f[0]===A.looks[k].form))A.looks[k].form=START.looks[k].form;
let last=JSON.stringify(A),hist=[],playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,phase=0,dirty=true,shown='',ox=0,oy=0;
const look=()=>A.looks[A.style],style=()=>STYLES[A.style],card=()=>({...look(),txt:A.txt,mark:A.mark,grain:A.grain});
const seg=(id,list,set)=>{$(id).innerHTML=list.map(([v,n])=>`<button data-v="${v}">${n}</button>`).join('');$(id).onclick=e=>{const b=e.target.closest('button');if(b){set(b.dataset.v);commit()}}};
const press=(id,v)=>{for(const b of $(id).children)b.setAttribute('aria-pressed',b.dataset.v===v)};

// the controls differ between the styles, so they are rebuilt when the style changes
function build(){
  const s=style();shown=A.style;document.documentElement.dataset.style=A.style;
  seg('form',s.OPT.form,v=>look().form=v);seg('pos',s.OPT.pos,v=>look().pos=v);
  if(s.OPT.type)seg('type',s.OPT.type,v=>look().type=v);
  $('places').innerHTML=s.moods.map(([n,c],i)=>`<button data-i="${i}"><i>${c.map(x=>`<b style="background:${x}"></b>`).join('')}</i><span>${n}</span></button>`).join('');
  $('sliders').innerHTML=s.SL.map(([k,n,d,a,b])=>`<label class="s" for="s-${k}"><span>${n}</span><output id="o-${k}"></output><small>${d}</small><input type="range" id="s-${k}" min="${a}" max="${b}"></label>`).join('');
  for(const[k]of s.SL){$('s-'+k).oninput=e=>{look()[k]=+e.target.value;sync()};$('s-'+k).onchange=commit}
  $('cols').innerHTML=look().cols.map((_,i)=>`<input type="color" id="col${i}" aria-label="${i?'Colour '+i:'Background'}">`).join('');
  look().cols.forEach((_,i)=>{$('col'+i).oninput=e=>{look().cols[i]=e.target.value;sync()};$('col'+i).onchange=commit});
  [ox,oy]=look().o;
}
function sync(){
  if(shown!==A.style)build();
  const s=style(),L=look();
  for(const[key]of s.SL){$('s-'+key).value=L[key];$('o-'+key).textContent=L[key]}
  press('style',A.style);press('form',L.form);press('pos',L.pos);press('fmt',A.fmt);if(s.OPT.type)press('type',L.type);
  $('typebox').hidden=!s.OPT.type;$('wordbox').hidden=L.form!=='letters';if($('s-lift'))$('s-lift').parentNode.hidden=L.form!=='ornament';
  if(L.word!==undefined&&$('word').value!==L.word)$('word').value=L.word;
  [...$('places').children].forEach((b,i)=>b.setAttribute('aria-pressed',s.moods[i][0]===L.place));
  L.cols.forEach((c,i)=>$('col'+i).value=c);A.txt.forEach((t,i)=>{if($('t'+i).value!==t)$('t'+i).value=t});
  $('seed').value=L.seed;$('mark').checked=A.mark;$('grain').checked=A.grain;$('undo').disabled=!hist.length;$('undo').style.opacity=hist.length?1:.45;
  $('play').textContent=playing?'Pause':'Play';fit();dirty=true;
}
const store=t=>{try{localStorage.setItem('moa-christmas-card-2',t)}catch(e){}};
function commit(){const n=JSON.stringify(A);if(n!==last){hist.push(last);if(hist.length>100)hist.shift();last=n;store(n)}sync()}
const shuffle=()=>{A.looks[A.style]=style().shuffle(look(),newSeed());commit()};
const toggle=()=>{playing=!playing;sync()};
const undo=()=>{if(hist.length){last=hist.pop();A=JSON.parse(last);store(last);sync()}};

$('style').onclick=e=>{const b=e.target.closest('button');if(b){A.style=b.dataset.v;commit()}};
seg('fmt',FMT,v=>A.fmt=v);
const FIELDS=[['Opening line','Santa'],['Second line','wishes you all'],['Main greeting','a Merry Christmas'],['Closing line','and a Happy New Year']];
$('txt').innerHTML=FIELDS.map(([n,x],i)=>`<label for="t${i}">${n}<input id="t${i}" maxlength="40" placeholder="Example: ${x}"></label>`).join('');
[0,1,2,3].forEach(i=>{$('t'+i).oninput=e=>{A.txt[i]=e.target.value;sync()};$('t'+i).onchange=commit});
$('rnd').onclick=shuffle;$('play').onclick=toggle;$('undo').onclick=undo;
$('places').onclick=e=>{const b=e.target.closest('button');if(b){A.looks[A.style]={...look(),...style().start(+b.dataset.i,newSeed()),...(look().word!==undefined?{word:look().word}:{})};commit()}};
$('word').oninput=e=>{look().word=e.target.value;sync()};$('word').onchange=commit;
$('swap').onclick=()=>{const c=look().cols;c.push(c.shift());commit()};
$('seed').onchange=e=>{look().seed=Math.min(99999,Math.max(1,Math.round(+e.target.value)||1));commit()};
$('grain').onchange=e=>{A.grain=e.target.checked;commit()};$('mark').onchange=e=>{A.mark=e.target.checked;commit()};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input:not([type=range],[type=checkbox]),select'))return;const k=e.key.toLowerCase();if(k==='r')shuffle();if(k==='p')toggle()});

// --- the card on screen
const cv=$('c'),g=cv.getContext('2d');
cv.onclick=e=>{const b=cv.getBoundingClientRect(),m=Math.min(b.width,b.height);look().o=[(e.clientX-b.left-b.width/2)/m,(e.clientY-b.top-b.height/2)/m];commit()};
function fit(){
  const st=$('stage'),[a,b]=A.fmt.split('x').map(Number),pad=st.clientWidth<500?24:56,k=Math.min((st.clientWidth-pad)/a,(st.clientHeight-pad)/b),d=Math.min(devicePixelRatio||1,2);
  const w=Math.max(1,Math.round(a*k)),h=Math.max(1,Math.round(b*k));
  if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.style.width=w+'px';cv.style.height=h+'px';cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  dirty=true;
}
const ro=new ResizeObserver(fit);ro.observe($('stage'));
const paint=(x,w,h,ph)=>style().draw(x,card(),w,h,ph,ox,oy);
let then=0;
function frame(now){
  const dt=Math.min((now-then)/1000,.05),[x,y]=look().o;then=now;
  if(playing){phase+=dt*look().tempo/60;dirty=true}
  if(Math.abs(x-ox)+Math.abs(y-oy)>.001){ox+=(x-ox)*.12;oy+=(y-oy)*.12;dirty=true}
  if(dirty&&cv.width){dirty=false;paint(g,cv.width,cv.height,phase)}
  requestAnimationFrame(frame);
}

// --- save as image or video
const msg=t=>$('msg').textContent=t;
async function save(blob,ext){
  const filename=`christmas-card-${look().seed}.${ext}`;
  const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);msg('Saved: '+filename);
}
const board=max=>{const[w,h]=A.fmt.split('x').map(Number),k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k/2)*2;c.height=Math.round(h*k/2)*2;return c};
$('png').onclick=()=>{const c=board(9999);paint(c.getContext('2d'),c.width,c.height,phase);c.toBlob(b=>save(b,'png'),'image/png')};
$('vid').onclick=async()=>{
  const mime=window.MediaRecorder&&['video/mp4;codecs=avc1.640028','video/mp4','video/webm;codecs=vp9','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
  if(!mime||!cv.captureStream){msg('This browser cannot record video. Save an image instead.');return}
  // the recording keeps the card as it was when you pressed the button
  const s=style(),c0=JSON.parse(JSON.stringify(card())),x0=ox,y0=oy,p0=phase,dur=4*60/c0.tempo*1000,parts=[];
  $('vid').disabled=$('png').disabled=true;
  try{
    const c=board(1920),x=c.getContext('2d'),shot=ph=>s.draw(x,c0,c.width,c.height,ph,x0,y0);shot(p0);
    const rec=new MediaRecorder(c.captureStream(30),{mimeType:mime,videoBitsPerSecond:12e6});
    rec.ondataavailable=e=>e.data.size&&parts.push(e.data);
    const done=new Promise((ok,no)=>{rec.onstop=ok;rec.onerror=no});
    rec.start();const t0=performance.now();
    await new Promise(ok=>{const tick=()=>{const t=performance.now()-t0;if(t>=dur)return ok();shot(p0+4*t/dur);msg(`Recording one loop: ${Math.round(t/dur*100)} %`);requestAnimationFrame(tick)};tick()});
    rec.stop();await done;
    await save(new Blob(parts,{type:mime.split(';')[0]}),mime.includes('mp4')?'mp4':'webm');
  }catch(e){msg('The video could not be recorded. Save an image instead.')}
  $('vid').disabled=$('png').disabled=false;
};
sync();requestAnimationFrame(frame);
if(document.fonts)Promise.all(['40px "Archivo Black"','40px "Abril Fatface"','600 40px "Familjen Grotesk"'].map(f=>document.fonts.load(f,'Merry'))).then(()=>dirty=true).catch(()=>{});
