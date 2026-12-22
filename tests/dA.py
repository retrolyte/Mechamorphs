from PIL import Image
import os,sys
W=Image.new('RGB',(1920,720))
for i,n in enumerate(['muster','drop','gate','gate2','back']):
  f=f'{sys.argv[1]}d_{n}.jpg'
  if os.path.exists(f): W.paste(Image.open(f).resize((640,360)),(i%3*640,i//3*360))
W.save('dA.jpg',quality=86)
