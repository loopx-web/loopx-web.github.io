import * as T from './vendor/three.module.min.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js?v=7';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js?v=7';

// متصفحات قديمة بدون roundRect
CanvasRenderingContext2D.prototype.roundRect??=function(x,y,w,h,r){r=Math.min(r||0,w/2,h/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};
const root=document.documentElement;
const cv=document.getElementById('gl'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=.92;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,60);cam.position.z=13;
const pm=new T.PMREMGenerator(R);scene.environment=pm.fromScene(new RoomEnvironment(),.03).texture;scene.environmentIntensity=.75;
const key=new T.DirectionalLight('#ffffff',2.6);key.position.set(-4,7,8);scene.add(key);
const rim=new T.PointLight('#3d9bff',90,30);rim.position.set(6,-3,-3);scene.add(rim);
const warm=new T.PointLight('#ffc62e',28,20);warm.position.set(-6,-3,4);scene.add(warm);

const gloss=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.24,metalness:.05,clearcoat:1,clearcoatRoughness:.12,...o});
const M={dark:gloss('#0a1433',{metalness:.5,roughness:.3}),white:gloss('#f4f8ff'),sun:gloss('#ffb400'),blue:gloss('#1c6fe8'),sky:gloss('#6cc6ff'),metal:gloss('#b9c9ea',{metalness:.85,roughness:.28})};
const mesh=(g,m,p=[0,0,0],r=[0,0,0])=>{const o=new T.Mesh(g,m);o.position.set(...p);o.rotation.set(...r);return o};
const box=(w,h,d,r)=>new RoundedBoxGeometry(w,h,d,5,r);
const group=(...a)=>{const g=new T.Group();g.add(...a);return g};
const screen=(w,h,rad,paint)=>{
  const k=640/Math.max(w,h),c=document.createElement('canvas');c.width=w*k;c.height=h*k;const x=c.getContext('2d');
  x.beginPath();x.roundRect(0,0,c.width,c.height,rad*k);x.clip();paint(x,c.width,c.height);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));
};
const rr=(x,c,...a)=>{x.fillStyle=c;x.beginPath();x.roundRect(...a);x.fill()};
const disc=(x,c,a,b,r)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()};

// الحلقة
class Loop extends T.Curve{getPoint(u,v=new T.Vector3()){const t=u*Math.PI*2,k=1+Math.sin(t)**2*.75;return v.set(2.75*Math.cos(t)/k,3.5*Math.sin(t)*Math.cos(t)/k,.56*Math.sin(t))}}
const curve=new Loop(),tube=new T.TubeGeometry(curve,320,.43,40,true);
{const p=tube.attributes.position,col=[],a=new T.Color('#0d55e0'),b=new T.Color('#2f9bff'),c=new T.Color('#a6e2ff'),q=new T.Color();
for(let i=0;i<p.count;i++){const s=(p.getX(i)+3.2)/6.4;s<.5?q.lerpColors(a,b,s*2):q.lerpColors(b,c,s*2-1);col.push(q.r,q.g,q.b)}
tube.setAttribute('color',new T.Float32BufferAttribute(col,3))}
const ring=mesh(new T.TorusGeometry(.5,.075,20,60),M.sun),spark=mesh(new T.SphereGeometry(.24,40,28),M.sun,[2.75,1.65,.2]);
const loop=group(mesh(tube,gloss('#ffffff',{vertexColors:true,roughness:.18})),ring,spark);

