{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

/* mobile menu */
const menu=$('.menu'),nav=$('#nav');
const setMenu=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu'};
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}});

/* charts and photos play once when they come into view */
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}}),{threshold:.3});
$$('.grow,.sunphoto').forEach(e=>seen.observe(e));

/* videos: a big play button first, native controls after; one plays at a time */
const reels=$$('.reel video');
reels.forEach(v=>{const b=v.nextElementSibling;v.controls=false;b.hidden=false;
  b.onclick=()=>{b.hidden=true;v.controls=true;v.play().catch(()=>{});v.focus()};
  v.addEventListener('play',()=>{b.hidden=true;v.controls=true;reels.forEach(o=>o!==v&&o.pause())});
  v.addEventListener('ended',()=>{if(document.fullscreenElement)document.exitFullscreen();v.controls=false;v.load();b.hidden=false})});

/* hero hills lean with the pointer */
const hero=$('.hero,.head');
if(hero&&!calm&&matchMedia('(hover:hover)').matches){
  const hills=$$('.hills g',hero);
  hero.addEventListener('pointermove',e=>{const x=e.clientX/innerWidth-.5;hills.forEach((h,i)=>h.style.translate=`${-x*(i+1)*14}px 0`)});
}

/* a marker travels its path once: the climber on About, the paper plane on Contact */
$$('[data-along]').forEach(el=>{
  if(calm)return;
  const path=$(el.dataset.along),len=path.getTotalLength(),dur=+el.dataset.dur,turn=el.hasAttribute('data-turn');
  let t0;
  const go=t=>{t0??=t;const k=clamp((t-t0-500)/dur),p=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,a=path.getPointAtLength(p*len),b=path.getPointAtLength(Math.max(0,p*len-2)),c=path.getPointAtLength(Math.min(len,p*len+2));
    el.setAttribute('transform',`translate(${a.x} ${a.y})`+(turn?` rotate(${Math.atan2(c.y-b.y,c.x-b.x)*180/Math.PI})`:''));
    if(k<1)requestAnimationFrame(go)};
  requestAnimationFrame(go);
});

/* campaign: the same sixty dots rearrange for each step */
const cv=$('#dots');
if(cv){
  const cx=cv.getContext('2d'),steps=$$('.steps li'),N=60;
  let W=0,H=0,step=0,run=false,t0=0;
  const rnd=i=>{const s=Math.sin(i*127.1+3)*43758.5;return s-Math.floor(s)};
  const dots=Array.from({length:N},(_,i)=>({x:0,y:0,r:0,c:[15,28,46],i}));
  const INK=[15,28,46],COPPER=[176,76,16],BLUE=[47,113,153],GREY=[168,185,199],GOLD=[230,160,32];
  const pack=(k,cx0,cy0,g)=>{const a=k*2.39996,d=g*Math.sqrt(k+.4);return[cx0+Math.cos(a)*d,cy0+Math.sin(a)*d]};
  const goal=(d,t)=>{
    const i=d.i,m=Math.min(W,H),u=m/26;
    if(step===0)return{x:W*(.08+.84*rnd(i))+Math.sin(t/1400+i)*7,y:H*(.1+.8*rnd(i+99))+Math.cos(t/1600+i*2)*7,r:u*(.35+.6*rnd(i+7)),c:[INK,BLUE,COPPER,GOLD][i%4]};
    if(step===1){const g=i%3,[x,y]=pack(Math.floor(i/3),W*(.19+.31*g),H*.5,Math.min(u*1.18,W*.031));return{x,y,r:Math.min(u*.52,W*.0135),c:[BLUE,COPPER,GOLD][g]}}
    if(step===2){const g=i%10===0?0:i%10===5?2:1;
      if(g===1){const k=i-Math.floor(i/10)-(i%10>0?1:0)-(i%10>5?1:0)-Math.floor(i/10);const[x,y]=pack(Math.max(0,k),W*.5,H*.5,u*1.25);return{x,y,r:u*.64,c:COPPER}}
      const[x,y]=pack(Math.floor(i/10),W*(g?.94:.06),H*.5,u*.8);return{x,y,r:u*.3,c:GREY}}
    const cols=W>H*1.1?12:H>W*1.25?6:10,rows=N/cols,s=Math.min(W*.92/cols,H*.8/rows),on=i===Math.floor(N*.62);
    return{x:W/2+(i%cols-(cols-1)/2)*s,y:H/2+(Math.floor(i/cols)-(rows-1)/2)*s,r:s*(on?.46:.3),c:on?COPPER:GREY};
  };
  const paint=t=>{
    cx.clearRect(0,0,W,H);
    const k=calm?1:.085;
    for(const d of dots){const g=goal(d,calm?0:t);
      d.x+=(g.x-d.x)*k;d.y+=(g.y-d.y)*k;d.r+=(g.r-d.r)*k;d.c=d.c.map((v,j)=>v+(g.c[j]-v)*k);
      cx.fillStyle=`rgb(${d.c.map(Math.round)})`;cx.beginPath();cx.arc(d.x,d.y,Math.max(0,d.r),0,7);cx.fill();}
  };
  const loop=t=>{if(!run)return;paint(t);requestAnimationFrame(loop)};
  const size=()=>{const r=cv.getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1);
    if(!W)dots.forEach(d=>{d.x=r.width/2;d.y=r.height/2});
    W=r.width;H=r.height;cv.width=W*q;cv.height=H*q;cx.setTransform(q,0,0,q,0,0);paint(0)};
  const cvResize=new ResizeObserver(size);cvResize.observe(cv);
  const cvSeen=new IntersectionObserver(([e])=>{const was=run;run=e.isIntersecting&&!calm;if(run&&!was)requestAnimationFrame(loop)});cvSeen.observe(cv);
  const stepSeen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){step=steps.indexOf(e.target);steps.forEach((s,i)=>s.classList.toggle('on',i===step));if(calm)paint(0)}}),{rootMargin:innerWidth<=760?'-62% 0px -37% 0px':'-50% 0px -49% 0px'});
  steps.forEach(s=>stepSeen.observe(s));steps[0].classList.add('on');
}

