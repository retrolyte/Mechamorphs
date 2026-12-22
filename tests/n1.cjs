const L=require('./lib.cjs');(async()=>{await L('/home/claude/v7',1280,720,async(p,u)=>{await p.addInitScript(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),600)});await p.goto(u);await p.waitForFunction('window.FF&&FF.mode=="hangar"');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{FF.hold=1;FF.setGfx(2);window.run=(n,f)=>{for(let i=0;i<n&&FF.mode=='fight';i++){f&&f(i);FF.step(1/60)}if(n>3)FF.draw();return 1};for(let i=0;i<50;i++)FF.step(.03);FF.draw();return JSON.stringify(FF.info())}));await p.screenshot({path:'n1.png'});
await p.evaluate(()=>{FF.deploy();run(260)});await p.screenshot({path:'n2.png'});
await p.evaluate(k=>{FF.P.p.set(0,0,-150);FF.look.yaw=.35;FF.look.pitch=.0;run(40)});await p.screenshot({path:'n3.png'});
await p.evaluate(k=>{FF.look.yaw=1.4;FF.look.pitch=-.1;run(40)});await p.screenshot({path:'n4.png'});
await p.evaluate(k=>{FF.setSky('day');run(20)});await p.screenshot({path:'n5.png'});
await p.evaluate(k=>{FF.setSky('night');FF.look.yaw=2.6;run(20)});await p.screenshot({path:'n6.png'});
console.log(await p.evaluate(()=>JSON.stringify(FF.info())));
},8200+Math.random()*700|0)})()
