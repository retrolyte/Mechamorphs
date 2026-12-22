from mangle import *; from h import hear; import subprocess as S, os
cut=dict(M=[(0,3.10),(3.60,5.45),(5.76,8.85)],D=[(0,3.06),(3.60,5.37),(5.77,9.05)],F=[(0,3.44),(3.88,5.78),(6.22,9.66)]); Y={v:sf.read(v+'.wav')[0] for v in 'MDF'}
P=[prep(*[Y[v][int(cut[v][i][0]*R):int(cut[v][i][1]*R)].astype(float) for v in 'MDF']) for i in range(3)]
for i,(V,_) in enumerate(P):
    E=[gf(np.sqrt(v*v),1500) for v in V]; print('line',i+1,'sync',[round(np.corrcoef(E[0],e)[0,1],2) for e in E[1:]],[hear(v,R) for v in V[1:]])
os.makedirs('out',exist_ok=True)
for k,fn in REC.items():
    o=[]
    for i,(V,X) in enumerate(P): y=fin(fn(*V,X)); o+=[y,np.zeros((int(R*.45),2))]; print(k,i+1,hear(y,R),np.isfinite(y).all(),round(len(y)/R,1),'LR',round(np.corrcoef(y.T)[0,1],2))
    sf.write('t.wav',np.concatenate(o),R); S.run(['ffmpeg','-y','-v','error','-i','t.wav','-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar','44100','-b:a','192k',f'out/Nexus {k}.mp3'],check=True)
from mangle import words
print('cuts',[len(words(V[0]))-2 for V,_ in P])
