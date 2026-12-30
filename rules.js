// 윷놀이 규칙: 던지기 확률, 말길, 잡기·업기 판정, 컴퓨터의 수 고르기
const YUT={'-1':['빽도','한 칸 뒤로','#ff9d8a'],1:['도','한 칸','#fff'],2:['개','두 칸','#a9f0e4'],3:['걸','세 칸','#ffd9a0'],4:['윷','네 칸, 한 번 더!','#ffd34d'],5:['모','다섯 칸, 한 번 더!','#ff6a4d']};
const OUT=99,FLAT=.55;
// 칸 번호. 0 참먹이, 5 모, 10 뒷모, 15 찌모, 22 방, 20·21 모→방, 23·24 방→찌모, 25·26 뒷모→방, 27·28 방→참먹이
function toss(){
 const s=[0,1,2,3].map(()=>Math.random()<FLAT),f=s.filter(Boolean).length;
 return{sticks:s,n:f===0?5:f===1&&s[0]?-1:f}; // 0번 가락이 빽도 표시
}
function route(p,n){
 const h=p.h.slice();
 if(n<0){if(p.at<0)return null;const to=h.length?h.pop():p.at===0?19:p.at-1;return{path:[to],h}}
 let c=p.at,prev=h.at(-1);const path=[];
 for(let i=0;i<n;i++){
  const x=c<0?1:c===0?OUT:i===0&&c===5?20:i===0&&c===10?25:i===0&&c===22?27:c===21||c===26?22:c===22?(prev===21?23:27):c===24?15:c===28||c===19?0:c+1;
  h.push(c<0?0:c);prev=c;c=x;path.push(x);if(x===OUT)break;
 }
 return{path,h};
}
const groupOf=(G,p)=>p.at<0?[p]:G.pieces.filter(q=>q.t===p.t&&q.at===p.at);
function options(G,n){ // 지금 팀이 n으로 움직일 수 있는 서로 다른 수
 const seen=new Set(),r=[];
 for(const p of G.pieces){
  if(p.t!==G.turn||p.at===OUT||seen.has(p.at))continue;seen.add(p.at);
  const m=route(p,n);if(!m)continue;
  const to=m.path.at(-1),there=to===OUT?[]:G.pieces.filter(q=>q.at===to);
  r.push({p,n,...m,to,hit:there.filter(q=>q.t!==p.t),join:there.filter(q=>q.t===p.t),size:groupOf(G,p).length});
 }
 return r;
}
function left(p){ // 나기까지 남은 최소 칸 수
 if(p.at===OUT)return 0;let c=0,q={at:p.at,h:p.h};
 while(q.at!==OUT){const m=route(q,1);q={at:m.path[0],h:m.h};c++}return c;
}
function danger(G,at,t){
 if(at===OUT||at<0)return 0;let d=0;const w={1:.2,2:.37,3:.3,4:.09,5:.04};
 for(const p of G.pieces)if(p.t!==t&&p.at!==OUT)for(const n in w)if(route(p,+n).path.at(-1)===at)d+=w[n];
 return Math.min(d,1);
}
function bestMove(G){
 let best=null,bs=-1e9;
 G.queue.forEach((n,qi)=>options(G,n).forEach(o=>{
  const was=left(o.p),now=left({at:o.to,h:o.h});
  let s=(was-now)*o.size+Math.random()*.5;
  s+=o.hit.reduce((a,q)=>a+14+(20-left(q)),0)+(o.to===OUT?9*o.size:0)+o.join.length*3;
  s-=danger(G,o.to,o.p.t)*(20-now)*(o.size+o.join.length)*.7;
  s+=danger(G,o.p.at,o.p.t)*(20-was)*o.size*.7;
  if(s>bs){bs=s;best={...o,qi}}
 }));return best;
}
