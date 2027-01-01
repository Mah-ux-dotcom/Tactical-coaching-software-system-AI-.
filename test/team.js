// Team engine checks. Usage: node test/team.js [rounds]
const T=require('../game/team.js'),F=require('../game/formations.js');let bad=0;const ok=(m,c)=>{console.log(c?'ok  ':'FAIL',m);if(!c)bad++};
ok('all '+F.keys.length+' formations have 11 players with a goalkeeper',F.keys.every(k=>{const p=F.parse(k);return p.length===11&&p.filter(q=>q.r==='GK').length===1}));
const ph=k=>({...F.P[k]}),N=+process.argv[2]||30;
const sum=(a,b,n,beats)=>{const t=T.blank();for(let i=0;i<n;i++){const s=T.lab(a,b,beats||60,i+1);for(const q of 'AB')for(const k in s[q])if(k!=='lanes')t[q][k]+=s[q][k];else s[q].lanes.forEach((v,j)=>t[q].lanes[j]+=v)}return t};
const show=(n,t)=>console.log(n,['A','B'].map(q=>{const x=t[q];return `${q}: xg ${x.xg.toFixed(2)} sh ${x.shots} poss ${x.poss} pass ${x.pass?Math.round(100*x.ok/x.pass):0}% wins ${x.win} high ${x.high} lanes ${x.lanes}`}).join(' | '));
let t0=Date.now();const even=sum({f:'4-3-3',ph:ph('midblock')},{f:'4-3-3',ph:ph('midblock')},N);console.log('ms per beat',((Date.now()-t0)/(N*60)).toFixed(3));show('even',even);
const low=sum({f:'4-3-3',ph:ph('positional')},{f:'5-4-1',ph:ph('lowblock')},N);show('positional v low block',low);
const geg=sum({f:'4-3-3',ph:ph('gegen')},{f:'4-4-2',ph:ph('passmove')},N);show('gegen v passmove',geg);
const dir=sum({f:'4-4-2',ph:ph('direct')},{f:'4-3-3',ph:ph('tikitaka')},N);show('direct v possession',dir);
// Positional play attacks early, so the ball-keeping style is the one that must dominate possession; positional play must dominate danger.
const tik=sum({f:'4-3-3 false nine',ph:ph('tikitaka')},{f:'5-4-1',ph:ph('lowblock')},N);show('possession v low block',tik);
ok('possession control has more of the ball than a low block',tik.A.poss>tik.B.poss*1.1);ok('positional play creates more danger than a low block',low.A.xg>low.B.xg*1.5);
ok('counter-pressers win the ball high more often than a low block',geg.A.high>low.B.high*1.3);
ok('possession football completes more passes than direct play',dir.B.ok/dir.B.pass>dir.A.ok/dir.A.pass);
let inv=0;for(let i=0;i<F.keys.length;i++){const a=F.keys[i],b=F.keys[(i*7+5)%F.keys.length],P=Object.keys(F.P);let s=T.restart(T.create({a:{f:a,ph:ph(P[i%P.length])},b:{f:b,ph:ph(P[(i*3+1)%P.length])},seed:i}),'A','kick');const R=T.rng(i);for(let k=0;k<50;k++){s=T.after(T.resolve(s,T.plan(s,R),R).state);if(!s.h||s.p.some(p=>!isFinite(p.x+p.y)||p.x<0||p.x>105||p.y<0||p.y>68))inv++}}ok('every formation plays 50 beats without an invalid state',!inv);
// does coordinated defending beat just holding the shape?
const naive=s=>{const o={},t=T.other(T.by(s,s.h).t);for(const p of T.team(s,t))o[p.id]={t:'move',...T.place(t,T.home(s,p,s.b,false))};return o};
let smart=0,dumb=0;for(let i=0;i<N*3;i++)for(const m of [0,1]){let s=T.create({a:{f:'4-3-3',ph:ph('positional')},b:{f:'4-4-2',ph:ph('midblock')},seed:i});const R=T.rng(i);T.arrange(s,'A',55,34,R);const c=T.team(s,'A').slice(1).sort((x,y)=>T.D(x,s.b)-T.D(y,s.b))[0];T.give(s,c);let v=0;for(let k=0;k<10;k++){const o=T.planAttack(s,R);s=T.resolve(s,{...o,...(m?T.planDefend(s,R):naive(s))},R).state;if(s.out){v=s.out.type==='shot'?s.out.xg:0;break}if(T.by(s,s.h).t==='B')break}if(m)smart+=v;else dumb+=v}
console.log('xG conceded, coordinated',smart.toFixed(2),'shape only',dumb.toFixed(2));ok('coordinated defending concedes clearly less than only holding shape',smart<dumb*.75);
process.exit(bad?1:0);
