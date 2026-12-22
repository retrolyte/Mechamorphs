const {chromium}=require('/opt/npm-tools/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path');
const s=http.createServer((q,r)=>{const f=path.join(__dirname,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':'text/javascript'});r.end(fs.readFileSync(f))}).listen(8123);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:960,height:540}});const p=await c.newPage();p.setDefaultTimeout(60000);
p.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.type(),m.text().slice(0,250)));p.on('pageerror',e=>console.log('PAGEERROR',e.stack.slice(0,500)));
await p.route('https://cdn.jsdelivr.net/npm/**',r=>{const u=r.request().url();const f=u.replace('https://cdn.jsdelivr.net/npm/','').replace(/(three|rapier3d-compat)@[\d.]+/,'$1');r.fulfill({path:path.join(__dirname,'node_modules',f),contentType:'text/javascript'})});
await p.route('https://fonts.g*/**',r=>r.abort());
// throttle drawing so the software renderer keeps up
await p.addInitScript(()=>{const o=requestAnimationFrame;window.requestAnimationFrame=f=>setTimeout(()=>o(f),150)});
const shot=async n=>{await p.screenshot({path:n+'.png',timeout:90000});console.log('shot',n)};
try{await p.goto('http://localhost:8123/');await p.waitForTimeout(9000);await shot('garage');
console.log('toast',await p.textContent('#toast'),'| info',await p.textContent('#info'),'| meters',await p.textContent('#meters'));

await p.evaluate(()=>document.getElementById('bFight').click());await p.waitForTimeout(800);
await p.evaluate(()=>[...document.querySelectorAll('#sheet button')].find(x=>x.textContent.startsWith('Buzzkill')).click());await p.waitForTimeout(14000);await shot('fight');
console.log('hud',await p.innerText('#hud'));
await p.evaluate(()=>document.getElementById('out').click());await p.waitForTimeout(1500);
await p.evaluate(()=>{const B=[...Array(17)].map(()=>({pressed:false,value:0}));window.G={connected:true,mapping:'standard',axes:[0,0,0,0],buttons:B};navigator.getGamepads=()=>[window.G]});
const press=async i=>{await p.evaluate(i=>G.buttons[i]={pressed:true,value:1},i);await p.waitForTimeout(900);await p.evaluate(i=>G.buttons[i]={pressed:false,value:0},i);await p.waitForTimeout(900)};
await press(5);await shot('shelf');console.log('shelf',await p.innerText('#shelf'),'| hint',await p.innerText('#hint'));
await press(0);await shot('hold');console.log('hint',await p.innerText('#hint'));
}catch(e){console.log('ERR',e.message.slice(0,400))}await b.close();s.close()})()
