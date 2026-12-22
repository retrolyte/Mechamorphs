from h import *; import pyworld as pw
for v in 'MDF':
    y,r=sf.read(v+'.wav'); print(v,hear(y,r)); f,t=pw.harvest(y,r,f0_floor=45,f0_ceil=450); g=f[f>0]; print('  f0',np.percentile(g,[10,50,90]).round(),'voiced',(f>0).mean().round(2),'centroid',librosa.feature.spectral_centroid(y=y,sr=r).mean().round())
    import subprocess
