{
const works=window.WORKS||[];
const cats={v:'فيديوهات AI',m:'موشن جرافيك',d:'تصاميم سوشال ميديا',s:'مواقع ومتاجر',a:'حملات إعلانية'};
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const play='<span class="play"><svg viewBox="0 0 20 20"><path d="m5 2 13 8-13 8Z" fill="#1b1400"/></svg></span>';
let cat='',list=[],at=0,grid=false,seen=false,timer;
const box=$('box'),old=!box.showModal; // متصفحات بدون dialog
if(old){box.showModal=()=>box.setAttribute('open','');box.close=()=>{box.removeAttribute('open');box.onclose()}}
const shown=()=>box.hasAttribute('open');
const film=w=>w.cat==='v'||w.cat==='m';
const rail=$('rail');
const card=(w,i)=>`<button class="card ${w.cat}" data-i="${i}"><span class="pic"><img src="media/${esc(w.id)}.jpg" alt="" loading="lazy">${film(w)?play:''}</span><strong><bdi>${esc(w.title)}</bdi></strong><span class="k">${esc(w.kind)}</span></button>`;
// معاينة صامتة للعمل اللي بالنص
const peek=c=>{
  rail.querySelectorAll('video').forEach(v=>v.closest('.card')!==c&&v.remove());
  if(!c||still||navigator.connection?.saveData||c.querySelector('video')||!film(list[c.dataset.i]))return;
  const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.src=`media/p/${list[c.dataset.i].id}.mp4`;v.style.opacity=0;v.onplaying=()=>v.style.opacity=1;
  c.querySelector('img').after(v);v.play().catch(()=>v.remove());
};
const settle=()=>{clearTimeout(timer);timer=setTimeout(()=>peek(seen&&!grid&&!shown()?rail.children[near()]:null),350)};
const tilt=()=>{
  if(grid){for(const c of rail.children)c.style.transform='';return}
  const left=rail.getBoundingClientRect().left,mid=left+rail.clientWidth/2;
  for(const c of rail.children){
    const x=left+c.offsetLeft-rail.offsetLeft-rail.scrollLeft+c.offsetWidth/2,d=Math.max(-2.5,Math.min(2.5,(x-mid)/c.offsetWidth)),a=Math.abs(d);
    c.style.transform=`perspective(1100px) translateX(${-d*a*14}px) translateZ(${-a*110}px) rotateY(${-Math.max(-1.3,Math.min(1.3,d))*32}deg)`;
  }
};
const near=()=>{const m=rail.scrollLeft+rail.clientWidth/2;let b=0,bd=1e9;[...rail.children].forEach((c,i)=>{const d=Math.abs(c.offsetLeft-rail.offsetLeft+c.offsetWidth/2-m);if(d<bd){bd=d;b=i}});return b};
const go=(i,smooth=true)=>{const c=rail.children[Math.max(0,Math.min(rail.children.length-1,i))];if(c)rail.scrollTo({left:c.offsetLeft-rail.offsetLeft+c.offsetWidth/2-rail.clientWidth/2,behavior:smooth&&!still?'smooth':'instant'})};
const draw=()=>{
  const n=k=>works.filter(w=>!k||w.cat===k).length;
  $('tabs').innerHTML=[['','الكل'],...Object.entries(cats)].filter(([k])=>n(k)).map(([k,t])=>`<button data-c="${k}" aria-pressed="${k===cat}"><bdi>${t}</bdi><small>${n(k)}</small></button>`).join('');
  list=works.filter(w=>!cat||w.cat===cat);
  rail.className=grid?'grid':'';$('all').textContent=grid?'عرض دوّار':'عرض الكل';$('all').setAttribute('aria-pressed',grid);
  rail.innerHTML=list.map(card).join('');
  if(!grid)go(Math.min(2,list.length-1),false);tilt();settle();
};
let view=[];
const open=(i,from=view)=>{view=from;
  at=(i+view.length)%view.length;const w=view[at],f=film(w);peek(null);
  $('box').className=f||w.cat==='d'||w.cat==='s'?'tall':'';
  $('show').innerHTML=f?`<video src="media/${esc(w.id)}.mp4" poster="media/${esc(w.id)}.jpg" controls playsinline autoplay></video>`:`<img src="media/${esc(w.id)}.jpg" alt="${esc(w.title)}">`;
  $('bt').textContent=w.title;$('bk').textContent=cats[w.cat]+'، '+w.kind;
  $('acts').innerHTML=(w.url?`<a class="btn" href="${esc(w.url)}" target="_blank" rel="noopener">افتح الموقع</a>`:'')+`<a class="btn${w.url?' alt':''}" href="https://wa.me/970592681544?text=${encodeURIComponent('مرحبا LoopX، عجبني عمل "'+w.title+'" وبدي إشي مشابه')}" target="_blank" rel="noopener">بدي زي هيك</a>`+(view.length>1?'<button data-go="-1">السابق</button><button data-go="1">التالي</button>':'')+'<button data-x>إغلاق</button>';
  if(!shown()){box.showModal();document.documentElement.classList.add('lock');history.pushState({work:1},'')}
};
new IntersectionObserver(e=>{seen=e[0].isIntersecting;settle()},{threshold:.4}).observe(rail);
$('all').onclick=()=>{grid=!grid;draw()};
rail.addEventListener('scroll',()=>{tilt();settle()},{passive:true});addEventListener('resize',tilt);
$('prev').onclick=()=>go(near()-1);$('next').onclick=()=>go(near()+1);
rail.onkeydown=e=>{if(!grid&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();go(near()+(e.key==='ArrowLeft'?1:-1))}};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){cat=b.dataset.c;draw();$('tabs').querySelector('[aria-pressed=true]').focus({preventScroll:true})}};
document.querySelectorAll('.more').forEach(a=>a.addEventListener('click',()=>{cat=a.dataset.c;draw()}));
rail.onclick=e=>{const b=e.target.closest('button');if(b)open(+b.dataset.i,list)};
// قسم خدمة التصاميم
{const ds=works.filter(w=>w.cat==='d'),g=$('dgrid');g.innerHTML=ds.map(card).join('');
$('dall').textContent=`كل التصاميم (${ds.length})`;$('dall').onclick=()=>{g.classList.add('full');$('dall').hidden=true};
g.onclick=e=>{const b=e.target.closest('button');if(b)open(+b.dataset.i,ds)}}
$('box').onclick=e=>{const b=e.target.closest('button');if(e.target===$('box')||b&&'x' in b.dataset)$('box').close();else if(b)open(at+ +b.dataset.go)};
box.onclose=()=>{$('show').innerHTML='';document.documentElement.classList.remove('lock');if(history.state?.work)history.back();settle()};
addEventListener('popstate',()=>shown()&&box.close()); // زر الرجوع بالجوال بسكّر العمل
if(history.state?.work)history.replaceState(null,'');
{let x0=0,y0=0;const s=$('show');s.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
s.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(e.target.tagName==='IMG'&&Math.abs(dx)>50&&Math.abs(dx)>2*Math.abs(dy))open(at+(dx>0?1:-1))},{passive:true})}
// شريط عروض نهاية السنة
{const n=['عروض نهاية سنة 2026 بلّشت','ودّع 2026 بإعلان ما بينتسى','ابدأ 2027 بهوية أقوى','عروض على الفيديوهات والتصاميم والمواقع','اكبس هون واسألنا عن عرضك'].map((t,i)=>`<li${i%2?'':' class="hot"'}>${t}</li>`).join('').repeat(2);$('offers').innerHTML=`<ul aria-hidden="true">${n}</ul>`.repeat(2)}
// الهيدر وزر الواتساب حسب مكان الصفحة
{const bar=()=>{const y=scrollY,t=$('talk').offsetTop-innerHeight*.45;document.body.classList.toggle('down',y>40);document.body.classList.toggle('mid',y>innerHeight*.6&&y<t)};addEventListener('scroll',bar,{passive:true});addEventListener('resize',bar);bar()}
draw();
}
