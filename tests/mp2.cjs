// two games, one host and one friend, through the local relay server
const {chromium}=require('/opt/npm-tools/node_modules/playwright'),path=require('path');
const URL='http://localhost:8301/',SECS=+process.argv[2]||40;
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const mk=async(nm)=>{const c=await b.newContext({viewport:{width:960,height:540}}),p=await c.newPage();p.setDefaultTimeout(120000);const er=[];p.on('pageerror',e=>er.push(nm+': '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/GPU|ERR_FAILED|useProgram|favicon/.test(m.text()))er.push(nm+' console: '+m.text().slice(0,300))});
await p.route('https://cdn.jsdelivr.net/npm/**',r=>r.fulfill({path:path.join(__dirname,'node_modules',r.request().url().replace('https://cdn.jsdelivr.net/npm/','').replace(/three@[\d.]+/,'three')),contentType:'text/javascript'}));await p.route('https://fonts.g*/**',r=>r.abort());
await p.addInitScript(m=>{localStorage.setItem('foldframe.map',m);localStorage.setItem('foldframe.server','http://localhost:8301');window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),900)},process.env.FMAP||'karst');await p.goto(URL);await p.waitForFunction('window.FF&&FF.mode=="hangar"',{timeout:120000});return {p,er}};
const H=await mk('host'),C=await mk('friend'),D=await mk('friend2');const step=(x,n)=>x.p.evaluate(n=>{for(let i=0;i<n;i++)FF.step(1/30)},n);
await H.p.evaluate(()=>{FF.hold=1;FF.S.nick='Hostess';FF.S.mode='';while(!FF.match.ready(10));});
await H.p.evaluate(()=>{FF.netHost(t=>console.log('host:',t))});for(let i=0;i<40;i++){await step(H,10);await H.p.waitForTimeout(150);if(await H.p.evaluate(()=>FF.NET.code))break}
const code=await H.p.evaluate(()=>FF.NET.code);console.log('room',code);
await C.p.evaluate(()=>{FF.hold=1;FF.S.nick='Friend';FF.setClass('heavy');});await C.p.evaluate(c=>{FF.netJoin(c,t=>console.log('friend:',t))},code);
for(let i=0;i<80;i++){await step(H,3);await step(C,3);await C.p.waitForTimeout(100);if(await C.p.evaluate(()=>FF.NET.live&&FF.mustering))break}
await D.p.evaluate(()=>{FF.hold=1;FF.S.nick='Second';FF.setClass('scout');});await D.p.evaluate(c=>{FF.netJoin(c,t=>console.log('friend2:',t))},code);
for(let i=0;i<80;i++){await step(H,3);await step(D,3);await D.p.waitForTimeout(100);if(await D.p.evaluate(()=>FF.NET.live&&FF.mustering))break}
console.log('client live',await C.p.evaluate(()=>[FF.NET.live,FF.NET.slot,FF.NET.flip,FF.mustering,FF.match.pilots.length].join()));
// both deploy
for(const x of [H,C,D])await x.p.evaluate(()=>{for(let i=0;i<300&&FF.mustering;i++){document.getElementById('bIn')?.click();FF.step(1/30)}});
const T0=Date.now();const all=[H,C,D];for(const x of all)await x.p.evaluate(()=>{FF.touch.y=1;FF.touch.run=1});for(let f=0;f<SECS*10;f++){for(const x of all)await step(x,3);if(f%20===0)for(const x of all)await x.p.evaluate(f=>{FF.look.yaw+=.9;FF.touch.fire=f%40===0?1:0;if(FF.mustering)for(let i=0;i<200&&FF.mustering;i++){document.getElementById('bIn')?.click();FF.step(1/30)}},f);
 if(f%50===49){const pos=x=>x.p.evaluate(()=>{const N=FF.NET;return {me:N.slot??0,dead:FF.P.dead,p:[FF.P.p.x,FF.P.p.z],hp:FF.P.hp|0,see:N.ents.map(u=>u?[u.p.x,u.p.z,u.dead?1:0]:null),sc:FF.match.score.join('-'),k:[FF.match.me.k,FF.match.me.d],fl:FF.match.flags.map(f=>f.own).join('')}});
  const R=[];for(const x of all)R.push(await pos(x));let line=`t${(f+1)/10}s`;for(const a of R){line+=` | slot${a.me} ${a.dead?'DEAD':'ok'} hp${a.hp} k/d ${a.k} score ${a.sc} flags ${a.fl}`;for(const b of R){if(b===a)continue;const s=b.see[a.me];if(s)line+=` [seen by slot${b.me}: off ${Math.hypot(s[0]-a.p[0],s[1]-a.p[1]).toFixed(1)}m${s[2]!=a.dead?' DEADMISMATCH':''}]`}}console.log(line)}}
