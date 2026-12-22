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
await p.evaluate(()=>document.getElementById('bFight').click());await p.waitForTimeout(2500);await shot('fight');console.log('sheet',(await p.innerText('#sheet').catch(()=>'')).slice(0,900));
const h=await p.evaluate(()=>[...document.querySelectorAll('#sheet button')].map(x=>x.textContent));console.log(h);
}catch(e){console.log('ERR',e.message.slice(0,400))}await b.close();s.close()})()
