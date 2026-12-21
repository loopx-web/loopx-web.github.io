{
const works=window.WORKS||[];
const cats={v:'فيديوهات AI',s:'مواقع ومتاجر',a:'حملات إعلانية'};
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const play='<span class="play"><svg viewBox="0 0 20 20"><path d="m5 2 13 8-13 8Z" fill="#1b1400"/></svg></span>';
let cat='',list=[],at=0,art={};
const rail=$('rail');
// أماكن مؤقتة لحد ما تنضاف الأعمال
const soon=c=>`<div class="card ${c}"><span class="pic">${art[c]?`<img src="${art[c]}" alt="">`:''}</span><strong>قريباً</strong><span class="k">${cats[c]}</span></div>`;
const card=(w,i)=>`<button class="card ${w.cat}" data-i="${i}"><span class="pic">${w.img?`<img src="${esc(w.img)}" alt="" loading="lazy">`:w.video?`<video src="${esc(w.video)}#t=0.5" muted playsinline preload="metadata"></video>`:''}${w.video?play:''}</span><strong>${esc(w.title)}</strong><span class="k">${cats[w.cat]}</span></button>`;
const tilt=()=>{
  const mid=rail.getBoundingClientRect().left+rail.clientWidth/2,box=rail.getBoundingClientRect().left;
  for(const c of rail.children){
    const x=box+c.offsetLeft-rail.offsetLeft-rail.scrollLeft+c.offsetWidth/2,d=Math.max(-2.5,Math.min(2.5,(x-mid)/c.offsetWidth)),a=Math.abs(d);
    c.style.transform=`perspective(1100px) translateX(${-d*a*14}px) translateZ(${-a*110}px) rotateY(${-Math.max(-1.3,Math.min(1.3,d))*32}deg)`;
  }
};
const near=()=>{const m=rail.scrollLeft+rail.clientWidth/2;let b=0,bd=1e9;[...rail.children].forEach((c,i)=>{const d=Math.abs(c.offsetLeft-rail.offsetLeft+c.offsetWidth/2-m);if(d<bd){bd=d;b=i}});return b};
const go=(i,smooth=true)=>{const c=rail.children[Math.max(0,Math.min(rail.children.length-1,i))];if(c)rail.scrollTo({left:c.offsetLeft-rail.offsetLeft+c.offsetWidth/2-rail.clientWidth/2,behavior:smooth&&!still?'smooth':'instant'})};
const draw=()=>{
  $('tabs').innerHTML=[['','الكل'],...Object.entries(cats)].map(([k,n])=>`<button data-c="${k}" aria-pressed="${k===cat}">${n}</button>`).join('');
  list=works.filter(w=>!cat||w.cat===cat);
  rail.innerHTML=list.length?list.map(card).join(''):(cat?Array(5).fill(cat):['v','s','a','v','s','a']).map(soon).join('');
  go(rail.children.length>2?(list.length?1:2):0,false);tilt();
};
const open=i=>{
  at=(i+list.length)%list.length;const w=list[at];
  $('show').innerHTML=w.video?`<video src="${esc(w.video)}" ${w.img?`poster="${esc(w.img)}"`:''} controls playsinline></video>`:`<img src="${esc(w.img)}" alt="${esc(w.title)}">`;
  $('bt').textContent=w.title;
  $('acts').innerHTML=(w.url?`<a class="btn" href="${esc(w.url)}" target="_blank" rel="noopener">افتح الموقع</a>`:'')+(list.length>1?'<button data-go="-1">السابق</button><button data-go="1">التالي</button>':'')+'<button data-x>إغلاق</button>';
  if(!$('box').open)$('box').showModal();
};
rail.addEventListener('scroll',tilt,{passive:true});addEventListener('resize',tilt);
$('prev').onclick=()=>go(near()-1);$('next').onclick=()=>go(near()+1);
rail.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(near()+(e.key==='ArrowLeft'?1:-1))}};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){cat=b.dataset.c;draw();$('tabs').querySelector('[aria-pressed=true]').focus()}};
document.querySelectorAll('.more').forEach(a=>a.addEventListener('click',()=>{cat=a.dataset.c;draw()}));
rail.onclick=e=>{const b=e.target.closest('button');if(b)open(+b.dataset.i)};
$('box').onclick=e=>{const b=e.target.closest('button');if(e.target===$('box')||b&&'x' in b.dataset)$('box').close();else if(b)open(at+ +b.dataset.go)};
$('box').onclose=()=>{$('show').innerHTML=''};
window.setArt=a=>{art=a;if(!works.length)draw()};
draw();
}
