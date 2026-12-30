// 소리: 윷 부딪는 소리, 북·징·가야금, 굿거리장단을 Web Audio로 합성
const S={mode:2,ac:null,next:0,
 on(){if(!this.ac){this.ac=new(window.AudioContext||webkitAudioContext)();const c=this.ac;this.out=c.createDynamicsCompressor();this.out.connect(c.destination);
  const b=this.noise=c.createBuffer(1,c.sampleRate*.4,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  if(this.ac.state==='suspended')this.ac.resume()},
 tone(type,f0,f1,dur,vol,at=0){if(!this.ac||!this.mode)return;const c=this.ac,t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*.6);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(this.out);o.start(t);o.stop(t+dur)},
 hiss(f,q,dur,vol,at=0){if(!this.ac||!this.mode)return;const c=this.ac,t=c.currentTime+at,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();
  s.buffer=this.noise;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b).connect(g).connect(this.out);s.start(t);s.stop(t+dur)},
 clack(v=1,at=0){const f=700+Math.random()*700;this.tone('triangle',f*1.4,f,.09,.35*v,at);this.hiss(f*2.2,3,.06,.5*v,at)},
 drum(v=1,at=0){this.tone('sine',150,52,.5,.8*v,at);this.hiss(300,1,.08,.4*v,at)},
 deok(v=1,at=0){this.tone('triangle',420,300,.1,.3*v,at);this.hiss(1900,2,.09,.4*v,at)},
 gong(){[1,1.48,2.09,2.77,3.6].forEach((k,i)=>this.tone('sine',138*k,133*k,2.6-i*.35,.3/(i+1)))},
 pluck(f,v=.25,at=0){this.tone('triangle',f*1.015,f,1.1,v,at);this.tone('sine',f*2.01,f*2,.5,v*.4,at)},
 note(i){const k=[1,1.2,4/3,1.5,1.8];return 220*k[(i%5+5)%5]*2**Math.floor(i/5)},
 win(){[0,2,3,5,7,8,10].forEach((n,i)=>this.pluck(this.note(n),.3,i*.13));[0,.26,.52,.78].forEach(a=>this.drum(.8,a));this.gong()},
 // 굿거리 12박. 장단 소리는 모드 2에서만
 beat(){if(!this.ac||this.mode<2||document.hidden)return;const c=this.ac;if(this.next<c.currentTime)this.next=c.currentTime+.05;if(this.next-c.currentTime>.3)return;
  const e=.2,a=this.next-c.currentTime;
  [[0,'D'],[2.7,'k'],[3,'k'],[5,'K'],[6,'d'],[7,'k'],[9,'K'],[10,'k'],[11,'k']].forEach(([n,x])=>{if(x!=='k'&&x!=='d')this.drum(.16,a+n*e);if(x!=='K')this.deok(x==='k'?.07:.14,a+n*e)});
  let m=2+Math.floor(Math.random()*4);[0,3,5,6,9,11].forEach(n=>{if(Math.random()<.72){m=Math.max(0,Math.min(9,m+Math.floor(Math.random()*5)-2));this.pluck(this.note(m),.055,a+n*e)}});
  this.next+=12*e}
};
