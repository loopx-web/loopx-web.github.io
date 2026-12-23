const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches,small=innerWidth<=820;

/* رمز اللانهاية: كل لوحة بتفتح عملها بمعرضه */
const cv=$('#loop'),links=JSON.parse(cv.dataset.links);
import('./loop.js?v=50').then(({createLoop})=>{
  const loop=createLoop(cv,{still,onHover:i=>cv.classList.toggle('hot',i>=0),onPick:i=>location.href=links[i],
    onReady:()=>{cv.classList.add('on');const t0=performance.now(),go=t=>{const k=Math.min(1,(t-t0)/2000);loop.state.intro=1-(1-k)**2;if(k<1)requestAnimationFrame(go)};if(!still)requestAnimationFrame(go)}});
  new IntersectionObserver(([e])=>loop.run(e.isIntersecting)).observe(cv);
}).catch(()=>{cv.hidden=true;const f=$('.flat');f.src=f.dataset.src;f.hidden=false});

/* المونتاج: صامت، بيشتغل بس وهو ظاهر، وإله زر إيقاف */
const v=$('#reel video'),b=$('#hold');let held=still||!!navigator.connection?.saveData;
if(small)v.poster='media/showreel-m.jpg';
const sync=()=>{const p=v.paused;b.classList.toggle('paused',p);b.setAttribute('aria-label',p?'تشغيل المونتاج':'إيقاف المونتاج')};
const play=()=>{if(!v.src)v.src=small?v.dataset.tall:v.dataset.wide;v.play().catch(()=>{})};
v.onplay=v.onpause=sync;sync();
b.onclick=()=>{held=!v.paused;held?v.pause():play()};
new IntersectionObserver(([e])=>{if(e.isIntersecting&&!held)play();else if(!e.isIntersecting)v.pause()},{threshold:.35}).observe(v);