/* everything tied to scroll position */
const strips=$('.strips'),closing=$('.closing'),orb=$('.orb'),journey=$('.journey');
const top0=()=>$('header.top').offsetHeight;
let chapters=[],nodes=[],track,stage,lit,dawn,sky,cur=-1;
const rise=t=>84-66*Math.pow(t,1.35),posX=t=>8+84*t;
const SKY=[['#070f1a','#12263c'],['#0c1a2c','#17456b'],['#102b45','#1f628f'],['#17456b','#a8551a'],['#86b4cf','#f2b33d'],['#f2b33d','#fbe2a6']];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>`rgb(${hex(a).map((v,i)=>Math.round(v+(hex(b)[i]-v)*t))})`;
if(journey&&!calm&&innerHeight>=600){
  journey.classList.add('pinned');
  track=$('.track',journey);stage=$('.stage',journey);sky=$('.sky',journey);chapters=$$('.chapter',journey);
  const pts=Array.from({length:61},(_,i)=>`${posX(i/60)},${rise(i/60)}`).join(' ');
  sky.innerHTML=`<div class="dawn"></div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline class="dim" points="${pts}"/></svg><svg class="lit" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}"/></svg>`;
  lit=$('.lit',sky);dawn=$('.dawn',sky);
  nodes=chapters.map((c,i)=>{const b=document.createElement('button'),t=i/5;b.className='node';b.type='button';b.style.left=posX(t)+'%';b.style.top=rise(t)+'%';
    b.setAttribute('aria-label','Go to chapter: '+$('h3',c).textContent);
    b.innerHTML='<svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0-10C1-2 2-1 10 0 2 1 1 2 0 10-1 2-2 1-10 0-2-1-1-2 0-10Z"/></svg><span></span>';$('span',b).textContent=c.dataset.short;
    b.onclick=()=>scrollTo({top:track.getBoundingClientRect().top+scrollY-top0()+(track.offsetHeight-stage.offsetHeight)*(i+.5)/6,behavior:'smooth'});
    sky.append(b);return b});
}
const frame=()=>{
  tick=false;
  if(strips&&!calm){const r=strips.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){const p=(innerHeight-r.top)/(innerHeight+r.height);
    $$('.strip',strips).forEach((s,i)=>{const span=s.scrollWidth-innerWidth;s.style.setProperty('--x',-(i?1-p:p)*span*.8-span*.1+'px')})}}
  if(orb&&!calm){const r=closing.getBoundingClientRect();orb.style.setProperty('--y',70-85*clamp((innerHeight-r.top)/r.height)+'%')}
  if(track){
    const r=track.getBoundingClientRect(),p=clamp((top0()-r.top)/(r.height-stage.offsetHeight)),at=clamp(p*6-.5,0,5),n=Math.min(5,Math.floor(p*6)),a=Math.floor(at),b=Math.min(5,a+1),f=at-a;
    sky.style.background=`linear-gradient(${mix(SKY[a][0],SKY[b][0],f)},${mix(SKY[a][1],SKY[b][1],f)})`;
    sky.classList.toggle('day',at>3.4);
    lit.style.clipPath=`inset(0 ${100-posX(at/5)}% 0 0)`;
    dawn.style.top=100-clamp((at-1.6)/3.4)*52+'%';
    if(n!==cur){cur=n;chapters.forEach((c,i)=>c.classList.toggle('on',i===n));nodes.forEach((c,i)=>c.classList.toggle('on',i<=n))}
  }
};
let tick=false;
const ask=()=>{if(!tick){tick=true;requestAnimationFrame(frame)}};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);addEventListener('load',ask);frame();

/* project filter */
const filters=$$('.filters button');
filters.forEach(b=>b.onclick=()=>{
  filters.forEach(x=>x.setAttribute('aria-pressed',x===b));
  let n=0;$$('.case').forEach(c=>{c.hidden=b.dataset.f!=='all'&&c.dataset.kind!==b.dataset.f;if(!c.hidden)n++});
  $('#count').textContent=n+(n===1?' project shown':' projects shown');
});

/* contact form: opens WhatsApp or the visitor's email app with the message filled in */
const form=$('#msg');
if(form)form.addEventListener('submit',e=>{
  e.preventDefault();
  const d=new FormData(form),name=d.get('name').trim(),about=d.get('about'),msg=d.get('message').trim();
  const body=`Hi Muhammad, I'm ${name}.\nI'd like to talk about: ${about}\n\n${msg}`;
  if(e.submitter?.value==='email')location.href=`mailto:mfahad68558@gmail.com?subject=${encodeURIComponent(about+', from '+name)}&body=${encodeURIComponent(body)}`;
  else window.open('https://wa.me/923183368558?text='+encodeURIComponent(body),'_blank','noopener');
  $('#sent').textContent=e.submitter?.value==='email'?'Your email app should open with the message ready. Press send there.':'WhatsApp should open with the message ready. Press send there.';
});
}
