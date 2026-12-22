const{WORKS,PROJECTS:P,SELECTED,CELLS,CATS,PHONE}=window,$=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const G=window.gsap,ST=window.ScrollTrigger;G.registerPlugin(ST);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const narrow=()=>innerWidth<=820,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';');
const film=w=>w.cat==='v'||w.cat==='m',by=id=>WORKS.find(w=>w.id===id),wa=t=>`https://wa.me/${PHONE}?text=${encodeURIComponent(t)}`;
const save=navigator.connection?.saveData;
ST.config({ignoreMobileResize:true});

/* ---------- تمرير ناعم ---------- */
let lenis=null;
if(fine&&!still&&window.Lenis){lenis=new Lenis({lerp:.11,wheelMultiplier:1});lenis.on('scroll',ST.update);G.ticker.add(t=>lenis.raf(t*1000));G.ticker.lagSmoothing(0)}
const to=y=>{if(lenis)lenis.scrollTo(y,{duration:1.5,easing:t=>1-Math.pow(1-t,4)});else if(typeof y==='number')scrollTo({top:y,behavior:still?'auto':'smooth'});else y.scrollIntoView({behavior:still?'auto':'smooth'})};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.hash.startsWith('#/'))return;const t=$(a.hash);if(!t)return;e.preventDefault();if(a.classList.contains('skip')){t.tabIndex=-1;t.focus()}to(a.hash==='#top'?0:t)});

/* ---------- مدير الفيديو: واحد شغّال بكل مرة ---------- */
let now=null;
const play=v=>{if(!v||now===v)return;stop();now=v;if(!v.src&&v.dataset.src)v.src=v.dataset.src;v.play().catch(()=>{})};
const stop=v=>{if(now&&(!v||v===now)){now.pause();now=null}};
const clip=(src,poster,label='')=>{const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='none';v.dataset.src=src;if(poster)v.poster=poster;if(label)v.setAttribute('aria-label',label);else v.setAttribute('aria-hidden','true');return v};
/* معاينة فوق الصورة */
const peek=(box,id)=>{if(still||save)return;let v=box.querySelector('video');if(!v){v=clip(`media/p/${id}.mp4`);v.style.opacity=0;v.style.transition='opacity .3s';v.onplaying=()=>v.style.opacity=1;box.append(v)}play(v)};
const unpeek=box=>{const v=box.querySelector('video');if(v){stop(v);v.style.opacity=0}};

/* ---------- نصوص تنكشف كلمة كلمة ---------- */
const words=el=>{const t=el.textContent.trim().split(/\s+/);el.setAttribute('aria-label',t.join(' '));el.innerHTML=t.map(w=>`<span class="w" aria-hidden="true"><i>${esc(w)}</i></span>`).join(' ');return $$('i',el)};
$$('[data-words]').forEach(el=>{if(still)return;const w=words(el);G.from(w,{yPercent:125,rotate:6,duration:1.15,ease:'expo.out',stagger:.09,scrollTrigger:{trigger:el,start:'top 84%'}})});

/* ---------- المؤشر والأزرار المغناطيسية ---------- */
const cur=$('#cur'),cs=$('#cur span');let label=()=>{};
if(fine){const x=G.quickTo(cur,'x',{duration:.35,ease:'power3'}),y=G.quickTo(cur,'y',{duration:.35,ease:'power3'});addEventListener('pointermove',e=>{x(e.clientX);y(e.clientY)});
  label=t=>{if(t)cs.textContent=t;cur.classList.toggle('on',!!t)};
  document.addEventListener('pointerover',e=>{const c=e.target.closest('[data-cur]');if(e.target.id!=='loop')label(c?c.dataset.cur:'')});
  if(!still)$$('[data-mag]').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();G.to(b,{x:(e.clientX-r.left-r.width/2)*.28,y:(e.clientY-r.top-r.height/2)*.38,duration:.4,ease:'power3'})});b.addEventListener('pointerleave',()=>G.to(b,{x:0,y:0,duration:.8,ease:'elastic.out(1,.4)'}))})}

