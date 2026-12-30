# Stage 11: the older games get their pictures

Most of the older quizzes opened on an empty dark screen, and three of them ran off the right edge of a phone.
Every question now opens on a picture, and every game has its own colour and icon.

- The picture shows only what the question already says. `tests/test_gameart.py` checks that it never names the answer.
- Bigger or smaller draws both countries the same size before the answer, and to the same scale after it.
- A round ends with a stamp, then a list of what was missed.
- Find it, Nigeria's states and the neighbour challenge share one heading and explain mistakes in the panel.
- After the states game the rest of the world is no longer left faded.

Files: `src/gameart.js`, `src/gameart.css`, with small changes in `src/rounds.js`, `src/summit.js`, `src/trails.js` and `src/index.html`.
`test_rounds` and `test_trails` pass again. They are still outside the publishing check.

## The pictures on the map

A story's picture used to sit on top of its place and hide it. Now a small dot marks the place and a smaller picture stands beside it.
When the map stops moving, each picture picks the side that hides least: names first, then other pictures and lines, then land.
A name with a dot on it moves just above or below. The code is `drawFinds` and `findSettle` in `src/finds.js`; `tests/test_finds.py` checks it in every view.

## The family, as people who know things

`src/kin.js`. The country page used to offer the family's neighbour distances. Now each relative knows one side of every country and asks about it:
Aunty Sade follows the money, Teni follows the people, Uncle Bayo guesses the size (always wrongly), Mei looks ahead to 2050.
One tap answers on the globe, then points to another country. Everything is worked out from records the atlas already has; nothing is typed twice.
Trade buyers are left out for very small countries and The Gambia, where the archive's figures are unreliable. Countries at war get no jokes about leaving.
Teni's errands (coffee from Kigali, tomatoes to Accra) moved to `#trip/RWA`; `#guide/SDN/Bayo` opens one answer. `tests/test_kin.py` reads every answer for all 195 countries.
Dark phones: the edition colours now follow the phone's own setting as well as the in-app button.

## Tear-open packs

`src/packs.js`. A thread with `"pack": true` in `src/data/threads.json` arrives as a sealed sachet on the globe. Drag along the top (either way) and it tears where your finger is,
stays torn if you stop, and then deals its cards onto their real places. The stops are the thread's own; the pack only changes how you meet them. The last card is the thread's question.
`saved.packs` remembers what has been opened. Pressing the sachet, the keyboard and the plain button all open it, and people who prefer less movement go straight to the first card. The first is "Taken, and coming home".
All four threads are packs. In `threads.json` a thread's `pack` has its sachet (`foil`, `face`), its last card (`last`) and the two things it asks of every card (`ask`);
each stop has a `sticker` (name, card colour, and sometimes a second sticker that joins it on the big card) and a `tell`, two short answers taken from the stop's own story.
The stickers are in `src/stickers`: made by the atlas's owner with an image tool, cut out from a green sheet, one object each with a white edge. `build/dist.py` puts the ones in use into the page.

`src/portraits` has the family and the six explorer pictures, made the same way. An explorer's saved record still holds one of the six old symbols, and `EXPLORER_FACES` turns it into a picture, so old backups open.
The sticker book in the passport is worked out from `saved.threads` (`far` is the furthest card reached). `pack.chat` in `threads.json` holds the two family lines on each last card: opinions, not facts, and they leave the question open.

The discoveries and the stories in 1500, 1945 and 1960 use the same stickers: `art` is `st-` and the file's name, and `STICKER_BG` in `finds.js` has its colour. Each found story joins the sticker book.
The app icon is made from `src/app-icon.webp` by `build/icons.py`, and `src/logo.webp` is the globe from the same picture for the top bar. Some AI race places and sea gates use stickers too; the rest wait for pictures.

Stickers have no coloured box or circle behind them. The white edge of the cut-out is enough on the map, the dark cards and the lists. On the map a dot in the story's colour marks the place, and turns teal once a thing to find has been found.
