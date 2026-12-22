from PIL import Image
import sys
n=int(sys.argv[1]);c=int(sys.argv[2]);w,h=640,520;s=float(sys.argv[3]) if len(sys.argv)>3 else .72
W=Image.new('RGB',(int(w*s)*c,int(h*s)*-(-n//c)))
for i in range(n): W.paste(Image.open(f'ra_{i}.png').convert('RGB').resize((int(w*s),int(h*s))),(i%c*int(w*s),i//c*int(h*s)))
W.save('ra.jpg',quality=88)
