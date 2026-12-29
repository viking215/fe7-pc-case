#!/bin/bash
# path.sh [bad=1] — можно ли собрать: каждая деталь едет по своему пути из режима «Сборка»; печатает: шаг | деталь × во что упёрлась | глубина | сдвиг в этот момент | где; bad=1 — контроль: дно поставлено раньше платы, должно найтись
cd "$(dirname "$0")/.."; d=$(mktemp -d)
python3 -c "import sys;h=open('index.ru.html').read();open(sys.argv[1]+'/c.html','w').write(h.replace('</body>','<script>'+open('checks/path.html.js').read()+'</script></body>'))" "$d"
run() { "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --user-data-dir="$d/u$1" --use-angle=swiftshader --enable-unsafe-swiftshader --virtual-time-budget=1000 --enable-logging=stderr --window-size=200,200 --screenshot="$d/$1.png" "file://$d/c.html#shot=1&from=$1&to=$2&$X" >"$d/log$1" 2>&1 & local pid=$!
  for i in $(seq 180); do grep -q "@@END\|Error" "$d/log$1" && break; kill -0 $pid 2>/dev/null || break; sleep .5; done; kill $pid 2>/dev/null; grep CONSOLE "$d/log$1" | grep -v GPU | sed 's/@@/\n/g' | grep "|\|Error\|без детали" | cut -c1-200; }
X="$1"; run 1 4 & run 5 9 & run 10 14 & wait
