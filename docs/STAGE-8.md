# Stage 8: what if this route closed?

One simulation. You shut a narrow sea, watch the ships change course, and follow the effect home to Lagos. Content is in `src/data/sea.json`, code in `src/sea.js`, styles in `src/sea.css`, tests in `tests/test_sea.py`.

- Five gates: Hormuz, Suez, Malacca, the Turkish Straits and Panama. Each teaches something different: no way round; a price that moves although your route didn't; a short detour; one door for wheat; and a gate the weather can close.
- Each gate has three steps: open, closed (where the ships go, then a guess about Lagos), and what reaches Lagos. It ends with what really happened, what it helps explain, and a question to argue about. There is no score.
- **The arrows for Lagos are our own reading and the page says so.** Real figures appear only where something like it really happened, with the date.
- Sea lanes come from the `searoute` package (Apache-2.0, adapting Eurostat's SeaRoute), simplified to about 20 points each. Extra days assume 14 knots. Purple dotted lines go over land: two pipelines and one railway, drawn roughly.
- There is no new menu. It is on the home screen, at the end of the Narrow places thread, under the stories in `links`, and on the pages of the countries in `near`.
- Addresses: `#sea`, `#sea/hormuz`, `#sea/hormuz/closed`, `#sea/hormuz/lagos`. The gates you have tried are kept in `saved.sea`.
- **Hormuz, the Red Sea and Panama are moving stories.** Check their `real` text and the "Checked on" date whenever the news changes.
