# Mental Map Atlas

An interactive world atlas: spin the globe, **travel in time**, pull a **thread** through stories from different places and centuries, find what is hidden on it, answer **Today's question**, explore **the AI race**, take a five-stop journey (**Meet Nigeria again** or **The Phone in Your Hand**), explore every country, follow eleven geography lessons, and test yourself with map games.

**Live:** https://okunomodammy-pixel.github.io/atlas/

`index.html` is the whole app (data and libraries included), so it also works offline when opened directly. On a phone, use "Add to Home Screen" to install it like an app.

Journeys include short illustrated field notes, map challenges, hints, a personal journal and later review. Notes and progress stay in your browser; no account or paid map service is needed.

Map data: Natural Earth (public domain). Historical boundaries: historical-basemaps (GPL-3.0).

Development direction and agreed resource budgets: [improvement plan](docs/PLAN.md).

**Border trails** is available from Explore and Play in a fresh build. Cross shared land borders, compare your path with the shortest one, then retrace your own steps on an unlabelled map. Each explorer keeps their best crossing counts. The eight puzzles use the embedded country records and map shapes, including only reciprocal borders between mapped UN members in the same region.

After building with `python build/dist.py`, run `python tests/test_trails.py` with Playwright Chromium installed to check offline play on phone and desktop.

The eleven ten-question games open in a dedicated full-screen view. The score shows correct answers so far. Using a clue makes that round practice. Retrying missed questions shuffles their options and leaves the original personal best unchanged. Run `python tests/test_rounds.py` after the build to check the mobile layout, clues, score isolation and exit behaviour.

**Mummy Is Not in This Group** is a fictional group chat in nine clips. Start from the welcome screen or Explore. Profiles link to individual scenes. Replies are private to the active local explorer and are included in explorer backups. The maps use embedded geography and the chair illustration uses the UN WPP 2024 medium projection for China. The story has no audio or network dependency. Run `python tests/test_film.py` to exercise both replies, the ending, reload, profile shortcuts and separate explorers.
