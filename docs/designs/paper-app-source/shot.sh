CH=chrome-headless-shell
cd /tmp/paper-app/out/local
for a in "$@"; do IFS=: read n w h <<<"$a"; $CH --no-sandbox --headless --allow-file-access-from-files --hide-scrollbars --screenshot=../$n.png --window-size=$w,$h file://$PWD/$n.html >/dev/null 2>&1; done
