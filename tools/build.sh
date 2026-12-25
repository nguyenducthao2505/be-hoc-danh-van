#!/bin/sh
# Gộp mã nguồn src/ thành web/app.js
npx esbuild src/app.js --bundle --minify --target=chrome90 --outfile=web/app.js --log-level=warning
