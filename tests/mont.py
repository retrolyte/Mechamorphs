import sys,os
from PIL import Image
p,n,out=sys.argv[1],int(sys.argv[2]),sys.argv[3]
o=Image.new('RGB',(1920,540*((n+1)//2)))
for i in range(n):
    f='%s%d.png'%(p,i+1)
    if os.path.exists(f): o.paste(Image.open(f).convert('RGB').resize((960,540)),((i%2)*960,i//2*540))
o.save(out)
