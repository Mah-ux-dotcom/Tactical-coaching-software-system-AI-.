// AI v AI on every scenario: checks balance, speed and that no single move always wins.
const E=require('../game/engine.js'),N=+process.argv[2]||12,L=+process.argv[3]||2;
for(const c of E.SCENARIOS){if(process.argv[4]&&!process.argv[4].split(',').includes(c.k))continue;let v=0,ms=0,b=0,w=0;const end={},use={},win={};
 for(let g=0;g<N;g++){let s=E.build(c.k,100+g);const R=E.rng(g+5);
  while(!s.done){let t=Date.now();const a=E.aiAttack(s,L,R,g+1).orders;const m=Date.now()-t;ms+=m;w=Math.max(w,m);b++;
   const k=E.intent(s,a[s.holder]);use[k]=(use[k]||0)+1;const cue=E.cueFor(s,a[s.holder],E.ACCURATE,R),d=E.aiDefend(s,L,cue,R,null,g+1).orders;
   for(const o of Object.values(d))win[o.t]=(win[o.t]||0)+1; s=E.resolve(s,{...a,...d},R).state}
  v+=E.worth(s,s.done);const e=s.done.how||s.done.type;end[e]=(end[e]||0)+1}
 console.log(c.k,'value',(v/N).toFixed(3),'ms',Math.round(ms/b),'max',w,JSON.stringify(end),JSON.stringify(use),JSON.stringify(win))}
