// المشغّل ومكبّر التصاميم: نافذة واحدة لكل المعارض، ولكل عمل رابط #اسمه
const items=[...document.querySelectorAll('.item')],fine=matchMedia('(hover:hover) and (pointer:fine)').matches,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const time=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;

if(items.length){
const I=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const PLAY=I('<path d="M7 4.5v15l13-7.5z"/>'),PAUSE=I('<path d="M6 5h4.2v14H6zM13.8 5H18v14h-4.2z"/>'),
  LOUD=I('<path d="M3 9.5v5h4l5 4.5V5L7 9.5z"/><path class="s" d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12"/>'),MUTE=I('<path d="M3 9.5v5h4l5 4.5V5L7 9.5z"/><path class="s" d="m16 9.5 5 5m0-5-5 5"/>'),
  FULL=I('<path class="s" d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'),ARR=d=>I(`<path class="s" d="${d}"/>`);
const D=document.createElement('dialog');D.id='view';D.tabIndex=-1;D.setAttribute('aria-labelledby','vn');
D.innerHTML=`<div class="top"><div><b id="vn"></b><span id="vs"></span></div><button class="ic" data-a="close" aria-label="إغلاق">${ARR('m5 5 14 14M19 5 5 19')}</button></div>
<div class="mid"></div>
<div class="ctl" dir="ltr"><button class="ic" data-a="play" aria-label="تشغيل">${PLAY}</button><input type="range" min="0" max="1000" value="0" step="1" aria-label="موضع الفيديو"><span class="tm">0:00</span><button class="ic" data-a="mute" aria-label="كتم الصوت">${LOUD}</button><button class="ic" data-a="full" aria-label="ملء الشاشة">${FULL}</button></div>
<div class="bot"><button class="ic" data-a="prev" aria-label="العمل السابق">${ARR('m9 5 7 7-7 7')}</button><a class="btn" target="_blank" rel="noopener">اطلب خدمة مشابهة</a><button class="ic" data-a="next" aria-label="العمل التالي">${ARR('m15 5-7 7 7 7')}</button></div>`;
document.body.append(D);
const q=s=>D.querySelector(s),mid=q('.mid'),ctl=q('.ctl'),seek=q('input'),tm=q('.tm'),B=a=>q(`[data-a=${a}]`);
let at=-1,v=null,own=false,drag=false;
const set=(b,svg,l)=>{b.innerHTML=svg;b.setAttribute('aria-label',l)};
const tog=()=>v.paused?v.play().catch(()=>{}):v.pause();
const drop=()=>{if(v){v.pause();v.removeAttribute('src');v.load();v=null}mid.textContent=''};

const show=i=>{drop();at=(i+items.length)%items.length;const a=items[at],img=a.querySelector('img');
  q('#vn').textContent=a.dataset.name;q('#vs').textContent=a.dataset.sub;q('.bot .btn').href=a.dataset.ask;
  const film=a.dataset.kind==='v';ctl.hidden=!film;D.classList.toggle('film',film);
  if(film){v=document.createElement('video');v.playsInline=true;v.setAttribute('playsinline','');v.preload='metadata';v.poster=img.src.replace('/t/','/').replace('.webp','.jpg');v.width=720;v.height=1280;v.setAttribute('aria-label',`فيديو ${a.dataset.name}`);const me=v;
    seek.value=0;seek.style.setProperty('--p','0%');tm.textContent=a.querySelector('.cap i').textContent;
    v.onplay=v.onpause=()=>{if(me!==v)return;D.classList.toggle('paused',v.paused);set(B('play'),v.paused?PLAY:PAUSE,v.paused?'تشغيل':'إيقاف مؤقت')};
    v.ontimeupdate=()=>{if(me!==v||!v.duration)return;if(!drag){seek.value=v.currentTime/v.duration*1000;seek.style.setProperty('--p',seek.value/10+'%')}tm.textContent=`${time(v.currentTime)} / ${time(v.duration)}`;seek.setAttribute('aria-valuetext',tm.textContent)};
    v.onvolumechange=()=>me===v&&set(B('mute'),v.muted?MUTE:LOUD,v.muted?'تشغيل الصوت':'كتم الصوت');
    v.onwaiting=()=>D.classList.add('wait');v.onplaying=v.oncanplay=()=>D.classList.remove('wait');
    v.onerror=()=>{if(me===v&&v.getAttribute('src'))tm.textContent='تعذّر تحميل الفيديو، جرّب مرة ثانية'};
    v.onclick=tog;v.src=a.href;v.onvolumechange();D.classList.add('paused');set(B('play'),PLAY,'تشغيل');mid.append(v);v.play().catch(()=>D.classList.remove('wait'))}
  else{const im=new Image();im.alt=`تصميم ${a.dataset.name}، ${a.dataset.sub}`;im.style.background=`center/cover url("${img.currentSrc||img.src}")`;im.width=img.naturalWidth?+img.getAttribute('width'):1080;im.height=+img.getAttribute('height');im.src=a.href;mid.append(im);
    /* التصميم التالي جاهز قبل ما ينطلب */new Image().src=items[(at+1)%items.length].href}};
const open=(i,push)=>{if(push){history.pushState({v:1},'','#'+items[i].id);own=true}if(!D.open){D.showModal();D.focus();document.documentElement.classList.add('lock')}show(i)};
const step=n=>{show(at+n);history.replaceState(history.state,'','#'+items[at].id)};
const shut=()=>{if(!D.open)return;const a=items[at];drop();D.close();document.documentElement.classList.remove('lock');a?.focus({preventScroll:true});a?.scrollIntoView({block:'nearest'});at=-1;own=false};
const leave=()=>{if(own)history.back();else{history.replaceState(null,'',location.pathname);shut()}};
const route=()=>{const i=items.findIndex(a=>a.id===location.hash.slice(1));if(i<0)shut();else if(i!==at)open(i,false)};
addEventListener('popstate',route);addEventListener('hashchange',route);route();

document.querySelector('#works').addEventListener('click',e=>{const a=e.target.closest('.item');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();open(items.indexOf(a),true)});
D.addEventListener('cancel',e=>{e.preventDefault();leave()});
D.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;
  if(a==='close'||e.target===mid)leave();else if(a==='next')step(1);else if(a==='prev')step(-1);else if(a==='play')tog();else if(a==='mute')v.muted=!v.muted;
  else if(a==='full'){if(v.requestFullscreen)v.requestFullscreen().catch(()=>{});else v.webkitEnterFullscreen?.()}});
