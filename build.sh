#!/bin/sh
# Rebuilds docs/, the folder GitHub Pages serves, from src/. Run `npm install` once first.
node_modules/.bin/esbuild src/cloud.js --bundle --minify --format=iife --global-name=Cloud --target=safari16 --legal-comments=none --outfile=docs/cloud.js --log-level=warning && python3 build.py
# the text recognition used to read a recipe from a photo, served with the app so photos stay on the device
mkdir -p docs/reader && cp node_modules/tesseract.js/dist/tesseract.min.js node_modules/tesseract.js/dist/worker.min.js node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz docs/reader/ && cp node_modules/tesseract.js-core/LICENSE docs/reader/LICENSE
