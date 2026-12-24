# Stage 4: Today's question and The Phone in Your Hand

The aim is to help a young person make sense of the modern world, not only locate it.

## Today's question

- `src/data/today.json` holds 14 questions. The date picks one, so everybody sees the same question on the same day.
- Order: guess, map, evidence, a second thought, something to discuss, then an explanation in the reader's own words.
- Five lenses: how do we know, why do I believe it, why do groups do this, who has the power, what is fair.
- Two questions are judgements with no right answer. Each view is met with its strongest point and a hard question.
- A question becomes fresh again after a week. The earlier answer appears beside the new one.
- Saved per explorer in `saved.today[id]` as `{g, d, n, p}`: guess, day, note and the previous `{g, d}`. Nothing leaves the device.
- Addresses: `#today`, `#today/<id>` and `#today/all`.

To add a question, append it to the file. Never reuse an ID. Adding one changes which question falls on which date.

## Journeys

`src/journeys.js` now serves any number of journeys. `src/data/journeys.json` is still Meet Nigeria again and
`src/data/phone.json` is The Phone in Your Hand. `saved.activeJourney` remembers the open one; each keeps its own
progress, notes and reviews. A journey with a `view` uses the world map; one without uses the Nigeria map.

## Facts to recheck

Each question and stop lists its sources, checked on 24 December 2026. These will age first: cobalt share (USGS, yearly),
Ireland's data centre share (CSO, yearly), Nigeria's fuel imports, the next Nigerian census, and the Nile dam talks.
