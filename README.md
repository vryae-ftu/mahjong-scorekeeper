# Mahjong Scorekeeper

A portrait scorekeeper for four players, available in English and Traditional Chinese. Scores start at zero. Select the base fan for discard wins or the final fan for self draws, including the bonus. The chick represents 3 final fan.

## Local development

Run `python -m http.server 8000 --bind 127.0.0.1` in this folder and open http://127.0.0.1:8000/ in your browser. Game state stays in that browser for that origin. Opening index.html directly also works for a quick preview, without the offline service worker.

Run `node test.cjs` for scoring tests. On Windows with Chrome installed, run `node test.cjs --browser 390 844` to test the bilingual interface.

When changing cached files, update the cache name in sw.js. Keep its asset list in sync with the app.
