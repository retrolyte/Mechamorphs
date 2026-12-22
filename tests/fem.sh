node views.cjs /home/claude/v31 "$1" "$2" 2>&1 | grep -v "proxy\|^Allowed\|^Use the\|^If a host\|accounts.goo"; python3 - "$3" <<'P'
from PIL import Image
import sys
rows=sys.argv[1].split(',');W=Image.new('RGB',(4*460,len(rows)*495))
for r,f in enumerate(rows):
  for i in range(4): W.paste(Image.open(f'wf/v_{f}_{i}.png').convert('RGB').resize((460,495)),(i*460,r*495))
W.save('fem.jpg')
P
