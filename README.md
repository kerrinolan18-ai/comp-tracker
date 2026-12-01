# Comp Tracker

2026-27 comp season tracker for The California All Stars - San Marcos (Y2K, J3, JSlay, C3).
Live at https://kerrinolan18-ai.github.io/comp-tracker/

- `index.html` is built by `tools/build_index.py OUT_DIR "AS-OF TEXT" DATA_VERSION` (bump DATA_VERSION each update).
- `data/*.json` are the weekly data files, the same ones the Claude dashboard uses. `data/manual.json` holds the non-Varsity scores Kerri enters.
- `js/shim.js` runs the dashboard's drawing code (`js/app.js`, `js/overview.js`) outside Claude.
