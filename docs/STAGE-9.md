# Stage 9: joining things up

Nothing new to learn, only ways between what is already here. Code in `src/links.js`, styles in `src/links.css`, tests in `tests/test_links.py`.

- **One index of every story** (`stories()`), built from the existing data when it is first needed. A new find, year, question, thread or sea gate joins it without extra work.
- **Search** finds stories and lessons as well as places. A place still comes first. Words inside a story count too, so "Nkrumah" finds Manchester, 1945.
- **Country pages** have "Stories from here": three of different kinds, the rest folded away, with any thread or sea gate beside them.
- **Lessons** end with "See it in a story", and those stories link back to the lesson. The pairs are in `LESSON_STORIES`, chosen by hand. Add a pair whenever a new story explains a lesson well.
- **The Chokepoints lesson** can close the five gates (`CHOKE_GATES`).
- Rule for everything new: before publishing, say which country page, lesson and older story it joins.
