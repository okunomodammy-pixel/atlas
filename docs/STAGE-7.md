# Stage 7: threads

A thread is one big question pulled through stories the atlas already has. Content is in `src/data/threads.json`, code in `src/threads.js`, styles in `src/threads.css`, tests in `tests/test_threads.py`.

- **Journeys explore a subject. Threads explain a relationship** across places, centuries and disciplines.
- A thread owns only its question and the links between its stops. Each stop points at a story by its address (`ref`), such as `time/1500/venice`, `find/suez`, `ai/lagos`, `today/petrol` or `journey/phone-in-hand/kolwezi`. The place, drawing and sources come from that story, so a correction there reaches the thread. `say` is a short retelling, so check it whenever the story changes.
- Every link has `next` (why one stop leads to another) and `diff` (how the two are *not* the same).
- A thread ends with what it helps explain, one question to argue about, and a way to send it to someone. There is no score.
- There is no new menu. A thread is found on the home screen, at the foot of any story it runs through, and on the page of any country it passes. The place is kept in `saved.threads` and `saved.threadNow`.
- Addresses: `#thread/all`, `#thread/ground`, `#thread/ground/3`, `#thread/ground/end`.
- Rule for everything new: don't just say what happened. Say what it helps explain.

Next: 1945, then one simulation of a closed sea route.
