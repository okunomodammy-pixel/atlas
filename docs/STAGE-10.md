# Stage 10: games worth playing

Code in `src/play.js`, styles in `src/play.css`, content in `src/data/play.json`, tests in `tests/test_play.py`.

The old room was mostly "pick A, B, C or D" and used none of the atlas stories. Five new games now lead it, under the three the owner plays most (flags, capitals, Nigerian states):

- **Drop the pin.** Five true clues a day, the same five for everyone, taken from atlas stories. Tap the globe; the closer the pin, the higher the score. Six days use all 30 clues once. Each answer opens its story.
- **Which came first?** Put moments in order until three mistakes. The surprise is what turns out to be neighbours in time.
- **The borehole.** Five homes share a tank. Four neighbours have hidden habits, shuffled every game. Being kind without looking usually fails; noticing and talking usually works. Street 2 adds a dry spell, and street 3 takes away the public list, because one trick should not win every game. The rules (`boreNew`, `boreWants`, `boreFavour`, `boreDay`) are separate from the drawing, and the test plays hundreds of games to hold the balance.
- **Mystery country.** An outline, six guesses, one country a day. Each miss gives a distance, a direction and another line from that country's profile, with its name and capital hidden.
- **More or less?** Two countries, one question, one mistake ends it. The figures are the atlas's own; pairs too close to call are never asked, and they get closer as the run grows.

Every older game is still there. "Your usuals" brings back the ones a person plays, and the rest fold under one heading. `saved.plays` counts openings on this device only.

To add a clue: `{ref, a, b}` in `pins`, where `ref` is a story address. Never name the place. Keep the number a multiple of five. To add a moment: `{y, t, c, w}` with either `ref` or `src`, and no year in the text.

Fixed here after a phone screenshot: the neighbour challenge selected the country it asked about, which lit up its neighbours (the answer) and then painted over the green result. Text boxes are now 16px on touch screens, because iPhones zoom the page into smaller ones and stay there.

## Forwarded many times

`src/forward.js`, `src/forward.css`, the `fwd` part of `src/data/play.json`, and `tests/test_forward.py`.

One family group, three evenings of five messages. Checking costs battery, and there isn't enough for everything. Then you choose how to answer: pass it on, say it's wrong in front of everyone, message the sender alone, or ask people to wait. How much the family listens to you decides how far you can hold a rumour back.

- Some messages are true, and one true message looks fake. Rejecting everything must never win; the test plays that way 200 times to make sure.
- Clues in pictures can be tapped for free, and the same clue is always available as an ordinary check.
- Everything is invented: no real party, person, place or platform inside the messages.
- To add a message: `{who, k, r, trick, t, c, end}`; `k` is `true`, `false`, `old` or `open`, `r` is how many people it could reach, and each check is `[label, finding, settles it, spot?]`.

**The phone.** Forwarded Many Times is played on one full-screen chat (`chatOpen`, `chatAdd`, `chatWait`, `chatTray` in `src/forward.js`), so other chat games can use it. The header stays put, the log scrolls by itself, and the choices sit in a tray where the keyboard would be. People type before they answer. Tapping the chat hurries them up, and with reduced motion nobody waits. The score is worked out when you tap, never when the animation ends. The family are stickers in `src/portraits`, and the forwarded photos are AI pictures in `src/photos`, which the last page says.
