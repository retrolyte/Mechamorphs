set -e
# pack.sh SOURCE VERSION: puts a game folder into the Windows app and zips it
cd /home/claude/win; SRC=$1; V=$2; cp $SRC/*.js app/game/; cp $SRC/index.html app/game/; for f in $SRC/*.webp; do case $f in *_s.webp) ;; *) cp $f app/game/;; esac; done; cp node_modules/three/build/three.module.min.js app/game/three.js
python3 - <<'P'
import re
p='app/game/index.html'; s=open(p).read()
s,n=re.subn(r'<link rel="stylesheet" href="https://fonts[^>]*>','<style>'+''.join("@font-face{font-family:'Exo 2';font-weight:%s;font-style:%s;src:url(./font/exo-2-latin-%s-%s.woff2) format('woff2')}"%(w,st,w,st) for w,st in (('600','normal'),('700','normal'),('800','italic'),('900','italic')))+'</style>',s); assert n==1
a='https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js'; assert a in s; s=s.replace(a,'./three.js'); s=re.sub(r'<link[^>]*(preconnect|modulepreload)[^>]*>','',s)
a='<button id="bSet">Settings</button>'; assert a in s; s=s.replace(a,a+'<button id="bQuit">Quit</button>'); open(p,'w').write(s)
p='app/game/game.js'; s=open(p).read()
a="return [el('p', { className: 'dim', textContent: `Last start-up: ${s(b[2])} until the menu showed. Loading the game ${s(b[0])}, getting ready ${s(b[1] - b[0])}, drawing the first picture ${s(b[2] - b[1])}.` })]; })(), h('Graphics'),"; assert a in s; s=s.replace(a,a[:-len("h('Graphics'),")]+"h('Screen'), seg([[1, 'Full screen'], [0, 'Window']], document.documentElement.dataset.full === '0' ? 0 : 1, v => { document.documentElement.dataset.full = v; FFApp.full(!!v); }), h('Graphics'),")
a="$('bSet').onclick = () => settings();"; assert a in s; s=s.replace(a,a+" $('bQuit').onclick = () => { save(); FFApp.quit(); }; FFApp.onFull(v => document.documentElement.dataset.full = v ? 1 : 0); addEventListener('beforeunload', save);"); open(p,'w').write(s)
P
sed -i "s/\"version\": \"[^\"]*\"/\"version\": \"$V\"/" app/package.json; rm -rf Mechamorphs/resources/app; cp -r app Mechamorphs/resources/app; rm -f Mechamorphs-Windows.zip; zip -q -9 -r Mechamorphs-Windows.zip Mechamorphs; unzip -tq Mechamorphs-Windows.zip; ls -la Mechamorphs-Windows.zip
