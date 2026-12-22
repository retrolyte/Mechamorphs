const L=require('./lib.cjs');(async()=>{await L('/home/claude/v3',1280,720,async(p,u)=>{await p.addInitScript(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),400)});await p.goto(u);await p.waitForFunction('window.FF&&FF.mode=="hangar"');
await p.evaluate(()=>{FF.hold=1;for(let i=0;i<50;i++)FF.step(.03);FF.draw();window.run=(n,f)=>{for(let i=0;i<n&&FF.mode=='fight';i++){f&&f(i);FF.step(1/60)}FF.draw();return 1}});await p.screenshot({path:'u0.png'});
// pose sheet: fixed side camera, no UI
await p.evaluate(()=>{FF.S.beat=FF.RIVALS.map(r=>r.n);FF.S.all=1;FF.deploy();run(260);document.getElementById('hud').style.display='none';});
const shots=[];const grab=async n=>{await p.evaluate(()=>{const P=FF.P,c=FF.cam;c.clearViewOffset();const a=P.yaw+(window.ang??.9);c.position.set(P.p.x+Math.sin(a)*21,P.p.y+6.5,P.p.z+Math.cos(a)*21);c.lookAt(P.p.x,P.p.y+4.6,P.p.z);c.fov=40;c.updateProjectionMatrix();P.m.g.visible=true;FF.draw()});await p.screenshot({path:'v_'+n+'.png'});shots.push(n)};
const mv=async(n,code)=>{await p.evaluate(code);await grab(n)};
await mv('idle',()=>run(60));await mv('run',()=>run(50,()=>{FF.touch.y=1}));await mv('skate',()=>run(60,()=>{FF.touch.dash=1}));await mv('dash',()=>{FF.touch.dash=0;run(30);FF.tap('dash');run(6)});
await mv('jump',()=>{FF.touch.y=0;run(40);FF.tap('jump');run(10)});await mv('fall',()=>{run(30)});await mv('land',()=>{for(let i=0;i<60&&!FF.P.on;i++)run(1);run(4)});
await mv('rest',()=>{run(50);FF.tap('flip');run(50)});
const atk=async(n,k,u)=>{await p.evaluate(([k,u])=>{const P=FF.P;FF.touch.fire=0;P.atk=null;run(45);P.v.set(0,0,0);if(k>4)P.special(k);else P.startSwing(k,P.w.b.t,P.w.b);P.lunge=0;for(let i=0;i<60&&P.atk&&P.atk.t/P.atk.T<u;i++)run(1)},[k,u]);await grab(n)};
await atk('cut1a',0,.3);await atk('cut1b',0,.5);await atk('cut2b',1,.5);await atk('cut3a',2,.36);await atk('cut3b',2,.52);await atk('spin',5,.5);await atk('spin2',5,.62);await atk('draw',7,.5);await atk('rise',9,.5);await atk('punch',4,.46);
await mv('over1',()=>{run(60);FF.P.od=100;FF.tap('over');run(26)});await mv('over2',()=>{run(60)});
await mv('club',()=>{FF.P.odT=.01;FF.tap('swap');run(20);FF.tap('flip');run(50)});await atk('smash1',6,.42);await atk('smash2',6,.6);await mv('stag',()=>{run(60);FF.P.stagger(2);run(30)});
console.log(shots.join(' '))},8160)})()
