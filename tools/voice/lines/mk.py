# cuts -> one clip per game line, light in-game treatment, check words again
import sys; sys.path.insert(0,'/home/claude/nx'); from h import *; import json,re,difflib,glob,os,subprocess as S
from scipy.signal import butter,sosfilt,sosfiltfilt
from scipy.ndimage import uniform_filter1d as uf
R=44100; bq=lambda x,f,k,o=2:sosfiltfilt(butter(o,f,k,fs=R,output='sos'),x)
sys.argv=[sys.argv[0]]; import align; U=align
cl=U.cl; os.makedirs('ln',exist_ok=True)
FX=dict(c=(0,0,0),s=(2.6,.12,.25),wolf=(3.1,.16,.45),ape=(7.4,.2,.5),how=(5.6,.13,.2),scorp=(1.9,.22,.3),heli=(2.4,.12,.3),rail=(2.7,.2,.2),truck=(4.4,.13,.2))
def fx(x,who):
    cm,cg,bite=FX[who]; x=bq(x,85 if who!='c' else 110,'high')
    if who=='c':   # Command: a clean, close, slightly synthetic channel
        d=int(R*.0017); z=np.zeros_like(x); z[d:]=x[:-d]; x=x+.12*z; x=x+.25*bq(x,[2200,5200],'band'); x=bq(x,9000,'low')
    else:          # a morph: the voice rings a little inside its armor
        d=int(R*cm/1000); z=np.zeros_like(x); z[d:]=x[:-d]; x=x+cg*z; p=abs(x).max(); x=np.tanh(x/p*(1+bite))/np.tanh(1+bite)*p; x=x+.15*bq(x,[1900,5200],'band')
    return x
def build(f):
    y,_=sf.read('in/'+f); y=y.astype(float); cut=json.load(open(f'cut/{f[:-4]}.json')); un=U.units(f); T=dict(un)
    e=np.sqrt(uf(y*y,441).clip(0)); on=e>e.max()*.016
    by={}
    for k,i,a,b,_,_ in cut: by.setdefault(k,[]).append((i,a,b))
    keys=[k for k,_ in un]; out={}
    for n,k in enumerate(keys):
        ss=re.split(r'(?<=[.!?]) ',T[k]); m=sorted(by.get(k,[]))
        if not m: out[k]=None; continue
        have={i for i,_,_ in m}; lo=max([b for kk in keys[:n] for _,_,b in by.get(kk,[])]+[0]); hi=min([a for kk in keys[n+1:] for _,a,_ in by.get(kk,[])]+[len(y)])
        if have==set(range(len(ss))):  # every sentence found: join them, dropping anything said in between (retakes)
            parts=[]
            for j,(i,a,b) in enumerate(m):
                if j: g=np.clip((a-m[j-1][2])/R,.12,.45); parts.append(np.zeros(int(R*g)))
                parts.append(y[max(lo,a-1100):b+1800].copy())
            x=np.concatenate(parts)
        else:                            # something unplaced: keep the whole stretch around it
            a=m[0][1] if 0 in have else lo+np.argmax(on[lo:m[0][1]]) if on[lo:m[0][1]].any() else m[0][1]
            b=m[-1][2] if len(ss)-1 in have else hi-np.argmax(on[m[-1][2]:hi][::-1]) if on[m[-1][2]:hi].any() else m[-1][2]
            x=y[max(lo,a-1100):min(hi,b+1800)].copy()
        if '/x' in k:   # a flag name: keep the burst that says it, drop breaths, coughs and grunts
            ee=np.sqrt(uf(x*x,441).clip(0)); v=np.flatnonzero(ee>ee.max()*.02); gg=np.flatnonzero(np.diff(v)>R*.13); A=np.r_[v[0],v[gg+1]]; B=np.r_[v[gg],v[-1]]
            want=cl(T[k]); sc=[difflib.SequenceMatcher(None,want,re.sub(r'\b(\w+)( \1\b)+',r'\1',cl(hear(x[max(0,p-900):q+3000],R)))).ratio()+.002*(q-p)/R for p,q in zip(A,B)]; w=int(np.argmax(sc))
            q2=min(B[w]+3500,A[w+1]-400 if w+1<len(A) else len(x)); x=x[max(0,A[w]-900):q2].copy()
        k2=int(R*.008); x[:k2]*=np.linspace(0,1,k2); x[-k2*3:]*=np.linspace(1,0,k2*3); out[k]=x
    return out
if __name__=='__main__':
    for f in sys.argv[1:] if False else os.environ['F'].split():
        o=build(f)
        for k,x in o.items():
            if x is None: print('NONE',k); continue
            who=k.split('/')[0] if '/' in k else k[0]; z=fx(x,who); z=z/abs(z).max()*.9; sf.write('ln/'+k.replace('/','_')+'.wav',z,R)
            t=dict(U.units(f))[k]; h=hear(z,R); h=re.sub(r'\b(\w+)( \1\b)+',r'\1',cl(h)); sc=difflib.SequenceMatcher(None,cl(t),cl(h)).ratio()
            if sc<.85: print(f'{sc:.2f} {k} | {t} | {h}')
        print('done',f,len(o),flush=True)