/* ---------- الافتتاحية ---------- */
const h1=$$('h1 .ln').flatMap(l=>words(l)),side=$$('.side>*');
if(!still)G.set(h1,{yPercent:130,rotate:7});if(!still)G.set(side,{autoAlpha:0,y:26});
let loop=null,begun=false;
const begin=()=>{if(begun)return;begun=true;const tl=G.timeline();
  tl.to('#load',{autoAlpha:0,duration:.5,ease:'power2.in'});
  if(loop&&!still)tl.to(loop.state,{intro:1,duration:2.6,ease:'power2.out'},'<.1');
  if(!still)tl.to(h1,{yPercent:0,rotate:0,duration:1.3,ease:'expo.out',stagger:.1},'<.55').to(side,{autoAlpha:1,y:0,duration:.9,ease:'power3.out',stagger:.12},'<.6')};
const flat=()=>{$('#loop').hidden=true;const f=$('.flat');f.src=f.dataset.src;f.hidden=false;begin()};
setTimeout(begin,4500);
import('./loop.js?v=20').then(({createLoop})=>{
  loop=createLoop($('#loop'),{still,onReady:()=>document.fonts.ready.then(begin),
    onHover:i=>{$('#loop').classList.toggle('hot',i>=0);label(i>=0?P[by(CELLS[i]).p].name:'')},
    onPick:(i,rect)=>openCase(by(CELLS[i]).p,{id:CELLS[i],rect})});
  ST.create({trigger:'#top',start:'top bottom',end:'bottom top',onToggle:s=>loop.run(s.isActive)});
  if(begun&&!loop.state.intro)loop.state.intro=1;
  if(!still)ST.create({trigger:'#top',start:'top top',end:'bottom bottom',onUpdate:s=>loop.state.p=s.progress});
}).catch(flat);
if(!still)G.timeline({scrollTrigger:{trigger:'#top',start:'top top',end:'bottom bottom',scrub:true}}).to('.head',{autoAlpha:0,yPercent:-18,duration:.3,ease:'power1.in'},.02).to({},{duration:.68});

/* ---------- الشوريل ---------- */
{const v=$('#reel video');v.dataset.src=narrow()?v.dataset.tall:v.dataset.wide;if(narrow())v.poster='media/showreel-m.jpg';
ST.create({trigger:'#reel',start:'top 70%',end:'bottom 30%',onToggle:s=>s.isActive&&!still?play(v):stop(v)});
if(!still){const m=narrow();G.timeline({scrollTrigger:{trigger:'#reel',start:'top 60%',end:'bottom bottom',scrub:true}})
  .fromTo('#reel .frame',{clipPath:m?'inset(25% 22% 31% 22% round 18px)':'inset(24% 37% 24% 37% round 18px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',ease:'none',duration:1})
  .to('.say span:first-child',m?{y:()=>-innerHeight*.32,duration:.6,ease:'power1.in'}:{x:()=>innerWidth*.42,duration:.62,ease:'power1.in'},.04).to('.say span:last-child',m?{y:()=>innerHeight*.32,duration:.6,ease:'power1.in'}:{x:()=>-innerWidth*.42,duration:.62,ease:'power1.in'},.04).to({},{duration:.35})}
else $('.say').hidden=true}

