#!/bin/bash
# Fetches the icon and font packages, then builds all boards in /tmp/paper-app.
set -e
SRC=$(cd "$(dirname "$0")" && pwd); R=/tmp/paper-app
mkdir -p "$R"/{gen,art,tmp,out/project,out/local,npm}
cp "$SRC"/*.py "$SRC"/*.sh "$SRC"/ids.txt "$R/gen/"; cp "$SRC"/art/* "$SRC/squiggles.json" "$R/art/"; cp "$SRC/check.mjs" "$R/tmp/"
cd "$R/npm"
npm pack --silent lucide-static@1.94.0 @fontsource/caveat@5.3.1 @fontsource/geist@5.3.1 @fontsource/source-serif-4@5.3.2
for t in *.tgz; do n=${t%.tgz}; mkdir -p "x_$n"; tar --no-same-owner -xzf "$t" -C "x_$n"; done
cd "$R/gen" && python3 run.py | tail -1 && node ../tmp/check.mjs ../out/project
