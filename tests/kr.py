from PIL import Image
import os,sys
n=int(sys.argv[1]);W=Image.new('RGB',(1800,507*((n+1)//2)))
for i in range(n):
  W.paste(Image.open(f'kr_{i}.png').convert('RGB').resize((900,506)),((i%2)*900,i//2*507))
W.save('kr.jpg',quality=88)