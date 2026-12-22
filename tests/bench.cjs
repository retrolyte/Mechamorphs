// how many terrain-digging explosions in one frame before the frame time suffers
const L=require('./lib2.cjs');(async()=>{await L('/home/claude/v45',1280,720,async(p,u)=>{const er=[];p.on('pageerror',e=>er.push(e.message));await p.goto(u+(process.env.Q||''));await p.waitForFunction('window.FF&&FF.mode=="hangar"',{timeout:90000});
await p.evaluate(async()=>{window.CJ=await import('./city.js')});
const r=await p.evaluate(()=>{FF.hold=1;FF.S.mode='conquest';while(!FF.match.ready(10));FF.hangar();FF.play_();for(let i=0;i<600&&FF.mustering;i++){document.getElementById('bIn')?.click();FF.step(1/30)}for(let i=0;i<120;i++)FF.step(1/30);
const gl=document.querySelector('canvas').getContext('webgl2'),fin=()=>{try{gl.finish()}catch(e){}},now=()=>performance.now(),G=FF.G,{ground}=CJ,P=FF.P;
const frame=()=>{const a=now();FF.step(1/60);return now()-a};
for(let i=0;i<30;i++)frame();const base=[];for(let i=0;i<40;i++)base.push(frame());base.sort((a,b)=>a-b);const B=base[20];
const out={baseFrameMs:+B.toFixed(1),rows:[]};let area=0;
for(const N of [1,2,4,8,16,32,64,128]){const cr=[],full=[],fr=[],ff=[];for(let rep=0;rep<3;rep++){
  // fresh ground for each try, spread across a 240 m patch near the player so it is all on screen-ish
  const pts=[];area++;for(let i=0;i<N;i++){const x=P.p.x+((area*97)%600)-300+(Math.random()-.5)*240,z=P.p.z+((area*53)%600)-300+(Math.random()-.5)*240;pts.push([x,ground(x,z)+.5,z])}
  let a=now();for(const [x,y,z] of pts)G.crater(x,y,z,12,1);cr.push(now()-a);fr.push(frame());
  const pts2=pts.map(([x,y,z])=>[x+300,ground(x+300,z)+.5,z]);a=now();for(const [x,y,z] of pts2){G.crater(x,y,z,12,1);G.blast(new FF.P.p.constructor(x,y,z),12,0,null,0)}full.push(now()-a);ff.push(frame());for(let i=0;i<10;i++)frame()}
  const md=v=>v.sort((a,b)=>a-b)[1];out.rows.push({N,digMs:+md(cr).toFixed(2),nextFrameMs:+md(fr).toFixed(1),digPlusExplosionMs:+md(full).toFixed(2),nextFrameWithFxMs:+md(ff).toFixed(1)})}
return out});console.log(JSON.stringify(r),'errors:',er.slice(0,3).join('|')||'none')},+process.env.PORT||8270)})()