/* ---------- المشاريع المختارة ---------- */
const fit=(el,max)=>{const sp=$$('span',el);el.style.fontSize='100px';const w=Math.max(...sp.map(s=>s.offsetWidth));el.style.fontSize=Math.min(max,(el.parentNode.classList.contains('in')?el.clientWidth:el.parentNode.clientWidth)/w*100)+'px'};
{const box=$('#slides'),n=SELECTED.length;
box.innerHTML=SELECTED.map(([p,id],i)=>{const q=P[p],w=by(id);return`<button class="slide" data-p="${p}" data-id="${id}" data-cur="شوف المشروع" style="--bg:${q.bg};--ik:${q.ink};z-index:${i+1}" aria-label="${esc(q.name)}، ${esc(q.kind)}"><span class="in"><span class="meta"><img class="still a" src="media/x/${id}-2.jpg" alt="" loading="lazy"><img class="still b" src="media/x/${id}-4.jpg" alt="" loading="lazy"><span class="txt"><b>${CATS[w.cat]}، ${esc(q.kind)}</b><p>${esc(q.idea)}</p><span class="see">شوف المشروع</span></span></span><span class="film"><img src="media/${id}.jpg" alt="" ${i?'loading="lazy"':''}></span><span class="name">${q.lines.map(l=>`<span>${esc(l)}</span>`).join('')}</span></span></button>`}).join('')
+'<svg viewBox="0 0 200 100" aria-hidden="true"><path d="M100 50C78 14 20 14 20 50s58 36 80 0 80-36 80 0-58 36-80 0Z"/><circle r="10"/></svg>';
$('#selected').style.height=`calc(var(--vh)*${n+.6})`;
const sl=$$('.slide',box),path=box.querySelector('svg path'),dot=box.querySelector('circle'),L=path.getTotalLength();let act=-1;
sl.forEach(s=>{const v=clip(`media/f/${s.dataset.id}.mp4`,`media/${s.dataset.id}.jpg`);s.querySelector('.film').append(v);s.onclick=()=>openCase(s.dataset.p,{id:s.dataset.id,rect:s.querySelector('.film').getBoundingClientRect()})});
const sizes=()=>sl.forEach(s=>{const el=s.querySelector('.name');if(narrow()){el.style.fontSize='100px';const w=Math.max(...$$('span',el).map(x=>x.offsetWidth));el.style.fontSize=Math.min(80,(innerWidth-40)/w*100)+'px'}else{const k=$$('span',el).length;fit(el,innerHeight*(k===1?.34:k===2?.185:.13))}});
document.fonts.ready.then(sizes);addEventListener('resize',sizes);
const show=p=>{const f=p*(n-1);sl.forEach((s,i)=>{const e=clamp((f-(i-1)-.22)/.62),q=clamp((f-i-.22)/.62),z=e*e*(3-2*e);
    s.style.visibility=i&&e<=0||q>=1?'hidden':'visible';s.tabIndex=Math.round(f)===i?0:-1;
    if(i)s.style.clipPath=z<1?`inset(${(1-z)*100}% 0 0 0)`:'none';
    const inn=s.firstChild;inn.style.transform=q>0?`translateY(${-q*16}%) scale(${1-q*.06})`:i&&z<1?`translateY(${(1-z)*34}%)`:'none'});
  const k=Math.round(f);if(k!==act&&live){act=k;if(!still)play(sl[k].querySelector('video'))}const pt=path.getPointAtLength((f/(n-1)*.999)*L);dot.setAttribute('cx',pt.x);dot.setAttribute('cy',pt.y)};
let live=false;show(0);
ST.create({trigger:'#selected',start:'top top',end:'bottom bottom',onUpdate:s=>show(s.progress)});
ST.create({trigger:'#selected',start:'top 60%',end:'bottom 40%',onToggle:s=>{live=s.isActive;if(live){act=-1;const r=$('#selected').getBoundingClientRect();show(clamp(-r.top/(r.height-innerHeight)))}else{act=-1;if(now&&box.contains(now))stop()}}})}

/* ---------- المعرض ---------- */
const wall=$('#wall'),ar=w=>film(w)?9/16:w.cat==='d'?.8:1.5;let cat='',all=false;
wall.innerHTML=WORKS.map(w=>{const q=P[w.p];return`<button class="tile wait ${w.cat}" data-id="${w.id}" data-cur="${film(w)?'شغّل':'افتح'}" style="--bg:${q.bg}" aria-label="${esc(q.name)}، ${CATS[w.cat]}"><span class="m"><img src="${w.cat==='s'?`media/w/${q.site}.jpg`:`media/${w.id}.jpg`}" alt="" loading="lazy" decoding="async"></span><span class="c"><b>${esc(q.name)}</b><span>${CATS[w.cat]}</span></span></button>`}).join('');
const tiles=$$('.tile');
$('#filters').innerHTML=[['','الكل'],...Object.entries(CATS)].map(([k,t])=>`<button data-c="${k}" aria-pressed="${!k}">${t}<small>${WORKS.filter(w=>!k||w.cat===k).length}</small></button>`).join('');
const lay=()=>{const W=wall.clientWidth,m=narrow(),g=m?8:14,list=WORKS.filter(w=>!cat||w.cat===cat),lim=m&&!all&&list.length>14?14:list.length,vis=list.slice(0,lim);
  // صفوف متلاصقة بارتفاعات مختلفة: كل صف إيقاع
  const T=m?[1.02,.74,1.5,.74]:[.40,.27,.36,.24,.44,.3];let rows=[],row=[],sum=0,ri=0;
  for(const w of vis){row.push(w);sum+=ar(w);if(sum*T[ri%T.length]*W>=W*(m?.9:.94)||(m&&row.length===3)){rows.push([row,sum]);row=[];sum=0;ri++}}
  if(row.length){const h=(W-g*(row.length-1))/sum;if(rows.length&&h>W*(m?1.3:.5)){const[r,s]=rows.pop();rows.push([[...r,...row],s+sum])}else rows.push([row,sum])}
  let y=0;const pos={};for(const[r,s]of rows){const h=(W-g*(r.length-1))/s;let x=W;for(const w of r){const ww=ar(w)*h;x-=ww;pos[w.id]=[x,y,ww,h];x-=g}y+=h+g}
  wall.style.height=y+'px';
  tiles.forEach(t=>{const p=pos[t.dataset.id];t.classList.toggle('out',!p);t.tabIndex=p?0:-1;if(p){t.style.width=p[2]+'px';t.style.height=p[3]+'px';t.style.transform=`translate(${p[0]}px,${p[1]}px)`}else t.style.transform=(t.style.transform||'').replace(/ scale.*/,'')+' scale(.9)'});
  const b=$('#more');b.hidden=lim===list.length;b.firstChild.textContent=`اعرض باقي الأعمال (${list.length-lim})`;
  clearTimeout(lay.t);lay.t=setTimeout(()=>ST.refresh(),950)};
