require('./lib.cjs')('/home/claude/sheet',1500,900,async(p,u)=>{await p.goto(u);await p.waitForFunction('window.ready');
const A={armR:[-.35,0,0],foreR:[-1.2,0,0],armL:[.1,0,.15],foreL:[-.4,0,0]};
await p.evaluate(A=>sheet([{anim:A},{anim:A,yaw:205},{set:{t:.3},ty:3.6},{set:{t:.6},ty:3},{set:{t:1},ty:2,yaw:40,dist:22},{set:{t:1},ty:2,yaw:215,dist:22,up:7},{set:{t:1},ty:2,yaw:90,up:1,dist:22},{set:{t:1,wf:[1,0]},ty:2,yaw:10,dist:24}],4,2),A);await p.screenshot({path:'a.png'})});
