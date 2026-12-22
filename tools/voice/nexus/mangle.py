# three takes of one Nexus line -> one creature.  load(take files) -> align -> recipe
import numpy as np, librosa, pyworld as pw, soundfile as sf, sys
from scipy.signal import butter, sosfiltfilt, sosfilt, lfilter
from scipy.ndimage import uniform_filter1d as uf, gaussian_filter1d as gf
R=44100; rng=np.random.default_rng(7)
def bq(x,f,k,o=2): return sosfiltfilt(butter(o,f,k,fs=R,output='sos'),x)
rms=lambda a:a/(np.sqrt((a[abs(a)>.02*abs(a).max()]**2).mean())+1e-9)
def level(x):   # even out loud and soft words, so no voice drops out of the mix
    e=np.sqrt(uf(x*x,int(R*.12)).clip(0)+1e-9); g=(e/e.max()).clip(.03); return rms(x*g**-.45*(e>e.max()*.012).astype(float).clip(.15))
H=256
def feat(x):
    m=librosa.feature.mfcc(y=x,sr=R,n_mfcc=20,hop_length=H,n_fft=2048)[1:]; m=(m-m.mean(1,keepdims=True))/(m.std(1,keepdims=True)+1e-6)
    e=librosa.power_to_db(librosa.feature.rms(y=x,hop_length=H)[0]**2,top_db=50); e=(e-e.mean())/e.std(); return np.vstack([m,e*3])
def warp(x,ref):  # bend x's timing onto ref's words (WSOLA along a DTW path)
    A,B=feat(ref),feat(x); _,p=librosa.sequence.dtw(A,B,metric='euclidean',step_sizes_sigma=np.array([[1,1],[1,2],[2,1],[1,0],[0,1]]),weights_mul=np.array([1,1,1,1.6,1.6])) ; p=p[::-1]
    u=np.arange(A.shape[1]); m=np.array([p[p[:,0]==i,1].mean() if (p[:,0]==i).any() else np.nan for i in u]); ok=~np.isnan(m); m=gf(np.interp(u,u[ok],m[ok]),6,mode='nearest')
    W=1536; h=W//2; S=400; w=np.hanning(W+1)[:W]; n=len(ref); o=np.zeros(n+W); px=np.pad(x,(W+S,2*W+S)); prev=None
    for t in range(0,n,h):
        c=int(np.interp(t/H,u,m)*H)+W+S-h; c=min(max(c,S),len(px)-W-S-1)
        if prev is not None:
            T=px[prev+h:prev+h+W]
            if len(T)==W: sg=px[c-S:c+S+W]; cc=np.correlate(sg,T,'valid'); en=np.sqrt(np.convolve(sg**2,np.ones(W),'valid')+1e-6); c=c-S+int(np.argmax(cc/en))
        o[t:t+W]+=px[c:c+W]*w; prev=c
    return o[h:h+n]
def world(x): f,t=pw.harvest(x,R,f0_floor=48,f0_ceil=420); return f,pw.cheaptrick(x,f,t,R),pw.d4c(x,f,t,R)
def form(sp,k): b=sp.shape[1]; i=np.clip(np.arange(b)/k,0,b-1); l=i.astype(int); h=np.minimum(l+1,b-1); f=i-l; return sp[:,l]*(1-f)+sp[:,h]*f
def syn(f,sp,ap,n): y=pw.synthesize(f.copy(order='C'),sp.copy(order='C'),np.clip(ap,1e-4,1).copy(order='C'),R); return np.pad(y,(0,max(0,n-len(y))))[:n]
def shift(x,st): return librosa.effects.pitch_shift(x,sr=R,n_steps=st,n_fft=2048)
def wires(x,fr,fb=.95):
    o=np.zeros(len(x))
    for f in fr: d=int(R/f); a=np.zeros(d+2); a[0]=1; a[d]=a[d+1]=-fb*.5; o+=lfilter([1-fb],a,x)
    return rms(o)
def crackle(n,rate,g):
    o=np.zeros(n+400)
    for k in np.flatnonzero(rng.random(n)<rate/R): d=int(R*rng.uniform(.001,.006)); o[k:k+d]+=(rng.normal(size=d)*np.exp(-np.linspace(0,6,d))*rng.uniform(.2,1))[:len(o[k:k+d])]
    return bq(o[:n],[1500,9000],'band')*g
def delay(x,s): d=int(R*s); return np.concatenate([np.zeros(d),x])[:len(x)] if d else x
def pan(x,p): a=(p+1)*np.pi/4; return np.stack([x*np.cos(a),x*np.sin(a)],1)
def room(y,g=.16):
    o=y.copy(); m=bq(y.mean(1),2800,'low')
    for dl,k in((.031,1),(.057,.85),(.101,.7),(.163,.55),(.241,.42),(.337,.3),(.46,.2)):
        for c in(0,1): o[:,c]+=delay(m,dl*(1+.15*c))*k*g*1.0
    return o
