# Stage 13: who's awake right now

The globe at this minute, in its real light. The front globe quietly shades the half of the world where it is night and lights the big cities that are up. A sun or moon icon beside the zoom buttons opens the full view, as do a row in the field notes, the time zones lesson and search (`#awake`).

- **Worked out, not looked up.** The sun's position, sunrise, sunset, every clock and the New Year countdown are calculated on the device (`src/awake.js`). No connection is needed and nothing expires. Clocks use the browser's own time zone rules, so summer time stays right.
- **Dots are cities.** Gold: people there are probably up (6 am to 11 pm). Blue: probably asleep. Only places in the dark are lit. It is a guess from the clock, so the words always say "probably".
- **Your people.** Name, city and one of our faces, twelve at most, kept in `saved.people` on the device and in the reader's own backup file. Checked in `cleanExplorerData`.
- **Small moments.** `src/data/awake.json`, `lines`: each has hours, a source, and optional flags. `w` is working days only, and never between 24 December and 4 January. `ny` is only the last night of the year. `dark` is only while the sun really stays down. Everywhere else says what the sun is doing.
- **The last night of the year** switches itself on when the first place reaches the new year and off when the last has.

## Sources

Cities: Natural Earth 1:10m populated places (public domain). Their time zones: `@photostructure/tz-lookup` 11.8.0 (CC0) with the IANA `zone.tab` list, so a border town follows its own country. China is shown on its one official time. The source of each line is linked beside it; they were checked on 31 December 2026.
