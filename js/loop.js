// رمز اللانهاية المصنوع من الأعمال: 24 لوحة تتغذى من فيديو واحد، وتنفرد لشريط سينما مع السحب
import * as T from '../vendor/three.module.min.js';
const COLS=6,ROWS=4,N=24;
const lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp,ss=T.MathUtils.smoothstep;
export function createLoop(cv,{still=false,onHover=()=>{},onPick=()=>{},onReady=()=>{}}={}){
  const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
  R.setClearColor(0,0);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,80);cam.position.z=16;
  const small=innerWidth<=820;
  // فيديو واحد يُرسم على كانفس ثم يغذّي كل اللوحات
  const AW=small?720:1296,AH=small?856:1536,at=document.createElement('canvas');at.width=AW;at.height=AH;const ax=at.getContext('2d',{alpha:false});
  ax.fillStyle='#0a1f5c';ax.fillRect(0,0,AW,AH);
  const tex=new T.CanvasTexture(at);tex.colorSpace=T.NoColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
  const img=new Image();img.onload=()=>{if(!live){ax.drawImage(img,0,0,AW,AH);tex.needsUpdate=true}onReady()};img.onerror=()=>onReady();img.src='media/loop.jpg';
  let live=false,seen=-1;const vid=document.createElement('video');
  if(!still){vid.muted=vid.loop=vid.playsInline=true;vid.setAttribute('muted','');vid.setAttribute('playsinline','');vid.preload='auto';vid.src=small?'media/loop-s.mp4':'media/loop.mp4';
    vid.setAttribute('aria-hidden','true');vid.width=AW;vid.height=AH;vid.id='feed';vid.style.cssText=`position:absolute;width:${AW}px;height:${AH}px;opacity:.01;pointer-events:none;top:0;left:0;z-index:-1`;cv.parentNode.prepend(vid)}
  const wake=()=>{if(!still&&vid.paused&&shown)vid.play().catch(()=>{})};
  for(const e of['touchend','click'])addEventListener(e,wake,{passive:true});
  const probe=document.createElement('canvas');probe.width=probe.height=6;const px=probe.getContext('2d',{willReadFrequently:true});
  const feed=()=>{if(still||vid.paused||vid.readyState<2||Math.abs(vid.currentTime-seen)<(small?.05:.035))return;seen=vid.currentTime;
    // نرسم الفيديو بحجمه الكامل دايماً (Safari بيخزّن نسخة مصغّرة لو انرسم صغير أول مرة)
    ax.drawImage(vid,0,0,AW,AH);
    if(!live){px.drawImage(at,0,0,6,6);if(!px.getImageData(0,0,6,6).data.some((n,i)=>i%4<3&&n>24)){if(img.complete)ax.drawImage(img,0,0,AW,AH);return}live=true}
    tex.needsUpdate=true};

  const geo=new T.PlaneGeometry(.9,1.6,10,1);
  const mat=i=>new T.ShaderMaterial({transparent:true,side:T.DoubleSide,uniforms:{map:{value:tex},cell:{value:new T.Vector2(i%COLS,ROWS-1-Math.floor(i/COLS))},hov:{value:0},dim:{value:0},bend:{value:0},a:{value:1}},
    vertexShader:`uniform float bend;varying vec2 u;void main(){u=uv;vec3 p=position;p.z-=bend*p.x*p.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform sampler2D map;uniform vec2 cell;uniform float hov,dim,a;varying vec2 u;
      float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
      void main(){vec2 p=(u-.5)*vec2(.9,1.6);float d=box(p,vec2(.45,.8),.055);float e=fwidth(d);float m=1.-smoothstep(-e,e,d);
      vec2 z=(u-.5)*(1.-hov*.08)+.5;z=mix(vec2(.006),vec2(.994),z);if(!gl_FrontFacing)z.x=1.-z.x;
      vec3 c=texture2D(map,(cell+z)/vec2(${COLS}.,${ROWS}.)).rgb;c=mix(c,vec3(.012,.05,.2),dim);
      c+=smoothstep(.03,0.,abs(d+.008))*.12;gl_FragColor=vec4(c,m*a);if(gl_FragColor.a<.01)discard;}`});
  const stage=new T.Group();scene.add(stage);
  const cards=Array.from({length:N},(_,i)=>{const m=new T.Mesh(geo,mat(i));m.userData={i,h:0,r:Math.random()};stage.add(m);return m});
  // خط الشعار المضيء، والنقطة الصفراء اللي بتمشي عليه
  let tall=false,A=5,B=2.3,D=1.1,S=1;
  const P=(s,o)=>{const t=s*Math.PI*2,k=1+Math.sin(t)**2,x=Math.cos(t)/k,y=Math.sin(t)*Math.cos(t)/k*2.83;return tall?o.set(-y*B,x*A,Math.sin(t)*D):o.set(x*A,y*B,Math.sin(t)*D)};
  class Path extends T.Curve{getPoint(t,o=new T.Vector3()){return P(t,o)}}
  const lineMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},a:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t,a;varying vec2 u;void main(){float g=.5+.5*sin((u.x*2.-t)*6.2832);gl_FragColor=vec4(mix(vec3(.10,.33,1.),vec3(.45,.82,1.),g),a);}'});
  const line=new T.Mesh(new T.BufferGeometry(),lineMat);stage.add(line);
  const dot=new T.Mesh(new T.SphereGeometry(.17,32,24),new T.MeshBasicMaterial({color:'#ffc62e',transparent:true}));stage.add(dot);
  // توزيع متساوي المسافات على المسار
  let table=[];const even=s=>{s=((s%1)+1)%1;const x=s*(table.length-1),i=Math.floor(x);return lerp(table[i],table[Math.min(i+1,table.length-1)],x-i)};
  let W=1,H=1,VW=1,VH=1,cy=0,gap=1;
  const size=()=>{const r=cv.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);if(!w||!h||(w===W&&h===H))return;W=w;H=h;
    R.setPixelRatio(Math.min(devicePixelRatio,small?1.75:1.75));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
    VH=2*cam.position.z*Math.tan(cam.fov*Math.PI/360);VW=VH*cam.aspect;tall=w/h<.85;
    if(tall){A=VH*.236;B=VW*.36;D=.9;S=VW*.165;cy=VH*.135}else{A=Math.min(VW*.43,VH*.9);B=Math.min(VH*.185,A*.5);D=1.5;S=Math.min(A*.205,VH*.155);cy=VH*(small?.19:.105)}
    const v=new T.Vector3(),q=new T.Vector3(),L=[0];P(0,q);const M=720;for(let i=1;i<=M;i++){P(i/M,v);L.push(L[i-1]+v.distanceTo(q));q.copy(v)}
    table=[];let j=0;for(let i=0;i<=M;i++){const g=i/M*L[M];while(L[j+1]<g&&j<M-1)j++;table.push((j+(g-L[j])/(L[j+1]-L[j]||1))/M)}
    line.geometry.dispose();line.geometry=new T.TubeGeometry(new Path(),260,tall?.035:.045,10,true)};
  new ResizeObserver(size).observe(cv);size();

  const st={p:0,intro:still?1:0,mx:0,my:0};let sx=0,sy=0,flow=0,hot=null,shown=true,down=null,vel=0,last=0;
  const a=new T.Vector3(),b=new T.Vector3(),ray=new T.Raycaster(),m2=new T.Vector2();
  const lay=now=>{
    const u=ss(st.p,.12,.72),strip=tall?VW*.62:Math.min(VH*.5,VW*.3),gapX=strip*1.1/1,total=gapX*N;
    cards.forEach((c,i)=>{const d=c.userData,s=i/N+flow,e=even(s),k=st.intro;
      P(e,a);a.y+=cy;const roll=(tall?.05:.09)*Math.sin(e*Math.PI*4),yaw=-(tall?0:.42)*Math.cos(e*Math.PI*2)*Math.abs(Math.cos(e*Math.PI*2));
      // موضعها بالشريط المفرود
      const f=((s+st.p*.22)%1+1)%1,lx=(f-.5)*total;b.set(lx,0,-Math.abs(lx)*.02);
      const w=clamp(u*1.5-Math.min(.5,Math.abs(lx)/total),0,1),z=w*w*(3-2*w);
      c.position.lerpVectors(a,b,z);
      const q=clamp(k*1.7-d.i/N*.7,0,1),iq=1-Math.pow(1-q,4);
      c.position.multiplyScalar(lerp(.12,1,iq));c.position.z+=(1-iq)*-6+d.h*1.1*(1-z);
      const sc=lerp(S,strip/1,z)*lerp(.35,1,iq)*(1+d.h*lerp(.28,.05,z));c.scale.setScalar(sc);
      c.rotation.set(0,lerp(yaw,clamp(-lx*.035,-.5,.5),z)+(1-iq)*2.4,lerp(roll,0,z)+(1-iq)*(d.r-.5)*2);
      const un=c.material.uniforms;un.bend.value=lerp(.05,.12,z);un.a.value=clamp(q*3,0,1);
      un.dim.value=clamp(lerp((D-a.z)/(2*D)*.34,Math.max(0,Math.abs(lx)/(VW*.5)-.2)*.35,z)-d.h,0,.8);
      d.h+=((c===hot?1:0)-d.h)*.14;un.hov.value=d.h;c.renderOrder=Math.round(c.position.z*50)+(d.h>.05?500:0)});
    const la=clamp(st.intro*2-1,0,1)*(1-ss(st.p,.05,.4));lineMat.uniforms.a.value=la;lineMat.uniforms.t.value=now*.00012;line.position.set(0,cy,-.12);line.visible=la>.01;line.renderOrder=-10;
    P(even(now*.00004+.1),a);dot.position.set(a.x,a.y+cy,a.z+.75);dot.scale.setScalar(clamp(st.intro*3-2,0,1)*(1-ss(st.p,.05,.3)));dot.renderOrder=400;
    stage.rotation.set(sy*.1*(1-u),sx*.16*(1-u)+(still?0:Math.sin(now*.0004)*.05*(1-u)),0);
    cam.position.x=sx*.35;cam.position.y=-sy*.2;cam.lookAt(0,0,0)};
  const pick=()=>{if(down&&down.moved)return;ray.setFromCamera(m2,cam);const h=ray.intersectObjects(cards).sort((x,y)=>y.object.renderOrder-x.object.renderOrder)[0]?.object||null;if(h!==hot){hot=h;onHover(h?h.userData.i:-1)}};
  const pt=e=>{const r=cv.getBoundingClientRect();m2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1)};
  const host=cv.parentNode;let over=false;
  host.addEventListener('pointermove',e=>{pt(e);if(e.pointerType==='mouse'){over=e.target===cv||e.target===host;st.mx=m2.x;st.my=-m2.y}if(down){const dx=e.clientX-down.x;if(Math.abs(e.clientX-down.x0)>8)down.moved=true;vel=dx/W*.22*(tall?1.2:1);flow+=vel;down.x=e.clientX}});
  host.addEventListener('pointerdown',e=>{if(e.target.closest('a,button'))return;pt(e);down={x:e.clientX,x0:e.clientX,moved:false}});
  addEventListener('pointerup',e=>{if(!down)return;const mv=down.moved;down=null;if(!mv&&e.target.closest&&e.target===cv){pt(e);hot=null;pick();const h=hot;if(e.pointerType!=='mouse'){hot=null}if(h)onPick(h.userData.i,box(h))}});
  addEventListener('pointercancel',()=>down=null);
  host.addEventListener('pointerleave',()=>{over=false;hot=null;onHover(-1);st.mx=st.my=0});
  const box=c=>{const r=cv.getBoundingClientRect(),v=[[-.45,.8],[.45,-.8]].map(([x,y])=>{const p=new T.Vector3(x,y,0).applyMatrix4(c.matrixWorld).project(cam);return[(p.x+1)/2*r.width+r.left,(1-p.y)/2*r.height+r.top]});
    return{left:Math.min(v[0][0],v[1][0]),top:Math.min(v[0][1],v[1][1]),width:Math.abs(v[1][0]-v[0][0]),height:Math.abs(v[1][1]-v[0][1])}};
  let slow=0,cnt=0,ratio=1.75;
  const frame=now=>{raf=requestAnimationFrame(frame);const raw=(now-last)/1000,dt=Math.min(.1,raw);last=now;
    if(raw<.2){slow+=raw;if(++cnt===50){if(slow/50>.026&&ratio>1){ratio=Math.max(1,ratio-.4);R.setPixelRatio(Math.min(devicePixelRatio,ratio));R.setSize(W,H,false)}slow=cnt=0}}
    const k=1-Math.exp(-dt*5);sx+=(st.mx-sx)*k;sy+=(st.my-sy)*k;
    if(!down){vel*=.94;flow+=vel+(still?0:dt*(hot?.004:.016))}
    feed();if(over)pick();lay(now);R.render(scene,cam)};
  let raf=0;
  const run=v=>{shown=v;cancelAnimationFrame(raf);if(v){last=performance.now();wake();raf=requestAnimationFrame(frame)}else vid.pause()};
  run(true);document.addEventListener('visibilitychange',()=>document.hidden?vid.pause():wake());
  return{state:st,run};
}
