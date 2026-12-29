#!/bin/bash
# holes.sh — по каждому винту: шаг | деталь под головкой → куда ввинчен | размер | что и на каких мм проходит | длина резьбы | замечания
cd "$(dirname "$0")/.."; d=$(mktemp -d)
python3 -c "import sys;h=open('index.ru.html').read();open(sys.argv[1]+'/c.html','w').write(h.replace('</body>','<script>'+open('checks/holes.html.js').read()+'</script></body>'))" "$d"
PAGE="$d/c.html" tools/shot.sh "../.holes$$" "shot=1&$1" 200 200 | sed 's/@@/\n/g' | grep -v "^\[.*GL" | sed 's/^\[.*"HOLES/HOLES/; /^END/d'; rm -f .holes$$.png
