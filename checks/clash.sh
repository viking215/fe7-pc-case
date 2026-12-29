#!/bin/bash
# clash.sh ["end=0"] — список пересечений: глубина мм | объём мм³ | сколько раз | детали со строками app.js | где (x0,y0,z0,x1,y1,z1)
cd "$(dirname "$0")/.."; d=$(mktemp -d)
python3 - "$d" <<'P'
import sys
h=open('index.ru.html').read(); n=h[:h.index("'use strict';\n// Оси")].count('\n')
h=h.replace('let root; const add =','let root; let add =',1)
open(sys.argv[1]+'/c.html','w').write(h.replace('</body>','<script>window.APP0=%d;</script><script>%s</script></body>'%(n,open('checks/clash.html.js').read())))
P
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --user-data-dir="$d/u" --use-angle=swiftshader --enable-unsafe-swiftshader --virtual-time-budget=1000 --enable-logging=stderr --window-size=200,200 --screenshot="$d/x.png" "file://$d/c.html#shot=1&$1" >"$d/log" 2>&1 & pid=$!
for i in $(seq 160); do grep -q "@@END\|Error" "$d/log" && break; kill -0 $pid 2>/dev/null || break; sleep .5; done; kill $pid 2>/dev/null
grep CONSOLE "$d/log" | grep -v GPU | sed 's/@@/\n/g' | cut -c1-260
