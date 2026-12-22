from PIL import Image
o=Image.new('RGB',(2000,1000))
for r,k in enumerate('wr'):
    for i in range(5): o.paste(Image.open('g%s%d.png'%(k,i)).convert('RGB').crop((170,0,730,700)).resize((400,500)),(i*400,r*500))
o.save('g.png')
