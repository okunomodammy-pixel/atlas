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