$('#filters').onclick=e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c;all=false;$$('button',$('#filters')).forEach(x=>x.setAttribute('aria-pressed',x===b));tiles.forEach(t=>t.classList.remove('wait'));lay()};
$('#more').onclick=()=>{all=true;lay()};
{let w0=0;const re=()=>{if(innerWidth!==w0){w0=innerWidth;lay()}};re();addEventListener('resize',re)}
wall.onclick=e=>{const t=e.target.closest('.tile');if(t)openCase(by(t.dataset.id).p,{id:t.dataset.id,rect:t.getBoundingClientRect()})};
{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){setTimeout(()=>e.target.classList.remove('wait'),Math.random()*220);io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});tiles.forEach(t=>io.observe(t));setTimeout(()=>{if(still)tiles.forEach(t=>t.classList.remove('wait'))},0)}
if(fine)tiles.forEach(t=>{const w=by(t.dataset.id);if(!film(w))return;const m=t.querySelector('.m');t.addEventListener('pointerenter',()=>peek(m,w.id));t.addEventListener('pointerleave',()=>unpeek(m))});
/* باللمس: الفيديو الأقرب لنص الشاشة بشتغل */
const nearest=(els,box,run)=>{let t,on=null;const go=()=>{clearTimeout(t);t=setTimeout(()=>{const r=box.getBoundingClientRect();let b=null,d=1e9;if(r.top<innerHeight&&r.bottom>0)for(const e of els){if(e.classList.contains('out'))continue;const q=e.getBoundingClientRect(),k=Math.hypot(q.top+q.height/2-innerHeight/2,q.left+q.width/2-innerWidth/2);if(k<d&&q.bottom>0&&q.top<innerHeight){d=k;b=e}}if(b!==on){if(on)run(on,false);on=b;if(b)run(b,true)}},180)};addEventListener('scroll',go,{passive:true});return go};
if(!fine)nearest(tiles.filter(t=>film(by(t.dataset.id))),wall,(t,on)=>on?peek(t.querySelector('.m'),t.dataset.id):unpeek(t.querySelector('.m')));

/* ---------- عروض نهاية السنة ---------- */
$('#offers').innerHTML=`<ul aria-hidden="true">${['عروض نهاية سنة 2026 بلّشت','ودّع 2026 بإعلان ما بينتسى','ابدأ 2027 بهوية أقوى','عروض على الفيديوهات والتصاميم والمواقع','اكبس هون واسألنا عن عرضك'].map(t=>`<li>${t}</li>`).join('').repeat(2)}</ul>`.repeat(2);

/* ---------- خدمة: فيديوهات AI ---------- */
{const box=$('#slats'),ids=['happygate','svetee','rula','studiofocus','hanadi','asima','rtfit','nabulsi','istanbul','almond'].slice(0,narrow()?10:8);
box.innerHTML=ids.map(id=>`<button class="slat" data-id="${id}" data-cur="شغّل" aria-label="${esc(P[by(id).p].name)}"><img src="media/${id}.jpg" alt="" loading="lazy"><b>${esc(P[by(id).p].name)}</b></button>`).join('');
const s=$$('.slat'),on=t=>{s.forEach(x=>{x.classList.toggle('on',x===t);if(x!==t)unpeek(x)});if(t)peek(t,t.dataset.id)};s[2].classList.add('on');
if(fine)s.forEach(t=>{t.onpointerenter=()=>on(t);t.onfocus=()=>on(t)});
s.forEach(t=>t.onclick=()=>openCase(by(t.dataset.id).p,{id:t.dataset.id,rect:t.getBoundingClientRect()}));
ST.create({trigger:box,start:'top 70%',end:'bottom 25%',onToggle:q=>q.isActive?on(s.find(x=>x.classList.contains('on'))):s.forEach(unpeek)});
if(!fine){const go=nearest(s,box,(t,o)=>o&&on(t));box.addEventListener('scroll',go,{passive:true})}
if(!still&&!narrow())G.from(s,{yPercent:i=>i%2?40:75,duration:1.3,ease:'expo.out',stagger:.05,scrollTrigger:{trigger:box,start:'top 88%'}})}