// هاتف الفيديو
const phone=group(mesh(box(1.72,3.5,.2,.1),M.metal),mesh(box(1.66,3.44,.22,.11),M.dark));
{const s=screen(1.54,3.3,.17,(x,w,h)=>{
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0b2f8f');g.addColorStop(.45,'#ff9d3c');g.addColorStop(.6,'#ffd36b');x.fillStyle=g;x.fillRect(0,0,w,h);
  disc(x,'#fff3cf',w*.62,h*.42,w*.17);
  [['#e2801c',.55,.1],['#a84a1b',.66,-.09],['#3d1d3a',.78,.07]].forEach(([c,y,b])=>{x.fillStyle=c;x.beginPath();x.moveTo(0,h*(y+b*.4));x.bezierCurveTo(w*.35,h*(y-b),w*.6,h*(y+b),w,h*(y-b*.5));x.lineTo(w,h);x.lineTo(0,h);x.fill()});
  rr(x,'#fff',w*.08,h*.93,w*.84,h*.011,4);rr(x,'#ffc62e',w*.08,h*.93,w*.38,h*.011,4);disc(x,'#ffc62e',w*.46,h*.9355,w*.03);rr(x,'#0a1433',w*.34,h*.02,w*.32,h*.026,20)});
s.position.z=.116;phone.add(s);
// نرسم الفيديو على كانفس الشاشة (Safari على الجوال ما بيعرض الفيديو كـ texture مباشرة)
const tex=s.material.map,cx=tex.image.getContext('2d'),W=tex.image.width,H=tex.image.height;
const cover=(o,w,h)=>{const k=Math.max(W/w,H/h);cx.drawImage(o,(W-w*k)/2,(H-h*k)/2,w*k,h*k);tex.needsUpdate=true};
let live=false,seen=-1;
const im=new Image();im.onload=()=>{if(!live)cover(im,im.naturalWidth,im.naturalHeight)};im.src='media/hanadi.jpg';
const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.preload='auto';v.src='media/reel.mp4';
v.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none';v.setAttribute('aria-hidden','true');
const probe=document.createElement('canvas');probe.width=probe.height=8;const px=probe.getContext('2d',{willReadFrequently:true});
phone.userData.tick=()=>{
  if(v.paused||v.readyState<2||Math.abs(v.currentTime-seen)<.04)return;seen=v.currentTime;
  if(!live){px.clearRect(0,0,8,8);px.drawImage(v,0,0,8,8);if(!px.getImageData(0,0,8,8).data.some((n,i)=>i%4<3&&n>24))return;live=true;pb.visible=false}
  cover(v,v.videoWidth,v.videoHeight);
};
if(!still){document.body.append(v);const go=()=>v.play().catch(()=>{});go();for(const e of['touchend','click'])addEventListener(e,()=>v.paused&&go(),{passive:true});document.addEventListener('visibilitychange',()=>document.hidden||go())}
const tri=new T.Shape();tri.moveTo(-.13,.2);tri.lineTo(.22,0);tri.lineTo(-.13,-.2);
const pb=group(mesh(new T.CylinderGeometry(.44,.44,.13,56),M.white,[0,0,0],[Math.PI/2,0,0]),mesh(new T.ExtrudeGeometry(tri,{depth:.06,bevelSize:.03,bevelThickness:.03,bevelSegments:4}),M.blue,[0,0,.06]));
pb.position.set(0,-.05,.42);phone.add(pb)}

