#!/bin/bash
# Kurenai OS — tools/deploy_pages.sh (Build 4b)
# Stage ONLY the runtime application files into dist/ and deploy them to
# Cloudflare Pages by direct upload. The gitignored js/env.local.js ships
# from disk to the deployment WITHOUT ever being committed — the publishable
# key is browser-public by design (RLS is the boundary); no secret or
# service-role credential exists anywhere in this tree.
#
# Usage:
#   tools/deploy_pages.sh            stage + deploy (needs `npx wrangler login` once)
#   tools/deploy_pages.sh --stage    stage into dist/ only, no upload (inspection)
#
# Development-only material NEVER ships: tools/, tests, node_modules/,
# supabase/ (migrations), notes/context folders, markdown docs, mockups,
# parser scripts, package manifests, editor/VCS metadata.
set -euo pipefail
cd "$(dirname "$0")/.."

PROJECT="kurenai-os"
DIST="dist"

if [ ! -f js/env.local.js ]; then
  echo "ERROR: js/env.local.js is missing — the deployed app would have no cloud sync." >&2
  echo "Copy js/env.example.js to js/env.local.js and fill in the Supabase values first." >&2
  exit 1
fi

# Code's full C# runner (units 7+) is generated, never committed: build it
# when this checkout has none for the id coderun.js asks for
RTID=$(grep -o 'RUNTIME_ID = "[^"]*"' js/core/coderun.js | sed 's/.*"\(.*\)"/\1/')
if [ ! -f "assets/code/runtime/$RTID/dotnet.js" ] || [ ! -f "assets/code/runtime/$RTID/kurenai-runtime.json" ]; then
  echo "== building the full C# runtime ($RTID) =="
  tools/build_cs_wasm.sh
fi

# the Python runner (the Python path) is fetched, never committed
PYID=$(grep -o 'PYTHON_ID = "[^"]*"' js/core/codepy.js | sed 's/.*"\(.*\)"/\1/')
if [ ! -f "assets/code/python/$PYID/kurenai-runtime.json" ]; then
  echo "== fetching the Python runtime ($PYID) =="
  node tools/fetch_pyodide.mjs
fi

echo "== staging runtime files into $DIST/ =="
rm -rf "$DIST"
mkdir -p "$DIST"
cp index.html manifest.webmanifest sw.js "$DIST/"
cp -R css icons assets "$DIST/"
mkdir -p "$DIST/js"
# everything under js/ is runtime (data, content, core, engines, modules,
# labs, vendor, env.local.js) — copy wholesale
cp -R js/. "$DIST/js/"   # js/. copies the contents on GNU and BSD cp alike
# env.local.js is the one intentional deployment configuration. The checked-in
# example is setup documentation, not a runtime asset.
rm -f "$DIST/js/env.example.js"

# only the runtime coderun.js asks for ships, and none of the spike's scratch
find "$DIST/assets/code/runtime" -mindepth 1 -maxdepth 1 ! -name "$RTID" -exec rm -rf {} +
for f in $(node -e 'console.log(require("./assets/code/runtime/'"$RTID"'/kurenai-runtime.json").files.join("\n"))'); do
  if [ ! -f "$DIST/assets/code/runtime/$RTID/$f" ]; then echo "ERROR: the full runtime is missing $f" >&2; exit 1; fi
done

find "$DIST/assets/code/python" -mindepth 1 -maxdepth 1 ! -name "$PYID" -exec rm -rf {} +
node tools/fetch_pyodide.mjs --verify "$DIST/assets/code/python/$PYID"

# belt-and-braces: nothing development-only may have slipped in
for banned in tools node_modules supabase Context "Phase 3 Context" .git .idea .claude; do
  if [ -e "$DIST/$banned" ]; then echo "ERROR: $banned leaked into dist" >&2; exit 1; fi
done
# UI rebuild M2: the legacy stylesheet is retired for good, and every layer
# index.html links must be staged — a missing one 404s into an unstyled page
if [ -e "$DIST/css/main.css" ]; then echo "ERROR: the retired css/main.css leaked into dist" >&2; exit 1; fi
for sheet in $(grep -o '<link rel="stylesheet" href="css/[^"]*"' index.html | sed 's/.*href="//; s/"$//'); do
  if [ ! -f "$DIST/$sheet" ]; then echo "ERROR: $sheet is linked by index.html but was not staged" >&2; exit 1; fi
done
if find "$DIST" -name "*.md" -o -name "*.py" -o -name "*.test.js" -o -name "package*.json" | grep -q .; then
  echo "ERROR: development files leaked into dist:" >&2
  find "$DIST" -name "*.md" -o -name "*.py" -o -name "*.test.js" -o -name "package*.json" >&2
  exit 1
fi

# Phase 2 release gate: no Live2D SDK, Core binary, model or motion file may
# reach a public build until Live2D answers the AI/chatbot publication
# question in art-source/assistant/live2d/LICENSE_REQUEST.md. The adapter
# js/modules/assistant-live2d.js is our own code and stays inert without a
# runtime, so it ships; anything Live2D-authored is a hard stop.
LIVE2D_LEAK=$(find "$DIST" \( -name "*.moc3" -o -name "*.model3.json" \
  -o -name "*.motion3.json" -o -name "*.physics3.json" -o -name "*.cdi3.json" \
  -o -iname "live2dcubismcore*" -o -path "*/live2d/*" \) -print)
if [ -n "$LIVE2D_LEAK" ]; then
  echo "ERROR: Live2D runtime material leaked into dist — public deployment is gated" >&2
  echo "on the licence classification in art-source/assistant/live2d/LICENSE_REQUEST.md:" >&2
  echo "$LIVE2D_LEAK" >&2
  exit 1
fi

# the worker carries a fingerprint of every file it installs, so a device that
# updates while Cloudflare is still catching up never keeps a mixed copy
# (invariant 37, smoke255). Last: nothing in $DIST may change after it.
node tools/stamp_sw.mjs "$DIST"

COUNT=$(find "$DIST" -type f | wc -l | tr -d " ")
SIZE=$(du -sh "$DIST" | cut -f1)
SWV=$(grep -o 'VERSION = "[^"]*"' sw.js | head -1)
echo "staged: $COUNT files, $SIZE — sw.js $SWV"
echo "REMINDER: bump the sw.js VERSION when deploying changed assets."

if [ "${1:-}" = "--stage" ]; then
  echo "(stage-only run — nothing uploaded)"
  exit 0
fi

echo "== deploying to Cloudflare Pages ($PROJECT) =="
# --branch main = the project's production branch, so every run of this
# script IS a production deployment regardless of the local git branch
npx --yes wrangler@3 pages deploy "$DIST" --project-name "$PROJECT" --branch main --commit-dirty=true
echo "== done — the *.pages.dev URL above is the live deployment =="