/* ---------- خدمة: موشن. الكرة بتمشي على المنحنى والأعمال هي الـ keyframes ---------- */
{const box=$('#curve'),ink=box.querySelector('.ink'),ball=box.querySelector('.ball'),L=ink.getTotalLength(),ids=['m-shaban','m-manal','m-shaq','m-almond','m-fida'],at=[.09,.3,.5,.7,.91];
const keys=ids.map((id,i)=>{const b=document.createElement('button');b.className='key';b.dataset.cur='شغّل';b.setAttribute('aria-label',P[by(id).p].name);b.innerHTML=`<img src="media/${id}.jpg" alt="" loading="lazy">`;box.append(b);b.onclick=()=>openCase(by(id).p,{id,rect:b.getBoundingClientRect()});b.dataset.id=id;return b});
const pt=k=>{const p=ink.getPointAtLength(k*L);return[p.x/1400*box.clientWidth,p.y/560*box.clientHeight]};
const place=()=>keys.forEach((b,i)=>{const[x,y]=pt(at[i]),w=b.offsetWidth/2,h=b.offsetHeight/2;b.style.left=clamp(x,narrow()?w:w*.8,box.clientWidth-(narrow()?w:w*.8))+'px';b.style.top=clamp(y,h+6,box.clientHeight-h-6)+'px'});place();addEventListener('resize',place);
let on=-1,live=false;const show=p=>{const k=.03+p*.94,[x,y]=pt(k);ink.style.strokeDashoffset=1-k;ball.style.transform=`translate(${x}px,${y}px)`;let b=0;at.forEach((a,i)=>{if(Math.abs(a-k)<Math.abs(at[b]-k))b=i});if(b!==on||!now){if(b!==on&&on>=0){keys[on].classList.remove('on');unpeek(keys[on])}on=b;keys[b].classList.add('on');if(live)peek(keys[b],ids[b])}};show(0);
ST.create({trigger:'.mo',start:'top 40%',end:'bottom 60%',onToggle:s=>{live=s.isActive;if(live&&on>=0)peek(keys[on],ids[on]);else keys.forEach(unpeek)}});
ST.create({trigger:'.mo',start:'top top',end:'bottom bottom',onUpdate:s=>show(s.progress)})}

/* ---------- خدمة: السوشيال، معرض أفقي ---------- */
{const tr=$('#track');tr.insertAdjacentHTML('beforeend',WORKS.filter((w,i,a)=>w.cat==='d'&&a.findIndex(x=>x.cat==='d'&&x.p===w.p)===i).map(w=>`<button class="post" data-id="${w.id}" data-cur="افتح" aria-label="${esc(P[w.p].name)}"><img src="media/${w.id}.jpg" width="768" height="960" alt="تصميم ${esc(P[w.p].name)}" loading="lazy"></button>`).join(''));
tr.onclick=e=>{const b=e.target.closest('.post');if(b)openCase(by(b.dataset.id).p,{id:b.dataset.id,rect:b.getBoundingClientRect()})};
const so=$('.so'),dist=()=>tr.scrollWidth-innerWidth;
if(!narrow()){const set=()=>so.style.height=`calc(var(--vh) + ${Math.max(0,dist())}px)`;set();addEventListener('resize',set);
  G.to(tr,{x:()=>Math.max(0,dist()),ease:'none',scrollTrigger:{trigger:so,start:'top top',end:'bottom bottom',scrub:true,invalidateOnRefresh:true}});
  tr.addEventListener('focusin',e=>{const b=e.target.closest('.post');if(b&&b.matches(':focus-visible')){so.querySelector('.pin').scrollLeft=0;const r=b.getBoundingClientRect();to(scrollY+(innerWidth/2-(r.left+r.width/2)))}})}}

