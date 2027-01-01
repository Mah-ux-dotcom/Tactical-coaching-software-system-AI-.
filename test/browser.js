// Plays real rounds in a browser. Usage: node test/browser.js [screenshot folder]
const {chromium}=require('playwright'),path=require('path'),out=process.argv[2];
(async()=>{const b=await chromium.launch(),errs=[];
 const run=async(vp,label,combos)=>{const p=await b.newPage({viewport:vp,reducedMotion:'reduce'});await p.route(/^https?:/,r=>r.abort());
  p.on('pageerror',e=>errs.push(label+': '+e.stack));await p.goto('file://'+path.resolve(__dirname,'../game/index.html'));await p.click('#tabs [data-t=duels]');
  let slow=0,rounds=0;for(const [k,side] of combos){await p.evaluate(([k,s])=>FTC.start(k,s,4242),[k,side]);
   for(let i=0;i<8;i++){await p.waitForFunction(()=>!document.getElementById('hint').disabled||!document.getElementById('end').hidden,null,{timeout:20000});
    if(await p.isVisible('#end'))break;const own=await p.$$('#acts [data-p]');
    for(let q=0;q<Math.max(1,own.length);q++){if(own.length)await p.click(`#acts [data-p]:nth-child(${q+1})`);const n=await p.$$eval('#acts [data-b]',x=>x.length);await p.click(`#acts [data-b="${(i*2+q)%Math.min(n,4)}"]`)}
    if(out&&i===0)await p.screenshot({path:`${out}/${label}-${k}${side}-play.png`});
    const t=Date.now(),n=await p.evaluate(()=>FTC.G.log.length);await p.click('#commit');await p.waitForFunction(n=>FTC.G.log.length>n,n,{timeout:20000});slow=Math.max(slow,Date.now()-t);await p.waitForTimeout(30)}
   if(!await p.isVisible('#end'))errs.push(label+k+side+' did not finish');else{rounds++;const t=await p.innerText('#end');if(/undefined|NaN|\[object/.test(t))errs.push(label+k+side+' bad text: '+t);
    if(out)await p.screenshot({path:`${out}/${label}-${k}${side}-end.png`,fullPage:true});
    if(k==='ov'){await p.click('[data-x=no]');await p.click('[data-x=watch]');await p.waitForTimeout(80);await p.click('[data-x=retry]');await p.waitForFunction(()=>!document.getElementById('hint').disabled);await p.click('#hint');await p.waitForFunction(()=>/Consider/.test(document.getElementById('say').textContent),null,{timeout:20000});await p.click('#space');const bx=await p.locator('#pitch').boundingBox();for(const u of [.3,.5,.7])await p.mouse.click(bx.x+bx.width*u,bx.y+bx.height*.5);if(!await p.isEnabled('#commit')&&side==='D')errs.push('tap did not set order')}}
   if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))errs.push(label+' scrolls sideways')}
  console.log(label,'rounds finished',rounds,'of',combos.length,'slowest reply',slow,'ms');await p.close()};
 const K='wf wc sc fc ad eh cs ww ov ss ts fw bs mm'.split(' '),all=K.flatMap(k=>[[k,'A'],[k,'D']]);
 await Promise.all([run({width:1100,height:850},'wide',all.slice(0,14)),run({width:1100,height:850},'wide2',all.slice(14)),run({width:375,height:800},'phone',[['wf','A'],['ov','D'],['eh','D'],['ov','A']])]);
 await b.close();console.log(errs.length?errs.join('\n'):'no errors');process.exit(errs.length?1:0)})()
