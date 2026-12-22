const L=require('./lib.cjs');const [,,c,f,only]=process.argv;(async()=>{await L('/home/claude/v21',640,400,async(p,u)=>{await p.addInitScript(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),900)});await p.goto(u);await p.waitForFunction('window.FF&&FF.mode=="hangar"');await p.waitForTimeout(1500);
await p.evaluate(async()=>{const m=await import('./city.js');window.FLR=m.floor;window.SOL=m.solid;window.BLD=m.BUILDINGS});console.log(await p.evaluate(([c,f])=>{FF.hold=1;FF.S.all=1;FF.setSky('day');FF.setGfx(1);FF.S.cl[c].pick=f;while(!FF.match.ready(1));FF.setClass(c);FF.play_();for(let i=0;i<5;i++)FF.step(1/30);FF.match.stop();FF.match.live=0;document.getElementById('bIn').click();for(let i=0;i<160;i++)FF.step(1/30);document.getElementById('hud').hidden=true;const P=FF.P;P.p.set(0,0,-400);window.aim=P.p.clone();window.lk=null;window.run=(n,c={},dt=1/60)=>{for(let i=0;i<n;i++){const a=c.a??0;aim.set(P.p.x+Math.sin(a)*60,P.p.y+6,P.p.z+Math.cos(a)*60);P.en=Math.max(P.en,60);FF.G.time+=dt;P.step(dt,{wx:0,wz:0,cx:0,cy:0,aim,lock:lk,...c});FF.tick?.(dt)}};window.side=(a=1.5708,d=19,h=5,ty=3.4)=>{const q=FF.cam;q.clearViewOffset();q.fov=42;q.updateProjectionMatrix();q.position.set(P.p.x+Math.sin(a)*d,P.p.y+h,P.p.z+Math.cos(a)*d);q.lookAt(P.p.x,P.p.y+ty,P.p.z);q.updateMatrixWorld();FF.W.sun.target.position.copy(P.p);FF.W.sun.position.set(P.p.x+90,P.p.y+200,P.p.z+60);FF.W.sky.position.copy(q.position);FF.draw()};if(P.m.form&&P.m.kind!==f){}if(!P.m.form)run(1,{fold:1});run(90);const g=FF.G;let best=1e9;window.X0=0;window.Z0=0;for(let x=-600;x<=600;x+=15)for(let z=-600;z<=500;z+=20){let lo=1e9,hi=-1e9;for(let k=0;k<=110;k+=5)for(const e of[-5,0,5]){const y=FLR(x+e,60,z+k);lo=Math.min(lo,y);hi=Math.max(hi,y)}if(hi-lo<best){best=hi-lo;X0=x;Z0=z}}return [P.shape,X0,Z0,best].join()},[c,f]));
const S=async(name,n,setup,js)=>{await p.evaluate(setup);for(let i=0;i<n;i++){await p.evaluate(js);await p.screenshot({path:`wf/${name}_${i}.png`})}};
const A={ape:async()=>{
await S('walk',8,"FF.P.p.set(X0,FLR(X0,80,Z0),Z0);run(60,{wz:1})","run(6,{wz:1});side()");
await S('run',8,"FF.P.p.set(X0,FLR(X0,80,Z0),Z0);run(80,{wz:1,run:1})","run(5,{wz:1,run:1});side()");
await S('hook',4,"FF.P.p.set(X0,FLR(X0,80,Z0),Z0);FF.P.v.set(0,0,0);run(60);run(1,{fire:1})","run(6,{});side(.8,17,5)");
await S('slam',4,"run(50);FF.P.comb=2;FF.P.combT=1;run(1,{fire:1})","run(13,{});side(1.0,19,5,4.4)");
await S('rock',4,"run(90);FF.P.pT=0;run(1,{melee:1})","run(16,{});side(1.1,21,5,5)");
await S('beat',4,"run(60);FF.P.howlT=1.8","run(8,{});side(.5,18,5,4.6)")},
scorp:async()=>{
await S('walk',4,"FF.P.p.set(X0,FLR(X0,80,Z0),Z0);run(90,{wz:1})","run(5,{wz:1});side(1.2,19,7,2.6)");
await S('side',4,"run(60,{wx:1,run:1})","run(4,{wx:1,run:1});side(.3,20,8,2.6)");
await S('claw',4,"FF.P.v.set(0,0,0);run(60);run(1,{fire:1})","run(4,{});side(.9,17,6,2.8)");
await S('sting',4,"run(50);FF.P.pT=0;run(1,{melee:1})","run(7,{});side(1.4,20,6,3.4)");
await S('dig',4,"FF.P.p.set(X0,FLR(X0,80,Z0),Z0);run(60);run(1,{guard:1})","run(9,{});side(1.1,20,7,2)");
await S('under',4,"run(50,{wz:1})","run(10,{wz:1,run:1});side(1.1,20,7,1)");
await S('up',4,"run(5,{wz:1});run(1,{guard:1})","run(4,{});side(1.1,24,7,4)")}};
await A[f]();
console.log(await p.evaluate(()=>{const P=FF.P,W=P.m.worn,o=[];for(const [n,c,pre] of [['walk',{wz:1},120],['run',{wz:1,run:1},150]]){P.p.set(X0,FLR(X0,80,Z0),Z0);P.v.set(0,0,0);run(pre,c);let mv=0,k=0,sp=0;const last=[];for(let i=0;i<120;i++){run(1,c);W.feet.forEach((f,j)=>{if(f.down){if(last[j]){const d=Math.hypot(f.w.x-last[j].x,f.w.z-last[j].z);mv=Math.max(mv,d);k++;sp+=d}last[j]=f.w.clone()}else last[j]=null})}o.push(n+' speed '+Math.hypot(P.v.x,P.v.z).toFixed(1)+' slip '+(sp/k).toFixed(3)+' worst '+mv.toFixed(2)+' resets '+W.slip);W.slip=0}return o.join('\n')}));
})})()