/* ---------- خدمة: المواقع ---------- */
{const S=[['hanadi','hanadi'],['muvara','muvara']],d=$('#wd'),m=$('#wm');let k=0;
const draw=()=>{const q=P[S[k][0]];$('#sites').innerHTML=S.map(([p],i)=>`<button data-i="${i}" aria-pressed="${i===k}">${P[p].name}</button>`).join('')+`<a class="btn dark" href="${q.url}" target="_blank" rel="noopener"><span>افتح الموقع</span></a>`};draw();
$('#sites').onclick=e=>{const b=e.target.closest('button');if(!b||+b.dataset.i===k)return;k=+b.dataset.i;const s=S[k][1];G.timeline().to([d,m],{autoAlpha:0,duration:.25}).add(()=>{d.src=`media/w/${s}.jpg`;m.src=`media/w/${s}-m.jpg`;d.alt=`متجر ${P[S[k][0]].name} على الكمبيوتر`;m.alt=`متجر ${P[S[k][0]].name} على الجوال`;draw();$('#sites [aria-pressed=true]').focus({preventScroll:true})}).to([d,m],{autoAlpha:1,duration:.5})};
const tl=G.timeline({scrollTrigger:{trigger:'.devices',start:'top 75%',end:'bottom 10%',scrub:still?true:.6,invalidateOnRefresh:true}});
tl.to(d,{y:()=>-(d.offsetHeight-d.parentNode.clientHeight)*.72,ease:'none'},0).to(m,{y:()=>-(m.offsetHeight-m.parentNode.clientHeight)*.8,ease:'none'},0);if(!still&&!narrow())tl.fromTo('.phone',{yPercent:18},{yPercent:-10,ease:'none'},0)}

/* ---------- من نحن وآلية العمل ---------- */
{const m=$('#manifest'),t=m.textContent.trim().split(/\s+/);m.setAttribute('aria-label',t.join(' '));m.innerHTML=t.map(w=>`<span aria-hidden="true">${w}</span>`).join(' ');if(still)$$('span',m).forEach(s=>s.style.opacity=1);else G.to($$('span',m),{opacity:1,stagger:.1,ease:'none',scrollTrigger:{trigger:m,start:'top 78%',end:'bottom 48%',scrub:true}});
const box=$('#path'),ink=box.querySelector('.ink'),pt=box.querySelector('.pt'),li=$$('li',box),L=ink.getTotalLength();
const show=p=>{const q=ink.getPointAtLength(p*L);ink.style.strokeDashoffset=1-p;pt.setAttribute('cx',q.x);pt.setAttribute('cy',q.y);li.forEach((e,i)=>e.classList.toggle('on',p>=i*.25-.001))};show(still?1:0);
if(!still)ST.create({trigger:box,start:'top 72%',end:narrow()?'bottom 78%':'bottom 88%',scrub:true,onUpdate:s=>show(s.progress)})}

/* ---------- نموذج الطلب ---------- */
{const f=$('#form'),err=$('#err');$('#chips').innerHTML=[...Object.values(CATS),'مشروع متكامل'].map(t=>`<label><input type="checkbox" name="svc" value="${t}"><span>${t}</span></label>`).join('');
f.onsubmit=e=>{e.preventDefault();const d=new FormData(f),s=d.getAll('svc'),n=d.get('name').trim(),b=d.get('biz').trim(),m=d.get('msg').trim();
  if(!s.length){err.textContent='اختر خدمة واحدة على الأقل لنعرف كيف نبدأ.';$('#chips input').focus();return}if(!n){err.textContent='اكتب اسمك لنعرف مع مين بنحكي.';f.name.focus?.();f.elements.name.focus();return}
  err.textContent='';open(wa(`مرحبا LoopX، بدي أبدأ مشروع\nالاسم: ${n}${b?`\nالمشروع: ${b}`:''}\nالخدمة: ${s.join('، ')}${m?`\nالفكرة: ${m}`:''}`),'_blank','noopener')}}

