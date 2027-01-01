// The scenario library depends on how unnamed teams behave. This fingerprint must not change unless the library is rebuilt.
// Usage: node test/frozen.js [write]
const T=require('../game/team.js'),F=require('../game/formations.js'),S=require('../game/scenarios.js'),L=require('../game/library.js'),fs=require('fs'),P=__dirname+'/frozen.txt',K=Object.keys(F.P);
const h=require('crypto').createHash('sha256');
for(let i=0;i<38;i++){const R=T.rng(i+5);let s=T.restart(T.create({a:{f:F.keys[i],ph:F.P[K[i%14]]},b:{f:F.keys[(i*7+3)%38],ph:F.P[K[(i*3+1)%14]]},seed:i}),'A','kick');for(let b=0;b<30;b++){const r=T.resolve(s,T.plan(s,R,b%2>0),R);h.update(JSON.stringify(r.state.p.map(p=>[p.x,p.y]))+r.state.h+JSON.stringify(r.events));s=b%8===7?T.phase(T.after(r.state),R,R()<.5?'A':'B'):T.after(r.state)}}
for(const r in L.pos)for(const e of L.pos[r].split(' ').filter((_,i)=>i%130===0)){const[k,s]=e.split('.'),c=S.build(r,k,parseInt(s,36)),a=S.accept(c,24);h.update(c.fa+c.fb+a.level+a.rank.map(x=>x.n+x.v.toFixed(9)).join())}
const d=h.digest('hex');if(process.argv[2]==='write')fs.writeFileSync(P,d);const ok=fs.readFileSync(P,'utf8').trim()===d;console.log(ok?'ok   unnamed teams behave exactly as when the library was built':'FAIL behaviour of unnamed teams changed: rebuild the library');process.exit(ok?0:1);
