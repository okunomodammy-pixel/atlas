# Stage 12: the family chat

One place for every conversation with the family. Forwarded Many Times sits inside it.

- `src/data/chats.json` holds the words, `src/chats.js` plays them, `src/chats.css` dresses them. The phone itself is still `chatOpen`, `chatAdd`, `chatWait` and `chatTray` in `src/forward.js`.
- **You take part.** You reply, guess a number, butt in on one message, answer a private message or ignore it, and drop a pin. What you do changes who trusts whom, and there are three endings.
- **Every explorer talks differently.** Replies are marked `care`, `count` or `link`. The explorer's animal gives a starting lean and what they say moves it (`talkWay`). It chooses the replies on offer, always with one that doesn't come naturally, and who messages them in private. It is about how people talk, never what they believe.
- **The facts don't bend.** Every road passes the same facts, and the test plays more than 200 chats to prove it.
- **What's kept:** the ending, your first line, and a small tally of how you talk. The inbox says so, and has a button to forget it. An unfinished chat keeps its answers so it can carry on where it stopped.
- Steps: `{w, t, s?, if?}` is a message, `s` names a source. Others are `ask`, `guess`, `state`, `cut`/`uncut`, `ping`, `dm`, `left`, `road`, `finish`. If you change a script, raise its `v`, so half-finished chats start again.
- A chat marked `private` saves nothing at all, shows that it doesn’t, and never says what is true about the person being talked about. The owner has approved Zainab’s story being public. New sensitive stories need the same yes first.

**How they talk.** Short messages in bursts, the way people text. Teasing sits next to the serious part, but not on top of it: `mood: "low"` slows everything down and nobody jokes until `mood: "easy"`. `hes` is somebody starting to type and stopping. `land` explains one idea as a picture, a sum or a story for as long as the reader wants another. Every reply has to be answered with something worth knowing. Each chat ends with what is true whoever you agree with (`facts`), what people can still argue about (`still`), and a question.

**Rereading.** The chat never moves somebody who has scrolled up; a "New messages" button brings them back. Holding a message leaves a heart. The ending waits behind "How it ended", so it can't cover the last thing somebody said.

**The game room.** Every game is on the page once (`PLAY_ROWS` in `src/play.js`). The two that are played most, beyond the first three, move up beside them.

**Your own words.** Tapping stays the main way to talk. Now and then somebody asks a real question with no right answer (`say` in `chats.json`), and the last page's question can be answered too. Nothing in the story depends on it, and the replies never pretend to have understood. Answers are kept in `saved.told` on the phone, listed under the chats, and go nowhere unless the reader shares them. Zainab's chat never asks. Holding a message offers reactions; nobody is offered 😂 while the mood is low.