/* ---------- الهيدر والدوك ---------- */
{const bar=$('#bar'),dock=$('#dock'),tones=$$('[data-tone]'),start=$('#start');let y0=0;const tick=()=>{const y=scrollY,t=tones.findLast?tones.findLast(s=>s.getBoundingClientRect().top<=44):[...tones].reverse().find(s=>s.getBoundingClientRect().top<=44);
  let light=t?.dataset.tone==='light';if(t?.id==='selected'){const c=$$('.slide').filter(s=>s.style.visibility!=='hidden'&&(!s.style.clipPath||s.style.clipPath==='none')).pop();if(c){const h=c.style.getPropertyValue('--bg').trim();light=[1,3,5].map(i=>parseInt(h.substr(i,2),16)).reduce((a,v,i)=>a+v*[.3,.59,.11][i],0)>140}}
  bar.classList.toggle('light',light);if(Math.abs(y-y0)>6){bar.classList.toggle('off',y>y0&&y>innerHeight*.6);y0=y}
  dock.classList.toggle('on',y>innerHeight*1.1&&start.getBoundingClientRect().top>innerHeight*.6)};addEventListener('scroll',tick,{passive:true});tick()}

/* ---------- صفحة المشروع ---------- */
const box=$('#case'),order=[...new Set(WORKS.map(w=>w.p))];let back=null,busy=false,openP=null;
const media=(w,q)=>film(w)?`<video src="media/${w.id}.mp4" poster="media/${w.id}.jpg" playsinline muted autoplay loop preload="metadata"></video><button class="sound" data-sound><span>شغّل مع الصوت</span></button>`:`<img src="media/${w.id}.jpg" alt="${esc(q.name)}">`;
const build=(p,id)=>{const q=P[p],mine=WORKS.filter(w=>w.p===p),w=by(id)||mine.find(film)||mine[0],rest=mine.filter(x=>x!==w),np=order[(order.indexOf(p)+1)%order.length],nq=P[np],nw=WORKS.find(x=>x.p===np&&film(x))||WORKS.find(x=>x.p===np);
  box.style.cssText=`--bg:${q.bg};--ik:${q.ink}`;
  box.innerHTML=`<div class="cbar"><button class="x" data-x>رجوع</button></div>
  <div class="ctop"><div class="l"><div class="facts"><div><b>الخدمة</b><span>${[...new Set(mine.map(x=>CATS[x.cat]))].join('، ')}</span></div><div><b>المجال</b><span>${esc(q.kind)}</span></div></div><h2 id="cname" tabindex="-1">${q.lines.map(l=>`<span>${esc(l)}</span>`).join('')}</h2></div><div class="hero ${film(w)?'v':w.cat}">${media(w,q)}</div></div>
  <div class="story"><div><h3>الفكرة</h3><p>${esc(q.idea)}</p></div><div><h3>التنفيذ</h3><p>${esc(q.craft)}</p></div></div>
  ${film(w)?`<div class="shots">${[1,2,3,4].map(i=>`<img src="media/x/${w.id}-${i}.jpg" width="480" height="854" alt="لقطة من فيديو ${esc(q.name)}" loading="lazy">`).join('')}</div>`:''}
  ${q.site?`<div class="live" style="${film(w)?'padding-top:12vh':''}"><div class="laptop"><div class="scr" tabindex="0" aria-label="صفحة ${esc(q.name)}، اسحب جواها" data-lenis-prevent><img src="media/w/${q.site}.jpg" alt="الصفحة الرئيسية لموقع ${esc(q.name)}" loading="lazy"></div><i></i></div><div class="mid"><a class="btn" href="${q.url}" target="_blank" rel="noopener"><span>افتح الموقع</span></a></div></div>`:''}
  ${rest.length?`<div class="rel${rest.length>2?' many':''}"><h3>من نفس المشروع</h3><div>${rest.map(x=>`<figure>${film(x)?`<video src="media/${x.id}.mp4" poster="media/${x.id}.jpg" controls playsinline preload="none"></video>`:`<img src="media/${x.id}.jpg" alt="${esc(q.name)}" loading="lazy">`}<figcaption>${CATS[x.cat]}</figcaption></figure>`).join('')}</div></div>`:''}
  <div class="cta2"><span>بدك إشي بهالمستوى لمشروعك؟</span><a class="btn" href="${wa(`مرحبا LoopX، عجبني عمل "${q.name}" وبدي إشي مشابه`)}" target="_blank" rel="noopener"><span>احكي معنا على واتساب</span></a></div>
  <button class="next" data-next="${np}" style="--nb:${nq.bg};--ni:${nq.ink}"><small>المشروع التالي</small><b>${esc(nq.name)}</b><img src="media/${nw.id}.jpg" alt=""></button>`;
  const n=$('#cname');n.style.fontSize='100px';const wd=Math.max(...$$('span',n).map(s=>s.offsetWidth)),k=q.lines.length;n.style.fontSize=Math.min(innerHeight*(k===1?.34:k===2?.25:.18),n.parentNode.clientWidth/wd*100*(narrow()?.9:1),narrow()?110:999)+'px';return w};
