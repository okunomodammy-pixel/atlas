# Building the atlas

The live site is `index.html` on the `gh-pages` branch. It is one file with the data and libraries
inside it, so it works offline. Everything needed to rebuild that file is in this repo.

## Layout

```
index.html, sw.js, manifest.webmanifest, icon-*.png, og.png   the deployed site (unchanged)
src/index.html            app markup, shared map styles and core scripts
src/journeys.js, journeys.css   guided journey interface, map tasks and field journal
src/data/*.json           map and learning data embedded into the build
build/dist.py             src/ -> out/dist/index.html, out/site/ (published) and out/standalone/Mental-Map-Atlas.html
build/build_data.py       rebuilds world, facts, physical, cities, nigeria, hist .json
build/build_econ.py       rebuilds econ.json (currencies)
build/build_wpp.py        rebuilds wpp.json from the UN WPP 2024 workbook
build/assemble_now.py     rebuilds now.json from data/extracted/
build/extract_mpi_states.py  reads the state tables of the Nigeria MPI 2022 report (with its own consistency checks)
build/verify.py           rebuilds everything and checks it is identical to what is committed
build/batches/            the batch files used to write src/index.html; already merged, kept for history
data/intermediate/        simplified map layers used by build_data.py
data/extracted/           figures read from source documents, and hand corrections
tests/harness.py          local server and Playwright setup
tests/smoke.py            pass/fail regression check
tests/regression/t*.py    earlier test scripts that still run (they print results; most don't assert)
tests/legacy/t*.py        scripts written for the first design; kept for reference, they no longer run
package.json, package-lock.json   d3 7.9.0, topojson-client 3.1.0 and the map packages, pinned
pipeline/                 automated data pipeline (World Bank, IMF); see pipeline/README.md
data/raw, normal, review, atlas, manifest.json, UPDATE_LOG.md   pipeline output
tests/test_pipeline.py    pipeline checks against recorded live responses (tests/fixtures/pipeline)
.github/workflows/data-pipeline.yml   runs the pipeline on GitHub; no schedule yet
```

## Build

```
npm ci
python3 build/dist.py              # writes out/
python3 tests/smoke.py             # needs: pip install playwright (and its Chromium)
python3 tests/test_learning_foundations.py   # quiz exits, old saves, delayed recall, focus, phone controls
python3 tests/test_journeys.py      # full journey, map input, notes, resuming, hints, later review, offline
python3 tests/test_today.py         # Today's question and The Phone in Your Hand, on desktop, phone and offline
python3 tests/test_finds.py         # things to find, spin and land, and the AI race
python3 tests/test_time.py          # the time slider, 1500, 1945 and 1960, and the maps loading from their own file
python3 tests/test_threads.py       # the four threads, followed with real taps, and every way into and out of them
python3 tests/test_sea.py           # What if this route closed: all five gates, the ships, and every way in
python3 tests/test_links.py         # stories in search, on country pages and beside lessons
python3 tests/test_play.py          # the game room, Drop the pin, Which came first? and The borehole
python3 tests/test_atlas_pipeline.py   # the atlas with pipeline figures, fallbacks, stale data, offline
python3 build/verify.py            # optional: proves the build and data are reproducible
```

`build/verify.py` and the data scripts also need a clone of Natural Earth vector data
(github.com/nvkelso/natural-earth-vector). They look for it next to the repo, or set `NE_GEOJSON`
to its `geojson` folder.

## Publishing

Stage 3 adds `tests/test_explorers.py`, `tests/test_offline_updates.py` and
`tests/test_site_version.py` to the release gate. Offline tests exercise real
service-worker installation, waiting updates, failed downloads and preserved saves.
`build/site_version.py` versions the complete offline bundle, including worker logic
and installation assets. The offline ZIP includes all the hosting files.

Progress now lives in `mma.explorers.v1`; `mma.v1` is retained as a migration archive.
See [combined release notes and family pilot](docs/STAGE-3.md).

The release gate also runs `tests/test_learning_foundations.py`, so quiz-exit, progress migration,
delayed-recall, saving, modal-focus and small-phone regressions stop publication.

Automatic, from `.github/workflows/atlas.yml` (see pipeline/README.md): a push to `main` that changes the
app, a weekly data check, a manual run, or an approval comment. Each run builds, runs the site tests and
only then publishes by pushing the site files to the `gh-pages` branch, which GitHub Pages
serves (Settings → Pages → Deploy from a branch → `gh-pages`, folder `/ (root)`). Every published
version stays in that branch's history, so any earlier version can be restored. `python3 -m pipeline.release` does the
same locally: build, test, refresh `index.html` and the offline cache name in `sw.js`, assemble `_site/`.

## Where each data file comes from

| File | Source | Rebuilt by | Reproducible from the repo? |
|---|---|---|---|
| world.json | Natural Earth 1:50m via world-atlas 2.0.2 | build_data.py | Yes |
| facts.json | world-countries 5.1.0 + Natural Earth admin-0 attributes | build_data.py | Yes, with the Natural Earth clone |
| physical.json | Natural Earth rivers, lakes, regions, marine areas, peaks, time zones, bathymetry | build_data.py | Yes, from data/intermediate (see below) |
| cities.json | Natural Earth populated places | build_data.py | Yes, with the Natural Earth clone |
| nigeria.json | Natural Earth admin-1 states and rivers | build_data.py | Yes, from data/intermediate |
| hist.json | historical-basemaps (André Ourednik, GPL-3.0) | build_data.py | Yes, from data/intermediate |
| econ.json | world-countries currencies + Natural Earth economy class + 6 hand corrections | build_econ.py | Yes, with the Natural Earth clone |
| wpp.json | UN World Population Prospects 2024, compact indicators workbook | build_wpp.py | Yes, given the 26 MB workbook (not stored here) |
| data/atlas/pipeline.json | IMF DataMapper and World Bank APIs, via pipeline/run.py | the pipeline | Yes, from data/normal (no network): embedded as d-pipeline; build with --no-pipeline to leave it out |
| now.json (mpis) | Nigeria MPI 2022 report, Appendix D: state deprivations, out-of-school children, confidence intervals, zones, rural/urban | extract_mpi_states.py, then assemble_now.py | From data/extracted/mpi_states.json; re-extracting needs the report's text (`pdftotext -layout`) |
| now.json | IMF WEO Oct 2026 annex tables; Energy Institute 2026; UN migrant stock 2024; ND-GAIN 2026; Nigeria MPI 2022 | assemble_now.py | From data/extracted only (see below) |

## Known gaps

- **The mapshaper commands** that simplified the Natural Earth and historical layers into
  `data/intermediate/` were run by hand and not recorded. The simplified files are kept,
  so the build is reproducible, but they can't be regenerated from the originals yet.
- **The figures in data/extracted/** were read from PDF and spreadsheet reports by one-off scripts
  that were not saved. The values are kept and traceable to their reports, but re-extracting
  them needs new scripts. Phase 1 replaces the IMF part with an API fetch.
- **Some figures are typed into src/index.html** rather than kept in data files: the conflict list,
  critical minerals, Nigeria's CPI, exchange rate, rebased GDP and monetary poverty figures,
  the country profiles, lessons and quiz questions. They are versioned with the code but
  not separated from it.
- **Eight early test scripts** (tests/legacy: t1, t2, t4 to t9) click a top tab bar that was replaced
  in the v9 redesign. They stop at the same point on the build from before the move, so this is not
  new breakage. `tests/smoke.py` covers the same ground with the current controls.
