from PIL import Image
W=Image.new('RGB',(2080,720))
for i in range(4): W.paste(Image.open(f'fg_{i}.png').convert('RGB').crop((380,0,900,720)),(i*520,0))
W.save('fg.jpg',quality=90)