const enter=()=>{if(still)return;G.from('#cname span',{yPercent:60,autoAlpha:0,duration:.9,ease:'expo.out',stagger:.08});G.from('.facts>div',{autoAlpha:0,y:20,duration:.7,stagger:.08,delay:.2})};
function openCase(p,{id,rect,push=true,next=false}={}){if(busy||!P[p])return;id=id||(WORKS.find(w=>w.p===p&&film(w))||WORKS.find(w=>w.p===p)).id;stop();if(!openP)back=document.activeElement;
  const fresh=!openP;openP=p;if(push)history[fresh?'pushState':'replaceState']({c:1,own:fresh||history.state?.own},'',`#/work/${p}`);
  document.title=`${P[p].name} | LoopX`;document.documentElement.classList.add('lock');lenis?.stop();label('');loop?.run(false);
  const show=()=>{box.hidden=false;build(p,id);box.scrollTop=0;$$('main,#bar,#dock').forEach(e=>e.inert=true)};
  if(still||!rect){show();enter();$('#cname').focus({preventScroll:true});return}
  busy=true;const g=document.createElement('div');g.id='ghost';g.innerHTML=`<img src="media/${id}.jpg" alt="">`;Object.assign(g.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});document.body.append(g);
  show();box.classList.add('pre');const t=$('.hero').getBoundingClientRect();
  const c=[rect.left+rect.width/2,rect.top+rect.height/2],r=Math.hypot(innerWidth,innerHeight);box.classList.remove('pre');
  G.fromTo(box,{clipPath:`circle(0px at ${c[0]}px ${c[1]}px)`},{clipPath:`circle(${r}px at ${c[0]}px ${c[1]}px)`,duration:.95,ease:'power3.inOut',clearProps:'clipPath'});
  G.set('.hero',{autoAlpha:0});G.to(g,{left:t.left,top:t.top,width:t.width,height:t.height,duration:.95,ease:'expo.inOut',onComplete(){G.set('.hero',{autoAlpha:1});g.remove();busy=false;$('#cname')?.focus({preventScroll:true})}});G.delayedCall(.45,enter)}
function closeCase(){if(!openP)return;openP=null;document.title='LoopX | إبداع بلا حدود. تأثير يصنع الفرق.';const end=()=>{box.hidden=true;box.innerHTML='';box.removeAttribute('style');busy=false};
  document.documentElement.classList.remove('lock');$$('main,#bar,#dock').forEach(e=>e.inert=false);lenis?.start();if($('#top').getBoundingClientRect().bottom>0)loop?.run(true);back?.focus?.({preventScroll:true});$$('video',box).forEach(v=>v.pause());
  if(still)end();else{busy=true;G.to(box,{clipPath:'inset(0 0 100% 0)',duration:.7,ease:'expo.inOut',onStart(){G.set(box,{clipPath:'inset(0 0 0% 0)'})},onComplete:end})}}
const leave=()=>{if(history.state?.own)history.back();else{history.replaceState(null,'',location.pathname+location.search);closeCase()}};
box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('x' in b.dataset)leave();
  else if('sound' in b.dataset){const v=b.parentNode.querySelector('video');b.remove();v.muted=false;v.loop=false;v.controls=true;v.currentTime=0;v.play().catch(()=>{})}
  else if(b.dataset.next){const r=b.querySelector('img').getBoundingClientRect(),p=b.dataset.next;openCase(p,{rect:r})}});
box.addEventListener('keydown',e=>{if(e.key==='Escape')leave();if(e.key==='Tab'){const f=$$('button,a[href],video[controls],[tabindex="0"]',box).filter(x=>x.offsetParent);if(!f.length)return;if(e.shiftKey&&(document.activeElement===f[0]||document.activeElement.id==='cname')){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();f[0].focus()}}});
const route=()=>{const m=location.hash.match(/^#\/work\/(\w+)/);if(m&&P[m[1]]){if(openP!==m[1]){busy=false;openCase(m[1],{push:false})}}else closeCase()};
addEventListener('popstate',route);route();
document.fonts.ready.then(()=>ST.refresh());addEventListener('load',()=>ST.refresh());
