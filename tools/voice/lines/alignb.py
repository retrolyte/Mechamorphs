import sys; sys.path.insert(0,'/home/claude/nx'); from h import *; import json,re,difflib,os
from scipy.ndimage import uniform_filter1d as uf
R=44100; V='/home/claude/voice/'; c=json.load(open(V+'out/c.json')); s=json.load(open(V+'out/s.json'))
src=open(V+'frames.py').read(); ns={}; exec("X="+re.search(r"^X=(.*)$",src,re.M).group(1),ns); exec(src[src.index("L={"):src.index("def speak_")],ns); L,X=ns['L'],ns['X']
FR=dict(Wolf='wolf',Gorilla='ape',Howitzer='how',Scorpion='scorp',Helicopter='heli',Railgun='rail',Truck='truck')
def units(f):
    if '12_48' in f: return [(k,t) for k,t in c.items() if re.match(r'c_st\d',k)]
    if '12_50' in f: return [(k,t) for k,t in c.items() if k.startswith('c_cv')]
    if '12_52' in f: return [(k,t) for k,t in c.items() if not re.match(r'c_st\d',k) and not k.startswith('c_cv')]
    if 'Switch' in f: return list(s.items())
    w=FR[f.split('_')[3]]; return [(f'{w}/{e}{i}',t) for e,l in L[w].items() for i,t in enumerate(l)]+[(f'{w}/x{i}',x+'.') for i,x in enumerate(X)]
cl=lambda s:re.sub('[^a-z ]','',s.lower().replace('...',' ')).strip()
def run(f):
    S=[(k,i,q) for k,t in units(f) for i,q in enumerate(re.split(r'(?<=[.!?]) ',t))]; K=len(S)
    y,_=sf.read('in/'+f); e=np.sqrt(uf(y*y,441).clip(0)); ix=np.flatnonzero(e>e.max()*.016); g=np.flatnonzero(np.diff(ix)>R*.045); st=np.r_[ix[0],ix[g+1]]; en=np.r_[ix[g],ix[-1]]; n=len(st); C={}; cum=np.cumsum([0]+[len(q[2])+12 for q in S]); ex=cum/cum[-1]*len(y)/R
    def sc(i,j,k):
        t=S[k][2]; d=(en[j]-st[i])/R; x=len(t)*.07
        if not .4*x<d<2.6*x+1.2: return None
        if (i,j) not in C: C[i,j]=cl(hear(y[max(0,st[i]-700):en[j]+900],R))[:110]
        return 1-difflib.SequenceMatcher(None,cl(t),C[i,j]).ratio()
    D={(0,0):(0,None)}; best={}
    for k in range(K+1):
        for i in range(n+1):
            if (i,k) not in D: continue
            if i<n and abs(st[i]/R-ex[k])>22: continue
            cc=D[i,k][0]
            if cc>best.get(k,9e9)+2.2: continue
            best[k]=min(best.get(k,9e9),cc)
            if i<n:
                v=cc+.25+.3*(en[i]-st[i])/R
                if v<D.get((i+1,k),(9e9,))[0]: D[i+1,k]=(v,(i,k,None))
            if k<K:
                if cc+1.1<D.get((i,k+1),(9e9,))[0]: D[i,k+1]=(cc+1.1,(i,k,'skip'))
                for j in range(i,n):
                    if (en[j]-st[i])/R>8: break
                    v=sc(i,j,k)
                    if v is not None and cc+v<D.get((j+1,k+1),(9e9,))[0]: D[j+1,k+1]=(cc+v,(i,k,j))
    q=(n,K); o=[]
    while D[q][1]:
        i,k,j=D[q][1]; o.append((i,k,j)); q=(i,k) if j!='skip' else (i,k)
    r=[]; lo=[]
    for i,k,j in o[::-1]:
        if j is None: continue
        if j=='skip': lo.append(f'MISSING {S[k][0]} {S[k][1]} {S[k][2]}'); continue
        h=C[i,j]; sco=difflib.SequenceMatcher(None,cl(S[k][2]),h).ratio(); r.append([S[k][0],S[k][1],int(st[i]),int(en[j]),round(sco,2),h])
        if sco<.8: lo.append(f'low {S[k][0]} {S[k][1]} "{S[k][2]}" heard "{h}"')
    json.dump(r,open('cut/'+f[:-4]+'.json','w')); return f'## {f} sentences {K} cut {len(r)} calls {len(C)} cost {D[n,K][0]:.1f}\n'+'\n'.join(lo)
if __name__=='__main__':
    os.makedirs('cut',exist_ok=True)
    for f in sys.argv[1:]: print(run(f),flush=True)
