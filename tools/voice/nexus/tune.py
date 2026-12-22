import re
s=open('build.py').read(); i=s.index("os.makedirs('fin'"); exec(s[:i]); import sys
norm=lambda s:re.sub('[^a-z ]','',s.lower().replace('10,000','ten thousand')); c_={}
W=lambda x,ref,kk: c_.setdefault(kk,level(x if x is ref else warp(x,ref)))
def mix(V,lead,side,lowlead,w):
    P=(0,-.45,.45); y=0
    for j,v in enumerate(V): y=y+pan(v*(.95 if j==lead else .8*side),P[j]*(.4 if j==lead else 1))
    L=V[lead] if lowlead else V[1]; y=y+pan(rms(bq(shift(L,-7),1800 if side>.8 else 1000,'low'))*(.75 if side>.8 else .55),0)+pan(wires(V[0]+V[2],[98,139,196])*.14*side,0); return np.tanh(y*.55)
raws={}
def sent(k,i,lead,side,ll,tm):
    if (k,i) not in raws: raws[k,i]=[bq(np.pad(cutw(v,k,i),(1500,2500)),60,'high') for v in 'MDF']
    r=raws[k,i]; V=[W(x,r[tm],(k,i,j,tm)) for j,x in enumerate(r)]; return mix(V,lead,side,ll,0)
def render(k,ss,cfg):
    o=[]
    for i in range(len(ss)):
        if i:
            (p,_,e),(_,a,_)=T['M',k,i-1],T['M',k,i]; gap=np.clip(a-e,.2,.55) if ('M',k,'L') not in T else .25; o.append(np.zeros((int(R*max(0,gap-.1)),2)))
        if i==len(ss)-1 and any((v,k,'L') in T for v in 'MDF'): o+=[laugh(k),np.zeros((int(R*.05),2))]
        o.append(sent(k,i,*cfg[i]))
    return fin(np.vstack(o))
import itertools
CF=[(0,1,False,0),(0,1,False,2),(2,1,False,2),(1,1,False,1)]+[(l,s,True,l) for s in(.8,.62,.45) for l in(0,2,1)]
rat=lambda a,b:difflib.SequenceMatcher(None,norm(a),norm(b).replace('laughs','').replace('laughing','').replace('ha','')if 0 else norm(b)).ratio()
res={}
for key,t in N.items():
    k=key[2:]
    if sys.argv[1:] and k not in sys.argv[1:]: continue
    ss=re.split(r'(?<=[.!?]) ',t); cfg=[]
    for i,q in enumerate(ss):   # clearest setting for each sentence, the fullest mix wins ties
        b=None
        for n,c in enumerate(CF):
            y=fin(sent(k,i,*c),.3); h=hear(y,R); r=rat(q,h)-.012*n
            if b is None or r>b[0]: b=(r,c,h)
            if rat(q,h)>.96: break
        cfg.append(b[1])
    y=render(k,ss,cfg); h=hear(y,R); sf.write(f'fin/{key}.wav',y,R); print(f'{rat(t,h):.2f}',key,round(len(y)/R,1),cfg,h[:80],flush=True); c_.clear()
