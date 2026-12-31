/* Three games that belong to this atlas. They use its stories, its globe and its questions, and each one ends by leading back into them. */
Object.assign(FIND_ART, {
  pinhead: ["#0d6070", '<path fill="#7cc3c9" d="M-20 9Q-8 3 2 9T20 7V20H-20Z"/><g class="m"><path fill="#dc5841" d="M0 13Q-11-1-9-7-7-15 0-15T9-7Q11-1 0 13Z"/><circle cy="-6" r="4" fill="#fff6e2"/></g>'],
  order: ["#7D5BA6", '<path stroke="#fff6e2" stroke-width="2" stroke-dasharray="1 4" stroke-linecap="round" d="M-17 12H17"/><g class="m"><rect x="-15" y="-9" width="12" height="16" rx="2" fill="#ffd081" transform="rotate(-8-9-1)"/><rect x="3" y="-9" width="12" height="16" rx="2" fill="#fff6e2" transform="rotate(8 9-1)"/><path d="M-3-12H6M2-16l4 4-4 4" stroke="#ffd081" stroke-width="2" fill="none"/></g>'],
  mystery: ["#7a2f3a", '<path fill="#ffd081" d="M-11-9Q-4-16 4-13L11-8 9 1 13 8 3 13-6 10-13 3Z"/><g class="m"><path d="M-3.5-4Q-3-8 1-8T5-4.5Q5-2 1.5-.5V2" stroke="#7a2f3a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="1.5" cy="7" r="2" fill="#7a2f3a"/></g>'],
  scales: ["#1f5a3d", '<g class="m"><path stroke="#fff6e2" stroke-width="2.5" fill="none" d="M0-13V13M-7 13H7M-12-5L12-10"/><path fill="#ffd081" d="M-18 3h12q0 6-6 6t-6-6zM6-2h12q0 6-6 6T6-2z"/><path stroke="#fff6e2" d="M-12-5L-17 3M-12-5L-7 3M12-10L7-2M12-10L17-2"/></g>'],
  flagart: ["#fff6e2", '<path stroke="#16232a" stroke-width="2" d="M-11-14V15"/><path fill="#2a7d50" d="M-10-13H-3V4H-10ZM6-13H13V4H6Z"/><path fill="#fff" d="M-3-13H6V4H-3Z"/><path fill="none" stroke="#c9d3d2" d="M-10-13H13V4H-10Z"/>'],
  capart: ["#7cc3c9", '<path fill="#e9c98f" d="M-20 10H20V20H-20Z"/><path fill="#fff6e2" d="M-13-2H13V10H-13Z"/><path fill="#dc5841" d="M-16-2L0-13 16-2Z"/><path stroke="#0d6070" stroke-width="2.5" d="M-8 0V10M-3 0V10M3 0V10M8 0V10"/>'],
  ngart: ["#1d8a99", '<path fill="#ffd081" stroke="#16232a" stroke-width="1" d="M-14-9Q-8-14-1-11T13-11L14-4 7 5 3 11-2 13-6 8-13 8-14 0Z"/><path stroke="#16232a" stroke-width="1" fill="none" d="M-14-1L-2 0 2-11M-2 0L-3 13M-2 0L10 0"/>'],
  bucket: ["#8a5b3c", '<path fill="#6d442b" d="M-20 10H20V20H-20Z"/><g class="m"><path fill="none" stroke="#fff6e2" stroke-width="2" d="M-9-3Q0-19 9-3"/><path fill="#c9d3d2" d="M-10-4H10L7 14H-7Z"/><path fill="#7cc3c9" d="M-10-4H10L9.5 0H-9.5Z"/></g>']
});
const PLAYS = {
  pin: {n: "Drop the pin", art: "pinhead", line: "A strange true clue. Where on Earth did it happen?", feel: "Five places a day · 3 minutes"},
  first: {n: "Which came first?", art: "order", line: "The naira or the first Moon walk? Build a line through time.", feel: "Three mistakes and you’re out"},
  borehole: {n: "The borehole", art: "bucket", line: "One tank, five homes, and somebody is taking too much.", feel: "Three streets · each breaks your last trick"},
  mystery: {n: "Mystery country", art: "mystery", line: "Six guesses. Every miss tells you how far, and which way.", feel: "A new one every day"},
  more: {n: "More or less?", art: "scales", line: "Who’s older, richer, or has more people abroad?", feel: "One mistake ends it"}
};
const playMix = (list, seed) => { let a = seed >>> 0; const r = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; const o = list.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const playBest = (key, v) => { const old = saved.best[key] || 0; saved.best[key] = Math.max(old, v); store.set(saved); return v > old && old > 0; };
const playSend = async (title, text, h) => { const url = shareURL(h);
  try { if (navigator.share) { await navigator.share({title, text, url}); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text + "\n" + url); toast("Copied. Paste it into a chat."); } catch (e) { toast(url, 6000); } };
const playCount = key => { saved.plays = {...saved.plays, [key]: (saved.plays?.[key] || 0) + 1}; store.set(saved); };
function playStart(id) {
  if (!D.play || !PLAYS[id]) return setMode("quiz");
  setMode("quiz", true); setHash("play/" + id); playCount("play:" + id);
  ({pin: pinStart, first: firstStart, borehole: boreHome, mystery: mystStart, more: moreStart, forwarded: fwdHome})[id]();
}
const playTop = (id, right = "") => `<div class="play-top"><button class="back" data-mode-go="quiz">← Games</button><span>${right}</span></div>`;
ACT.play = el => playStart(el.dataset.p);
ACT.playShare = () => S.quiz?.share && playSend(...S.quiz.share);

/* ---------- Drop the pin ---------- */
const pinDay = () => { const all = D.play.pins, n = Math.floor(all.length / 5), d = DAY(); return playMix(all, Math.floor(d / n) + 11).slice(d % n * 5, d % n * 5 + 5); };
const pinPoint = q => { const s = storyBy(q.ref); return s.c || labelPoint(featByKey.get(byC3.get(s.c3[0]))); };
/* A country-sized answer is right anywhere inside that country. */
const pinOff = (q, c) => { const s = storyBy(q.ref); return !s.c && d3.geoContains(featByKey.get(byC3.get(s.c3[0])), c) ? 0 : km(c, pinPoint(q)); };
const pinScore = (off, clue) => Math.max(0, Math.round(100 * Math.exp(-Math.max(0, off - 250) / 2200)) - (clue ? 20 : 0));
const pinSquare = n => n >= 80 ? "🟩" : n >= 45 ? "🟨" : "⬜";
let pinTap = null;
svg.node().addEventListener("click", e => { if (S.quiz?.pin) pinTap = invertPointer(e); }, true);
function pinStart(more = false) {
  const done = !more && saved.pinDay?.d === DAY() ? saved.pinDay.s : null, qs = more ? shuffle(D.play.pins.filter(q => !pinDay().includes(q))).slice(0, 5) : pinDay();
  stopQuiz(); let i = 0, clue = false, at = null, shown = false; const got = done ? done.slice() : [];
  const drop = () => { if (shown || !pinTap) return; at = pinTap; setPins([{c: at}]); const b = $("#pin-lock"); b.disabled = false; b.textContent = "Lock it in"; $("#pin-say").textContent = "Pin dropped. Tap somewhere else to move it."; };
  S.quiz = {pin: true, onClick: drop, onSea: drop, fit() { shown ? flyTo({type: "MultiPoint", coordinates: [at, pinPoint(qs[i])]}, {maxk: 3}) : resetView(); }, stop() { svg.classed("picking", false); setPins([]); setRoutes([]); banner(null); }};
  const track = () => `<div class="pin-track" aria-label="Round ${Math.min(i + 1, 5)} of 5">${qs.map((_, j) => `<i class="${j < got.length ? got[j] >= 80 ? "good" : got[j] >= 45 ? "near" : "far" : j === i ? "now" : ""}">${j < got.length ? got[j] : ""}</i>`).join("")}</div>`;
  const ask = () => {
    const q = qs[i]; clue = false; at = null; shown = false; pinTap = null; svg.classed("picking", true); setPins([]); setRoutes([]); resetView();
    setPanel(`<div class="play-page">${playTop("pin", more ? "Extra round" : "Today’s five")}${track()}
      <p class="play-clue">${esc(q.a)}</p><p class="play-clue two" id="pin-two" hidden>${esc(q.b)}</p>
      <div class="btnrow pin-do"><button class="btn primary" id="pin-lock" disabled>Tap the globe where it happened</button><button class="btn" id="pin-clue">Second clue (−20)</button></div><p id="pin-say" class="sr" role="status"></p>
      <details class="play-alt"><summary>Choose a country from a list instead</summary><select id="pin-list" aria-label="Country"><option value="">Choose…</option>${[...featByKey.keys()].filter(k => byKey.get(k)?.un).sort((a, b) => nameOf(a).localeCompare(nameOf(b))).map(k => `<option value="${k}">${esc(nameOf(k))}</option>`).join("")}</select></details></div>`);
    $("#pin-lock").onclick = lock; $("#pin-clue").onclick = e => { clue = true; e.currentTarget.hidden = true; $("#pin-two").hidden = false; $("#pin-two").scrollIntoView({block: "nearest"}); };
    $("#pin-list").onchange = e => { if (!e.target.value) return; pinTap = labelPoint(featByKey.get(e.target.value)); drop(); flyToPoint(at, 1.6); };
  };
  const lock = () => {
    const q = qs[i], s = storyBy(q.ref), to = pinPoint(q), off = pinOff(q, at), n = pinScore(off, clue); shown = true; got.push(n); svg.classed("picking", false);
    setPins([{c: at, t: "You"}, {c: to, t: s.c ? s.where.split(",")[0] : nameOf(byC3.get(s.c3[0]))}]); setRoutes([{geo: {type: "LineString", coordinates: [at, to]}}]); S.quiz.fit();
    const from = Math.round(off), near = off <= 250;
    setPanel(`<div class="play-page">${playTop("pin", more ? "Extra round" : "Today’s five")}${track()}
      <h2 role="status">${near ? "You found it!" : off < 1500 ? "So close." : off < 4500 ? "Right part of the world?" : "The world is big, isn’t it?"}</h2>
      <p><b>${esc(s.c ? s.where : nameOf(byC3.get(s.c3[0])))}</b>${near ? "." : `. You were ${fmt(from)} km away${off > 1000 ? `, about ${(off / 530).toFixed(0)} trips from Lagos to Abuja` : ""}.`} <b>${n} points.</b></p>
      <h4>The story behind it</h4><ul class="today-list">${storyRow(s)}</ul>
      <div class="btnrow"><button class="btn primary" id="pin-next">${i < 4 ? "Next place" : "See my score"}</button></div></div>`);
    if (!more && got.length === 5) { saved.pinDay = {d: DAY(), s: got.slice()}; store.set(saved); }
    $("#pin-next").onclick = () => { i++; i < 5 ? ask() : end(); };
  };
  const end = () => {
    const sum = got.reduce((a, b) => a + b, 0), record = playBest("play:pin", sum); i = 5; shown = false;
    svg.classed("picking", false); setRoutes([]); setPins(qs.map(q => ({c: pinPoint(q)}))); resetView();
    S.quiz.share = ["Drop the pin", `Drop the pin, ${todayDate(DAY())}\n${got.map(pinSquare).join("")} ${sum}/500\nCan you beat me?`, "play/pin"];
    setPanel(`<div class="play-page">${playTop("pin")}${track()}<h2>${sum} out of 500</h2>
      <p>${record ? "Your best yet! " : ""}${sum >= 400 ? "You carry a globe in your head." : sum >= 250 ? "You know your way round. Which part of the world is still foggy?" : "Every one of these places now has a story in your head, and that’s how a map sticks."}</p>
      <div class="btnrow">${more ? "" : `<button class="btn primary" data-act="playShare">Challenge someone</button>`}<button class="btn${more ? " primary" : ""}" id="pin-more">Play five more</button></div>
      ${more ? "" : `<p class="src">Everyone gets the same five today. New places tomorrow.</p>`}
      <h4>Read the stories</h4><ul class="today-list">${qs.map(q => storyRow(storyBy(q.ref))).join("")}</ul></div>`);
    $("#pin-more").onclick = () => pinStart(true);
  };
  got.length === 5 ? end() : ask();
}

/* ---------- Which came first? ---------- */
function firstStart() {
  stopQuiz(); const deck = shuffle(D.play.first), line = [deck.pop()], wrong = []; let card = deck.pop(), right = 0, note = "";
  S.quiz = {fit() { S.quiz.c ? flyToPoint(S.quiz.c, 1.8) : resetView(); }, stop() { setPins([]); }, share: null};
  const look = d => { S.quiz.c = d.c; setPins([{c: d.c}]); S.quiz.fit(); };
  const row = (d, cls = "") => `<li class="first-card ${cls}"><b>${d.y}</b><span>${esc(d.t)}</span></li>`;
  const slot = i => `<li class="first-slot"><button data-slot="${i}">${i === 0 ? `Before ${line[0].y}` : i === line.length ? `After ${line.at(-1).y}` : `Between ${line[i - 1].y} and ${line[i].y}`}</button></li>`;
  const draw = (fresh = null) => {
    const over = wrong.length >= 3 || !card;
    if (over) return end();
    setPanel(`<div class="play-page">${playTop("first", `${right} right <i class="first-lives" role="img" aria-label="${3 - wrong.length} chances left">${"●".repeat(3 - wrong.length)}${"○".repeat(wrong.length)}</i>`)}
      <div class="first-now">${note ? `<p role="status" class="first-note">${note}</p>` : ""}<small>Where does this go?</small><p class="play-clue">${esc(card.t)}</p></div>
      <ol class="first-line">${line.map((d, i) => slot(i) + row(d, d === fresh ? "fresh" : "")).join("")}${slot(line.length)}</ol></div>`);
    panel.querySelectorAll("[data-slot]").forEach(b => b.onclick = () => place(Number(b.dataset.slot)));
  };
  const place = i => {
    const ok = (i === 0 || line[i - 1].y <= card.y) && (i === line.length || line[i].y >= card.y), d = card;
    ok ? right++ : wrong.push(d);
    line.splice(ok ? i : line.findIndex(x => x.y > d.y) < 0 ? line.length : line.findIndex(x => x.y > d.y), 0, d);
    note = `<b class="${ok ? "yes" : "no"}">${ok ? "Yes" : "No"}, ${d.y}.</b> ${esc(d.w)}`; card = deck.pop(); look(d); draw(d); panel.scrollTop = 0;
  };
  const end = () => {
    const record = playBest("play:first", right), next = wrong.filter(d => d.ref);
    let gap = 1; for (let i = 2; i < line.length; i++) if (line[i].y - line[i - 1].y < line[gap].y - line[gap - 1].y) gap = i;
    S.quiz.share = ["Which came first?", `I put ${right} moments in order before three mistakes. Can you beat me?`, "play/first"];
    setPanel(`<div class="play-page">${playTop("first")}${note ? `<p role="status" class="first-note">${note}</p>` : ""}<h2>${right} in the right place</h2>
      <p>${record ? "Your best yet! " : ""}${line[gap].y === line[gap - 1].y ? "Two things on your line happened in the same year" : `Two things on your line happened only ${line[gap].y - line[gap - 1].y} ${line[gap].y - line[gap - 1].y === 1 ? "year" : "years"} apart`}. Look at them side by side. Did you expect that?</p>
      <ol class="first-line">${row(line[gap - 1], "fresh")}${row(line[gap], "fresh")}</ol>
      <div class="btnrow"><button class="btn primary" data-act="play" data-p="first">Play again</button><button class="btn" data-act="playShare">Challenge someone</button></div>
      ${next.length ? `<h4>The ones that caught you</h4><ul class="today-list">${[...new Set(next.map(d => d.ref))].map(r => storyRow(storyBy(r))).join("")}</ul>` : ""}
      <details class="play-alt"><summary>Your whole line</summary><ol class="first-line">${line.map(d => row(d, wrong.includes(d) ? "missed" : "")).join("")}</ol></details>
      <details class="journey-sources"><summary>Sources</summary><p>Most dates come from the atlas stories, which list their own sources. The others:</p><ul>${D.play.first.filter(d => d.src).map(d => `<li><a href="${esc(d.src[1])}" target="_blank" rel="noopener">${esc(d.src[0])}</a> (${d.y})</li>`).join("")}</ul></details></div>`);
  };
  look(line[0]); draw(line[0]);
}

/* ---------- The borehole: the rules, kept apart from the drawing so they can be tested ---------- */
const BORE = {cap: 36, days: 8, favours: 3, kinds: ["fair", "copy", "quiet", "worry", "proud"],
  streets: [{}, {dry: [4, 5]}, {noTally: true, cap: 37}]};
function boreNew(names, street = 0, rand = Math.random) {
  const rule = BORE.streets[street], cap = rule.cap || BORE.cap;
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Somebody always takes too much without saying so, or there would be nothing to work out.
  const kinds = mix(["quiet", ...mix(BORE.kinds.filter(k => k !== "quiet")).slice(0, 3)]);
  return {street, cap, dry: rule.dry || [], noTally: !!rule.noTally, day: 1, water: cap, mine: 0, last: 2, favours: BORE.favours, tally: false, pact: null, levels: [cap], log: [], over: "",
    homes: mix(names).slice(0, 4).map((n, i) => ({...n, kind: kinds[i], told: false, quietTill: 0, hurtTill: 0, seen: {}}))};
}
function boreWants(h, s) {
  const pact = s.pact && s.day <= s.pact.till ? s.pact.n : 0;
  if (h.kind === "fair") return s.day <= h.hurtTill ? 3 : pact || (s.water < 15 ? 1 : 2);
  if (h.kind === "copy") return pact || s.last;
  if (h.kind === "quiet") return s.tally || s.day <= h.quietTill ? pact || 2 : 4;
  if (h.kind === "worry") return pact || (h.told ? (s.water < 15 ? 1 : 2) : s.water < 22 ? 4 : 2);
  return h.told ? pact || 2 : 3;
}
function boreFavour(s, what, x) {
  if (s.over || !s.favours || (what === "tally" && (s.tally || s.noTally))) return "";
  s.favours--;
  if (what === "tally") { s.tally = true; return "tally"; }
  if (what === "meet") { s.pact = {n: x, till: s.day + 1}; return "meet"; }
  const h = s.homes[x]; h.told = true;
  if (h.kind === "quiet") h.quietTill = s.day + 2;
  if (h.kind === "fair") h.hurtTill = s.day + 1;
  return h.kind;
}
function boreDay(s, take, rand = Math.random) {
  const takes = s.homes.map(h => boreWants(h, s)), total = take + takes.reduce((a, b) => a + b, 0), peek = s.tally ? -1 : Math.floor(rand() * takes.length);
  takes.forEach((n, i) => { if (s.tally || i === peek) s.homes[i].seen[s.day] = n; });
  const left = Math.max(0, s.water - total), back = Math.min(Math.floor(left / (s.dry.includes(s.day) ? 4 : 2)), s.cap - left);
  s.mine += take; s.last = take; s.log.push({day: s.day, take, takes, total, left, back, peek});
  s.water = left + back; s.levels.push(s.water);
  if (!s.water) s.over = "dry"; else if (s.day === BORE.days) s.over = "wet"; else s.day++;
  return s;
}
const boreStars = s => s.over !== "wet" ? 0 : 1 + (s.water >= s.cap / 2) + (s.mine >= BORE.days * 2);

const BORE_NAMES = [["Mama Titi", "#f29576", "wrap"], ["Mr Danladi", "#83c6b8", "cap"], ["Ebele", "#f5b752", "puffs"], ["Kola", "#a8b7ea", "short"], ["Madam Effiong", "#d9a6d3", "wrap"]].map(([n, bg, hair]) => ({n, bg, hair}));
const BORE_STREETS = [
  {n: "Palm Close", x: "One pump, one tank, five homes. You can’t see what everyone takes. Can you keep the water running for 8 days?"},
  {n: "Harmattan Street", x: "The wind is dry. On days 4 and 5 the tank will hardly refill, so plan before they come."},
  {n: "Whisper Lane", x: "Somebody tears down every list you put up. You’ll have to work people out from the little you see."}];
const BORE_HABITS = {
  fair: ["The fair one", "takes 2, and less when the water is low. Accuse them unfairly and they take more, out of hurt."],
  copy: ["The copier", "watches your bucket, and takes whatever you took the day before."],
  quiet: ["The quiet one", "takes 4 when nobody can see, even after promising. A public list stops it, and a quiet word works for a few days."],
  worry: ["The worrier", "is fine until the water looks low, then grabs 4 in case it runs out. A kind word is enough."],
  proud: ["The proud one", "takes 3 and thinks it’s normal, until somebody says something."]};
const boreFace = h => `<svg class="bore-face" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="24" fill="${h.bg}"/><path fill="#282039" d="M7 48Q8 36 24 36T41 48Z"/>${h.hair === "puffs" ? '<g fill="#282039"><circle cx="12" cy="13" r="8"/><circle cx="36" cy="13" r="8"/><circle cx="24" cy="18" r="13"/></g>' : h.hair === "short" ? '<path fill="#282039" d="M12 24Q10 8 24 8T36 24Z"/>' : ""}<path fill="#7c4027" d="M20 30h8v8l-4 3-4-3z"/><ellipse cx="24" cy="24" rx="11" ry="13" fill="#8b4c32"/>${h.hair === "wrap" ? '<path fill="#623167" d="M12 20L9 7l11 3L32 4l7 7-3 9-12-5Z"/>' : h.hair === "cap" ? '<path fill="#0d6070" d="M12 18l2-10h20l2 10Z"/><path stroke="#ffd081" stroke-width="2" d="M13 16h22"/>' : ""}<g fill="#211926"><circle cx="20" cy="25" r="1.6"/><circle cx="28" cy="25" r="1.6"/></g><path d="M20 31q4 3 8 0" stroke="#fff3d7" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
let bore = null, boreTold = "";
/* There is nothing to see on the globe here, so on a phone the street gets the whole screen. */
const boreScreen = share => { $(".app").classList.add("playing"); S.quiz = {fit() {}, share, stop() { $(".app").classList.remove("playing"); }}; };
function boreHome() {
  stopQuiz(); boreScreen(); bore = null; resetView(); const open = saved.best["play:bore"] || 0;
  setPanel(`<div class="play-page">${playTop("borehole")}<div class="play-head">${findIcon("bucket")}<h2>The borehole</h2></div>
    <p>Your street shares one tank of water. Every home needs 2 buckets a day, and anything more can be sold.</p>
    <p>Overnight, the ground gives back <b>1 bucket for every 2 left in the tank</b>. Leave plenty and plenty comes back. Empty it and nothing does.</p>
    <p>One neighbour is quietly taking too much. The others have habits of their own, and they change every game.</p>
    <h4>Choose a street</h4><ul class="today-list">${BORE_STREETS.map((s, i) => `<li><button class="today-row bore-street" data-act="bore" data-s="${i}" ${i > open ? "disabled" : ""}><span><b>${esc(s.n)}</b><small>${i > open ? `Keep the water running on ${esc(BORE_STREETS[i - 1].n)} first` : esc(s.x)}</small></span><i class="bore-stars">${"★".repeat(saved.best["play:bore" + i] || 0)}${"☆".repeat(3 - (saved.best["play:bore" + i] || 0))}</i></button></li>`).join("")}</ul></div>`);
}
ACT.bore = el => { bore = boreNew(BORE_NAMES, Number(el.dataset.s)); boreTold = ""; boreDraw(); };
const boreTank = (n, cap, was) => `<svg class="bore-tank" viewBox="0 0 120 132" role="img" aria-label="${n} of ${cap} buckets left"><path fill="#8a5b3c" d="M14 122h8v10h-8zM98 122h8v10h-8z"/><clipPath id="boreclip"><rect x="8" y="10" width="104" height="114" rx="12"/></clipPath><g clip-path="url(#boreclip)"><path fill="var(--tag)" d="M0 0h120v132H0z"/>${was > n ? `<rect x="0" width="120" y="${124 - 114 * was / cap}" height="${114 * (was - n) / cap}" fill="#7cc3c9" opacity=".3"/>` : ""}<g style="transform:translateY(${124 - 114 * n / cap}px)" class="bore-water"><path fill="${n < cap / 3 ? "#dc5841" : "#1d8a99"}" d="M0 3Q15-3 30 3T60 3 90 3 120 3V140H0Z"/></g></g><rect x="8" y="10" width="104" height="114" rx="12" fill="none" stroke="var(--ink)" stroke-width="3"/><text x="60" y="80" text-anchor="middle" class="bore-num">${n}</text></svg>`;
const boreSeen = h => { const d = Object.entries(h.seen).slice(-3); return d.length ? d.map(([k, n]) => `<i class="${n > 2 ? "much" : ""}">day ${k}: ${n}</i>`).join("") : "<i>not seen yet</i>"; };
function boreDraw(ask = "") {
  const s = bore, y = s.log.at(-1), st = BORE_STREETS[s.street]; if (s.over) return boreEnd();
  const pact = s.pact && s.day <= s.pact.till, hot = s.dry.includes(s.day), soon = s.dry.length && s.day === s.dry[0] - 1;
  const news = [
    y && `<p><b>Day ${y.day}:</b> the street took ${y.total}, so ${y.left} were left. Overnight ${y.back ? `${y.back} came back` : y.left ? "nothing came back" : "the tank stayed empty"}${s.dry.includes(y.day) ? ", because the ground is so dry" : ""}.</p>`,
    y && y.peek >= 0 && `<p>You saw <b>${esc(s.homes[y.peek].n)}</b> leave with ${y.takes[y.peek]} ${y.takes[y.peek] === 1 ? "bucket" : "buckets"}.</p>`,
    boreTold && `<p>${boreTold}</p>`, hot && `<p><b>Dry wind today.</b> Only 1 bucket will come back for every 4 left.</p>`, soon && `<p>Dry wind is coming tomorrow, for two days.</p>`,
    !y && !boreTold && `<p>${esc(st.x)}</p>`].filter(Boolean).join("");
  const did = s.usedDay === s.day;
  setPanel(`<div class="play-page bore">${playTop("borehole", `${esc(st.n)} · Day ${s.day} of ${BORE.days}`)}
    <div class="bore-scene">${boreTank(s.water, s.cap, y ? s.levels.at(-2) : s.water)}<div class="bore-news" role="status">${news}</div></div>
    <ul class="bore-homes">${s.homes.map((h, i) => `<li><${ask === "word" ? `button data-act="boreWord" data-i="${i}"` : "div"} class="bore-home">${boreFace(h)}<b>${esc(h.n)}</b><small>${boreSeen(h)}</small></${ask === "word" ? "button" : "div"}></li>`).join("")}</ul>
    ${ask === "word" ? `<p class="bore-ask">Who needs a quiet word?</p><button class="btn" data-act="boreAsk" data-w="">Never mind</button>` : ask === "meet" ? `<p class="bore-ask">For two days, what should everyone promise to take?</p><div class="btnrow"><button class="btn" data-act="boreMeet" data-n="1">1 each</button><button class="btn" data-act="boreMeet" data-n="2">2 each</button><button class="btn" data-act="boreAsk" data-w="">Never mind</button></div>` :
    `<p class="bore-ask">How many buckets will you take?</p><div class="bore-take">${[["1", "go short"], ["2", "enough"], ["3", "sell one"], ["4", "sell two"]].map(([n, t]) => `<button data-act="boreTake" data-n="${n}"><b>${n}</b><small>${t}</small></button>`).join("")}</div>
    <p class="bore-ask small">${did ? "You’ve already called in a favour today." : s.favours ? `Or first, call in a favour. You have ${s.favours} left.` : "You’ve used all your favours."}${pact ? ` Everyone has promised ${s.pact.n} today.` : ""}</p>
    ${did || !s.favours ? "" : `<div class="btnrow bore-favours">${s.noTally || s.tally ? "" : `<button class="btn" data-act="boreTally">Put up a public list</button>`}<button class="btn" data-act="boreAsk" data-w="word">Have a quiet word</button><button class="btn" data-act="boreAsk" data-w="meet">Call a meeting</button></div>`}`}
    <p class="src">You have carried ${s.mine} ${s.mine === 1 ? "bucket" : "buckets"} home. ${s.tally ? "The list by the tank shows what every home takes." : ""}</p></div>`);
}
const boreAct = (what, x, say) => { const r = boreFavour(bore, what, x); if (r) { bore.usedDay = bore.day; boreTold = say(r); } boreDraw(); panel.scrollTop = 0; };
ACT.boreAsk = el => { if (bore) boreDraw(el.dataset.w); };
ACT.boreTally = () => bore && boreAct("tally", 0, () => "The list is up. From today everybody’s buckets are written on it.");
ACT.boreMeet = el => bore && boreAct("meet", Number(el.dataset.n), () => `Everybody nods and promises ${el.dataset.n} each for two days. You hope they all mean it.`);
ACT.boreWord = el => { if (!bore) return; const n = `<b>${esc(bore.homes[el.dataset.i].n)}</b>`; boreAct("word", Number(el.dataset.i), k => ({
  fair: `${n} is hurt. “Me? After all these years?”`, copy: `${n} shrugs. “I only do what you do.”`, quiet: `${n} looks at the ground. “It won’t happen again.”`, worry: `${n} breathes out. “I just keep thinking it will finish.”`, proud: `${n} laughs. “Nobody told me! Fine, 2.”`})[k]); };
ACT.boreTake = el => { if (!bore || bore.over) return; boreTold = ""; boreDay(bore, Number(el.dataset.n)); if (!matchMedia("(prefers-reduced-motion: reduce)").matches && navigator.vibrate) navigator.vibrate(12); boreDraw(); panel.scrollTop = 0; };
function boreEnd() {
  const s = bore, stars = boreStars(s), wet = s.over === "wet", next = s.street < 2 && wet;
  if (wet) { playBest("play:bore", Math.max(1, s.street + 1)); playBest("play:bore" + s.street, stars); }
  S.quiz.share = ["The borehole", wet ? `I kept the water running on ${BORE_STREETS[s.street].n} for ${BORE.days} days. ${"★".repeat(stars)}${"☆".repeat(3 - stars)}\nCan your street do it?` : `Our borehole ran dry on day ${s.log.length}. Can your street do better?`, "play/borehole"];
  const row = (ok, t) => `<li class="${ok ? "yes" : ""}">${ok ? "★" : "☆"} ${t}</li>`;
  setPanel(`<div class="play-page bore">${playTop("borehole", esc(BORE_STREETS[s.street].n))}
    <h2 role="status">${wet ? "The water is still running." : `The pump coughs. Day ${s.log.length}, and nothing comes out.`}</h2>
    <ul class="bore-score">${row(wet, `The water lasted ${BORE.days} days`)}${row(wet && s.water >= s.cap / 2, "The tank was at least half full")}${row(wet && s.mine >= BORE.days * 2, `Your own home had enough (${s.mine} of ${BORE.days * 2} buckets)`)}</ul>
    <div class="bore-bars" role="img" aria-label="Water at the start of each day: ${s.levels.join(", ")}">${s.levels.map((n, i) => `<i style="height:${Math.max(3, 100 * n / s.cap)}%" class="${n < s.cap / 3 ? "low" : ""}"><b>${n}</b></i>`).join("")}</div>
    <h3>So that’s who they were</h3><ul class="bore-who">${s.homes.map((h, i) => `<li>${boreFace(h)}<p><b>${esc(h.n)}: ${BORE_HABITS[h.kind][0].toLowerCase()}</b> ${esc(BORE_HABITS[h.kind][1])} <small>Took ${s.log.map(d => d.takes[i]).join(", ")}</small></p></li>`).join("")}</ul>
    <div class="btnrow">${next ? `<button class="btn primary" data-act="bore" data-s="${s.street + 1}">Next: ${esc(BORE_STREETS[s.street + 1].n)}</button>` : ""}<button class="btn${next ? "" : " primary"}" data-act="bore" data-s="${s.street}">New neighbours, try again</button><button class="btn" data-act="playShare">Challenge someone</button></div>
    <h3>What it helps explain</h3>
    <p>When nobody can see who takes what, careful people start to feel foolish, and take more too. The water runs out even though nobody wanted that.</p>
    <p>Elinor Ostrom studied real places that share water, fish and fields. Many of them don’t run dry. They set simple rules together, make cheating easy to notice, and start with a quiet word before a punishment. She shared a Nobel prize for that work in 2009.</p>
    <p class="play-clue">What does your street, hostel or family share, and who is the quiet one?</p>
    <h4>The same problem, for real</h4><ul class="today-list">${["today/commons", "today/nile", "find/penguin"].map(r => storyRow(storyBy(r))).join("")}</ul></div>`);
}

/* ---------- Mystery country ---------- */
const mystPool = () => Object.keys(PROFILES).map(c => byC3.get(c)).filter(k => k && featByKey.has(k) && byKey.get(k).un && byKey.get(k).a > 25000 && !["RUS", "USA", "FJI", "NZL"].includes(byKey.get(k).c3)).sort();
const mystToday = (d = DAY()) => { const all = mystPool(); return playMix(all, Math.floor(d / all.length) + 5)[d % all.length]; };
const mystHide = (t, k) => { const f = byKey.get(k); let s = maskName(t, f.c3).replace(/this country/g, "■■■"); for (const c of f.cap || []) s = s.split(c).join("■■■"); return s; };
const mystClues = k => { const f = byKey.get(k), p = PROFILES[f.c3], one = t => t.split(/(?<=\.)\s/)[0];
  return [["What it sells", p.econ], ["What happened there", p.hist], ["The land", p.phys], ["The people", p.people], ["How to find it", p.memo]].map(([n, t]) => [n, esc(mystHide(one(t), k))]).concat([["The flag", `<span class="bigflag">${esc(f.flag)}</span>`]]); };
const mystFar = (a, b) => km(labelPoint(featByKey.get(a)), labelPoint(featByKey.get(b)));
const mystNext = (a, b) => (byKey.get(a).b || []).includes(byKey.get(b).c3);
const mystShade = (g, k) => g === k ? "#2a7d50" : mystNext(g, k) || mystFar(g, k) < 1000 ? "#dc5841" : mystFar(g, k) < 3000 ? "#e8964a" : mystFar(g, k) < 6000 ? "#c9b27a" : "#94a5a6";
const mystSquare = (g, k) => g === k ? "🟩" : mystNext(g, k) || mystFar(g, k) < 1000 ? "🟥" : mystFar(g, k) < 3000 ? "🟧" : "⬜";
function mystStart(again = false) {
  stopQuiz(); const daily = !again, k = daily ? mystToday() : shuffle(mystPool().filter(x => x !== mystToday()))[0], clues = mystClues(k);
  const guesses = daily && saved.mystery?.d === DAY() ? saved.mystery.g.filter(g => featByKey.has(g)) : []; let pick = null;
  const over = () => guesses.includes(k) || guesses.length >= 6;
  S.quiz = {onClick(x) { if (over() || !byKey.get(x) || guesses.includes(x)) return; pick = x; colour(); const b = $("#myst-go"); b.disabled = false; b.textContent = `Guess ${nameOf(x)}`; }, onSea() {},
    fit() { over() ? flyTo(featByKey.get(k), {pad: .35, maxk: 6}) : guesses.length ? flyToPoint(labelPoint(featByKey.get(guesses.at(-1))), 1.3) : resetView(); },
    stop() { S.color = null; svg.classed("picking", false); setRoutes([]); paint(); }};
  const colour = () => { S.color = x => x === pick ? "var(--sel)" : guesses.includes(x) ? mystShade(x, k) : over() && x === k ? "#2a7d50" : null; paint(); };
  const arrow = g => `<svg class="myst-arrow" viewBox="-12 -12 24 24" role="img" aria-label="Go ${COMPASS_W[compass(bearing(labelPoint(featByKey.get(g)), labelPoint(featByKey.get(k))))]}"><circle r="12" fill="var(--accent)"/><path fill="var(--accent-ink)" transform="rotate(${Math.round(bearing(labelPoint(featByKey.get(g)), labelPoint(featByKey.get(k))))})" d="M0-8L5 1H2V8H-2V1H-5Z"/></svg>`;
  const tries = () => guesses.length ? `<ol class="myst-tries">${guesses.map(g => `<li><b>${esc(nameOf(g))}</b><span>${g === k ? "That’s it!" : mystNext(g, k) ? "Next door!" : `${fmt(Math.round(mystFar(g, k) / 10) * 10)} km away`}</span>${g === k ? "" : arrow(g)}</li>`).join("")}</ol>` : "";
  const guess = x => { guesses.push(x); pick = null; if (daily) { saved.mystery = {d: DAY(), g: guesses.slice()}; store.set(saved); } if (x === k) { saved.best["play:mystery"] = (saved.best["play:mystery"] || 0) + 1; store.set(saved); } draw(); panel.scrollTop = 0; };
  const draw = () => {
    colour(); if (over()) return end(); svg.classed("picking", true); S.quiz.fit(); const n = guesses.length;
    setPanel(`<div class="play-page">${playTop("mystery", `${daily ? "Today’s country" : "Extra round"} · guess ${n + 1} of 6`)}
      <div class="myst-top">${shapeSVG(k)}<div><p class="play-clue">${n ? "Not yet. Follow the arrow." : "Which country is this?"}</p></div></div>
      <div class="btnrow pin-do"><button class="btn primary" id="myst-go" disabled>Tap a country on the map</button></div>${tries()}
      <ul class="myst-clues">${clues.slice(0, n + 1).map(([t, c], i) => `<li class="${i === n ? "new" : ""}"><small>${t}</small>${c}</li>`).reverse().join("")}</ul>
      <details class="play-alt"><summary>Choose from a list instead</summary><select id="myst-list" aria-label="Country"><option value="">Choose…</option>${mystPool().filter(x => !guesses.includes(x)).sort((a, b) => nameOf(a).localeCompare(nameOf(b))).map(x => `<option value="${x}">${esc(nameOf(x))}</option>`).join("")}</select></details></div>`);
    $("#myst-go").onclick = () => pick && guess(pick); $("#myst-list").onchange = e => e.target.value && S.quiz.onClick(e.target.value);
  };
  const end = () => {
    const won = guesses.includes(k), f = byKey.get(k), list = storiesOf(k).slice(0, 3); svg.classed("picking", false); S.quiz.fit();
    S.quiz.share = ["Mystery country", `Mystery country, ${todayDate(DAY())}: ${won ? guesses.length : "X"}/6\n${guesses.map(g => mystSquare(g, k)).join("")}\nCan you find it?`, "play/mystery"];
    setPanel(`<div class="play-page">${playTop("mystery")}<h2 role="status">${esc(f.flag)} ${won ? `${esc(f.n)}, in ${guesses.length} ${guesses.length === 1 ? "guess" : "guesses"}` : `It was ${esc(f.n)}`}</h2>
      <p>${esc(PROFILES[f.c3].why.replace(/<[^>]+>/g, ""))}</p>${tries()}
      <div class="btnrow">${daily ? `<button class="btn primary" data-act="playShare">Challenge someone</button>` : ""}<button class="btn${daily ? "" : " primary"}" id="myst-more">Another country</button><button class="btn" data-go="${k}">Open ${esc(f.n)}</button></div>
      ${daily ? `<p class="src">Everyone gets the same country today. A new one tomorrow.</p>` : ""}
      ${list.length ? `<h4>Stories from there</h4><ul class="today-list">${list.map(s => storyRow(s)).join("")}</ul>` : ""}</div>`);
    $("#myst-more").onclick = () => mystStart(true);
  };
  draw();
}

/* ---------- More or less? ---------- */
const MORE = [
  {id: "pop", q: "Which has more people?", gap: 1.25, x: "Size on a map tells you very little about how many people live there."},
  {id: "p2050", q: "Which will probably have more people in 2050?", gap: 1.2, x: "This is a careful guess by the UN. It depends on births, deaths and who moves.", v: c => W_(c)?.p2050, f: v => fmtPeople(v), src: "pop"},
  {id: "median_age", q: "Where are people older?", step: 4, x: "Line everyone up by age. This is the age of the person in the middle."},
  {id: "life_exp", q: "Where do people live longer?", step: 4, x: "It’s how long a baby born today would live, on average, if nothing changed."},
  {id: "gdp_pc_25", q: "Which earns more for each person?", gap: 1.4, x: "It’s an average. It can’t tell you who actually gets the money."},
  {id: "tfr", q: "Where do women have more children?", step: .7, x: "It’s the average number of children for each woman, at today’s rates."},
  {id: "oil_out", q: "Which pumps more oil?", gap: 1.3, x: "Pumping a lot of oil doesn’t always make ordinary people rich."},
  {id: "mig_in", q: "Where do more people from other countries live?", gap: 1.4, x: "This counts people, not their share of the population."},
  {id: "mig_out", q: "Which has more of its people living abroad?", gap: 1.4, x: "Who do you know who has moved away? What do they send home?"},
  {id: "cpi_avg_26", q: "Where did prices rise faster in 2026?", step: 4, x: "When prices rise faster than wages, people get poorer without losing their jobs."},
  {id: "area", q: "Which has more land?", gap: 1.25, x: "Flat maps stretch countries far from the Equator, so your eyes can fool you.", v: c => byKey.get(byC3.get(c)).a, f: v => `${fmt(v)} km²`}];
const moreValue = (m, k) => { const c = byKey.get(k).c3; return m.v ? m.v(c) ?? null : ival(m.id, c); };
const moreText = (m, k) => { const c = byKey.get(k).c3, v = moreValue(m, k); return m.f ? m.f(v) : m.id === "tfr" ? `${v.toFixed(1)} children` : itxt(m.id, c); };
/* Pairs start far apart and get closer as the run grows. Nigeria turns up often, because it is the country most players know best. */
function morePair(m, streak, avoid = []) {
  const pool = [...featByKey.keys()].filter(k => byKey.get(k)?.un && (W_(byKey.get(k).c3)?.p2026 || 0) > 3e6 && moreValue(m, k) != null && !avoid.includes(k)), wide = Math.max(1.8, 9 - streak * .7);
  for (let i = 0; i < 400; i++) {
    const a = Math.random() < .3 && pool.includes("566") ? "566" : pool[Math.floor(Math.random() * pool.length)], b = pool[Math.floor(Math.random() * pool.length)]; if (a === b) continue;
    const hi = Math.max(moreValue(m, a), moreValue(m, b)), lo = Math.min(moreValue(m, a), moreValue(m, b));
    if (m.step ? hi - lo >= m.step && hi - lo <= m.step * wide : lo > 0 && hi / lo >= m.gap && hi / lo <= m.gap * wide) return Math.random() < .5 ? [a, b] : [b, a];
  }
  return null;
}
function moreStart() {
  stopQuiz(); let streak = 0, topics = [], m, pair, last = [];
  S.quiz = {onClick() {}, onSea() {}, fit() { pair ? flyToKeys(pair, {pad: .5, maxk: 3}) : resetView(); }, stop() { S.color = null; paint(); }};
  const ask = () => {
    do { if (!topics.length) topics = shuffle(MORE); m = topics.pop(); pair = morePair(m, streak, last); } while (!pair); last = pair;
    S.color = k => pair.includes(k) ? "var(--sel)" : null; paint(); S.quiz.fit(); show();
  };
  const show = pick => {
    const done = pick != null, best = moreValue(m, pair[0]) > moreValue(m, pair[1]) ? 0 : 1, ok = done && pick === best, meta = IND[m.src || m.id];
    if (ok) streak++; const record = done && !ok && playBest("play:more", streak);
    if (done) { S.color = k => k === pair[best] ? "#2a7d50" : k === pair[1 - best] ? "#94a5a6" : null; paint(); }
    if (done && !ok) S.quiz.share = ["More or less?", `I got ${streak} in a row on More or less? Can you beat me?`, "play/more"];
    setPanel(`<div class="play-page">${playTop("more", `${streak} in a row${saved.best["play:more"] ? ` · best ${saved.best["play:more"]}` : ""}`)}
      ${done ? `<h2 role="status">${ok ? ["Yes!", "Right again.", "You’re flying.", "Correct."][streak % 4] : streak ? `The run ends at ${streak}.` : "Not this time."}</h2>` : ""}<p class="play-clue">${m.q}</p>
      <div class="more-pair">${pair.map((k, i) => `<button data-i="${i}" ${done ? "disabled" : ""} class="${done ? i === best ? "win" : i === pick ? "lose" : "" : ""}"><i aria-hidden="true">${esc(byKey.get(k).flag)}</i>${esc(nameOf(k))}${done ? `<small>${esc(moreText(m, k))}</small>` : ""}</button>`).join("")}</div>
      ${done ? `<p>${m.x}</p>${record ? "<p><b>Your best run yet!</b></p>" : ""}<div class="btnrow">${ok ? `<button class="btn primary" id="more-next">Next pair</button>` : `<button class="btn primary" data-act="play" data-p="more">Play again</button><button class="btn" data-act="playShare">Challenge someone</button>`}</div>
      ${ok ? "" : `<h4>Look closer</h4><div class="chips">${pair.map(k => `<button class="chip" data-go="${k}">${esc(nameOf(k))}</button>`).join("")}</div>`}
      <p class="src">${m.id === "area" ? "Area from the world-countries dataset." : `${esc(meta.name)}. ${m.id === "p2050" ? "UN projection for 2050." : `${esc(meta.period)}. ${esc((SOURCES[meta.src] || {}).name || "")}`}`}</p>` : ""}</div>`);
    if (done) { if (ok) $("#more-next").onclick = ask; } else panel.querySelectorAll(".more-pair button").forEach(b => b.onclick = () => show(Number(b.dataset.i)));
  };
  ask();
}

/* ---------- the game room ---------- */
const playCard = id => { const g = PLAYS[id], found = id === "mystery" && saved.mystery?.d === DAY() && (saved.mystery.g.length >= 6 || saved.mystery.g.includes(mystToday())), done = id === "pin" && saved.pinDay?.d === DAY(), b = ["borehole", "mystery", "forwarded"].includes(id) ? 0 : saved.best["play:" + id];
  return `<button class="play-card ${id}" data-act="play" data-p="${id}">${id === "forwarded" ? `<span class="play-crew" aria-hidden="true">${["festus", "zainab"].map(fwdFace).join("")}</span>` : findIcon(g.art)}<span><b>${esc(g.n)}</b>${esc(g.line)}<small>${found ? "Done for today" : done ? `Today’s score: ${saved.pinDay.s.reduce((a, x) => a + x, 0)} of 500` : esc(g.feel) + (b ? ` · best ${b}` : "")}</small></span></button>`; };
for (const name of ["trails", "market", "qnb", "qstates", "qloc", "game"]) { const old = ACT[name]; ACT[name] = el => { const d = el?.dataset || {}; if (el?.isConnected) playCount(name === "game" ? `game:${d.g}:${d.scope}` : `act:${name}${d.scope ? ":" + d.scope : ""}`); return old(el); }; }
/* Every game is on this page once. A key is what playCount counts: "game:flags:Africa" or "act:qnb". */
const playBoth = g => [["Africa", `game:${g}:Africa`], ["World", `game:${g}:World`]];
const PLAY_ROWS = [
  ["Flags", "flagart", playBoth("flags")], ["Capitals", "capart", playBoth("capitals")],
  ["Nigerian states", "ngart", [["Find them", "act:qstates"], ["Which is higher?", "game:ngstates:World"], ["Market day", "act:market"]]],
  ["Find the country", "findart", [["Africa", "act:qloc:Africa"], ["World", "act:qloc:World"]]],
  ["Neighbours", "nextart", [["Next door", "act:qnb"], ["Border trails", "act:trails"]]],
  ["Shapes", "shapeart", playBoth("shapes")], ["Who am I?", "whoart", playBoth("clues")],
  ["Bigger or smaller", "bigart", playBoth("bigger")], ["Further north", "northart", playBoth("north")],
  ["Where history happened", "placeart", [...playBoth("places"), ["Who ruled it in 1914?", "game:ruled:Africa"]]],
  ["World politics", "blocart", [["Clubs in Africa", "game:blocs:Africa"], ["World clubs", "game:blocs:World"], ["Big ideas", "game:concepts:World"]]],
  ["Lesson remix", "lessonart", [["Mix my lessons", "game:revision:World"]]]];
const PLAY_FIRST = 3;
const playRow = ([n, art, b]) => `<div class="play-fav" role="group" aria-label="${n}">${findIcon(art)}<b>${n}</b><div>${b.map(([t, key]) => { const [kind, id, scope] = key.split(":"), best = kind === "game" ? saved.best[`${id}:${scope}`] : null;
  return `<button data-act="${kind === "game" ? "game" : id}"${kind === "game" ? ` data-g="${id}"` : ""}${scope ? ` data-scope="${scope}"` : ""}>${t}${best ? `<small>${best}/10</small>` : ""}</button>`; }).join("")}</div></div>`;
/* The two others you play most move up beside your favourites. They move: nothing is listed twice. */
function playRows() {
  const plays = {...saved.plays}; for (const k of Object.keys(saved.best)) if (/^\w+:(Africa|World)$/.test(k)) plays["game:" + k] ??= 1;
  const rest = PLAY_ROWS.slice(PLAY_FIRST), n = r => r[2].reduce((a, [, k]) => a + (plays[k] || 0), 0), up = rest.filter(n).sort((a, b) => n(b) - n(a)).slice(0, 2);
  return [[...PLAY_ROWS.slice(0, PLAY_FIRST), ...up], rest.filter(r => !up.includes(r))];
}
const playOldHome = quizHome;
quizHome = function () {
  playOldHome(); if (!D.play) return;
  const banner = panel.querySelector(".atlas-banner"), review = [...panel.children].slice([...panel.children].indexOf(banner) + 1).filter(e => /^Daily review/.test(e.textContent.trim())), [top, rest] = playRows();
  while (banner.nextSibling) banner.nextSibling.remove();
  banner.querySelector("h2").textContent = "Come and play"; banner.after(...review);
  panel.insertAdjacentHTML("beforeend", `<div class="play-favs">${top.map(playRow).join("")}</div>
    <h3>Stories, puzzles &amp; decisions</h3><div class="play-cards tiles">${["forwarded", ...Object.keys(PLAYS).filter(id => id !== "forwarded")].map(playCard).join("")}<button class="play-card summit" data-act="summit">${findIcon("speech", "#7d5ba6")}<span><b>The negotiating table</b>Three choices to make. Both sides must sign.<small>${summits.filter((_, i) => saved.summits?.[i]).length} of 3 deals done</small></span></button></div>
    <details class="play-old"><summary><b>More map games</b><small>${rest.slice(0, 3).map(r => r[0]).join(", ")} and more</small></summary><div class="play-favs">${rest.map(playRow).join("")}</div></details>`);
};
MODES.quiz = () => quizHome();

/* ---------- ways in ---------- */
const playIndex = searchIndex;
searchIndex = function () { const out = playIndex(); if (D.play) for (const [id, g] of Object.entries(PLAYS)) out.push({t: g.n, sub: "Game", keys: `${g.n} ${g.line} game play`, go: () => playStart(id)}); if (D.play) out.push({t: "Forwarded many times", sub: "Game", keys: "forwarded many times rumours family chat game play", go: () => playStart("forwarded")}); return out; };
/* The game that fits a story, if there is one. */
function playFor(ref) { return !D.play ? "" : ["today/commons", "today/nile"].includes(ref) ? "borehole" : ["today/rumour", "today/ai-source", "today/voice-note"].includes(ref) ? "forwarded" : ref.startsWith("time/") ? "first" : ref.startsWith("find/") ? "pin" : ""; }
const playSetPanel = setPanel;
setPanel = function (html) {
  playSetPanel(html); if (!D.play) return; const at = panel.querySelector(".story-on .chips"); if (!at) return;
  let ref = ""; try { ref = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  const id = playFor(ref);
  if (id) at.insertAdjacentHTML("beforeend", `<button class="chip" data-act="play" data-p="${id}">Play: ${esc(PLAYS[id].n)}</button>`);
};
const routeHashPlay = routeHash;
routeHash = function (initial) {
  const id = /^#play\/(\w+)$/.exec(location.hash)?.[1]; if (!id || !PLAYS[id] || !D.play) return routeHashPlay(initial);
  routing = true; try { playStart(id); } finally { routing = false; }
};
