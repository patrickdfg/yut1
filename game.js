// 게임 진행: 팀 설정, 차례, 던지기와 말 옮기기, 화면 표시
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let G=null,saved=null,toks=[],view='set',opts=[],charge=null;
let cfg={n:4,rows:KIND.map((k,i)=>({name:k.name,who:['h','c','x','x'][i]}))};

/* 설정 화면 */
function drawSet(){
 $('rows').innerHTML=cfg.rows.map((r,i)=>`<div class="row" style="--c:${KIND[i].c}"><img src="${ICON[i]}" alt="${KIND[i].name}"><input type="text" id="nm${i}" aria-label="${KIND[i].name} 팀 이름" maxlength="8" value="${esc(r.name)}"><div class="seg">${[['h','사람'],['c','컴퓨터'],['x','쉼']].map(([v,t])=>`<label><input type="radio" name="w${i}" id="w${i}${v}" value="${v}" ${r.who===v?'checked':''}>${t}</label>`).join('')}</div></div>`).join('');
 $('cnt').innerHTML=[2,3,4].map(n=>`<label><input type="radio" name="n" id="n${n}" value="${n}" ${cfg.n===n?'checked':''}>${n}개</label>`).join('');
}
$('fm').addEventListener('input',()=>{cfg.rows.forEach((r,i)=>{r.name=$('nm'+i).value;r.who=document.querySelector(`[name=w${i}]:checked`).value});cfg.n=+document.querySelector('[name=n]:checked').value;$('warn').textContent=''});
$('fm').addEventListener('submit',e=>{e.preventDefault();S.on();const r=cfg.rows.map((r,k)=>({k,name:r.name.trim()||KIND[k].name,ai:r.who==='c',x:r.who==='x'})).filter(r=>!r.x);
 if(r.length<2){$('warn').textContent='두 팀 이상 골라 주세요.';return}newGame(r,cfg.n)});

/* 말 위치 */
const tray=(t,i)=>V(t%2?5.55-i*1.16:-5.55+i*1.16,.05,t<2?6.25:-6.1);
function spot(p){
 if(p.at===OUT)return V(0,-30,0);if(p.at<0)return tray(p.t,p.i);
 const st=G.pieces.filter(q=>q.at===p.at&&q.t===p.t).indexOf(p);return V(NODE[p.at][0],TOP+st*.8,NODE[p.at][1]);
}
const tok=p=>toks[G.pieces.indexOf(p)];
const settle=(d=.3)=>Promise.all(G.pieces.map(p=>{const m=tok(p),a=m.position.clone(),b=spot(p);m.visible=p.at!==OUT;if(a.distanceTo(b)<.01)return;return tw(d,k=>m.position.lerpVectors(a,b,k))}));

function newGame(teams,n){load({teams,n,turn:0,throws:1,queue:[],sel:0,over:false,pieces:teams.flatMap((_,t)=>Array.from({length:n},(_,i)=>({t,i,at:-1,h:[]})))});S.gong();
 toks.forEach((m,i)=>{const y=m.position.y;m.position.y=9;tw(.5+i*.05,k=>{m.position.y=9+(y-9)*k},t=>t<.7?(t/.7)**2:1-.12*Math.sin((t-.7)/.3*Math.PI))})}
function load(g){
 tweens.length=0;toks.forEach(m=>scene.remove(m));G=g;view='play';charge=null;zoomTo=0;mat.visible=stickBox.visible=false;mat.scale.setScalar(.001);stickBox.position.y=0;
 toks=G.pieces.map(p=>{const m=token(G.teams[p.t].k);m.position.copy(spot(p));m.visible=p.at!==OUT;scene.add(m);return m});
 $('set').hidden=$('ttl').hidden=true;$('teams').hidden=$('ctl').hidden=$('bNew').hidden=false;layout();step();
}
function goHome(){tweens.length=0;toks.forEach(m=>scene.remove(m));toks=[];G=null;saved=null;view='set';clearOpts();zoomTo=0;mat.visible=false;stickBox.visible=true;stickBox.position.y=0;stickBox.scale.setScalar(1);$('set').hidden=$('ttl').hidden=false;$('teams').hidden=$('ctl').hidden=$('bNew').hidden=true;drawSet();layout()}

