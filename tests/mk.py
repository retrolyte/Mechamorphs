s=open('wm.cjs').read().replace('/home/claude/v35','/home/claude/v36')
s=s.replace("M.limit=300;window.o=[]","M.limit=300;for(const k of ['bound','hold','done']){const f=W.on[k];W.on[k]=a=>{(window.lg??=[]).push((M.clock|0)+'s '+k+' '+a.id+' '+(W.p.x|0)+','+(W.p.z|0));f?.(a)}}window.o=[]")
s=s.replace("return l.join('\\n')+","return lg.join(' | ')+'\\n'+l.join('\\n')+")
open('wm36.cjs','w').write(s); open('wm36b.cjs','w').write(s.replace('./lib.cjs','./lib2.cjs'))