const St=x=>x.p.evaluate(()=>({slot:FF.NET.slot??0,dead:FF.P.dead?1:0,kd:[FF.match.me.k,FF.match.me.d].join('/'),feed:[...document.querySelectorAll('#feed *')].slice(-2).map(e=>e.textContent).join(' ; ')}));
const run=async n=>{for(let i=0;i<n;i++)for(const x of all)await step(x,3)};const show=async t=>{let l=t;for(const x of all){const a=await St(x);l+=` | slot${a.slot} ${a.dead?'DEAD':'ok'} k/d ${a.kd} feed: ${a.feed}`}console.log(l)};
const redeploy=async()=>{for(const x of all)await x.p.evaluate(()=>{for(let i=0;i<400&&(FF.mustering||FF.P.dead);i++){document.getElementById('bIn')?.click();FF.step(1/30)}})};
await redeploy();await run(5);
await D.p.evaluate(()=>FF.NET.leave());await run(10);
console.log('after friend2 left: host peers',await H.p.evaluate(()=>[FF.NET.peers.size,FF.NET.ents[14].human,FF.NET.ents[14].net??'bot',FF.NET.ents[14].name].join()));
await H.p.evaluate(()=>{FF.match.score[0]=FF.match.limit-.01});await run(70);
console.log('titan host/friend',await H.p.evaluate(()=>[FF.match.titan.phase,FF.match.titan.team].join()),await C.p.evaluate(()=>[FF.match.titan.phase,FF.match.titan.team].join()));console.log('match over? host/friend live',await H.p.evaluate(()=>FF.match.live),await C.p.evaluate(()=>[FF.match.live,FF.mode].join()));
await H.p.evaluate(()=>{FF.match.stop();FF.play_()});for(let i=0;i<60;i++){await step(H,3);await step(C,3);await C.p.waitForTimeout(60)}
console.log('new match: host',await H.p.evaluate(()=>[FF.match.live,FF.match.clock|0,FF.NET.peers.size,FF.NET.on].join()),' friend',await C.p.evaluate(()=>[FF.match.live,FF.match.clock|0,FF.mustering,FF.NET.live,FF.mode].join()));
await C.p.evaluate(()=>{for(let i=0;i<400&&FF.mustering;i++){document.getElementById('bIn')?.click();FF.step(1/30)}});await run(10);
const me=await C.p.evaluate(()=>[FF.P.p.x|0,FF.P.p.z|0,FF.P.dead]);const seen=await H.p.evaluate(s=>{const u=FF.NET.ents[s];return [u.p.x|0,u.p.z|0,u.dead,u.net??'-']},await C.p.evaluate(()=>FF.NET.slot));console.log('friend after rematch',me,'host sees',seen);
await H.p.evaluate(()=>FF.NET.leave());await run(5);console.log('host closed: friend',await C.p.evaluate(()=>[FF.NET.on,[...document.querySelectorAll('h2')].map(e=>e.textContent).filter(Boolean).join('|')].join()));
console.log('errors:',[...H.er,...C.er].slice(0,8).join('\n')||'none');await b.close()})()
