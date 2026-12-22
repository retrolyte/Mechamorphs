from mangle import *; from h import hear,rec; import json,glob,re,os,difflib,subprocess as S
N=json.load(open('/home/claude/voice/out/n.json')); Y={}; T={}
for p in glob.glob('in/*.wav'): Y[p]=sf.read(p)[0].astype(float)
for p in glob.glob('in/*.cut'):
    for k,i,a,b in json.load(open(p)):
        if k!='x': T[p[3],k,i]=(p[:-4]+'.wav',a/R,b/R)
def put(v,f,d):
    for (k,i),(a,b) in d.items(): T[v,k,i]=(f'in/{v}-{f}.wav',a,b)
put('D','52_32',{('take1',0):(.05,1.85),('take2',0):(2.45,4.41),('take2',1):(4.76,6.42),('take3','L'):(6.69,8.19),('take3',0):(8.2,10.14),('lost1',0):(10.66,12.34),('lost1',1):(12.5,15.79),('lost2',0):(16.1,18.28)})
put('D','55_35',{('jeer1',0):(7.9,10.0),('jeer1',1):(10.13,11.25),('jeer2',0):(11.41,15.55),('win2',0):(18.25,19.71),('win2',1):(20.0,21.69),('loss1',0):(22.05,23.94)})
put('D','45_22',{('nearloss','L'):(31.45,32.56),('nearloss',1):(32.6,34.84)})
put('F','42_53',{('nearloss','L'):(31.24,32.08),('nearloss',1):(32.1,34.21)})
put('F','50_52',{('take3','L'):(5.41,6.12),('take3',0):(6.18,7.36)})
put('M','51_28',{('take1',0):(.12,1.88),('take2',0):(2.31,3.49),('take2',1):(3.77,5.0),('take3','L'):(5.02,6.08),('take3',0):(6.11,7.3),('lost1',0):(7.38,8.9),('lost1',1):(8.94,11.5),('lost2',0):(11.82,13.5),('ship',0):(13.6,15.47),('ship',1):(15.78,16.65),('walk',0):(17.01,18.45),('walk',1):(18.5,19.2)})
put('M','53_55',{('kill3',0):(4.88,5.71),('kill3',1):(5.72,7.39),('jeer1',0):(7.91,9.7),('jeer1',1):(10.01,10.92),('jeer2',0):(11.29,14.98)})
for v,c in dict(M=[(0.02,1.95),(2.0,3.05),(3.62,5.42),(5.8,7.1),(7.28,8.8)],D=[(.02,1.95),(2.17,3.02),(3.62,5.34),(5.8,7.02),(7.4,9.0)],F=[(.02,2.2),(2.25,3.4),(3.9,5.74),(6.24,7.43),(7.9,9.62)]).items():
    Y[v+'.wav']=sf.read(v+'.wav')[0].astype(float)
    for (k,i),(a,b) in zip([('cv_hi',0),('cv_hi',1),('cv_take',0),('cv_over',0),('cv_over',1)],c): T[v,k,i]=(v+'.wav',a,b)
def cutw(v,k,i,m=.03):
    p,a,b=T[v,k,i]; y=Y[p]; x=y[max(0,int((a-m)*R)):int((b+m*1.6)*R)].copy(); f=int(R*.012); x[:f]*=np.linspace(0,1,f); x[-f*2:]*=np.linspace(1,0,f*2); return x
def laugh(k):
    L=[cutw(v,k,'L') for v in 'MDF' if (v,k,'L') in T]; n=max(map(len,L))+2500; y=np.zeros((n,2)); lo=np.zeros(n)
    for j,x in enumerate(L):
        x=rms(bq(x,60,'high')); d=n-len(x)-int(R*.02*j); y[d:d+len(x)]+=pan(x*.85,(0,-.5,.5)[j]); lo[d:d+len(x)]+=x
    return np.tanh((y+pan(rms(bq(shift(lo,-7),1800,'low'))*.6,0))*.5)
os.makedirs('fin',exist_ok=True); only=os.sys.argv[1:]; norm=lambda s:re.sub('[^a-z ]','',s.lower().replace('10,000','ten thousand'))
for key,t in N.items():
    k=key[2:]; 
    if only and k not in only: continue
    o=[]; ss=re.split(r'(?<=[.!?]) ',t); syncs=[]
    for i,s in enumerate(ss):
        if i: 
            (p,_,e),(_,a,_)=T['M',k,i-1],T['M',k,i]; gap=np.clip(a-e,.16,.5) if ('M',k,'L') not in T else .25; o.append(np.zeros((int(R*max(0,gap-.1)),2)))
        if i==len(ss)-1 and any((v,k,'L') in T for v in 'MDF'): o+=[laugh(k),np.zeros((int(R*.05),2))]
        raw=[cutw(v,k,i) for v in 'MDF']; V,_=prep2(*raw) if False else (None,None)
        m,d,f=[bq(np.pad(x,(1500,2500)),60,'high') for x in raw]; ls=sorted((m,d,f),key=len); ref=ls[1]   # the middle-length take sets the pace
        V=[level(x if x is ref else warp(x,ref)) for x in(m,d,f)]; E=[gf(abs(v),1500) for v in V]; syncs.append(round(min(np.corrcoef(E[0],E[1])[0,1],np.corrcoef(E[0],E[2])[0,1]),2)); o.append(one_mind(*V,None))
    y=fin(np.vstack(o)); w=hear(y,R); sc=difflib.SequenceMatcher(None,norm(t),norm(w)).ratio(); sf.write(f'fin/{key}.wav',y,R); print(f'{sc:.2f}',key,round(len(y)/R,1),syncs,w[:90],flush=True)
