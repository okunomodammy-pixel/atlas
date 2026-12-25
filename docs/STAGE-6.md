# Stage 6: travel in time

A slider on the globe runs from AD 200 to today. Content is in `src/data/time.json`, code in `src/time.js`, styles in `src/time.css`, tests in `tests/test_time.py`.

- Eleven stops: the ten history maps we have, and today. **1500**, **1945** and **1960** are finished, with eight drawings each and one question. The others show the map and a short summary.
- To finish another year, add it to `years` in `time.json` (`x`, `q`, `places`) and add its drawings to `FIND_ART` in `time.js`. Nothing else needs to change.
- Each place answers three things: what was happening, who had the power, what it left behind. The last one links to now, so recheck it yearly.
- `names` corrects the source's names for a year without changing its shapes. `africa` says who was independent in 1960. The History lesson uses the same corrected names.
- `un` colours 1945 by who signed the UN Charter (`m`), who was ruled from somewhere else (`c`: ruler and year of independence, 0 if still linked) and who was not in the UN yet (`o`). Every named area must be in exactly one group.
- 1945 numbers that historians dispute (Lagos strikers, deaths at Sétif) are given as a range. Recheck the count of Hiroshima and Nagasaki survivors every July.
- Broad source labels such as "Bantu peoples" are drawn plain and explained when tapped. Unnamed areas say that people lived there too.
- Addresses: `#time`, `#time/1960`, `#time/1960/rome`. Saved per explorer in `saved.times` and `saved.timeq`.
- Still to come: maps for 800 and the 1300s, which the atlas does not have yet.

## Packaging
- The published page no longer contains the history maps. They are in `history.json`, loaded when first needed and saved for offline use by `sw.js`. The first page is about 3.1 MB instead of 4 MB.
- `out/standalone/Mental-Map-Atlas.html` still has everything in one file.
- The 4 MB limit is gone. The rule now is that the globe opens first, and big things load when they are needed.
