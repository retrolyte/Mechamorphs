require('./lib.cjs')('/home/claude/open',1280,720,async(p,u)=>{await p.addInitScript(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),400)});await p.goto(u);await p.waitForFunction('window.FF&&FF.mode=="hangar"');
await p.evaluate(()=>{FF.hold=1;for(let i=0;i<50;i++)FF.step(.03);FF.draw();window.run=(n,f)=>{for(let i=0;i<n&&FF.mode=='fight';i++){f&&f(i);FF.step(1/60)}FF.draw();const q=FF.P;return JSON.stringify({m:FF.mode,hp:q.hp|0,sh:q.sh|0,p:q.p.toArray().map(x=>+x.toFixed(1)),climb:q.climb,r:FF.rivals.map(r=>r.name+' '+(r.hp|0)+' '+r.p.toArray().map(x=>x|0)+(r.climb?'C':'')),calls:FF.info().calls,tris:FF.info().triangles})}});await p.screenshot({path:'o1.png'});
console.log(await p.evaluate(()=>{FF.deploy();return run(60)}));await p.screenshot({path:'o2.png'});
console.log('skate',await p.evaluate(()=>{FF.touch.y=1;FF.touch.dash=1;return run(80)}));await p.screenshot({path:'o3.png'});
// climb the nearest tower
console.log('climb',await p.evaluate(()=>{FF.touch.dash=0;const P=FF.P;const b=FF.BUILDINGS.filter(b=>b.ny>6).sort((a,b)=>Math.hypot(a.x-P.p.x,a.z-P.p.z)-Math.hypot(b.x-P.p.x,b.z-P.p.z))[0];window.B=b;P.p.set(b.x+b.nx*2.5,b.y,b.z-6);FF.look.yaw=0;FF.tap('jump');return run(110,i=>{FF.touch.jump=i<12?1:0})}));await p.screenshot({path:'o4.png'});
console.log('top',await p.evaluate(()=>run(260)),await p.evaluate(()=>B.top));await p.screenshot({path:'o5.png'});
},8141)
