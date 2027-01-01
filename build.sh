#!/bin/sh
# Rebuilds docs/, the folder GitHub Pages serves, from src/. Run `npm install` once first.
node_modules/.bin/esbuild src/cloud.js --bundle --minify --format=iife --global-name=Cloud --target=safari16 --legal-comments=none --outfile=docs/cloud.js --log-level=warning && python3 build.py
