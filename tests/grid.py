from PIL import Image
W=Image.new('RGB',(1800,1400))
for i in range(4): W.paste(Image.open(f'cl_{i}.png').convert('RGB'),((i%2)*900,i//2*700))
W.save('cl.png')
