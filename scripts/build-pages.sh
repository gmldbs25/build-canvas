#!/usr/bin/env bash
set -euo pipefail

project_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cd "$project_root"
GITHUB_PAGES=true PAGES_BASE_PATH=/build-canvas npm run build
GITHUB_PAGES=true PAGES_BASE_PATH=/build-canvas node scripts/export-github-pages.mjs

if [[ "$(uname -s)" == "Linux" ]]; then
  npm run install:ci --prefix projects/orca
else
  test -x projects/orca/node_modules/.bin/vinext || {
    echo "ORCA dependencies are missing. Run npm install --prefix projects/orca first." >&2
    exit 69
  }
fi
chmod +x projects/orca/scripts/*.sh
GITHUB_PAGES=true PAGES_BASE_PATH=/build-canvas/orca npm run build:pages --prefix projects/orca

if [[ "$(uname -s)" == "Linux" ]]; then
  npm run install:ci --prefix projects/transformer-to-agent
else
  test -x projects/transformer-to-agent/node_modules/.bin/vinext || {
    echo "Transformer dependencies are missing. Run npm install --prefix projects/transformer-to-agent first." >&2
    exit 69
  }
fi
chmod +x projects/transformer-to-agent/scripts/*.sh
GITHUB_PAGES=true PAGES_BASE_PATH=/build-canvas/transformer-to-agent npm run build:pages --prefix projects/transformer-to-agent

mkdir -p dist-pages/orca dist-pages/texas-trace dist-pages/transformer-to-agent
cp -R projects/orca/dist-pages/. dist-pages/orca/
cp -R projects/texas-trace/. dist-pages/texas-trace/
cp -R projects/transformer-to-agent/dist-pages/. dist-pages/transformer-to-agent/

# Work 04 is a dependency-free SVG scrollytelling experience.
mkdir -p dist-pages/nand-flash
cp projects/nand-flash/{index.html,style.css,main.js,model.mjs,content.mjs,diagrams.mjs,demos.mjs,motion.mjs} dist-pages/nand-flash/

# Work 05 compiles its Markdown article to a self-contained static reading page.
node projects/kotomachi/scripts/build-article.mjs --output=dist-pages/kotomachi

# Work6 is a standalone, static FAB FLOW editorial article.
# Keep the original public fab-flow-preview URL stable; assets use the Vite Pages base.
if [[ "$(uname -s)" == "Linux" ]]; then
  npm install --prefix projects/fab-flow --package-lock=false --no-audit --no-fund
else
  test -x projects/fab-flow/node_modules/.bin/vite || {
    echo "Work6 preview dependencies are missing. Run npm install --prefix projects/fab-flow first." >&2
    exit 69
  }
fi
npm run typecheck --prefix projects/fab-flow
GITHUB_PAGES=true PAGES_BASE_PATH=/build-canvas/fab-flow-preview npm run build --prefix projects/fab-flow
mkdir -p dist-pages/fab-flow-preview
cp -R projects/fab-flow/dist-pages/. dist-pages/fab-flow-preview/

# Work 07 is a standalone exhibit with relative asset paths.
mkdir -p dist-pages/web-evolution
cp -R projects/web-evolution/. dist-pages/web-evolution/

# Personal, unlisted archive: isolated static page (not a numbered Work).
mkdir -p dist-pages/elsewhere
cp -R extras/elsewhere/. dist-pages/elsewhere/

# Work 08 serves the story at its original URL and the textbook one level below.
mkdir -p dist-pages/share dist-pages/riemann-lean
cp riemann-lean/{index.html,style.css,paper.css,terminal.css,main.js,data.js,psi.js,lean.js,experience.js,experience.css,favicon.svg} dist-pages/riemann-lean/
node riemann-lean/v2/book/build.mjs --pages-root=dist-pages/riemann-lean
cp share/work-08.png dist-pages/share/
cp IMPLEMENTATION_NOTES.md dist-pages/

# Work 09 uses relative media URLs in a standalone slide deck.
mkdir -p dist-pages/live-fab
cp projects/live-fab/{index.html,style.css,main.js} dist-pages/live-fab/
cp -R projects/live-fab/public/media dist-pages/live-fab/

node scripts/finalize-pages.mjs

find dist-pages -name ".DS_Store" -delete
