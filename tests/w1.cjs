const L=require('./lib.cjs');(async()=>{await L('/home/claude/v16',1280,720,async(p,u)=>{await p.addInitScript(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),900)});await p.goto(u);await p.waitForFunction('window.FF&&FF.mode=="hangar"');await p.waitForTimeout(2500);
await p.evaluate(()=>{FF.hold=1;for(let i=0;i<20;i++)FF.step(.03);FF.draw()});await p.screenshot({path:'w_hang.png'});
console.log(await p.evaluate(()=>{const t=performance.now();let n=0;while(!FF.match.ready(8))n++;return 'teams '+(performance.now()-t|0)+' ms'}));
await p.evaluate(()=>{FF.play_();for(let i=0;i<30;i++)FF.step(1/30);FF.draw()});await p.screenshot({path:'w_must.png'});
const res=await p.evaluate(async()=>{const o=[];const M=FF.match;let t0=performance.now(),n=0;for(let s=0;s<240;s++){for(let i=0;i<30;i++){FF.step(1/30);n++}if(s%30===29){const st={};o.push((s+1)+'s score '+M.score+' flags '+M.flags.map(f=>f.id+':'+f.own+'('+f.n0+'/'+f.n1+')').join(' ')+' alive '+FF.rivals.length+' stuck '+M.pilots.filter(p=>p.stuck>1).map(p=>p.cls[0]+p.stuck).join())}}o.push('ms per step '+((performance.now()-t0)/n).toFixed(2));o.push(M.pilots.map(p=>p.u.name+' '+p.cls+' t'+p.u.team+' '+p.k+'/'+p.d+' c'+p.caps).join('\n'));return o.join('\n')});console.log(res);
await p.evaluate(()=>{FF.draw()});await p.screenshot({path:'w_must2.png'});
})})()
