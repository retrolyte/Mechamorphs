const L=require('./lib.cjs');(async()=>{const lite=process.env.Q||'';await L('/home/claude/v28',lite?915:1280,lite?412:720,async(p,u)=>{await p.addInitScript(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),900)});await p.goto(u+lite);await p.waitForFunction('window.FF&&FF.mode=="hangar"');await p.waitForTimeout(1500);
const ev=(f,a)=>p.evaluate(f,a),shot=n=>p.screenshot({path:n+'.png'});
console.log(await ev(async()=>{window.M=await import('./city.js');window.D=await import('./desert.js');FF.hold=1;FF.setSky('day');if(!FF.LITE)FF.setGfx(2);while(!FF.match.ready(5));FF.setClass('assault');FF.play_();for(let i=0;i<30;i++)FF.step(1/30);FF.draw();return FF.mode}));await shot('kp_0');
await ev(()=>{document.getElementById('bIn').click();for(let i=0;i<30;i++)FF.step(1/30);window.K=(d,x)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:x,key:x}));window.at=(x,z,yaw,n=40,h=0)=>{const P=FF.P;P.p.set(x,M.floor(x,60,z)+h,z);P.v.set(0,0,0);P.dead=0;P.climb=0;FF.look.yaw=yaw;FF.look.pitch=.1;for(let i=0;i<n;i++){P.hp=P.max;P.fresh=1e9;FF.step(1/30)}FF.draw();const I=FF.info();return [P.p.x|0,P.p.y|0,P.p.z|0,'climb '+!!P.climb,(I.triangles/1e3|0)+'k',I.calls].join(' ')}});
console.log(await ev(()=>at(140,-60,0)));await shot('kp_1');
console.log(await ev(()=>at(-350,-40,.3)));await shot('kp_2');
console.log(await ev(()=>{const x=D.mid(60)+D.wide(60)-14;at(x,60,Math.PI/2,5);K(1,'KeyW');const o=[at(x,60,Math.PI/2,45)];const P=FF.P;FF.look.yaw=Math.PI/2;for(let i=0;i<30;i++)FF.step(1/30);FF.draw();const s=P.p.y.toFixed(0);o.push('mid '+s+' climb '+!!P.climb);return o.join(' | ')}));await shot('kp_3');
console.log(await ev(()=>{const P=FF.P,o=[];for(let i=0;i<240;i++){P.hp=P.max;FF.step(1/30);if(i%24==0)o.push(P.p.y|0)}K(0,'KeyW');FF.draw();return 'up the wall '+o.join(' ')+' x '+(P.p.x|0)}));await shot('kp_4');
console.log(await ev(()=>at(D.water(-40),-40,0,30)));await shot('kp_5');
console.log(await ev(()=>{const o=[];for(const z of [170,-175]){at(D.mid(z)+120,z,-Math.PI/2,3);K(1,'KeyW');for(let i=0;i<14;i++){for(let k=0;k<30;k++){FF.look.yaw=-Math.PI/2;FF.P.hp=FF.P.max;FF.step(1/30)}o.push((FF.P.p.x|0)+','+(FF.P.p.y|0))}K(0,'KeyW')}return 'spans '+o.join(' ')}));
console.log(await ev(()=>{const o=[];D.TRAILS.forEach((l,n)=>{const P=FF.P;at(l[0][0],l[0][1],0,3);let i=1,c=0,f=0;for(let k=0;k<1500&&i<l.length;k++){const[a,,]=l[i],b=l[i][1];if(Math.hypot(a-P.p.x,b-P.p.z)<6){i++;continue}FF.look.yaw=Math.atan2(a-P.p.x,b-P.p.z);K(1,'KeyW');P.hp=P.max;FF.step(1/30);c+=!!P.climb;f=k}K(0,'KeyW');o.push('trail '+n+' reached '+i+'/13 in '+(f/30|0)+'s y '+(P.p.y|0)+' climb '+c)});return o.join('\n')}));
console.log(await ev(()=>at(540,-170,Math.PI)));await shot('kp_6');
console.log(await ev(()=>at(556,270,Math.PI)));await shot('kp_7');
await ev(()=>{FF.setSky('dusk')});console.log(await ev(()=>at(-440,-60,1.2)));await shot('kp_8');
await ev(()=>{FF.setSky('storm')});console.log(await ev(()=>at(90,-380,0)));await shot('kp_9');
})})()
