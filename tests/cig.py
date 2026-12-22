import sys
from PIL import Image
ids=sys.argv[2].split(',');N=int(sys.argv[3]);W,H=1800//N,int(1800/N*9/16)
o=Image.new('RGB',(W*N,H*len(ids)))
for r,i in enumerate(ids):
  for k in range(N): o.paste(Image.open(f'ci_{i}_{k}.jpg').resize((W,H)),(k*W,r*H))
o.save(sys.argv[1])
