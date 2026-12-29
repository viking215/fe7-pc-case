#!/bin/bash
# shot.sh имя "view=front&front=1" [Ш В] — печатает ошибки консоли; Chrome закрывается сам, как только снимок записан
cd "$(dirname "$0")/.."; mkdir -p shots; d=$(mktemp -d)
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --user-data-dir="$d" --use-angle=swiftshader --enable-unsafe-swiftshader --hide-scrollbars --virtual-time-budget=3000 --enable-logging=stderr --window-size=${3:-1000},${4:-1000} --screenshot="$PWD/shots/$1.png" "file://${PAGE:-$PWD/index.html}#$2" >"$d/log" 2>&1 &
pid=$!; for i in $(seq 90); do grep -q "written to file" "$d/log" && break; kill -0 $pid 2>/dev/null || break; sleep .5; done
grep -q "written to file" "$d/log" || echo "$1: снимка нет"
kill $pid 2>/dev/null; grep CONSOLE "$d/log" | grep -v GPU | head -5
