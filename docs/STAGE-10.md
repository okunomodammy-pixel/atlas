# Stage 10: games worth playing

Code in `src/play.js`, styles in `src/play.css`, content in `src/data/play.json`, tests in `tests/test_play.py`.

The old room was mostly "pick A, B, C or D" and used none of the atlas stories. Three games now lead it:

- **Drop the pin.** Five true clues a day, the same five for everyone, taken from atlas stories. Tap the globe; the closer the pin, the higher the score. Six days use all 30 clues once. Each answer opens its story.
- **Which came first?** Put moments in order until three mistakes. The surprise is what turns out to be neighbours in time.
- **The borehole.** Five homes share a tank. Four neighbours have hidden habits, shuffled every game. Being kind without looking usually fails; noticing and talking usually works. Street 2 adds a dry spell, and street 3 takes away the public list, because one trick should not win every game. The rules (`boreNew`, `boreWants`, `boreFavour`, `boreDay`) are separate from the drawing, and the test plays hundreds of games to hold the balance.

Every older game is still there. "Your usuals" brings back the ones a person plays, and the rest fold under one heading. `saved.plays` counts openings on this device only.

To add a clue: `{ref, a, b}` in `pins`, where `ref` is a story address. Never name the place. Keep the number a multiple of five. To add a moment: `{y, t, c, w}` with either `ref` or `src`, and no year in the text.