// لابتوب المتجر
const lap=new T.Group();
{const lid=group(mesh(box(4,2.6,.12,.06),M.metal));
const s=screen(3.8,2.4,.07,(x,w,h)=>{
  x.fillStyle='#f3f7ff';x.fillRect(0,0,w,h);rr(x,'#fff',0,0,w,h*.12);disc(x,'#1c6fe8',w*.95,h*.06,9);rr(x,'#061640',w*.84,h*.045,w*.08,12,6);[.6,.5,.4].forEach(p=>rr(x,'#b9c9ea',w*p,h*.05,w*.06,9,5));rr(x,'#ffc62e',w*.03,h*.03,w*.12,h*.065,8);
  rr(x,'#1c6fe8',w*.03,h*.15,w*.94,h*.42,16);rr(x,'#fff',w*.58,h*.24,w*.34,20,8);rr(x,'#fff',w*.68,h*.31,w*.24,20,8);rr(x,'#ffc62e',w*.77,h*.42,w*.15,h*.08,9);
  disc(x,'#4fa0ff',w*.25,h*.36,h*.17);x.strokeStyle='#fff';x.lineWidth=13;x.beginPath();x.arc(w*.25,h*.37,h*.1,Math.PI,0);x.stroke();rr(x,'#ffc62e',w*.25-h*.13,h*.36,24,42,10);rr(x,'#ffc62e',w*.25+h*.13-24,h*.36,24,42,10);
  ['#7fd0ff','#ffd980','#c9dcff','#a7e0ff'].forEach((c,i)=>{const X=w*(.03+i*.2425);rr(x,'#fff',X,h*.62,w*.2125,h*.35,12);rr(x,c,X+8,h*.62+8,w*.2125-16,h*.2,8);rr(x,'#061640',X+w*.09,h*.865,w*.11,9,4);rr(x,'#1c6fe8',X+w*.13,h*.91,w*.07,11,5)})});
s.position.z=.064;lid.add(s);
new T.TextureLoader().load('media/lap.jpg',t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;s.material.map=t;s.material.needsUpdate=true}); // متجر حقيقي على الشاشة
lid.position.set(0,1.3,-1.28);lid.rotation.x=-.24;lid.position.y=1.24;lid.position.z=-1.55;
const keys=screen(3.4,1.15,.06,(x,w,h)=>{x.fillStyle='#0a1433';x.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let i=0;i<13;i++)rr(x,'#2a3c74',8+i*(w-12)/13,8+r*(h-12)/4,(w-12)/13-6,(h-12)/4-6,5)});
keys.rotation.x=-Math.PI/2;keys.position.set(0,.075,-.5);
const pad=screen(1.2,.75,.06,(x,w,h)=>{x.fillStyle='#93a7d4';x.fillRect(0,0,w,h)});pad.rotation.x=-Math.PI/2;pad.position.set(0,.075,.6);
const all=group(mesh(box(4,.14,2.6,.07),M.metal),lid,keys,pad);all.position.y=-.9;lap.add(all)}

// مكبّر الإعلانات
const horn=new T.Group();
{const prof=[[.38,-.9],[.42,-.6],[.55,0],[.8,.6],[1.2,1.1],[1.42,1.26],[1.42,1.34],[1.32,1.32],[1.08,1.12],[.68,.55],[.4,-.05],[.05,-.2]].map(p=>new T.Vector2(...p));
const lathe=mesh(new T.LatheGeometry(new T.SplineCurve(prof).getPoints(90),72),gloss('#ffffff',{side:T.DoubleSide}));
const parts=group(lathe,mesh(new T.TorusGeometry(1.38,.085,20,80),M.sun,[0,1.3,0],[Math.PI/2,0,0]),mesh(new T.CylinderGeometry(.55,.5,.75,56),M.blue,[0,-1.1,0]),mesh(new T.SphereGeometry(.5,40,24,0,7,Math.PI/2,Math.PI/2),M.blue,[0,-1.47,0]),mesh(new T.SphereGeometry(.24,32,24),M.sun,[0,.2,0]));
parts.rotation.z=-Math.PI/2+.25;const grip=mesh(box(.42,1.25,.42,.18),M.blue,[-.75,-1,0],[0,0,.22]);
const wave=(r,x)=>mesh(new T.TorusGeometry(r,.075,16,48,1.3),M.sky,[x,.36,0],[0,0,-.4]);
horn.add(parts,grip,wave(1.15,1),wave(1.65,1.05));horn.children.forEach(o=>o.position.x-=.35)}

