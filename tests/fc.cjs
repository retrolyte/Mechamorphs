const L=require('./lib.cjs');(async()=>{await L('/home/claude/v25',1280,720,async(p,u)=>{await p.addInitScript(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),900)});await p.goto(u);await p.waitForFunction('window.FF&&FF.mode=="hangar"');await p.waitForTimeout(1200);
const E=(f,a)=>p.evaluate(f,a),S=async n=>{await E(()=>FF.draw());await p.waitForTimeout(900);await p.screenshot({path:n+'.png'})};
await E(async()=>{FF.hold=1;FF.setSky('day');FF.setGfx(1);FF.S.all=1;while(!FF.match.ready(1));FF.setClass('assault');FF.play_();for(let i=0;i<5;i++)FF.step(1/30);document.getElementById('bIn').click();window.P=FF.P;window.run=s=>{for(let i=0;i<s*30;i++)FF.step(1/30)};window.K=(c,up)=>dispatchEvent(new KeyboardEvent(up?'keyup':'keydown',{code:c,cancelable:true}));window.st=()=>JSON.stringify({mech:P.p.toArray().map(x=>+x.toFixed(2)),cam:FF.cam.position.toArray().map(x=>+x.toFixed(1)),hp:P.hp|0,mode:FF.mode,yaw:+FF.look.yaw.toFixed(2)});run(6)});
console.log('before',await E(()=>st()));
console.log('fly',await E(()=>{K('F3');run(.2);K('KeyS');run(1.2);K('KeyS',1);K('KeyD');K('Space');run(.8);K('KeyD',1);K('Space',1);FF.look.yaw-=.5;FF.look.pitch=.15;run(1);P.hurt(500,{});return st()}));await S('fc0');
console.log('f1 f2',await E(()=>{K('F1');K('F2');return document.body.className}));await S('fc1');
console.log('back',await E(()=>{K('F3');run(1);K('F1');K('KeyW');run(1);K('KeyW',1);return st()}));await S('fc2');
// in the air, and through a pause
console.log('air',await E(()=>{P.p.y+=40;K('F3');const a=P.p.y;run(2);const b=P.p.y;K('Escape');const m=FF.mode;run(.2);document.querySelector('#sheet button').click();run(.5);const c=P.p.y;K('F3');run(2);return [a,b,c,P.p.y].map(x=>x.toFixed(1)).join(' ')+' '+m+' '+FF.mode}));
console.log('in the drop',await E(()=>{FF.deploy();run(.2);K('F3');run(5);const s=st();K('KeyW');run(1);K('KeyW',1);const t=st();P.dead=0;FF.match.live=0;FF.step(1/30);return s+t+' still '+P.still}));
})})()
