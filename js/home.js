const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* رمز اللانهاية: كل لوحة بتفتح عملها بمعرضه */
const cv=$('#loop'),links=JSON.parse(cv.dataset.links);
import('./loop.js?v=50').then(({createLoop})=>{
  const loop=createLoop(cv,{still,onHover:i=>cv.classList.toggle('hot',i>=0),onPick:i=>location.href=links[i],
    onReady:()=>{cv.classList.add('on');const t0=performance.now(),go=t=>{const k=Math.min(1,(t-t0)/2000);loop.state.intro=1-(1-k)**2;if(k<1)requestAnimationFrame(go)};if(!still)requestAnimationFrame(go)}});
  new IntersectionObserver(([e])=>loop.run(e.isIntersecting)).observe(cv);
}).catch(()=>{cv.hidden=true;const f=$('.flat');f.src=f.dataset.src;f.hidden=false});
