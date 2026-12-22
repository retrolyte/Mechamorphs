const q=process.env.Q||'',T=q?'l':'k';const L=require('./lib.cjs');(async()=>{await L('/home/claude/v37',q?915:1280,q?412:720,async(p,u)=>{await p.addInitScript(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),900)});await p.goto(u+q);await p.waitForFunction('window.FF&&FF.mode=="hangar"');await p.waitForTimeout(800);
const b=t=>p.evaluate(t=>{const e=[...document.querySelectorAll('#sheet button')].filter(b=>b.textContent===t)[0];if(!e)throw Error('no '+t);e.click()},t),run=s=>p.evaluate(s=>{for(let i=0;i<s*30;i++)FF.step(1/30);FF.draw()},s),set=(l,v)=>p.evaluate(([l,v])=>{const i=document.querySelector(`#sheet input[aria-label="${l}"]`);i.value=v;i.oninput();i.onchange()},[l,v]);
await p.evaluate(()=>{FF.hold=1;FF.setGfx(1);while(!FF.match.ready(10));document.getElementById('bCine').click()});await p.screenshot({path:T+'_menu.png'});
const st=()=>p.evaluate(()=>{const s=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/foldframe\.v/.test(k)))||'{}');return JSON.stringify({mode:FF.mode,live:[FF.S.gfx,FF.S.sky,FF.S.opt],saved:[s.gfx,s.sky,s.opt],film:s.film,cine:FF.cine&&FF.cine.s.id+' '+FF.cine.a.toFixed(1)})});
console.log('before',await st());await b('Look and graphics');await run(2);await p.screenshot({path:T+'_0.png'});
for(let i=0;i<(q?14:14);i++)await b('Next shot');await run(3);await p.screenshot({path:T+'_1.png'});
await b('Night');await set('Turn the sun',60);await set('Haze',160);await run(.5);await p.screenshot({path:T+'_2.png'});
await b('Storm');await set('Color',30);await set('Contrast',180);await set('Brightness',130);await b('High');await run(.5);console.log('during',await st());
await p.evaluate(()=>{document.querySelector('#sheet').firstElementChild.scrollTop=420});await p.screenshot({path:T+'_3.png'});
await run(14);console.log('loops',await st());await b('Done');console.log('after',await st());await p.screenshot({path:T+'_4.png'});
await b('Play the whole trailer');await run(1);await p.keyboard.press('KeyL');await run(1);console.log('L',await st());await p.evaluate(()=>{const r=[...document.querySelectorAll('#sheet .row')][3];r.querySelectorAll('button')[4].click()});await b('Done');await run(1);console.log('resumed',await st(),await p.evaluate(()=>FF.cine.all));
console.log(await p.evaluate(()=>{const a=[];let n=0;while(FF.cine&&n++<9000){const k=FF.cine.s.id+':'+FF.S.sky;if(a.at(-1)!==k)a.push(k);FF.step(1/30)}return a.join(' ')}));await p.keyboard.press('Escape');console.log('end',await st());
})})()
