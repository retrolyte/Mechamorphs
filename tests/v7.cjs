const L=require('./lib.cjs');(async()=>{await L('/home/claude/v7',1280,720,async(p,u)=>{await p.addInitScript(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),900)});await p.goto(u);await p.waitForFunction('window.FF&&FF.mode=="hangar"');await p.waitForTimeout(1200);
await p.evaluate(()=>{FF.hold=1;FF.setGfx(2);FF.S.all=1;window.run=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);FF.step(1/60)}return 1};document.getElementById('hud').style.display='none';
window.fit=g=>{Object.assign(FF.S.gear,g);FF.P.gear=FF.S.gear;FF.P.redress();FF.me.dress(FF.S.gear,FF.me.pal)};
window.clear_=()=>{for(const r of FF.rivals)r.p.set(700,0,700);for(const g of FF.G.guards)g.p.set(700,9,700)};
window.order=(n,o)=>{const base={wx:0,wz:0,cx:0,cy:0};for(let i=0;i<n;i++)FF.P.step(1/60,{...base,...o,aim:o.aim||FF.P.p.clone().add({x:0,y:6,z:60})});};
window.snap=(u,d,yaw,h,ty,f=42)=>{const p=u.p,c=FF.cam;c.clearViewOffset();c.fov=f;c.updateProjectionMatrix();c.position.set(p.x+Math.sin(yaw)*d,p.y+h,p.z+Math.cos(yaw)*d);c.lookAt(p.x,p.y+ty,p.z);c.updateMatrixWorld();u.m.g.visible=true;FF.draw()};
FF.deploy();run(260);clear_();});
const shot=async(n,f)=>{await p.evaluate(f);await p.screenshot({path:'v7_'+n+'.png'})};
await shot(1,()=>{const P=FF.P;fit({legL:'strutleg',legR:'skyhook',armL:'trident',shL:'thorn',chest:'cage',head:'cluster'});P.p.set(0,0,-215);P.v.set(0,0,0);P.yaw=0;order(70,{wx:0,wz:1,run:1});snap(P,17,.6,3.4,4.6)});
await shot(2,()=>{const P=FF.P;fit({legL:'tarantula',legR:'tarantula',armL:'aegis',armR:'standard_a',shL:'bulwark',shR:'gantry',chest:'line',head:'lantern',pack:'tanks'});P.p.set(0,0,-200);P.v.set(0,0,0);P.yaw=0;order(90,{wz:.8});snap(P,20,.75,3,4.4)});
await shot(3,()=>{const P=FF.P;fit({legL:'crawler',legR:'mammoth',armL:'crusher',armR:'piston',shL:'hive',shR:'sidewinder',chest:'barrel',head:'hound',pack:'cannon'});P.p.set(0,0,-170);P.v.set(0,0,0);P.yaw=0;order(60,{wz:.7});order(1,{melee:1});order(15,{});snap(P,18,.5,3,4.8)});
await shot(4,()=>{const r=FF.spawnRival(FF.RIVALS[5])||FF.rivals.at(-1);const P=FF.P;P.p.set(300,0,300);r.p.set(0,0,-140);r.v.set(0,0,0);r.yaw=0;FF.G.time+=1;for(let i=0;i<40;i++)r.step(1/60,{wx:0,wz:0,cx:0,cy:0,aim:r.p.clone().add({x:0,y:6,z:60})});snap(r,12,.5,5,6.2)});
await shot(5,()=>{const P=FF.P;fit({legL:'tarantula',legR:'standard_l',armL:'ripsaw',armR:'standard_a',shL:'bulwark',shR:'standard_s',chest:'line',head:'vanguard',pack:'booster'});P.p.set(0,0,-215);P.v.set(0,0,0);P.yaw=0;P.fold(1);order(140,{wz:1});snap(P,17,.6,5,2)});
await shot(6,()=>{const P=FF.P;P.fold(0);order(60,{});fit({legL:'standard_l',legR:'standard_l',armL:'standard_a',chest:'line',shL:'standard_s'});P.hp=P.max;P.sh=0;P.hurt(P.max*.32,{part:'armL'});P.hurt(P.max*.32,{part:'legR'});P.hp=P.max*.2;run(25);snap(P,16,.5,4,4.8)});
},8200+Math.random()*700|0)})()
