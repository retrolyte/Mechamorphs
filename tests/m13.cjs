const L=require('./lib.cjs');(async()=>{await L('/home/claude/v13',915,412,async(p,u)=>{p.on('pageerror',e=>console.log('PAGEERROR',e.message));await p.addInitScript(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),900)});await p.goto(u.replace(/\/$/,'')+'/?lite');await p.waitForFunction('window.FF&&FF.mode=="hangar"');await p.waitForTimeout(1500);
await p.evaluate(()=>{FF.hold=1;FF.setGfx(1);FF.S.all=1;for(let i=0;i<40;i++)FF.step(.03);FF.draw()});await p.screenshot({path:'m1.png'});
let n=2;for(const b of ['bTruck','bHeli','bCrab']){const ok=await p.evaluate(b=>{const e=document.getElementById(b);if(!e)return 0;e.click();for(let i=0;i<90;i++)FF.step(.03);FF.draw();return 1},b);if(!ok)console.log('no',b);await p.screenshot({path:'m'+(n++)+'.png'})}
await p.evaluate(()=>{document.getElementById('bTruck').click();FF.deploy();for(let i=0;i<260;i++)FF.step(1/60);FF.look.yaw=.2;for(let i=0;i<30;i++)FF.step(1/60);
window.snap=(u,d,yaw,h,ty)=>{const q=u.p,c=FF.cam;c.clearViewOffset();c.fov=45;c.updateProjectionMatrix();c.position.set(q.x+Math.sin(yaw)*d,q.y+h,q.z+Math.cos(yaw)*d);c.lookAt(q.x,q.y+ty,q.z);c.updateMatrixWorld();FF.draw()};
const r=FF.rivals[0];r.p.set(FF.P.p.x+9,FF.P.p.y,FF.P.p.z-14);FF.step(1/60);snap(r,24,.5,9,8)});await p.screenshot({path:'m5.png'});
console.log(await p.evaluate(()=>Object.keys(FF).join(' ')));
})})()
