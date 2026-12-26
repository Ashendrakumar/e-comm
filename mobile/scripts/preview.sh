#!/bin/sh
# Builds the browser preview into preview/dist (index.html + app.js).
set -e
rm -rf .preview-build preview/dist
npx expo export -p web --output-dir .preview-build
mkdir -p preview/dist
cp preview/index.html preview/dist/
cp .preview-build/_expo/static/js/web/index-*.js preview/dist/app.js
rm -rf .preview-build
