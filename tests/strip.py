import sys
from PIL import Image
out,cols,*n=sys.argv[1:]; cols=int(cols); fs=[]
for q in n:
    a,k=q.split(':'); fs+=[f'wf/{a}_{i}.png' for i in range(int(k))]
w,h=480,300; W=Image.new('RGB',(w*cols,h*(-(-len(fs)//cols))))
for i,f in enumerate(fs): W.paste(Image.open(f).convert('RGB').resize((w,h)),((i%cols)*w,i//cols*h))
W.save(out)
