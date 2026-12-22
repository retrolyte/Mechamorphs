set -e
cd /home/claude/apk; rm -rf bin gen assets/www; mkdir -p bin/cls gen assets/www
cp /home/claude/v45/*.js /home/claude/v45/index.html /home/claude/v45/*_s.webp assets/www/
cp /home/claude/run/node_modules/three/build/three.module.min.js assets/www/three.js
sed -i 's#https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js#./three.js#' assets/www/index.html
F=/home/claude/run/node_modules/@fontsource/exo-2/files; for k in 600-normal 700-normal 800-italic 900-italic; do cp $F/exo-2-latin-$k.woff2 assets/www/; done
python3 - <<'P'
import re
p='assets/www/index.html'; s=open(p).read(); css=''.join("@font-face{font-family:'Exo 2';font-style:%s;font-weight:%s;src:url(./exo-2-latin-%s-%s.woff2)format('woff2')}"%(st,w,w,st) for w,st in [(600,'normal'),(700,'normal'),(800,'italic'),(900,'italic')])
s,n=re.subn(r'<link rel="stylesheet" href="https://fonts[^>]*>','<style>'+css+'</style>',s); assert n==1; open(p,'w').write(s)
P
! grep -rn "cdn.jsdelivr" assets/www/index.html
J=/usr/lib/android-sdk/platforms/android-23/android.jar
aapt package -f -m -J gen -S res -M AndroidManifest.xml -I $J
javac -nowarn --release 8 -classpath $J -d bin/cls gen/app/foldframe/R.java src/app/foldframe/Main.java 2>&1 | grep -v "warning\|Picked\|Note" || true
(unset JAVA_TOOL_OPTIONS; dalvik-exchange --dex --min-sdk-version=24 --output=bin/classes.dex bin/cls)
aapt package -f -S res -A assets -M AndroidManifest.xml -I $J -F bin/a.apk 2>&1 | tail -1
(cd bin && aapt add a.apk classes.dex >/dev/null)
zipalign -f -p 4 bin/a.apk bin/b.apk
[ -f key.jks ] || keytool -genkeypair -keystore key.jks -storepass "$FF_STOREPASS" -keypass "$FF_STOREPASS" -alias ff -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Foldframe" 2>/dev/null
apksigner sign --ks key.jks --ks-pass "env:FF_STOREPASS" --out Foldframe.apk bin/b.apk
apksigner verify --verbose Foldframe.apk | head -4; aapt dump badging Foldframe.apk | grep -E "package|sdk|target|launch|native" ; unzip -l Foldframe.apk | tail -32; ls -la Foldframe.apk
