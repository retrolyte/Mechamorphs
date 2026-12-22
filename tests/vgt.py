from PIL import Image,ImageDraw
import sys
out,rows=sys.argv[1],sys.argv[2].split(',')
W=Image.new('RGB',(4*480,517*len(rows)))
for r,n in enumerate(rows):
  for i in range(4):
    m=Image.open(f'wf/t_{n}_{i}.png').convert('RGB').resize((480,517)); ImageDraw.Draw(m).text((8,8),n+' '+['front','right','back','left'][i],fill=(255,0,0)); W.paste(m,(i*480,r*517))
W.save(out)
