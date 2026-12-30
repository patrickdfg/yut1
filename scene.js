// 3D 장면: 일월오봉도 배경, 물결 바다, 나전칠기 윷판, 사신 말, 윷가락, 입자 효과
if(!window.THREE)document.getElementById('err').hidden=false;
const T3=THREE,V=(x,y,z)=>new T3.Vector3(x,y,z),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const KIND=[{name:'청룡',c:'#2a78dc'},{name:'주작',c:'#e2402a'},{name:'백호',c:'#e9dcc0'},{name:'현무',c:'#2f9d6d'}];
const cv=document.getElementById('cv');
const gl=new T3.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:false});
gl.setPixelRatio(Math.min(devicePixelRatio,2));gl.shadowMap.enabled=true;gl.shadowMap.type=T3.PCFSoftShadowMap;
gl.toneMapping=T3.LinearToneMapping;gl.toneMappingExposure=.72;
const scene=new T3.Scene(),cam=new T3.PerspectiveCamera(34,1,.5,200);
scene.background=new T3.Color('#c23a3f');

/* 짧은 애니메이션 도구. 새 판을 열면 tweens를 비워 이전 진행을 끊는다 */
const tweens=[],ez={io:t=>t*t*(3-2*t),out:t=>1-(1-t)**3,back:t=>1+2.7*(t-1)**3+1.7*(t-1)**2,lin:t=>t};
const tw=(d,f,e=ez.io)=>new Promise(r=>tweens.push({d,f,e,t:0,r})),wait=d=>tw(d,()=>{});

/* 반사용 환경빛 */
{const s=new T3.Scene();const add=(c,x,y,z,w,h,i)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({color:new T3.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 s.background=new T3.Color('#2c6f78');add('#ffe0b0',4,9,-8,12,5,5);add('#ffffff',-8,8,4,5,9,4);add('#ff9470',10,3,3,5,5,2.4);add('#0a2c33',0,-8,0,40,40,1);
 const g=new T3.PMREMGenerator(gl);scene.environment=g.fromScene(s,.04).texture}
scene.add(new T3.HemisphereLight('#ffe9cf','#0e5a66',.75));
const sun=new T3.DirectionalLight('#ffe2b4',2.7);sun.position.set(8,15,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun);

const redraw=[]; // 글자가 든 그림은 글꼴을 받은 뒤 다시 그린다
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);redraw.push([f,()=>{f(c.getContext('2d'),w,h);t.needsUpdate=true}]);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;return t};

/* ── 일월오봉도 ── */
function peak(x,cx,w,h,base,a,b){
 const p=()=>{x.beginPath();x.moveTo(cx-w,base);x.bezierCurveTo(cx-w*.72,base-h*.25,cx-w*.62,base-h*.5,cx-w*.4,base-h*.62);x.bezierCurveTo(cx-w*.3,base-h*.86,cx-w*.17,base-h,cx,base-h);x.bezierCurveTo(cx+w*.2,base-h,cx+w*.27,base-h*.84,cx+w*.42,base-h*.6);x.bezierCurveTo(cx+w*.6,base-h*.48,cx+w*.75,base-h*.22,cx+w,base);x.closePath()};
 x.save();p();const g=x.createLinearGradient(0,base-h,0,base);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fill();x.clip();
 for(let i=1;i<8;i++){x.save();x.translate(cx+w*.05*i,base);x.scale(1-i*.1,1-i*.125);x.translate(-cx,-base);p();x.fillStyle=i%2?'rgba(4,52,66,.2)':'rgba(150,236,205,.17)';x.fill();x.lineWidth=5;x.strokeStyle='rgba(255,220,140,.5)';x.stroke();x.restore()}
 x.fillStyle='rgba(6,44,50,.55)';for(let i=0;i<46;i++){const t=rnd(),y=base-h*t;x.beginPath();x.ellipse(cx+(rnd(2)-1)*w*(1-t)*.8,y,rnd(4,9),rnd(3,6),0,0,7);x.fill()}
 x.restore();p();x.lineWidth=7;x.strokeStyle='#ffe3a0';x.stroke();
}
function pine(x,bx,by,s,d){
 x.save();x.translate(bx,by);x.scale(s*d,s);x.lineCap='round';
 const tr=(w,c)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(0,20);x.bezierCurveTo(50,-130,-70,-230,30,-400);x.stroke();x.lineWidth=w*.55;x.beginPath();x.moveTo(0,-170);x.quadraticCurveTo(80,-200,130,-260);x.moveTo(-22,-240);x.quadraticCurveTo(-90,-260,-130,-320);x.stroke()};
 tr(40,'#5a1a12');tr(28,'#c8452a');
 for(const[a,b,r]of[[130,-275,80],[-130,-335,78],[30,-430,96],[70,-350,62],[-55,-400,62]]){x.fillStyle='#0b4438';x.beginPath();x.ellipse(a,b,r,r*.55,0,0,7);x.fill();x.fillStyle='#1f7d56';x.beginPath();x.ellipse(a,b-9,r*.9,r*.42,0,0,7);x.fill();
  x.strokeStyle='#8fdc9a';x.lineWidth=3;for(let i=0;i<13;i++){const q=Math.PI*(1+i/12);x.beginPath();x.moveTo(a,b+8);x.lineTo(a+Math.cos(q)*r*.82,b-6+Math.sin(q)*r*.42);x.stroke()}}
 x.restore();
}
const cloud=(x,cx,cy,s,c)=>{x.fillStyle=c;for(const[a,b,r]of[[0,0,50],[55,10,38],[-58,12,40],[100,22,24],[-104,24,24]]){x.beginPath();x.arc(cx+a*s,cy+b*s,r*s,0,7);x.fill()}x.fillRect(cx-125*s,cy+24*s,250*s,22*s);
 x.strokeStyle='#e58f6a';x.lineWidth=5*s;for(const[a,b,r]of[[0,0,30],[55,12,21],[-58,14,22]]){x.beginPath();x.arc(cx+a*s,cy+b*s,r*s,Math.PI*.9,Math.PI*2.6);x.stroke()}};
