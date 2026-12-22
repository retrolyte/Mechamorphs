from PIL import Image
import sys
n=int(sys.argv[1]);c=4;W=Image.new('RGB',(c*520,((n+c-1)//c)*650))
for i in range(n): W.paste(Image.open(f'fi_{i}.png').convert('RGB').crop((180,60,720,735)).resize((520,650)),((i%c)*520,i//c*650))
W.save('fi.jpg',quality=90)
