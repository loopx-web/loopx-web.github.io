// خلفية الموقع: ألواح زجاج سميكة بفراغ 3D. كل شعاع بينكسر على حواف الألواح قبل ما يوصل للضوء اللي وراها.
const cv=document.createElement('canvas');cv.id='glass';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
const lite=document.body.matches('.d,.s'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,small=innerWidth<=820;
const gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
/* x, y, العمق, نص العرض, نص الطول, ميلان حول x y z */
const PANES=[[-.95,.75,2.5,.62,.92,.30,.62,-.34],[1.0,-.75,2.9,.74,.98,-.28,-.58,.30],[-.15,-1.9,3.4,1.15,.72,.42,.30,.16],[1.15,1.5,3.9,1.0,1.25,-.22,.52,-.24],[-1.25,-.7,4.5,1.15,1.5,.24,-.50,.36],[.25,2.7,5.2,1.7,1.1,-.4,-.26,-.16]];
const N=PANES.length;
const FS=`precision highp float;uniform vec2 R,M;uniform float T,Y;uniform vec3 C[${N}],U[${N}],V[${N}];uniform vec2 B[${N}];
const float LITE=${lite?'1.':'0.'};
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec2 grad(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r,g=q.x>0.&&q.y>0.?normalize(q):(q.x>q.y?vec2(1,0):vec2(0,1));return g*sign(p);}
float blob(vec2 p,vec2 c,float s){p=(p-c)/s;return exp(-dot(p,p));}
vec3 env(vec2 p){float t=T*.12;vec2 a=vec2(sin(t)*.35-.25,.42+cos(t*.8)*.15),b=vec2(.45+cos(t*.7)*.2,-.38+sin(t*.9)*.18),c=vec2(-.5+sin(t*.6)*.2,-.6);
  if(LITE>.5)return vec3(.905,.938,1.)-blob(p,a,.5)*vec3(.24,.14,.0)+blob(p,b,.42)*vec3(.09,.06,.0)-blob(p,c,.4)*vec3(.17,.09,.0);
  return vec3(.014,.046,.175)+blob(p,a,.55)*vec3(.03,.17,.60)+blob(p,b,.46)*vec3(.02,.12,.44)+blob(p,c,.30)*vec3(.05,.20,.40);}
void main(){vec2 p=(gl_FragCoord.xy*2.-R)/R.y;vec3 o=vec3(M*.16,0.),d=normalize(vec3(p*.6,1.)),add=vec3(0.),mul=vec3(1.);vec3 hi=vec3(0.);vec2 sh=vec2(0.);
  for(int i=0;i<${N};i++){vec3 u=U[i],v=V[i],n=cross(u,v),c=C[i];vec2 b=B[i];float k=1./dot(d,n),t=dot(c-o,n)*k;if(t<.0)continue;
    vec3 h=o+d*t,q=h-c;vec2 l=vec2(dot(q,u),dot(q,v));float px=t*1.7/R.y,s=box(l,b,.16);
    // الوجه الخلفي للّوح: هو اللي ببيّن السماكة
    vec3 h2=h+d*(.18*abs(k)),q2=h2-c;vec2 l2=vec2(dot(q2,u),dot(q2,v));float s2=box(l2,b,.16);
    float in1=smoothstep(px,-px,s),in2=smoothstep(px,-px,s2),any=max(in1,in2),side=any-in1*in2;
    if(any<.001)continue;
    vec2 g=grad(l,b,.16);float bev=smoothstep(-.15,0.,s)*in1;vec3 N3=normalize(n*-sign(dot(n,d))*-1.+(u*g.x+v*g.y)*bev*1.3);
    float lit=.5+.5*dot(normalize(u.xy*g.x+v.xy*g.y+1e-4),normalize(vec2(-.5,.85)));
    vec3 r=reflect(d,n);float soft=smoothstep(.16,0.,abs(r.x*.8+r.y*.7-.12+l.x*.10))*.8+smoothstep(.03,0.,abs(r.x*.8+r.y*.7+.16+l.x*.10))*.5;
    float fr=pow(1.-abs(dot(d,n)),3.);
    float rim=exp(-abs(s)/(px*1.5+.006))*(.18+.95*lit*lit)+exp(-abs(s2)/(px*1.5+.005))*.30*(1.2-lit)+exp(-abs(s+.13)/.02)*.10*lit*in1;
    if(LITE>.5){add+=mul*(vec3(1.)*(soft*.16*in1+rim*.42)+vec3(.05,.03,0.)*in1);mul*=mix(vec3(1.),vec3(.955,.972,.998),any)*(1.-side*vec3(.13,.085,.03))*(1.-bev*(1.-lit)*vec3(.17,.11,.03));}
    else{add+=mul*(vec3(.40,.66,1.)*(soft*.15*in1+rim*.20+fr*.16*in1)+vec3(.08,.24,.62)*(side*(.22+.40*lit)+bev*.20*lit)+vec3(.014,.042,.125)*in1);float edge=exp(-abs(s)/(px*.9+.0022));hi+=mul*mix(vec3(.35,.62,1.),vec3(.95,.98,1.),lit)*(edge*lit*lit*lit*.85+exp(-abs(s2)/(px*.9+.002))*(1.-lit)*.22);mul*=mix(vec3(1.),vec3(.88,.93,.99),any);}
    vec3 bend=(u*g.x+v*g.y)*(bev*bev*.34+side*.16);d=normalize(d-bend);sh+=bend.xy;o=h;}
  vec2 e=d.xy/d.z/.6+o.xy*.10;vec3 col=vec3(env(e+sh*.10).r,env(e).g,env(e-sh*.10).b)*mul+add;
  // المجال اللوني محدود عشان يضل النص مقروء
  col=LITE>.5?clamp(col,vec3(.60,.70,.86),vec3(1.)):col/(1.+max(0.,dot(col,vec3(.3,.55,.15))-.12)*1.4)+hi*.62;
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.;gl_FragColor=vec4(col,1.);}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
if(gl)try{
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('link');gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
const L=n=>gl.getUniformLocation(pr,n),uR=L('R'),uM=L('M'),uT=L('T'),uC=L('C'),uU=L('U'),uV=L('V'),uB=L('B');
let q=Math.min(devicePixelRatio||1,small?1.25:1.4),W=0,H=0,mx=0,my=0,sx=0,sy=0,yy=scrollY,last=0,raf=0,slow=0,cnt=0,awake=0;
const size=()=>{const w=Math.round(cv.clientWidth*q),h=Math.round(cv.clientHeight*q);if(w!==W||h!==H){W=cv.width=w;H=cv.height=h;gl.viewport(0,0,W,H);gl.uniform2f(uR,W,H)}};
const c=new Float32Array(N*3),u=new Float32Array(N*3),v=new Float32Array(N*3),b=new Float32Array(N*2);
const draw=now=>{const t=still?0:now/1000,as=Math.min(1.25,Math.max(.62,W/H*.72)),y=yy/innerHeight;
  PANES.forEach(([x,y0,z,w,h,ax,ay,az],i)=>{const span=.6*z*2+Math.hypot(w,h)*2+.3,py=((y0+y*1.15+span/2)%span+span)%span-span/2;
    ax+=Math.sin(t*.13+i)*.10+sy*.10;ay+=Math.cos(t*.11+i*2)*.12+sx*.14+Math.sin(y*.9+i)*.10;az+=Math.sin(t*.07+i*3)*.05+y*.03*(i%2?1:-1);
    const cx=Math.cos(ax),snx=Math.sin(ax),cy=Math.cos(ay),sny=Math.sin(ay),cz=Math.cos(az),snz=Math.sin(az),k=W<H?.72:1;
    c.set([x*as*z/2.9,py,z],i*3);u.set([cy*cz,cx*snz+snx*sny*cz,snx*snz-cx*sny*cz],i*3);v.set([-cy*snz,cx*cz-snx*sny*snz,snx*cz+cx*sny*snz],i*3);b.set([w*k,h*k],i*2)});
  gl.uniform3fv(uC,c);gl.uniform3fv(uU,u);gl.uniform3fv(uV,v);gl.uniform2fv(uB,b);gl.uniform2f(uM,sx,sy);gl.uniform1f(uT,t);gl.drawArrays(gl.TRIANGLES,0,3)};
const loop=now=>{raf=requestAnimationFrame(loop);const dt=now-last,busy=now<awake;
  /* 60 إطار وقت الحركة، 30 وقت الهدوء */if(!busy&&dt<30)return;last=now;
  if(document.documentElement.classList.contains('lock'))return;
  /* جهاز بطيء: نخفف الدقة، وإذا ضل بطيء بيثبت الزجاج بمكانه */if(busy&&dt<250&&now>1200){slow+=dt;if(++cnt===18){if(slow/18>40){if(q>.6){q=Math.max(.6,q*.6);size()}else return freeze()}slow=cnt=0}}
  const k=1-Math.exp(-Math.min(dt,100)/110);sx+=(mx-sx)*k;sy+=(my-sy)*k;yy+=(scrollY-yy)*(1-Math.exp(-Math.min(dt,100)/70));draw(now)};
let calm=still;try{calm=calm||!!sessionStorage.glassCalm}catch{}
const freeze=()=>{cancelAnimationFrame(raf);calm=true;cv.dataset.calm=1;try{sessionStorage.glassCalm=1}catch{}};
const go=()=>{cancelAnimationFrame(raf);if(calm)return;last=performance.now();if(!document.hidden)raf=requestAnimationFrame(loop)};
size();draw(0);cv.classList.add('on');
let w0=innerWidth;addEventListener('resize',()=>{if(small&&innerWidth===w0)return;w0=innerWidth;size();draw(last)});
if(!calm){addEventListener('scroll',()=>awake=performance.now()+500,{passive:true});
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX/innerWidth*2-1;my=1-e.clientY/innerHeight*2;awake=performance.now()+700},{passive:true});
  document.addEventListener('visibilitychange',go);go()}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);cv.style.opacity=0});
}catch(e){cv.remove();console.warn('glass',e.message)}else cv.remove();