const flat=(tex,w,h,x,y,z,t=1)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({map:tex,transparent:!!t,depthWrite:!t,toneMapped:false}));m.position.set(x,y,z);m.renderOrder=t?z:-99;scene.add(m);return m};
const sky=canvas(2048,1024,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c23a3f');g.addColorStop(.4,'#ee7e55');g.addColorStop(.75,'#fbc887');g.addColorStop(1,'#ffe9bd');x.fillStyle=g;x.fillRect(0,0,w,h)});
flat(sky,110,15,0,5.9,-15,0);
const disc=(c,e,r,x,y,z)=>{const g=flat(canvas(512,512,(k)=>{const q=k.createRadialGradient(256,256,120,256,256,256);q.addColorStop(0,e+'cc');q.addColorStop(1,e+'00');k.fillStyle=q;k.fillRect(0,0,512,512);k.fillStyle=c;k.beginPath();k.arc(256,256,140,0,7);k.fill();k.lineWidth=7;k.strokeStyle='#ffe3a0';k.stroke()}),r*3.6,r*3.6,x,y,z);return g};
const sunD=disc('#e0301c','#ffd28a',1.2,6.1,3.05,-14.6),moonD=disc('#fffaf0','#fff3d0',1.2,-6.1,3.05,-14.6);
flat(canvas(2048,1024,(x)=>{const B=1024;
 peak(x,330,330,560,B,'#5cc0b0','#1b7f86');peak(x,1718,330,560,B,'#5cc0b0','#1b7f86');peak(x,650,330,700,B,'#3faea6','#146c78');peak(x,1398,330,700,B,'#3faea6','#146c78');
 for(const c of[815,1233]){x.fillStyle='#fffdf2';x.beginPath();x.moveTo(c-16,560);x.bezierCurveTo(c-30,700,c-40,850,c-52,1024);x.lineTo(c+52,1024);x.bezierCurveTo(c+40,850,c+30,700,c+16,560);x.fill();x.strokeStyle='#8fd0d0';x.lineWidth=5;for(let i=-2;i<3;i++){x.beginPath();x.moveTo(c+i*6,570);x.lineTo(c+i*18,1024);x.stroke()}}
 peak(x,1024,360,880,B,'#2c9a98','#0e5968');
}),23,6.9,0,1.9,-14);
flat(canvas(2048,700,(x,w,B)=>{for(const[c,q,h]of[[350,345,340],[660,250,200],[1698,345,340],[1388,250,200]])peak(x,c,q,h,B,'#2a9c78','#0d5b52');pine(x,300,560,.95,1);pine(x,1748,560,.95,-1);pine(x,590,650,.6,-1);pine(x,1458,650,.6,1)}),31,7,0,1.9,-12.2);
const clouds=[[-10.5,2.9,-13.4,3.6],[4.2,4.9,-14.3,2.8],[11,2.5,-13.2,3.6],[-3.9,5.6,-14.4,2.4]].map(([x,y,z,s])=>{const m=flat(canvas(300,140,k=>cloud(k,150,65,1,'#fff6e2')),s,s*.47,x,y,z);m.userData.x=x;return m});

/* ── 물결 바다(청해파 무늬) ── */
const seaU={t:{value:0}};
const sea=new T3.Mesh(new T3.PlaneGeometry(140,90),new T3.ShaderMaterial({uniforms:seaU,vertexShader:'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
fragmentShader:`varying vec2 p;uniform float t;
void main(){vec2 q=vec2(p.x+sin(t*.25)*.6,-p.y+t*.22)/1.7;float d=9.,sh=0.;
 for(int i=0;i<6;i++){float k=ceil((q.y-1.2)*2.)+float(i);float o=mod(k,2.);float cx=floor((q.x-o)/2.+.5)*2.+o;
  float cy=k*.5+.13*sin(t*1.6+cx*.8+k*.9);float e=length(q-vec2(cx,cy));if(e<1.){d=e;sh=.5+.5*sin(k*1.7+cx);break;}}
 float w=fwidth(length(q))*4.5+.02;float r=abs(fract(d*4.)-.5)*2.;float l=smoothstep(.62-w,.62+w,r);l=mix(l,.38,smoothstep(.35,1.1,w));
 vec3 a=mix(vec3(.02,.2,.27),vec3(.03,.36,.41),sh);vec3 c=mix(a,vec3(.30,.70,.68),l*.5);
 c=mix(c,vec3(.93,.97,.9),step(.93,d)*step(d,1.)*(1.-smoothstep(.1,.5,w)));
 float f=smoothstep(9.,24.,-p.y);c=mix(c,vec3(.35,.68,.66),f*.7);
 vec2 b=abs(p)-vec2(6.3,7.1);float s=length(max(b,0.))+min(max(b.x,b.y),0.);
 c*=mix(.38,1.,smoothstep(-.2,2.2,s));c=mix(c,vec3(.95,.99,.94),smoothstep(.16,.0,abs(s-.35-.12*sin(t*1.4+p.x*1.8+p.y*1.3))));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`}));
sea.rotation.x=-Math.PI/2;sea.position.set(0,-1.5,-6);scene.add(sea);

/* ── 자개 무늬와 윷판 ── */
const pearl=document.createElement('canvas');pearl.width=pearl.height=256;{const x=pearl.getContext('2d');for(let i=0;i<900;i++){const a=rnd(256),b=rnd(256),r=rnd(8,26);x.fillStyle=`hsl(${[165,185,205,318,48,280][i%6]+rnd(20)} ${rnd(60,95)}% ${rnd(68,90)}%)`;x.beginPath();x.moveTo(a,b);x.lineTo(a+r,b+rnd(r));x.lineTo(a+rnd(r),b+r);x.fill()}}
const S0=4.1,stp=S0*2/5,NODE=[];
for(let i=0;i<20;i++){const k=i%5,s=S0-k*stp;NODE.push(i<5?[S0,s]:i<10?[s,-S0]:i<15?[-S0,-s]:[-s,S0])}
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],C=[0,0];
NODE.push(lerp(NODE[5],C,1/3),lerp(NODE[5],C,2/3),C,lerp(C,NODE[15],1/3),lerp(C,NODE[15],2/3),lerp(NODE[10],C,1/3),lerp(NODE[10],C,2/3),lerp(C,NODE[0],1/3),lerp(C,NODE[0],2/3));
const BIG={0:'참먹이',5:'모',10:'뒷모',15:'찌모',22:'방'};
const boardTex=canvas(2048,2048,(x,w)=>{
 const P=x.createPattern(pearl,'repeat'),u=w/10.4,X=a=>w/2+a*u;
 const g=x.createRadialGradient(w/2,w/2,100,w/2,w/2,w*.72);g.addColorStop(0,'#8a1710');g.addColorStop(1,'#3a0705');x.fillStyle=g;x.fillRect(0,0,w,w);
 x.strokeStyle=x.fillStyle=P;x.lineWidth=12;x.strokeRect(22,22,w-44,w-44);x.lineWidth=4;x.strokeRect(46,46,w-92,w-92);
 // 바깥 띠의 구갑 무늬
 const hex=(a,b,r)=>{x.beginPath();for(let i=0;i<6;i++)x.lineTo(a+r*Math.cos(i*Math.PI/3),b+r*Math.sin(i*Math.PI/3));x.closePath()};
 for(let i=0;i<36;i++){const a=72+i*(w-144)/35;for(const[p,q]of[[a,72],[a,w-72],[72,a],[w-72,a]]){hex(p,q,21);x.lineWidth=4;x.stroke();hex(p,q,9);x.fill()}}
 // 모란꽃
 const flower=(a,b,r)=>{for(let k=3;k>0;k--)for(let i=0;i<8;i++){const q=i*Math.PI/4+k*.4,R=r*k/3;x.beginPath();x.ellipse(a+Math.cos(q)*R*.55,b+Math.sin(q)*R*.55,R*.46,R*.3,q,0,7);x.fillStyle=k%2?P:'#7a1f14';x.fill();x.lineWidth=3;x.strokeStyle=k%2?'#4a120c':P;x.stroke()}x.fillStyle='#f0bf4c';x.beginPath();x.arc(a,b,r*.13,0,7);x.fill()};
 const vine=(a,b,s,f)=>{x.save();x.translate(a,b);x.scale(s*f,s);x.strokeStyle=P;x.lineCap='round';x.lineWidth=7;for(const k of[-1,1]){x.beginPath();x.moveTo(0,0);x.bezierCurveTo(k*90,-70,k*170,60,k*230,-10);x.bezierCurveTo(k*265,-60,k*205,-85,k*200,-40);x.stroke();for(const[p,q,o]of[[110,-28,-.7],[150,34,.8],[205,30,.5]]){x.save();x.translate(k*p,q);x.rotate(k*o);x.fillStyle=P;x.beginPath();x.ellipse(0,0,32,12,0,0,7);x.fill();x.restore()}}x.restore()};
 // 학
 const crane=(a,b,s,r,f=1)=>{x.save();x.translate(a,b);x.rotate(r);x.scale(s*f,s);x.fillStyle=P;
  x.beginPath();x.moveTo(-70,8);x.quadraticCurveTo(-10,-26,50,-4);x.quadraticCurveTo(10,26,-70,8);x.fill();
  for(let i=0;i<6;i++){x.save();x.translate(8-i*8,-4);x.rotate(-1.9-i*.17);x.beginPath();x.ellipse(52,0,58-i*3,8,0,0,7);x.fill();x.restore();x.save();x.translate(4-i*8,6);x.rotate(1.75+i*.17);x.beginPath();x.ellipse(44,0,48-i*3,7,0,0,7);x.fill();x.restore()}
  x.strokeStyle=P;x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(46,-4);x.quadraticCurveTo(80,-30,112,-14);x.stroke();x.fillStyle='#e2402a';x.beginPath();x.arc(114,-19,7,0,7);x.fill();x.strokeStyle='#f0bf4c';x.lineWidth=5;x.beginPath();x.moveTo(116,-13);x.lineTo(146,-8);x.stroke();
  x.strokeStyle='#e58f6a';x.lineWidth=4;x.beginPath();x.moveTo(-64,8);x.lineTo(-120,14);x.moveTo(-64,10);x.lineTo(-116,24);x.stroke();x.restore()};
 for(const[a,b,f]of[[0,-2.75,1],[0,2.75,-1]]){vine(X(a),X(b),1.12,f);flower(X(a),X(b),84)}
 crane(X(-2.75),X(-.25),1.12,-.5);crane(X(2.75),X(.25),1.12,-.5,-1);
 // 말길
 const L=(a,b,d)=>{x.lineCap='butt';x.beginPath();x.moveTo(X(a[0]),X(a[1]));x.lineTo(X(b[0]),X(b[1]));x.strokeStyle='#1c0706';x.lineWidth=34;x.stroke();x.strokeStyle='#f0bf4c';x.lineWidth=18;x.stroke();x.strokeStyle=P;x.lineWidth=11;x.stroke()};
 L(NODE[5],NODE[15]);L(NODE[10],NODE[0]);for(const[a,b]of[[0,5],[5,10],[10,15],[15,0]])L(NODE[a],NODE[b]);
 // 진행 방향 화살
 const ar=(a,b)=>{const m=lerp(NODE[a],NODE[b],.5),q=Math.atan2(NODE[b][1]-NODE[a][1],NODE[b][0]-NODE[a][0]);x.save();x.translate(X(m[0]),X(m[1]));x.rotate(q);x.fillStyle='#e2402a';x.strokeStyle='#fff3d0';x.lineWidth=5;x.beginPath();x.moveTo(22,0);x.lineTo(-13,20);x.lineTo(-5,0);x.lineTo(-13,-20);x.closePath();x.stroke();x.fill();x.restore()};
 for(const[a,b]of[[0,1],[2,3],[4,5],[7,8],[12,13],[17,18],[5,20],[10,25],[22,27],[28,0],[19,0],[24,15]])ar(a,b);
});
const std=(o)=>new T3.MeshStandardMaterial(o),gold=std({color:'#dd9f30',metalness:.95,roughness:.3,envMapIntensity:.8});
const box=(w,h,d,m,y)=>{const b=new T3.Mesh(new T3.BoxGeometry(w,h,d),m);b.position.y=y;b.receiveShadow=true;b.castShadow=true;scene.add(b);return b};
const lac=std({color:'#3a0d08',roughness:.2,metalness:.15});
box(10.4,.34,10.4,[lac,lac,new T3.MeshPhysicalMaterial({map:boardTex,roughness:.6,metalness:0,clearcoat:.35,clearcoatRoughness:.12,envMapIntensity:.45}),lac,lac,lac],.17);
box(10.62,.1,10.62,gold,.02);
// 단청 띠를 두른 받침대
const dan=canvas(512,128,(x)=>{x.fillStyle='#0f7a72';x.fillRect(0,0,512,128);for(let i=0;i<4;i++){const a=i*128+64;for(const[r,c]of[[58,'#f7f1e1'],[52,'#e2402a'],[40,'#f0bf4c'],[33,'#1f5fb8'],[21,'#f7f1e1'],[14,'#e2402a']]){x.fillStyle=c;x.beginPath();x.arc(a,76,r,Math.PI,0);x.fill()}x.fillStyle='#f7f1e1';x.beginPath();x.arc(a+64,40,9,0,7);x.fill()}x.fillStyle='#8f1f12';x.fillRect(0,76,512,52);x.fillStyle='#f0bf4c';x.fillRect(0,74,512,7);x.fillRect(0,0,512,6)});
dan.wrapS=T3.RepeatWrapping;dan.repeat.set(4,1);
const ds=std({map:dan,roughness:.6}),dt=std({color:'#0a6c7c',roughness:.7,envMapIntensity:.5});
box(12.6,1.05,14.2,[ds,ds,dt,dt,ds,ds],-.56);box(12.9,.12,14.5,gold,-.05).castShadow=false;box(12.62,.1,14.22,dt,0);
// 칸
{const big=new T3.CylinderGeometry(.62,.68,.12,40),sm=new T3.CylinderGeometry(.4,.45,.1,32),pt=new T3.CanvasTexture(pearl);pt.colorSpace=T3.SRGBColorSpace;
 NODE.forEach(([a,b],i)=>{const B=BIG[i],top=B?canvas(256,256,x=>{x.fillStyle=i===0?'#e2402a':'#0f6f6c';x.fillRect(0,0,256,256);x.lineWidth=13;x.strokeStyle='#f0bf4c';x.beginPath();x.arc(128,128,108,0,7);x.stroke();x.fillStyle='#fff8e4';x.font=`${B.length>2?64:B.length>1?80:104}px "Do Hyeon","Noto Sans CJK KR",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(B,128,134)}):pt;
  const m=new T3.Mesh(B?big:sm,[gold,std({map:top,roughness:.3,metalness:.05}),gold]);m.rotation.y=B?Math.PI/2:i;m.position.set(a,.38,b);m.castShadow=m.receiveShadow=true;scene.add(m)})}
const TOP=.44;

/* 청사초롱 */
const lamps=[];for(const s of[-1,1]){const g=new T3.Group();
 const pole=new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3([V(0,0,0),V(0,2.4,0),V(-s*.15,3.1,0),V(-s*.75,3.35,0)]),24,.07,8),lac);pole.castShadow=true;g.add(pole);
 const l=new T3.Group();l.position.set(-s*.75,3.3,0);
 const cy=(r,h,y,m)=>{const k=new T3.Mesh(new T3.CylinderGeometry(r,r,h,24),m);k.position.y=y;l.add(k)},em=(c)=>std({color:c,emissive:c,emissiveIntensity:.75,roughness:.7});
 cy(.36,.12,-.3,gold);cy(.42,.5,-.6,em('#e2301c'));cy(.42,.42,-1.05,em('#1f6fd0'));cy(.36,.1,-1.3,gold);cy(.035,.55,-1.6,em('#f0bf4c'));
 g.add(l);g.position.set(s*5.95,0,-6.75);scene.add(g);lamps.push(l)}

/* ── 사신 말. 부품을 두 덩이(도자기·금)로 합쳐 가볍게 그린다 ── */
function merge(parts){const P=[],N=[],K=[];for(const[g0,c]of parts){const g=g0.index?g0.toNonIndexed():g0;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);const k=new T3.Color(c);for(let i=0;i<g.attributes.position.count;i++)K.push(k.r,k.g,k.b)}
 const r=new T3.BufferGeometry();r.setAttribute('position',new T3.Float32BufferAttribute(P,3));r.setAttribute('normal',new T3.Float32BufferAttribute(N,3));r.setAttribute('color',new T3.Float32BufferAttribute(K,3));return r}
const sp=(r,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>new T3.SphereGeometry(r,18,14).scale(sx,sy,sz).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
const cn=(r,h,x,y,z,rx=0,rz=0,sz=1)=>new T3.ConeGeometry(r,h,14).scale(1,1,sz).rotateX(rx).rotateZ(rz).translate(x,y,z);
const tube=(pts,r)=>new T3.TubeGeometry(new T3.CatmullRomCurve3(pts.map(p=>V(...p))),20,r,8);
const W='#fffaf0',K0='#140d0c';
function face(p,y,z,s=.13,e=.075){for(const k of[-1,1]){p.push([sp(e,k*s,y,z),W],[sp(e*.66,k*s*.96,y+.005,z+e*.55),K0],[sp(e*.24,k*s*.96+.02,y+.035,z+e*1.12),W])}}
const GEO=KIND.map((k,i)=>{
 const c=k.c,p=[],g=[];
 p.push([new T3.CylinderGeometry(.4,.45,.14,36).translate(0,.07,0),i===2?'#26201e':c]);g.push([new T3.TorusGeometry(.415,.035,10,40).rotateX(Math.PI/2).translate(0,.15,0),'#fff']);
 if(i===0){ // 청룡
  const d='#174f9f',b='#ffe6a6';p.push([sp(.3,0,.36,0,1,.95,.95),c],[sp(.22,0,.34,.13,.95,1,.8),b],[sp(.27,0,.75,.03,1.08,.92,1),c],[sp(.16,0,.68,.27,1.15,.7,1),'#5b9ff0'],[sp(.03,-.07,.73,.42),K0],[sp(.03,.07,.73,.42),K0]);
  face(p,.83,.24);for(let j=0;j<5;j++)p.push([cn(.075,.2,0,.98-j*.15,-.16-j*.045-(j<2?0:.03),-.7-j*.25),'#37c9b0']);
  for(const s of[-1,1]){g.push([tube([[s*.1,.95,-.02],[s*.17,1.1,-.05],[s*.27,1.18,-.03]],.032),'#fff'],[tube([[s*.15,.68,.36],[s*.3,.7,.4],[s*.38,.6,.36]],.014),'#fff']);p.push([cn(.07,.2,s*.29,.8,-.03,0,-s*1.2),d],[sp(.08,s*.24,.3,.17),d])}
  p.push([tube([[0,.2,-.25],[.2,.22,-.36],[.33,.4,-.22]],.06),c],[cn(.09,.16,.35,.48,-.2),'#37c9b0']);
 }else if(i===1){ // 주작
  p.push([sp(.29,0,.38,0,1,1.05,1),c],[sp(.21,0,.36,.12,1,1.05,.85),'#ffc05a'],[sp(.24,0,.78,.03),c]);face(p,.83,.21,.115,.07);
  g.push([cn(.075,.19,0,.75,.33,Math.PI/2),'#fff']);
  for(const[a,h,q]of[[0,.34,'#ffc05a'],[-.3,.27,'#ff7a35'],[.3,.27,'#ff7a35']])p.push([sp(.06,-Math.sin(a)*.2,1.07+(h-.27),-.05,.75,h*8,.75,-.25,0,a),q]);
  for(const s of[-1,1]){p.push([sp(.2,s*.29,.44,-.03,.38,1,.75,.35,0,-s*.45),'#a81f14'],[sp(.13,s*.34,.36,-.02,.4,1.15,.75,.35,0,-s*.55),'#ff8a3c'])}
  for(const[a,q]of[[-.65,'#ff8a3c'],[0,'#ffc05a'],[.65,'#ff8a3c']]){p.push([sp(.09,-Math.sin(a)*.3,.55,-.37,.8,3.1,.35,-.45,0,a),q],[sp(.055,-Math.sin(a)*.42,.72,-.46),'#1f9fb0']);}
 }else if(i===2){ // 백호
  p.push([sp(.3,0,.36,0,1,.95,.95),W],[sp(.29,0,.76,.03,1.08,.92,.98),W],[sp(.1,-.075,.68,.28),W],[sp(.1,.075,.68,.28),W],[sp(.045,0,.745,.355,1.3,.8,.7),'#e2607a']);face(p,.82,.25,.13,.072);
  for(const s of[-1,1]){p.push([sp(.1,s*.21,1.0,-.01,1,1,.55),W],[sp(.06,s*.21,1.0,.045,1,1,.4),'#f08a94'],[sp(.09,s*.2,.24,.2),W]);
   for(const[y,z,q]of[[.76,.05,.2],[.66,.07,.16],[.45,.03,.2],[.34,.05,.2]])p.push([sp(.03,s*.3*(y<.6?.98:1.02),y,z-.05,.5,.75,q*18,0,0,s*.25),K0])}
  for(const[y,w]of[[1.0,.085],[.945,.06]])p.push([sp(.026,0,y,y>.98?.1:.19,w*42,.7,.8),K0]);p.push([sp(.022,0,.975,.15,.8,2.4,.8),K0]);
  p.push([tube([[0,.22,-.26],[-.2,.3,-.4],[-.26,.55,-.36],[-.16,.68,-.36]],.052),W],[sp(.062,-.15,.7,-.36),K0],[sp(.058,-.255,.5,-.37,1,.45,1),K0]);
  g.push([new T3.TorusGeometry(.225,.03,8,30).rotateX(Math.PI/2).translate(0,.545,.02),'#fff'],[sp(.055,0,.5,.25),'#fff']);
 }else{ // 현무
  const s0='#17513f';p.push([sp(.37,0,.4,-.06,1,.82,1),s0],[sp(.33,0,.3,.02,1.08,.5,1.08),'#e8d9a0'],[sp(.22,0,.7,.26,1.05,.95,1),'#5cc48c']);face(p,.76,.43,.11,.066);p.push([sp(.016,-.04,.68,.475),K0],[sp(.016,.04,.68,.475),K0]);
  for(const[a,b]of[[0,0],[.62,0],[.62,1.05],[.62,2.1],[.62,3.14],[.62,4.19],[.62,5.24]]){const n=V(Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)),q=new T3.CylinderGeometry(.09,.12,.05,6);q.applyQuaternion(new T3.Quaternion().setFromUnitVectors(V(0,1,0),n));q.translate(n.x*.37,.4+n.y*.31,n.z*.37-.06);p.push([q,'#38b07c'])}
  for(const s of[-1,1])p.push([sp(.1,s*.3,.2,.2),'#5cc48c'],[sp(.1,s*.3,.2,-.22),'#5cc48c']);
  p.push([tube([[.3,.24,-.28],[.42,.42,0],[.2,.74,-.12],[-.14,.78,-.22],[-.24,.95,-.12],[-.18,1.08,.02]],.05),'#e2402a'],[sp(.08,-.18,1.1,.05,.95,.8,1.3),'#e2402a'],[sp(.018,-.225,1.13,.12),W],[sp(.018,-.135,1.13,.12),W]);
 }
 return[merge(p),merge(g)];
});
const cer=new T3.MeshPhysicalMaterial({vertexColors:true,roughness:.32,clearcoat:.6,clearcoatRoughness:.2,envMapIntensity:.75});
function token(k){const g=new T3.Group();const a=new T3.Mesh(GEO[k][0],cer),b=new T3.Mesh(GEO[k][1],gold);a.castShadow=b.castShadow=true;g.add(a,b);return g}
// 팀 얼굴 그림
const ICON=KIND.map((q,k)=>{const s=new T3.Scene(),c=new T3.PerspectiveCamera(26,1,.1,20);s.environment=scene.environment;const l=new T3.DirectionalLight('#fff',2.6);l.position.set(3,5,5);s.add(l,new T3.AmbientLight('#fff',.7));const m=token(k);m.rotation.y=.3;s.add(m);c.position.set(0,1.25,3.3);c.lookAt(0,.68,0);
 gl.setPixelRatio(1);gl.setSize(200,200,false);s.background=new T3.Color(['#0d3a78','#7c1710','#54342a','#0b4434'][k]);gl.render(s,c);const u=cv.toDataURL('image/png');gl.setPixelRatio(Math.min(devicePixelRatio,2));return u});

/* ── 멍석과 윷가락 ── */
const mat=new T3.Group();{const t=canvas(1024,1024,x=>{x.fillStyle='#d9a95a';x.fillRect(0,0,1024,1024);for(let r=10;r<512;r+=13){x.strokeStyle=r%39<13?'#a8702c':'#f0cd86';x.lineWidth=5;x.setLineDash([16,7]);x.beginPath();x.arc(512,512,r,0,7);x.stroke()}x.setLineDash([]);for(const[r,c,l]of[[486,'#c92f1c',26],[454,'#1f5fb8',14],[250,'#c92f1c',10]]){x.strokeStyle=c;x.lineWidth=l;x.beginPath();x.arc(512,512,r,0,7);x.stroke()}});
 const m=new T3.Mesh(new T3.CylinderGeometry(3.1,3.1,.16,64),[std({color:'#a8702c',roughness:.9}),std({map:t,roughness:.9}),std({color:'#a8702c'})]);m.receiveShadow=m.castShadow=true;mat.add(m);
 const cm=std({color:'#fffdf6',roughness:.85,emissive:'#ffd9b8',emissiveIntensity:.16});for(let i=0;i<22;i++){const a=i/22*Math.PI*2,b=new T3.Mesh(new T3.SphereGeometry(rnd(.42,.68),16,12),cm);b.position.set(Math.cos(a)*3.05,-.5+rnd(.16),Math.sin(a)*3.05);b.scale.y=.72;mat.add(b)}
 mat.visible=false;scene.add(mat)}
const MATY=2.1,LAND=MATY+.08,SR=.27,SL=2.9;
const bark=canvas(512,128,x=>{x.fillStyle='#7a3f1a';x.fillRect(0,0,512,128);for(let i=0;i<120;i++){x.strokeStyle=i%2?'#8f5226':'#5f2f12';x.lineWidth=2;const y=rnd(128);x.beginPath();x.moveTo(0,y);x.bezierCurveTo(170,y+rnd(-9,9),340,y+rnd(-9,9),512,y);x.stroke()}x.strokeStyle='#ffe3a0';x.lineWidth=9;for(const a of[150,256,362]){x.beginPath();x.moveTo(a-17,42);x.lineTo(a+17,86);x.moveTo(a+17,42);x.lineTo(a-17,86);x.stroke()}});
const wood=q=>canvas(512,128,x=>{x.fillStyle='#fbe3b0';x.fillRect(0,0,512,128);for(let i=0;i<40;i++){x.strokeStyle='#e8bf7c';x.lineWidth=2;const y=rnd(128);x.beginPath();x.moveTo(0,y);x.bezierCurveTo(170,y+rnd(-14,14),340,y+rnd(-14,14),512,y);x.stroke()}if(q){x.fillStyle='#c92f1c';x.beginPath();x.arc(256,64,44,0,7);x.fill();x.fillStyle='#fff';x.font='56px "Do Hyeon","Noto Sans CJK KR",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('빽',256,68)}});
const taper=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1-.3*Math.abs(p.getX(i)/(SL/2))**2.4;p.setY(i,p.getY(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();return g};
const stickBox=new T3.Group();scene.add(stickBox);
const sticks=[0,1,2,3].map(i=>{const g=new T3.Group();
 const r=new T3.CylinderGeometry(SR,SR,SL,20,16,true,0,Math.PI).rotateZ(Math.PI/2); // 축을 x로 눕히면 둥근 면이 +y
 const a=new T3.Mesh(taper(r),std({map:(()=>{const t=bark.clone();t.center.set(.5,.5);t.rotation=Math.PI/2;t.needsUpdate=true;return t})(),roughness:.5}));
 const f=new T3.Mesh(taper(new T3.PlaneGeometry(SL,SR*2,16,1).rotateX(Math.PI/2)),std({map:wood(i===0),roughness:.55}));
 g.add(a,f);for(const s of[-1,1]){const e=new T3.Mesh(new T3.CircleGeometry(SR*.7,16,0,Math.PI).rotateY(s*Math.PI/2).translate(s*SL/2,0,0),std({color:'#e8bf7c'}));g.add(e)}
 g.children.forEach(m=>m.castShadow=true);g.rotation.order='YZX';stickBox.add(g);return g});
const lift=a=>{const c=Math.cos(a);return SR*(c<0?1:Math.abs(Math.sin(a)))};
function bundle(t,shake){sticks.forEach((s,i)=>{s.position.set((i%2-.5)*.25+rnd(-1,1)*shake,LAND+1.5+(i>1?.5:0)+Math.sin(t*9+i)*.07+rnd(-1,1)*shake,1.3+(i%2-.5)*.62);s.rotation.set(i*1.6+t*2*(shake>0),.18*(i-1.5),.1*Math.sin(t*5+i))})}
async function showMat(on){if(on){mat.visible=true;stickBox.visible=true}
 const a=mat.scale.x;await tw(.32,k=>{const s=on?a+(1-a)*k:a*(1-k)+.001;mat.scale.setScalar(Math.max(s,.001));mat.position.y=MATY-(on?1-k:k)*1.4;stickBox.scale.setScalar(on?Math.max(k,.001):Math.max(1-k,.001));if(!on)stickBox.position.y=k*1.2},on?ez.back:ez.io);
 if(!on){mat.visible=stickBox.visible=false;stickBox.position.y=0}stickBox.scale.setScalar(on?1:.001)}
function flySticks(flatUp,pow){
 const yaw=rnd(-.35,.35),gap=rnd(.84,1),T=.85+pow*.4,B1=.32,B2=.18,all=T+B1+B2,apex=2.6+pow*3.6,ord=[0,1,2,3].sort(()=>rnd()-.5);
 const d=sticks.map((s,i)=>{const o=(ord[i]-1.5)*gap,q=rnd(-.3,.3);return{s,p0:s.position.clone(),x:Math.sin(yaw)*o+Math.cos(yaw)*q,z:Math.cos(yaw)*o-Math.sin(yaw)*q,yaw:yaw+rnd(-.07,.07)+(rnd()<.5?Math.PI:0),yw0:rnd(-3,3),end:flatUp[i]?Math.PI:0,spin:(rnd()<.5?-1:1)*Math.PI*2*(2+Math.floor(rnd(3))),tum:(rnd()<.5?-1:1)*Math.PI*2*(1+Math.floor(rnd(2))),dl:i*.035,hit:0}});
 return tw(all+.11,(_,t)=>d.forEach(o=>{const q=Math.max(0,Math.min(all,t-o.dl)),u=q/all,a=o.end+o.spin*(1-u)**1.6,f=Math.min(1,q/T);
  let y=LAND+lift(a);if(q<T)y+=(o.p0.y-LAND)*(1-f)+4*apex*f*(1-f);else if(q<T+B1){const k=(q-T)/B1;y+=4*.55*k*(1-k)}else{const k=(q-T-B1)/B2;y+=4*.14*k*(1-k)}
  if(q>=T&&o.hit<1){o.hit=1;S.clack(1);dust(V(o.x,LAND,o.z),5,['#f0cd86','#fff3d0'],1.6);kick(.05+pow*.06)}if(q>=T+B1&&o.hit<2){o.hit=2;S.clack(.55)}
  o.s.position.set(o.p0.x+(o.x-o.p0.x)*f,y,o.p0.z+(o.z-o.p0.z)*f);o.s.rotation.set(a,o.yaw+o.yw0*(1-f),o.tum*(1-f))}),ez.lin);
}

/* ── 입자 ── */
const PN=420,pg=new T3.InstancedMesh(new T3.PlaneGeometry(.17,.12),new T3.MeshBasicMaterial({side:2,toneMapped:false}),PN),parts=[],o3=new T3.Object3D(),petN=calm?0:60;
pg.frustumCulled=false;scene.add(pg);
for(let i=0;i<PN;i++){parts.push({life:0,p:V(0,-50,0),v:V(0,0,0),r:V(rnd(6),rnd(6),rnd(6)),pet:i<petN});pg.setColorAt(i,new T3.Color('#fff'));if(i<petN){parts[i].p.set(rnd(-11,11),rnd(0,9),rnd(-11,8));pg.setColorAt(i,new T3.Color(['#ffd6dc','#ffeef0','#ff9fb0'][i%3]))}}
let pi=petN;const OB=['#e2402a','#f0bf4c','#2a78dc','#fffaf0','#2fb58a'];
function dust(p,n,cols=OB,pow=5){if(calm)return;for(let i=0;i<n;i++){const q=parts[pi];q.life=q.max=rnd(.6,1.6);q.p.copy(p);q.v.set(rnd(-1,1)*pow,rnd(.4,1.4)*pow,rnd(-1,1)*pow);pg.setColorAt(pi,new T3.Color(cols[i%cols.length]));pi=pi+1<PN?pi+1:petN}pg.instanceColor.needsUpdate=true}
const glowT=canvas(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffe9a8aa');g.addColorStop(1,'#ffb84000');x.fillStyle=g;x.fillRect(0,0,128,128)});
function flash(p,s=6){const m=new T3.Sprite(new T3.SpriteMaterial({map:glowT,blending:T3.AdditiveBlending,depthTest:false,transparent:true}));m.position.copy(p);scene.add(m);
 const r=new T3.Mesh(new T3.RingGeometry(.9,1,48).rotateX(-Math.PI/2),new T3.MeshBasicMaterial({color:'#ffe08a',transparent:true,side:2,depthWrite:false}));r.position.copy(p);scene.add(r);
 tw(.7,k=>{m.scale.setScalar(s*(.3+k));m.material.opacity=(1-k)*.55;r.scale.setScalar(.2+s*.55*k);r.material.opacity=1-k;if(k>=1){scene.remove(m,r);m.material.dispose();r.geometry.dispose();r.material.dispose()}},ez.out)}
// 움직일 수 있는 말 밑의 빛 고리
const halos=[0,1,2,3].map(()=>{const m=new T3.Mesh(new T3.RingGeometry(.5,.64,40).rotateX(-Math.PI/2),new T3.MeshBasicMaterial({color:'#ffd34d',transparent:true,toneMapped:false,depthWrite:false}));m.visible=false;scene.add(m);return m});

/* ── 카메라. 판이 HUD 사이 빈 곳에 꼭 맞게 거리와 위치를 구한다 ── */
let shake=0,zoom=0,zoomTo=0,base=V(0,10,16);const kick=v=>{if(!calm)shake=Math.max(shake,v)};
const pts=[[-6.3,0,-7],[6.3,0,-7],[-6.45,-.6,7.2],[6.45,-.6,7.2],[-5,1.2,-6],[5,1.2,-6]].map(a=>V(...a));
function fit(l,t,r,b){const w=innerWidth,h=innerHeight,tall=w/h<1.1;gl.setSize(w,h,false);cam.aspect=w/h;cam.fov=tall?44:34;cam.clearViewOffset();
 const a=(tall?46:36)*Math.PI/180;let bb;
 for(let d=12;d<90;d+=.4){base.set(0,Math.sin(a)*d,Math.cos(a)*d);cam.position.copy(base);cam.lookAt(0,0,0);cam.updateMatrixWorld();cam.updateProjectionMatrix();
  const q=pts.map(p=>p.clone().project(cam)),X=q.map(v=>(v.x+1)*w/2),Y=q.map(v=>(1-v.y)*h/2);bb=[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)];if(bb[2]-bb[0]<=r-l&&bb[3]-bb[1]<=b-t)break}
 const gap=b-t-(bb[3]-bb[1]);cam.setViewOffset(w,h,(bb[0]+bb[2]-l-r)/2,bb[3]-(b-gap*.25),w,h);
}
function fontReady(){for(const[f,go]of redraw)if(String(f).includes('fillText'))go()}
const scr=p=>{const q=p.clone().project(cam);return[(q.x+1)*innerWidth/2,(1-q.y)*innerHeight/2]};
let last=0,clock=0;const hooks=[];
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||0);last=now;clock+=dt;
 for(let i=0;i<tweens.length;i++){const w=tweens[i];w.t+=dt;const k=Math.min(1,w.t/w.d);w.f(w.e(k),Math.min(w.t,w.d));if(k>=1){tweens.splice(i--,1);w.r()}}
 if(!calm)seaU.t.value=clock;
 clouds.forEach((c,i)=>{if(!calm)c.position.x=c.userData.x+Math.sin(clock*.12+i*2)*1.6});lamps.forEach((l,i)=>{l.rotation.z=calm?0:Math.sin(clock*1.3+i)*.09});
 for(let i=0;i<PN;i++){const q=parts[i];if(q.pet){q.p.y-=dt*.55;q.p.x+=dt*(.35+Math.sin(clock+i)*.5);if(q.p.y<-1.3){q.p.set(rnd(-13,10),rnd(8,11),rnd(-11,8))}}else if(q.life>0){q.life-=dt;q.v.y-=dt*9;q.v.multiplyScalar(1-dt*1.2);q.p.addScaledVector(q.v,dt)}
  q.r.x+=dt*(q.pet?1.4:7);q.r.y+=dt*(q.pet?.9:5);o3.position.copy(q.p);o3.rotation.set(q.r.x,q.r.y,q.r.z);o3.scale.setScalar(q.pet?1:Math.max(.0001,Math.min(1,q.life*2.5)));o3.updateMatrix();pg.setMatrixAt(i,o3.matrix)}
 pg.instanceMatrix.needsUpdate=true;
 zoom+=(zoomTo-zoom)*Math.min(1,dt*5);shake*=Math.exp(-dt*7);const sw=calm?0:1;
 cam.position.copy(base).multiplyScalar(1-zoom*.13);cam.position.x+=Math.sin(clock*.35)*.18*sw+rnd(-1,1)*shake;cam.position.y+=Math.sin(clock*.27)*.2*sw+rnd(-1,1)*shake;cam.lookAt(0,zoom*.9,0);cam.updateMatrixWorld();
 hooks.forEach(f=>f(clock,dt));gl.render(scene,cam);S.beat();
}