document.addEventListener('fullscreenchange',()=>{if(v)v.controls=document.fullscreenElement===v});
seek.oninput=()=>{drag=true;seek.style.setProperty('--p',seek.value/10+'%');if(v?.duration)v.currentTime=seek.value/1000*v.duration};seek.onchange=()=>drag=false;
D.addEventListener('keydown',e=>{if(e.target===seek||document.fullscreenElement)return;if(e.key==='ArrowLeft')step(1);else if(e.key==='ArrowRight')step(-1);else if(e.key===' '&&v&&!e.target.closest('button,a')){e.preventDefault();tog()}});
/* سحب بالإصبع: يمين للتالي، زي تقليب صفحة عربية */
let x0=null,y0=0;mid.addEventListener('touchstart',e=>{x0=e.touches.length===1?e.touches[0].clientX:null;y0=e.touches[0].clientY},{passive:true});
mid.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)step(dx>0?1:-1)},{passive:true});

/* على الكمبيوتر: معاينة صامتة لما توقف على الفيديو */
if(fine&&!still&&!navigator.connection?.saveData)items.filter(a=>a.dataset.kind==='v').forEach(a=>{let t,p;const pic=a.querySelector('.pic');
  const off=()=>{clearTimeout(t);if(p){p.remove();p.removeAttribute('src');p.load();p=null}};
  a.addEventListener('pointerenter',()=>{t=setTimeout(()=>{p=document.createElement('video');p.muted=p.loop=p.playsInline=true;p.setAttribute('aria-hidden','true');p.tabIndex=-1;const me=p;p.onplaying=()=>me.classList.add('on');p.src=`../media/p/${a.id}.mp4`;pic.append(p);p.play().catch(()=>{})},160)});
  a.addEventListener('pointerleave',off);a.addEventListener('click',off)});
}
