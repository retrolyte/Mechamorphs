import sys; sys.path.insert(0,'/home/claude/nx'); from h import *; import glob
for p in sorted(glob.glob('in/*.wav')):
    y,r=sf.read(p); out=[]; 
    for a in range(0,len(y),r*25): out.append(hear(y[a:a+r*26],r))
    print('##',p,round(len(y)/r,1),'\n',' '.join(out),flush=True)