def words(x):   # quiet dips between words, as cut points
    e=gf(np.sqrt(uf(x*x,441).clip(0)),900); from scipy.signal import argrelmin; q=argrelmin(e,order=int(R*.07))[0]; q=[i for i in q if e[i]<np.percentile(e,60)]; return [0]+list(q)+[len(x)]
def turns(n,cuts,V,fade=.018):
    k=int(R*fade); last=-1; G=np.zeros((V,n))
    for a,b in zip(cuts[:-1],cuts[1:]): v=rng.choice([i for i in range(V) if i!=last]); G[v,a:b]=1; last=v
    return np.array([gf(g,k/2) for g in G])
def whisper(W): f,sp,ap=W; return lambda n:rms(bq(syn(np.zeros(len(f)),sp,np.ones_like(ap),n),500,'high'))
def fin(y,tail=.6):
    y=np.vstack([y,np.zeros((int(R*tail),2))]); y=room(y); y=np.stack([bq(y[:,c],55,'high') for c in(0,1)],1); return y/abs(y).max()*.9
def one_mind(M,D,F,X):      # locked together, deep floor under it
    n=len(M); low=rms(bq(shift(D,-7),1800,'low')); y=pan(M*.9,0)+pan(D*.8,-.45)+pan(F*.8,.45)+pan(low*.75,0)+pan(wires(M+F,[98,139,196])*.14,0); return np.tanh(y*.55)
def turn(M,D,F,X):           # the sentence is passed from mouth to mouth, the rest whisper it
    n=len(M); G=turns(n,words(M),3); y=sum(pan(v*(.16+1.15*g),p) for v,g,p in zip((M,D,F),G,(0,-.6,.6))); w=[whisper(x)(n) for x in X]
    y+=pan(delay(w[0],.06)*.2,.85)+pan(delay(w[2],.10)*.2,-.85)+pan(rms(bq(shift(M,-5),900,'low'))*.45,0); return np.tanh(y*.65)
def swarm(M,D,F,X):          # a crowd of them, a few lead and the rest arrive late
    y=pan(M,0)+pan(D*.8,-.3)+pan(F*.8,.3); 
    for i in range(9): v=(M,D,F)[i%3]; y+=pan(bq(delay(shift(v,[-5,-3,3,-.6,.7,-8,5,1.4,-1.7][i]),.022+.017*i),[180,5200],'band')*(.42-.025*i),(-1)**i*(.35+.07*i))
    return np.tanh(y*.42)
def melt(M,D,F,X):           # one throat whose shape keeps sliding between the three, on live wire
    n=len(M); N=min(len(x[0]) for x in X); t=np.arange(N)*.005; P=np.array([np.exp(3.2*np.sin(2*np.pi*(r*t)+p)) for r,p in((.9,0),(1.15,2.1),(.75,4.2))]); P/=P.sum(0)
    ls=sum(np.log(form(x[1][:N],k)+1e-12)*p[:,None] for x,p,k in zip(X,P,(.94,1,1))); ap=sum(x[2][:N]*p[:,None] for x,p in zip(X,P)); sp=np.exp(ls)
    f=X[0][0][:N]; vo=f>0; med=np.median(f[f>90]) if (f>90).any() else 120; s=np.where(f>90,12*np.log2(np.maximum(f,1)/med),0); st=gf(np.round(s.clip(-6,7)*.8),1.2); b=np.where(vo,104*2**(st/12),0); b*=1+.012*np.sin(2*np.pi*6.1*t)
    a=ap**1.3; m=rms(sum(g*syn(b*r,sp,a,n) for r,g in((1,1),(.5,.6),(1.0595,.35),(1.4983,.28)))); w=rms(bq(syn(np.zeros(N),sp,np.ones_like(ap),n),900,'high'))
    tt=np.arange(n)/R; e=np.sqrt(uf(m*m,900).clip(0)); e/=e.max(); m=m*.82+.3*m*np.sin(2*np.pi*(52+9*np.sin(2*np.pi*.7*tt))*tt); c=m+.26*wires(m,[98,139,196,277]); real=M*P_(P[0],n)+D*P_(P[1],n)+F*P_(P[2],n)
    h=bq(real,1400,'high'); L=.62*c+.2*delay(w,.03)+.6*h+.85*real; y=pan(L,0)+pan(delay(w,.05)*.15,.9)+pan(delay(w,.083)*.15,-.9)+pan(crackle(n,14,.8)*(.1+e),.2); return np.tanh(y*.6)
P_=lambda g,n:np.interp(np.arange(n),np.arange(len(g))*R*.005,g)
REC={'1 One mind':one_mind,'2 Mouth to mouth':turn,'3 Swarm':swarm,'4 Melted':melt}
def prep(m,d,f): m,d,f=[bq(x,60,'high') for x in(m,d,f)]; pd=lambda x:np.pad(x,(2000,6000)); m=pd(m); d,f=warp(pd(d),m),warp(pd(f),m); V=[level(x) for x in(m,d,f)]; return V,[world(x) for x in V]
