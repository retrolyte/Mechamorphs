const L=require('./lib.cjs');(async()=>{await L('/home/claude/v7',1280,720,async(p,u)=>{await p.addInitScript(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),600)});await p.goto(u);await p.waitForFunction('window.FF&&FF.mode=="hangar"');await p.waitForTimeout(1500);
await p.evaluate(()=>{FF.hold=1;FF.setGfx(2);window.run=(n,f)=>{for(let i=0;i<n&&FF.mode=='fight';i++){f&&f(i);FF.step(1/60)}if(n>3)FF.draw();return 1};
document.querySelectorAll('#tabs button')[5].click();for(let i=0;i<60;i++)FF.step(.03);FF.draw();});await p.screenshot({path:'n1.png'});
await p.evaluate(()=>{document.querySelector('#tabs button:last-child').click();for(let i=0;i<60;i++)FF.step(.03);FF.draw();});await p.screenshot({path:'n2.png'});
await p.evaluate(()=>{FF.deploy();run(230);FF.P.p.set(-20,60,-250);FF.P.v.set(0,0,0);FF.look.yaw=.1;FF.look.pitch=.12;run(6,()=>{FF.P.p.y=62;FF.P.v.y=0})});await p.screenshot({path:'n3.png'});
await p.evaluate(()=>{const f=FF.FIRES.map(f=>[Math.hypot(f.x-30,f.z+60),f]).sort((a,b)=>a[0]-b[0])[0][1];FF.P.p.set(f.x-26,0,f.z-30);FF.look.yaw=Math.atan2(26,30);FF.look.pitch=-.28;run(70)});await p.screenshot({path:'n4.png'});
await p.evaluate(()=>{FF.P.p.set(-8,0,-40);FF.look.yaw=0;FF.look.pitch=-.05;run(50,()=>{FF.I&&0})});await p.screenshot({path:'n5.png'});
await p.evaluate(()=>{FF.setSky('day');run(8)});await p.screenshot({path:'n6.png'});
console.log(await p.evaluate(()=>JSON.stringify(FF.info())));
},8200+Math.random()*700|0)})()