/* 표시 */
function hud(){
 $('teams').innerHTML=G.teams.map((t,i)=>`<div class="tm${i===G.turn?' now':''}" style="--c:${KIND[t.k].c}"><img src="${ICON[t.k]}" alt=""><div><b>${esc(t.name)}</b><i role="img" aria-label="${esc(t.name)} 난 말 ${G.pieces.filter(p=>p.t===i&&p.at===OUT).length}개">${G.pieces.filter(p=>p.t===i).sort((a,b)=>b.at-a.at).map(p=>`<s class="${p.at===OUT?'done':p.at>=0?'on':''}"></s>`).join('')}</i></div></div>`).join('');
 $('chips').innerHTML=G.queue.map((n,i)=>`<button id="q${i}" aria-pressed="${G.phase==='move'&&i===G.sel}">${YUT[n][0]}</button>`).join('');
}
const say=t=>{$('say').textContent=t};
$('chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||G.phase!=='move'||G.teams[G.turn].ai)return;G.sel=+b.id.slice(1);hud();showOpts()});
function shout(n,sub,col){const b=$('big');b.style.setProperty('--k',col);b.children[0].textContent=n;b.children[1].textContent=sub;b.classList.remove('on');b.offsetWidth;b.classList.add('on');return wait(calm?1.1:1.2).then(()=>b.classList.remove('on'))}

/* 차례 진행 */
async function step(){
 const me=G.teams[G.turn];clearOpts();
 if(!G.throws&&G.queue.length){ // 움직일 수 없는 결과는 버린다
  const ok=G.queue.filter(n=>options(G,n).length);if(!ok.length){say('움직일 말이 없어요');await wait(.9);G.queue=[]}
 }
 if(!G.throws&&!G.queue.length){G.turn=(G.turn+1)%G.teams.length;G.throws=1;return step()}
 G.phase=G.throws?'throw':'move';G.sel=0;
 if(G.phase==='move')G.sel=Math.max(0,G.queue.findIndex(n=>options(G,n).length));
 saved=JSON.stringify({G,cfg});hud();$('go').disabled=G.phase!=='throw'||me.ai;
 if(G.phase==='throw'){
  say(me.ai?`${me.name} 던지는 중`:`${me.name} 차례`);
  if(me.ai){await wait(.7);hold();await wait(rnd(.35,.8));release()}
 }else if(me.ai){say(`${me.name} 생각 중`);await wait(.55);const m=bestMove(G);G.sel=m.qi;hud();await wait(.3);move(m)}
 else{const o=options(G,G.queue[G.sel]);if(G.queue.length===1&&o.length===1){say('말을 옮겨요');await wait(.35);move(o[0])}else{say(G.queue.length>1?'결과와 말을 고르세요':'움직일 말을 고르세요');showOpts()}}
}

/* 던지기 */
function hold(){if(!G||G.phase!=='throw'||charge)return;charge={t:clock};G.phase='hold';zoomTo=1;$('go').classList.add('hold');bundle(clock,0);showMat(true)}
async function release(){
 if(!charge||G.phase!=='hold')return;const pow=Math.min(1,(clock-charge.t)/.9);G.phase='busy';$('go').disabled=true;$('go').classList.remove('hold');
 if(clock-charge.t<.34)await wait(.34-(clock-charge.t));charge=null;$('go').style.setProperty('--p',0);
 const r=toss();S.hiss(900,.6,.35,.35);await flySticks(r.sticks,pow);
 const[nm,sub,col]=YUT[r.n],big=r.n>3;G.throws--;if(big)G.throws++;G.queue.push(r.n);
 if(big){S.gong();S.drum(1);S.drum(1,.16);dust(V(0,LAND+.5,0),110,OB,7);flash(V(0,LAND+.4,0),11);kick(.35)}else{S.drum(.8);if(r.n<0)S.tone('sawtooth',300,110,.5,.12);dust(V(0,LAND+.4,0),22,OB,4)}
 hud();say(`${nm}!`);await shout(nm,sub,col);zoomTo=0;await showMat(false);step();
}

/* 말 옮기기 */
async function move(o){
 G.phase='busy';clearOpts();$('go').disabled=true;const grp=groupOf(G,o.p),ms=grp.map(tok);
 G.queue.splice(G.queue.indexOf(o.n),1);hud();
 for(const[i,x]of o.path.entries()){
  const fin=x===OUT,a=ms.map(m=>m.position.clone()),b=fin?V(6.2,TOP,6.6):V(NODE[x][0],TOP,NODE[x][1]);
  const ry=ms[0].rotation.y,dx=b.x-a[0].x,dz=b.z-a[0].z,to=Math.atan2(dx,dz),dr=Math.atan2(Math.sin(to-ry),Math.cos(to-ry));
  await tw(o.path.length>3?.2:.25,k=>ms.forEach((m,j)=>{m.position.set(a[j].x+dx*k,a[j].y+(b.y+j*.8-a[j].y)*k+Math.sin(k*Math.PI)*(.75+j*.12),a[j].z+dz*k);m.rotation.y=ry+dr*Math.min(1,k*1.6);const q=1+Math.sin(k*Math.PI)*.16;m.scale.set(1/q**.5,q,1/q**.5)}),ez.lin);
  S.pluck(S.note(i+3),.26);S.clack(.3);dust(b,4,['#ffe08a','#fff'],1.4);
 }
 const out=o.to===OUT;grp.forEach(p=>{p.at=o.to;p.h=o.h.slice()});
 if(out){
  S.win();flash(V(5.4,1.2,5.8),8);dust(V(5.4,1,5.8),90,OB,6);say(`${grp.length}개 났어요!`);const a=ms.map(m=>m.position.clone());
  await tw(.9,k=>ms.forEach((m,j)=>{m.position.set(a[j].x*(1-k*.6),a[j].y+k*k*9,a[j].z*(1-k*.6));m.rotation.y+=.35;m.scale.setScalar(1-k*.6)}),ez.lin);ms.forEach(m=>{m.visible=false;m.scale.setScalar(1)});hud();
  if(G.pieces.every(p=>p.t!==G.turn||p.at===OUT))return finish();
 }else{
  ms.forEach(m=>m.scale.setScalar(1));
  if(o.hit.length){
   G.throws++;const c=V(NODE[o.to][0],TOP+.4,NODE[o.to][1]),hm=o.hit.map(tok);S.gong();S.drum(1);kick(.3);flash(c,7);dust(c,60,OB,6);
   const a=hm.map(m=>m.position.clone());o.hit.forEach(p=>{p.at=-1;p.h=[]});const b=o.hit.map(p=>spot(p));hud();
   const t=shout('잡았다','한 번 더!','#ff6a4d');
   await tw(.95,k=>hm.forEach((m,j)=>{m.position.lerpVectors(a[j],b[j],k);m.position.y+=Math.sin(k*Math.PI)*5;m.rotation.set(k*Math.PI*4,0,k*Math.PI*2)}),ez.lin);hm.forEach(m=>m.rotation.set(0,0,0));await t;
  }else if(o.join.length){S.pluck(S.note(5));S.pluck(S.note(8),.25,.1);flash(V(NODE[o.to][0],TOP+.6,NODE[o.to][1]),4);say('업었다!');await settle(.25)}
 }
 await settle(.2);step();
}
function finish(){
 G.phase='over';saved=null;S.win();say('놀이 끝');const w=G.teams[G.turn];
 for(let i=0;i<5;i++)tw(.01+i*.35,k=>{if(k>=1){dust(V(rnd(-4,4),3.5,rnd(-3,3)),70,OB,7);S.drum(.6)}});
 const rk=G.teams.map((t,i)=>({t,i,out:G.pieces.filter(p=>p.t===i&&p.at===OUT).length,l:G.pieces.filter(p=>p.t===i).reduce((a,p)=>a+left(p),0)})).sort((a,b)=>a.l-b.l);
 wait(1.8).then(()=>{$('eImg').src=ICON[w.k];$('eT').textContent=`${w.name} 승리!`;$('eL').innerHTML=rk.map(r=>`<li>${esc(r.t.name)} (난 말 ${r.out}개)</li>`).join('');$('end').showModal()});
}

/* 고를 수 있는 말과 도착 칸 표시 */
function clearOpts(){opts=[];$('opts').innerHTML='';halos.forEach(h=>h.visible=false)}
function showOpts(){
 clearOpts();opts=options(G,G.queue[G.sel]);
 $('opts').innerHTML=opts.map((o,i)=>{const t=o.to===OUT?'나기':o.hit.length?'잡기':o.join.length?'업기':'',w=o.p.at<0?'새 말':'판 위의 말';return`<button data-i="${i}" aria-label="${w} 고르기"></button><button class="to" data-i="${i}" aria-label="${w} 여기로${t?', '+t:''}">${t?`<span>${t}</span>`:''}</button>`}).join('');
}
$('opts').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&G.phase==='move')move(opts[b.dataset.i])});
hooks.push((t,dt)=>{
 if(view==='set'){sticks.forEach((s,i)=>{s.position.set((i-1.5)*1.9,3.1+Math.sin(t*1.3+i*1.4)*.45,.6+(i%2)*.9);s.rotation.set(t*.9+i*1.7,.5+i*.5,.55*Math.sin(t*.7+i))})}
 if(charge){const p=Math.min(1,(t-charge.t)/.9);bundle(t,.02+p*.07);$('go').style.setProperty('--p',p);if(Math.random()<dt*14)S.clack(.22)}
 const b=$('opts').children;opts.forEach((o,i)=>{const p=tok(o.p).position,h=halos[i];h.visible=true;h.position.set(p.x,p.y+.03+(o.p.at<0?.03:0),p.z);h.scale.setScalar(1+Math.sin(t*6)*.09);
  tok(o.p).rotation.y=Math.sin(t*4)*.25;
  const d=o.to===OUT?V(5.9,.4,5.9):V(NODE[o.to][0],TOP,NODE[o.to][1]);[[b[i*2],V(p.x,p.y+.5,p.z)],[b[i*2+1],d]].forEach(([e,q])=>{const[x,y]=scr(q);e.style.left=Math.max(32,Math.min(innerWidth-32,x))+'px';e.style.top=y+'px'})});
});

