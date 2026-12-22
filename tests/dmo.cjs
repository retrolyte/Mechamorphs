// craters from other weapons. args: act first last
const L=require('./lib2.cjs'),ACT=process.argv[2];(async()=>{await L('/home/claude/v45',1280,720,async(p,u)=>{const er=[];p.on('pageerror',e=>er.push(e.message+' '+(e.stack||'').split('\n')[1]));await p.addInitScript(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),900)});await p.goto(u);await p.waitForFunction('window.FF&&FF.mode=="hangar"',{timeout:90000});
await p.evaluate(async()=>{window.CJ=await import('./city.js')});
const A={missile:{cls:'assault',form:'',T:6.4,o:[-470,430]},breach:{cls:'assault',form:'',T:5.2,o:[-430,470]},ape:{cls:'heavy',form:'ape',T:7.4,o:[-480,480]},falcon:{cls:'assault',form:'falcon',T:8,o:[-440,430]}}[ACT];
const info=await p.evaluate(([A,ACT])=>{FF.hold=1;FF.S.mode='conquest';FF.setClass(A.cls);FF.setForm(A.form);while(!FF.match.ready(10));FF.hangar();FF.play_();for(let i=0;i<600&&FF.mustering;i++){document.getElementById('bIn')?.click();FF.step(1/30)}for(let i=0;i<160;i++)FF.step(1/30);const P=FF.P,{ground}=CJ;
if(ACT==='missile'){P.gear.weapons[0]='hammer';P.redress?.();P.m.active=0}
window.C0={x:A.o[0],z:A.o[1]};const sx=C0.x-60,sz=C0.z-20;P.p.set(sx,ground(sx,sz),sz);P.v.set(0,0,0);P.yaw=Math.atan2(C0.x-sx,C0.z-sz);FF.look.yaw=P.yaw;for(const q of FF.match.pilots){q.u.p.x+=3000;q.u.dead=1}
window.HITS=[];const oc=FF.G.crater;FF.G.crater=(x,y,z,s,k)=>{if(Math.hypot(x-P.p.x,z-P.p.z)<150)HITS.push([x,z]);return oc(x,y,z,s,k)};for(const e of document.querySelectorAll('body *'))e.style.visibility='hidden';{const cs=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height);cs[0].style.visibility='visible';}return P.w?.n||P.cls},[A,ACT]);
const FPS=24,N=Math.min(+process.argv[4]||1e9,Math.round(A.T*FPS)),OR=A.T-2.6;for(let i=+(process.argv[3]||0);i<N;i++){await p.evaluate(([i,FPS,ACT,OR])=>{const P=FF.P,T=FF.touch,t=i/FPS;if(!window.ST)window.ST=0;
while(window.ST<i){const s=window.ST/FPS;for(const k of ['x','y','fire','jump','run','guard'])T[k]=0;FF.look.yaw=Math.atan2(C0.x-P.p.x,C0.z-P.p.z);
if(ACT==='missile'){FF.look.pitch=.2;FF.look.yaw+=Math.sin(s*2.2)*.12;T.fire=s>.6&&s<3.2?1:0}
if(ACT==='breach'){FF.look.pitch=.14;if(window.ST===14)FF.tap('skill')}
if(ACT==='ape'){if(window.ST===4)FF.tap('fold');if(s>1.9&&s<2.4||s>3.5&&s<4){T.y=1;}if(window.ST===48||window.ST===86)FF.tap('jump')}
if(ACT==='falcon'){if(window.ST===4)FF.tap('fold');if(s>1.6&&s<3.4){T.jump=1;T.y=.6}FF.look.pitch=s>3.4?.55:.1;if(window.ST===86)FF.tap('melee')}
P.hp=P.max;FF.step(1/FPS);window.ST++}
const c=FF.cam;if(t>OR&&HITS.length){const M={x:HITS.reduce((s,h)=>s+h[0],0)/HITS.length,z:HITS.reduce((s,h)=>s+h[1],0)/HITS.length},a=(t-OR)*.45+Math.atan2(P.p.x-M.x,P.p.z-M.z)+.6,g=CJ.ground(M.x,M.z)+2.5;c.position.set(M.x+Math.sin(a)*26,g+11,M.z+Math.cos(a)*26);c.lookAt(M.x,g-2,M.z);c.updateMatrixWorld()}FF.draw()},[i,FPS,ACT,OR]);await p.screenshot({path:`dm/${ACT}_${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:84})}
console.log(ACT,info,'hits',await p.evaluate(()=>HITS.length),'errors:',er.slice(0,3).join('|')||'none')},+process.env.PORT||8210)})()
