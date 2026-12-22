from PIL import Image
import sys
ids=sys.argv[2].split(',');N=int(sys.argv[3]);w=1800//N;h=w*9//16
W=Image.new('RGB',(w*N,h*len(ids)))
for j,i in enumerate(ids):
  for k in range(N):
    try: W.paste(Image.open(f'ci_{i}_{k}.jpg').resize((w-2,h-2)),(k*w,j*h))
    except Exception as e: print(i,k,e)
W.save(sys.argv[1],quality=86)
