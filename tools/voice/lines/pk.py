# finished lines -> the game's two voice files, loudness matched to what was there
import json,base64,io,glob,os,subprocess as S,numpy as np,soundfile as sf,re
V='/home/claude/v44/'; os.makedirs('ogg',exist_ok=True)
def jl(p,name): s=open(p).read(); return s[:s.index('= {')+2], json.loads(s[s.index('= {')+2:].rstrip().rstrip(';'))
def lufs(b):
    r=S.run(['ffmpeg','-i','pipe:0','-af','ebur128','-f','null','-'],input=b,capture_output=True).stderr.decode(); return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1])
def enc(w,I):
    o='ogg/'+os.path.basename(w)[:-4]+'.ogg'; S.run(['ffmpeg','-y','-v','error','-i',w,'-af',f'loudnorm=I={I}:TP=-1.5:LRA=11','-ar','48000','-ac','1','-c:a','libopus','-b:a','48k',o],check=True)
    d=float(S.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',o],capture_output=True,text=True).stdout); return round(d,2),base64.b64encode(open(o,'rb').read()).decode()
hv,C=jl(V+'voices.js','LINES'); hf,F=jl(V+'frames.js','FRAMES'); n=0; lv={}
for w in sorted(glob.glob('ln/*.wav')):
    k=os.path.basename(w)[:-4]
    if k[:2] in('c_','s_'):
        if k not in C: print('??',k); continue
        I=lv.setdefault(k[0],lufs(base64.b64decode(C[k][2])) if 0 else -16); C[k][1],C[k][2]=enc(w,I); n+=1
    else:
        who,e=k.split('_',1)
        if who not in lv: lv[who]=float(np.median([lufs(base64.b64decode(v[2])) for v in list(F[who].values())[:8]]))
        if e not in F[who]: print('??',k); continue
        F[who][e][1],F[who][e][2]=enc(w,lv[who]); n+=1
open(V+'voices.js','w').write(hv+json.dumps(C,separators=(',',':'))+';\n'); open(V+'frames.js','w').write(hf+json.dumps(F,separators=(',',':'))+';\n'); print('replaced',n,lv)
