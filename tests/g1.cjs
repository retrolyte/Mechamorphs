require('./lib.cjs')('/home/claude/fold',1280,720,async(p,u)=>{await p.addInitScript(()=>{window.__h=1;const o=requestAnimationFrame;window.requestAnimationFrame=f=>setTimeout(()=>o(f),60)});await p.goto(u);await p.waitForFunction('window.FF&&FF.mode=="hangar"');
await p.evaluate(()=>{FF.hold=1;for(let i=0;i<40;i++)FF.step(.03);FF.draw()});await p.screenshot({path:'g_hangar.png'});
const run=(n,set)=>p.evaluate(([n,set])=>{for(let i=0;i<n;i++){Object.assign(FF.touch,set||{});FF.step(1/60)}FF.draw();return{mode:FF.mode,hp:FF.P.hp|0,foes:FF.foes.length,pos:FF.P.p.toArray().map(x=>+x.toFixed(1)),calls:FF.info().calls,tris:FF.info().triangles}},[n,set]);
await p.evaluate(()=>FF.deploy(1));console.log(await run(170,{}));await p.screenshot({path:'g_f1.png'});
console.log(await run(60,{atk:1,y:.6}));await p.screenshot({path:'g_f2.png'});
await p.evaluate(()=>FF.tap('form'));console.log(await run(30,{atk:0}));console.log(await run(13,{atk:1,y:0}));await p.screenshot({path:'g_f3.png'});
await p.evaluate(()=>FF.tap('fold'));await run(28,{atk:0,y:1});await p.screenshot({path:'g_f4.png'});console.log(await run(70,{y:1}));await p.screenshot({path:'g_f5.png'});
},8131)
