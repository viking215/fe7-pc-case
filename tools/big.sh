#!/bin/bash
# big.sh страница хэш выход
d=$(mktemp -d); "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --user-data-dir="$d" --use-angle=swiftshader --enable-unsafe-swiftshader --hide-scrollbars --virtual-time-budget=2500 --force-device-scale-factor=2 --enable-logging=stderr --window-size=${4:-1600,1200} --screenshot="$3" "file://$1#$2" >"$d/log" 2>&1 &
pid=$!; for i in $(seq 100); do grep -q "written to file" "$d/log" && break; kill -0 $pid 2>/dev/null || break; sleep .5; done; grep -q "written to file" "$d/log" || echo "$3 нет"; kill $pid 2>/dev/null; grep CONSOLE "$d/log" | grep -v GPU | head -3