// مواضع كل مجسم بكل قسم: [x,y,z, rx,ry,rz, حجم]
const K=[ // الأقسام: البداية، الأعمال، التواصل
 [loop,[[0,0,-.6,.05,.12,0,1.12],[0,0,-1,.1,.5,0,1.12],[0,0,-.6,.05,-.12,0,1.12]]],
 [phone,[[0,-.1,1.9,0,-.12,0,.9],[0,-.1,1.9,0,-.4,0,.9],[0,-.1,1.9,0,.12,0,.9]]],
 [lap,[[2.75,-.95,1.5,.2,-.42,0,.5],[2.9,-1,1.5,.2,-.8,0,.5],[2.75,-.95,1.5,.2,-.42,0,.5]]],
 [horn,[[-2.75,-.95,1.5,.1,.35,.1,.5],[-2.9,-1,1.5,.1,0,.1,.5],[-2.75,-.95,1.5,.1,.35,.1,.5]]]
];
// تجميعة أضيق وأوضح للجوال
const KM=[[loop,[0,.25,-.6,.05,.12,0,1.12]],[phone,[0,.1,1.9,0,-.12,0,.92]],[lap,[2,-1.45,1.7,.2,-.36,0,.52]],[horn,[-2,-1.4,1.7,.1,.35,.1,.52]]];
const hero=document.getElementById('top'),heroC=hero.querySelector('.cta');
const stage=new T.Group();scene.add(stage);
{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(0,4,24,.75)');g.addColorStop(1,'rgba(0,4,24,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
const sh=new T.Mesh(new T.PlaneGeometry(8.6,1.1),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));sh.position.set(0,-2.05,-.8);sh.renderOrder=-1;stage.add(sh)} // ظل تحت المشهد
const talk=document.getElementById('talk'),talkH=talk.querySelector('h2');
const holds=K.map(([o])=>{o.rotation.set(0,0,0);const h=group(o);stage.add(h);return h});
const secs=[...document.querySelectorAll('.scene'),document.getElementById('work')].sort((a,b)=>a.offsetTop-b.offsetTop);
let mids=[],narrow=false,cur=0,mx=0,my=0,sx=0,sy=0,on=false,VH=1,low=0,big=1,small=1;
const target=()=>{const y=scrollY+innerHeight/2;if(y<=mids[0])return 0;for(let i=1;i<mids.length;i++)if(y<mids[i]){let f=(y-mids[i-1])/(mids[i]-mids[i-1]);f=T.MathUtils.smoothstep(f,.18,.82);return i-1+f}return mids.length-1};
// بالجوال: الكانفس جزء من الصفحة (بمكانه جوا القسم) فبيمشي مع السحب بدون رجّة
let spot=-1,ratio=2,boxKey='';
const place=()=>{
  const e=spot?talk:hero,top=e.offsetTop+(spot?66:0),y=el=>el.getBoundingClientRect().top+scrollY;
  const a=spot?top:y(heroC)+heroC.offsetHeight+6,b=spot?y(talkH)-8:e.offsetTop+e.offsetHeight-6,h=Math.max(150,Math.round(b-a)),w=root.clientWidth;
  const k=[Math.round(a),h,w,ratio].join();if(k===boxKey)return;boxKey=k;
  cv.style.cssText=`position:absolute;inset:auto;left:0;top:${Math.round(a)}px;width:${w}px;height:${h}px`;
  R.setPixelRatio(Math.min(devicePixelRatio,ratio));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  VH=2*cam.position.z*Math.tan(cam.fov*Math.PI/360);big=Math.min(VH*cam.aspect*.96/8.1,VH*.96/5.7);
};
const size=()=>{
  narrow=root.clientWidth<=760;
  if(narrow){if(spot<0)spot=0;place();return}
  if(boxKey){boxKey='';cv.style.cssText=''}
  mids=secs.map(s=>s.offsetTop+s.offsetHeight/2);
  const w=cv.clientWidth,h=cv.clientHeight;
  R.setPixelRatio(Math.min(devicePixelRatio,ratio));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  const vh=2*cam.position.z*Math.tan(cam.fov*Math.PI/360),vw=vh*cam.aspect;
  VH=vh;{const A=vh*Math.max(.34,1-(document.querySelector(".hero .cta").getBoundingClientRect().bottom+scrollY+14)/h);low=-vh/2+A*.5;big=Math.min(vw*.96/8.1,A/5.3)}small=Math.min(vw*.96/6.4,vh*.52/4.3);
};
const amp=still?.45:1; // حركة أهدى لمن مفعّل تقليل الحركة
const v=new T.Vector3(),tan=new T.Vector3(),Z=new T.Vector3(0,0,1);
const pose=t=>{
  const a=Math.min(Math.floor(cur),K[0][1].length-2),f=cur-a;
  K.forEach(([o,k],i)=>{const p=narrow?KM[i][1]:k[a].map((n,j)=>n+(k[a+1][j]-n)*f),h=holds[i],b=t*.9+i*1.7;
    h.position.set(p[0],p[1]+Math.sin(b*1.5)*(i?.16:.06)*amp,p[2]);h.rotation.set(p[3]+Math.sin(b*.9)*.07*amp,p[4]+Math.cos(b)*(i?.3:.1)*amp,p[5]+Math.sin(b*1.2)*(i?.05:.02)*amp);h.scale.setScalar(p[6])});
  const u=(t*.09+cur*.22+.06)%1;ring.position.copy(curve.getPointAt(u,v));ring.quaternion.setFromUnitVectors(Z,curve.getTangentAt(u,tan));
  if(narrow){stage.scale.setScalar(big);stage.position.y=.2*big;stage.rotation.set(Math.sin(t*.6)*.05*amp,Math.sin(t*.75)*.2*amp,0);return}
  const lo=T.MathUtils.smoothstep(cur,1,2);
  stage.scale.setScalar(T.MathUtils.lerp(big,Math.min(small*.86,VH*.3/4.4),lo));{const h=innerHeight,m=(Math.max(66,talk.getBoundingClientRect().top)+talkH.getBoundingClientRect().top)/2;stage.position.y=T.MathUtils.lerp(low,VH*(.5-m/h),lo)};
  stage.rotation.set(sy*.12+Math.sin(t*.6)*.05*amp,sx*.22+Math.sin(t*.75)*.1*amp,0);
};
cv.addEventListener('webglcontextlost',()=>{on=false;cv.classList.remove('on');root.classList.remove('gl')});
let last=0,t=0,slow=0,count=0;
const frame=now=>{
  requestAnimationFrame(frame);
  const raw=(now-last)/1000,dt=Math.min(.12,raw);last=now;
  const m=document.getElementById('work').getBoundingClientRect();
  if(on&&m.top<=0&&m.bottom>=innerHeight)return; // المعرض مغطي المشهد
  if(narrow){const s=m.top>0?0:1;if(s!==spot){spot=s;place()}}
  if(on&&raw<.2&&ratio>1){slow+=raw;if(++count===45){if(slow/45>.03){ratio=Math.max(1,ratio-.5);size()}slow=count=0}} // جوال بطيء: نخفف الدقة ليضل سلس
  t+=dt*(still?.5:1);
  const k=still?1:1-Math.exp(-dt*6);cur+=(target()-cur)*k;sx+=(mx-sx)*k*.6;sy+=(my-sy)*k*.6;
  phone.userData.tick();pose(t);R.render(scene,cam);
  if(!on){ // نخفي الصور البديلة بس إذا المشهد انرسم فعلاً
    const c=document.createElement('canvas');c.width=c.height=40;const x=c.getContext('2d');x.drawImage(cv,0,0,40,40);
    if(x.getImageData(0,0,40,40).data.some((v,i)=>i%4===3&&v>40)){on=true;cv.classList.add('on');root.classList.add('gl')}
  }
};
if(!still)addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}},{passive:true});
new ResizeObserver(size).observe(document.body);addEventListener('resize',size);
size();cur=target();requestAnimationFrame(frame);
