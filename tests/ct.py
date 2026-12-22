from PIL import Image
import os,sys
W=Image.new('RGB',(1800,2028))
for i in range(8):
  if os.path.exists(f'ct_{i}.png'): W.paste(Image.open(f'ct_{i}.png').convert('RGB').resize((900,506)),((i%2)*900,i//2*507))
W.save('ct.png')