/* 배치: HUD가 차지한 자리를 빼고 판을 맞춘다 */
function layout(){
 const w=innerWidth,h=innerHeight,tall=w/h<1.1;if(view==='set'){fit(w*.03,h*(tall?.19:.2),w*.97,h-$('set').offsetHeight-22);return}
 const m=$('teams').getBoundingClientRect(),c=$('ctl').getBoundingClientRect();
 if(tall)fit(6,62+(G.teams.length>2?132:64),w-6,h-206);else fit(Math.max(m.right,170)+6,h*.2,Math.min(c.left,w-160)-6,h-8);
}
addEventListener('resize',layout);

/* 입력 */
const go=$('go');
go.addEventListener('pointerdown',e=>{S.on();if(go.disabled)return;go.setPointerCapture(e.pointerId);hold()});
for(const v of['pointerup','pointercancel'])go.addEventListener(v,()=>{if(G&&!G.teams[G.turn].ai)release()});
go.addEventListener('contextmenu',e=>e.preventDefault());
go.addEventListener('click',e=>{if(e.detail===0&&!go.disabled&&!charge&&G.phase==='throw'){S.on();hold();release()}}); // 화면 읽기 도구
const key=e=>e.code==='Space'&&view==='play'&&!document.querySelector('dialog[open]')&&!(document.activeElement.closest?.('#opts,#chips,#bar'));
addEventListener('keydown',e=>{if(!key(e))return;e.preventDefault();if(!e.repeat&&!go.disabled){S.on();hold()}});
addEventListener('keyup',e=>{if(!key(e))return;e.preventDefault();if(G&&!G.teams[G.turn].ai)release()});
$('bRule').onclick=()=>{$('rule').showModal();$('rule').scrollTop=0};$('bNew').onclick=()=>$('quit').showModal();
$('bSnd').onclick=()=>{S.on();S.mode=(S.mode+2)%3;$('bSnd').textContent=['소리 끔','효과음만','소리 전체'][S.mode]};
$('qy').onclick=()=>{$('quit').close();goHome()};$('home').onclick=()=>{$('end').close();goHome()};$('again').onclick=()=>{$('end').close();newGame(G.teams,G.n)};
$('end').addEventListener('cancel',e=>e.preventDefault());
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('yt').innerHTML=[[1,'xfrr'],[2,''],[3,''],[4,''],[5,''],[-1,'']].map(([n])=>{const f=n===5?0:n<0?0:n;return`<div><b>${YUT[n][0]}</b><i>${[0,1,2,3].map(i=>`<u class="${n<0&&i===0?'x':i<f?'f':''}"></u>`).join('')}</i>${YUT[n][1].split(',')[0]}</div>`}).join('');
$('tae').innerHTML=[['#c92f1c',0],['#1f5fb8',120],['#f0bf4c',240]].map(([c,a])=>`<path transform="rotate(${a})" fill="${c}" d="M0 0A20 20 0 0 1 0 -40A40 40 0 0 1 34.64 20A20 20 0 0 1 0 0Z"/>`).join('');

/* 시작. 새 버전이 올라와도 하던 판을 이어 간다 */
function boot(d){if(d?.cfg)cfg=d.cfg;goHome();if(d?.G)load(d.G);requestAnimationFrame(frame)}
const hot=window.claude?.hot;hot?.snapshot(()=>saved?JSON.parse(saved):{cfg});
const ready=()=>hot?.ready?hot.ready(boot):boot(hot?.data);
Promise.race([Promise.all([document.fonts.load('40px "Do Hyeon"','참먹이모뒷찌방빽'),document.fonts.load('40px Dokdo','윷')]),new Promise(r=>setTimeout(r,1500))]).catch(()=>{}).then(()=>{fontReady();ready()});
