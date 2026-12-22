const L=require('./lib.cjs');(async()=>{await L('/home/claude/v4',1280,720,async(p,u)=>{await p.addInitScript(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),600)});await p.goto(u);await p.waitForFunction('window.FF&&FF.mode=="hangar"');
console.log(await p.evaluate(()=>{FF.hold=1;FF.setGfx(2);window.run=(n,f)=>{for(let i=0;i<n&&FF.mode=='fight';i++){f&&f(i);FF.step(1/60)}if(n>3)FF.draw();return 1};for(let i=0;i<50;i++)FF.step(.03);FF.draw();return JSON.stringify(FF.info())}));await p.screenshot({path:'z1.png'});
await p.evaluate(()=>{FF.S.beat=FF.RIVALS.map(r=>r.n);FF.deploy();run(260)});await p.screenshot({path:'z2.png'});
for(const [i,k] of [[3,'night'],[4,'storm'],[5,'day']]){await p.evaluate(k=>{FF.setSky(k);FF.P.p.set(0,0,-150);FF.look.yaw=.35;FF.look.pitch=.0;run(40)},k);await p.screenshot({path:'z'+i+'.png'})}
await p.evaluate(()=>{FF.setSky('dusk');FF.look.yaw=1.2;run(40);FF.G.blast(FF.P.p.clone().add({x:22,y:3,z:10}),12,0,FF.P,3);run(9)});await p.screenshot({path:'z6.png'});
},8200)})()
