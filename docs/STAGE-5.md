# Stage 5: play on the globe

Three things live on the globe itself. Content is in `src/data/finds.json`, code in `src/finds.js`, styles in `src/finds.css`, tests in `tests/test_finds.py`.

## Things to find
- Twelve drawn stickers sit on the home globe. Tapping one makes it move and opens a short story, a thought, sources and a next step.
- Stickers never overlap: a crowded one waits until you zoom in. The list at `#find/all` gives clues and works without the map.
- Saved per explorer in `saved.found`. Addresses: `#find/<id>`.

## Spin and land
- The Spin button turns the globe and lands on a country. In spin mode, flicking the globe spins it too.
- Fourteen landings have a written, sourced surprise. Every other country gets one worked out from the atlas's own figures (`spinSurprise`).
- Saved in `saved.landed`. A landing can be shared as `#spin/BOL`. People who ask for less motion land at once.

## The AI race
- Ten places in five groups: rocks, makers, power, cables, people. At each: "What if this stopped?", then who could step in and what nobody knows.
- Option 0 is always our reading; the page rotates the order. The reading is labelled as interpretation.
- Saved in `saved.race`. Addresses: `#ai`, `#ai/<id>`.

## Keeping it fresh
- `race.now` is news checked on 24 December 2026. Recheck it monthly, and update `date`, `x`, `w` and `src` together. The US–China truce it mentions runs to 10 July 2027.
- Company shares (Nvidia, memory, 2Africa) and `.ai` income change quickly. Recheck them twice a year.

## Size
- `build/dist.py` now embeds data without spaces and rounds the historical maps to about 1 km. The source files are unchanged. The 4 MB limit applied at this stage and was lifted in Stage 6.
