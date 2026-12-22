cd /tmp/paper-app/out; o=$1; w=$2; h=$3; shift 3; { echo '<body style="margin:8px;background:#999;display:flex;flex-wrap:wrap;gap:8px">'; for i in "$@"; do echo "<img style=flex-shrink:0;align-self:start src=$i.png>"; done; } > s.html
chrome-headless-shell --no-sandbox --headless --allow-file-access-from-files --screenshot=$o.png --window-size=$w,$h file://$PWD/s.html >/dev/null 2>&1
