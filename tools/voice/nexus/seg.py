from h import *; import glob,json
from scipy.ndimage import uniform_filter1d as uf
R=44100
for p in sorted(glob.glob('in/*.wav')):
    y,_=sf.read(p); e=np.sqrt(uf(y*y,882).clip(0)); on=e>e.max()*.02; ix=np.flatnonzero(on); g=np.flatnonzero(np.diff(ix)>R*.22); st=np.r_[ix[0],ix[g+1]]; en=np.r_[ix[g],ix[-1]]
    print('\n##',p,round(len(y)/R,1)); seg=[]
    for a,b in zip(st,en):
        a2,b2=max(0,a-900),min(len(y),b+1500); t=hear(y[a2:b2],R) if b-a>R*.1 else '-'; print(round(a/R,2),round(b/R,2),t,end=' || '); seg.append((int(a),int(b),t))
    json.dump(seg,open(p[:-4]+'.json','w'))
