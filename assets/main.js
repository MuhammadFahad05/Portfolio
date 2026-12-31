{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;

/* mobile menu */
const menu=$('.menu'),nav=$('#nav');
const setMenu=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu';document.body.style.overflow=o?'hidden':''};
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
$$('a',nav).forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}});

/* charts grow once, when they come into view */
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}}),{threshold:.2});
$$('.grow').forEach(e=>seen.observe(e));

/* one lead: 3,847 impressions, 60 clicks, 1 conversion. Every dot is one impression. */
const cv=$('#dots');
if(cv){
  const cx=cv.getContext('2d'),sec=$('#path'),items=$$('#path li'),N=3847;
  let W=0,H=0,pts=[],picked=[],pickAt=new Map(),last=-1;
  const layout=()=>{
    const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);
    if(!r.width)return;
    W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);
    const cols=Math.ceil(Math.sqrt(N*W/H)),rows=Math.ceil(N/cols),g=Math.min(W/cols,H/rows);
    pts=Array.from({length:N},(_,i)=>[(i%cols+.5)*W/cols,(Math.floor(i/cols)+.5)*H/rows]);
    pts.g=g;picked=[];
    for(let k=0;k<60;k++)picked.push(Math.floor(k*N/60+((k*k*37+k*17)%61)));
    pickAt=new Map(picked.map((p,k)=>[p,k]));last=-1;draw();
  };
  const progress=()=>{
    if(calm)return .5;
    const r=sec.getBoundingClientRect(),run=r.height-innerHeight;
    return run>0?clamp(-(r.top-76)/run):1;
  };
  const draw=()=>{
    const p=progress();if(Math.abs(p-last)<.0005)return;last=p;
    const a=calm?1:clamp((p-.12)/.16),b=calm?0:ease(clamp((p-.32)/.24)),c=calm?0:ease(clamp((p-.68)/.2));
    if(!calm)items.forEach((li,i)=>li.classList.toggle('on',i===(p<.2?0:p<.7?1:2)));else items.forEach(li=>li.classList.add('on'));
    cx.clearRect(0,0,W,H);
    const s=Math.max(1.6,pts.g*.42),gap=Math.min(W/10,H/6)*.86,R=Math.min(W,H);
    cx.fillStyle='#efe9e6';
    cx.globalAlpha=(.62-.4*a)*(1-b);
    if(cx.globalAlpha>.005)for(let i=0;i<N;i++){if(pickAt.has(i))continue;const q=pts[i];cx.fillRect(q[0]-s/2,q[1]-s/2,s,s)}
    [...picked.keys()].sort((a,b)=>(a===34)-(b===34)).forEach(k=>{
      const i=picked[k],q=pts[i],one=k===34,tx=W/2+(k%10-4.5)*gap,ty=H/2+(Math.floor(k/10)-2.5)*gap;
      let x=q[0]+(tx-q[0])*b,y=q[1]+(ty-q[1])*b,rd=s/2+(s*.9)*a*(1-b)+gap*.3*b;
      if(one){x+=(W/2-x)*c;y+=(H/2-y)*c;rd+=(R*.3-rd)*c}
      cx.globalAlpha=one?1:Math.max(.62,a)*(1-c*.88);
      cx.fillStyle=one&&(c>0||calm)?'#ff6a13':'#efe9e6';
      cx.beginPath();cx.arc(x,y,rd,0,7);cx.fill();
    });
    cx.globalAlpha=1;
  };
  new ResizeObserver(layout).observe(cv);
  let tick=false;
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(()=>{tick=false;draw()})}},{passive:true});
}

/* videos: a play button first, native controls after; one plays at a time */
const reels=$$('.reel video');
reels.forEach(v=>{const b=v.nextElementSibling;v.controls=false;b.hidden=false;
  b.onclick=()=>{b.hidden=true;v.controls=true;v.play().catch(()=>{});v.focus()};
  v.addEventListener('play',()=>{b.hidden=true;v.controls=true;reels.forEach(o=>o!==v&&o.pause())});
  v.addEventListener('ended',()=>{if(document.fullscreenElement)document.exitFullscreen();v.controls=false;v.load();b.hidden=false})});

/* case study filter; a link from the chart always shows its case */
const filters=$$('.filters button');
const show=f=>{let n=0;filters.forEach(x=>x.setAttribute('aria-pressed',x.dataset.f===f));
  $$('.case').forEach(c=>{c.hidden=f!=='All'&&c.dataset.kind!==f;if(!c.hidden)n++});
  $('#count').textContent=n+(n===1?' case study shown':' case studies shown')};
filters.forEach(b=>b.onclick=()=>show(b.dataset.f));
$$('.gantt a').forEach(a=>a.addEventListener('click',()=>show('All')));

/* contact form: opens WhatsApp or the visitor's email app with the message filled in */
const form=$('#msg');
if(form)form.addEventListener('submit',e=>{
  e.preventDefault();
  const d=new FormData(form),name=d.get('name').trim(),about=d.get('about'),msg=d.get('message').trim(),mail=e.submitter?.value==='email';
  const body=`Hi Muhammad, I'm ${name}.\nI'd like to talk about: ${about}\n\n${msg}`;
  if(mail)location.href=`mailto:mfahad68558@gmail.com?subject=${encodeURIComponent(about+', from '+name)}&body=${encodeURIComponent(body)}`;
  else window.open('https://wa.me/923183368558?text='+encodeURIComponent(body),'_blank','noopener');
  $('#sent').textContent=mail?'Your email app should open with the message ready. Press send there.':'WhatsApp should open with the message ready. Press send there.';
});

/* certificates open larger on the same page */
const zoom=$$('[data-zoom]');
if(zoom.length){
  const d=document.createElement('dialog');d.innerHTML='<form method="dialog"><button class="btn dark">Close</button></form><img alt="">';document.body.append(d);
  zoom.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const t=$('img',a),i=$('img',d);i.src=a.href;i.alt=t.alt;d.showModal()}));
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
}

/* the two tapes slide as the contents section passes */
const toc=$('.toc');
if(toc&&!calm){const run=()=>toc.style.setProperty('--s',Math.round(clamp(innerHeight-toc.getBoundingClientRect().top,0,1600)*.35));addEventListener('scroll',()=>requestAnimationFrame(run),{passive:true});run()}
}
