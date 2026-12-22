from h import *; import json,glob,re,sys,difflib
from scipy.ndimage import uniform_filter1d as uf
R=44100; N=json.load(open('/home/claude/voice/out/n.json'))
B=[['hi1','hi2','hi3','lead','behind','nearwin','nearloss'],['take_kb','take_kd','take_ke','take_kf','take_ha','take_hb','take_hf'],['take1','take2','take3','lost1','lost2','ship','walk'],['kill1','kill2','kill3','jeer1','jeer2','win1','win2','loss1']]
cl=lambda s:re.sub('[^a-z ]','',s.lower().replace('10,000','ten thousand')).strip()
for p in sorted(glob.glob(f'in/{sys.argv[1]}-*.wav')):
    b=sorted(glob.glob(f'in/{sys.argv[1]}-*.wav')).index(p); S=[(k,i,s) for k in B[b] for i,s in enumerate(re.split(r'(?<=[.!?]) ',N['n_'+k]))]
    y,_=sf.read(p); e=np.sqrt(uf(y*y,661).clip(0)); ix=np.flatnonzero(e>e.max()*.018); g=np.flatnonzero(np.diff(ix)>R*.07); st=np.r_[ix[0],ix[g+1]]; en=np.r_[ix[g],ix[-1]]; n=len(st); K=len(S); C={}
    def sc(i,j,k):
        t=S[k][2]; d=(en[j]-st[i])/R; x=len(t)*.07
        if not .45*x<d<2.3*x+.5: return None
        if (i,j) not in C: C[i,j]=cl(hear(y[max(0,st[i]-700):en[j]+900],R))[:90]
        return 1-difflib.SequenceMatcher(None,cl(t),C[i,j]).ratio()
    D={(0,0):(0,None)}
    for k in range(K+1):
        for i in range(n+1):
            if (i,k) not in D: continue
            c=D[i,k][0]
            if i<n and c+.25+.3*(en[i]-st[i])/R<D.get((i+1,k),(9e9,))[0]: D[i+1,k]=(c+.25+.3*(en[i]-st[i])/R,(i,k,None))
            if k<K and c<min([v[0] for q,v in D.items() if q[1]==k])+2:
                for j in range(i,n):
                    if (en[j]-st[i])/R>7: break
                    s=sc(i,j,k)
                    if s is not None and c+s<D.get((j+1,k+1),(9e9,))[0]: D[j+1,k+1]=(c+s,(i,k,j))
    q=(n,K); o=[]
    if q not in D: print('FAIL',p); continue
    tot=D[q][0]
    while D[q][1]:
        i,k,j=D[q][1]; o.append((i,k,j)); q=(i,k)
    r=[]; print('##',p,round(tot,2),len(C))
    for i,k,j in o[::-1]:
        if j is None: print('   extra',round(st[i]/R,2),round(en[i]/R,2)); r.append(['x',k,int(st[i]),int(en[i])])
        else: print(S[k][0],S[k][1],round(st[i]/R,2),round(en[j]/R,2),C[i,j]); r.append([S[k][0],S[k][1],int(st[i]),int(en[j])])
    json.dump(r,open(p[:-4]+'.cut','w'))
