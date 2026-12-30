/* Threads: one big question pulled through stories the atlas already has.
   A thread owns only its question and the links between stops. The stories stay where they are, and any of them can start a thread. */
FIND_ART.detour = ["#7cc3c9", '<path fill="#f3cf95" d="M-9-14Q0-17 8-13L12-5 8-1Q6 6 2 12-1 13-2 9L-4 0-11-2Q-14-9-9-14Z"/><path d="M13-13Q17 6 5 16T-13 6" stroke="#fff6e2" stroke-width="2" stroke-dasharray="2.500 3" stroke-linecap="round" fill="none"/><g class="m"><path fill="#16232a" d="M-19 3H-8L-10 8H-17Z"/><path fill="#dc5841" d="M-16-2h5v5h-5z"/></g>'];
FIND_ART.head = ["#7D5BA6", '<path fill="#fff6e2" d="M-8 15V7Q-14 1-11-7-7-15 2-14 11-12 11-3L14 2 11 4V9H5V15Z"/><g class="m"><path fill="#dc5841" d="M-7-9H6V0H0L-4 4V0H-7Z"/><path stroke="#fff6e2" stroke-width="1.500" d="M-4.500-6H3.500M-4.500-3H1"/></g>'];
const threadList = () => D.threads?.threads || [];
const threadBy = id => threadList().find(t => t.id === id);
const threadSaved = t => saved.threads?.[t.id] || {i: -1, done: false};
const threadKeep = (t, i, done = false) => { saved.threads = {...saved.threads, [t.id]: {i, far: Math.max(i, threadSaved(t).far ?? threadSaved(t).i), done: done || threadSaved(t).done}}; saved.threadNow = done ? "" : t.id; store.set(saved); };
const threadActive = () => threadBy(saved.threadNow);
/* A stop points at a story by its address. This finds the story and what the stop needs from it. */
function threadStop(s) {
  const [kind, a, b] = s.ref.split("/"); let o = {};
  if (kind === "time") { const p = D.time.years[a].places.find(p => p.id === b); o = {n: `${p.n} · ${a}`, short: p.n, t: p.t, c: p.c, art: p.art, src: p.src, y: a}; }
  if (kind === "find") { const w = findData().wonders.find(w => w.id === a); o = {n: w.n, t: w.t, c: w.c, art: w.art, src: w.src}; }
  if (kind === "ai") { const p = findData().race.places.find(p => p.id === a); o = {n: p.n, t: p.t, c: p.c, art: p.art, colour: raceGroup(p.g)[2], src: p.src}; }
  if (kind === "today") { const q = todayList().find(q => q.id === a); o = {t: q.q, src: q.src, ask: true}; }
  if (kind === "journey") { const j = journeyList().find(j => j.id === a), p = j.stops.find(p => p.id === b); o = {n: `${p.name}, ${nameOf(byC3.get(p.country))}`, t: p.title, c: p.coordinate, art: "rock", colour: "#2B55A5", src: p.sources.map(k => [j.sources[k].name, j.sources[k].url])}; }
  if (s.also) o.src = [...o.src, ...threadStop({ref: s.also}).src];
  o = {...o, ...Object.fromEntries(["n", "t", "c", "art"].filter(k => s[k]).map(k => [k, s[k]]))};
  return {...o, short: o.short || (o.n || "").split(",")[0], colour: s.sticker?.[1] || o.colour || (FIND_ART[o.art]?.[0] ? "" : "#7D5BA6")};
}
function threadGo(ref) {
  const [kind, a, b] = ref.split("/");
  if (kind === "time") return timePlace(a, D.time.years[a].places.find(p => p.id === b));
  if (kind === "find") return findShow(findData().wonders.find(w => w.id === a));
  if (kind === "ai") return a ? raceShow(findData().race.places.find(p => p.id === a)) : raceHome();
  if (kind === "today") return ACT.todayOpen({dataset: {q: a}});
  if (kind === "spin") { setMode("spin", true); return spinLand(byC3.get(a)); }
  if (kind === "journey") { useJourney(a); setMode("journeys", true); visitJourneyStop(journeyData().stops.findIndex(s => s.id === b)); }
}

/* ---------- the globe: a string of light from stop to stop, with the borders of the right year ---------- */
let threadView = null; // {t, i}: i is -1 at the start and one past the last stop at the end
const threadStickers = () => threadView && !(threadView.i < 0 && packSealed(threadView.t)) ? threadView.t.stops.map((s, i) => ({...threadStop(s), id: threadView.t.id + "-" + i, met: i <= threadView.i, open: () => threadShow(threadView.t, i)})).filter(s => s.c) : [];
function threadBorders(y) {
  const plain = () => { G.hist.selectAll("*").remove(); G.histlabels.selectAll("*").remove(); for (const g of ["countrylabels", "seas", "phys"]) G[g].attr("display", null); };
  banner(y ? `The borders of ${y}` : null, true);
  if (!y) return plain();
  if (!D.hist) plain();
  const here = threadView, draw = () => { if (S.mode !== "thread" || threadView !== here) return; timeYear = y; timeSeen = null; drawEra(y, timeFill(y), timeArea); render(); };
  loadHist().then(draw, () => { if (S.mode === "thread" && threadView === here) banner("The old borders need a connection. Showing today’s.", true); });
}
function threadMap() {
  const {t, i} = threadView, at = t.stops.map(threadStop), now = at[i];
  findActive = now ? t.id + "-" + i : null;
  const pts = at.map((s, n) => ({c: s.c, n})).filter(s => s.c), walked = pts.filter(s => s.n <= i || i < 0), lines = [];
  const line = (a, b, cls) => lines.push({geo: {type: "LineString", coordinates: [a.c, b.c]}, thin: cls === "ahead", cls});
  pts.slice(1).forEach((b, n) => { const a = pts[n]; if (walked.includes(b)) { line(a, b, "glow"); line(a, b, b.n === i ? "string new" : "string"); } else line(a, b, "ahead"); });
  setRoutes(threadStickers().length ? lines : []); G.routes.selectAll("path").attr("class", d => "route thread-" + d.cls.replace(" ", " thread-")).style("--thread", t.c);
  threadBorders(now?.y);
  S.quiz = {fit: () => now?.c ? flyToPoint(now.c, 1.5) : threadWide(pts)};
  S.quiz.fit(); drawFinds();
}
function threadWide(pts) {
  const c = d3.geoCentroid({type: "MultiPoint", coordinates: pts.map(p => p.c)});
  flyTo({type: "Point", coordinates: [c[0], c[1] * .6]}, {maxk: 1});
}
function threadEnter(t, i) {
  threadView = {t, i};
  const hash = "thread/" + t.id + (i < 0 ? "" : i < t.stops.length ? "/" + (i + 1) : "/end");
  if (S.mode !== "thread") { setMode("thread", true); if (S.proj !== "globe") { mapChoice = "globe"; setProjection("globe"); } } else stopQuiz();
  setHash(hash); threadMap();
}

/* ---------- the pages ---------- */
const threadTop = (t, i) => `<div class="journey-top"><button class="back" data-mode-go="explore">← Globe</button><button class="lnk" data-act="threadAll">All threads</button></div>
  <ol class="thread-beads" style="--thread:${t.c}" aria-label="Stops on this thread">${t.stops.map((s, n) => { const o = threadStop(s); return `<li class="${n <= i ? "met" : ""}"><button data-act="threadOpen" data-t="${t.id}" data-i="${n}" ${n === i ? 'aria-current="step"' : ""} aria-label="Stop ${n + 1}: ${esc(o.n)}">${findIcon(o.art, o.colour)}</button></li>`; }).join("")}</ol>`;
function threadIntro(t) {
  threadEnter(t, -1); const r = threadSaved(t), going = r.i > 0 && !r.done;
  setPanel(`<div class="finds-page thread-page" style="--thread:${t.c}">${threadTop(t, -1)}<div class="eyebrow">A thread · ${esc(t.t)}</div><h2>${esc(t.q)}</h2><p class="lede">${esc(t.x)}</p>
    <div class="btnrow"><button class="btn primary" data-act="threadOpen" data-t="${t.id}" data-i="${going ? r.i : 0}">${going ? `Carry on from ${esc(threadStop(t.stops[r.i]).short)}` : "Pull the thread"}</button>${going ? `<button class="btn" data-act="threadOpen" data-t="${t.id}" data-i="0">Start again</button>` : ""}</div>
    <p class="src">${t.stops.length} short stops. Leave whenever you like, and your place will be kept on this device.</p></div>`);
}
function threadShow(t, i) {
  if (i >= t.stops.length) return threadEnd(t);
  threadKeep(t, i); threadEnter(t, i);
  const s = t.stops[i], o = threadStop(s), next = t.stops[i + 1] && threadStop(t.stops[i + 1]), prev = i && threadStop(t.stops[i - 1]);
  setPanel(`<div class="finds-page thread-page" style="--thread:${t.c}">${threadTop(t, i)}
    <p class="thread-q">${esc(t.q)}</p>
    <div class="find-hero">${findIcon(o.art, o.colour, "big")}<div><small>${esc(o.n)}</small><h2>${esc(o.t)}</h2></div></div>
    <p class="lede">${esc(s.say)}</p>
    <p><button class="lnk" data-act="threadStory" data-ref="${s.ref}">${o.ask ? "Try the full question" : "Read the full story"}</button></p>
    ${next ? `<section class="thread-link"><h3>Where the thread goes next</h3><p>${esc(s.next)}</p><p class="thread-diff"><b>Not quite the same:</b> ${esc(s.diff)}</p></section>` : ""}
    <div class="btnrow"><button class="btn primary" data-act="threadOpen" data-t="${t.id}" data-i="${i + 1}">${next ? `Follow it: ${esc(next.short)}` : "So what does it explain?"}</button>${prev ? `<button class="btn" data-act="threadOpen" data-t="${t.id}" data-i="${i - 1}">← ${esc(prev.short)}</button>` : ""}</div>
    ${findSources(o.src, "The facts come from these. The links between stops are our interpretation.")}</div>`);
}
function threadEnd(t) {
  threadKeep(t, t.stops.length - 1, true); threadEnter(t, t.stops.length);
  const other = threadList().find(x => x !== t && !threadSaved(x).done);
  setPanel(`<div class="finds-page thread-page" style="--thread:${t.c}">${threadTop(t, t.stops.length)}<div class="eyebrow">${esc(t.t)}</div><h2>What this helps explain</h2><p class="lede">${esc(t.help)}</p>
    <div class="thread-think"><small>Something to argue about</small><p>${esc(t.think)}</p><button class="btn primary" data-act="threadShare" data-t="${t.id}">Send this question to someone</button></div>
    <h3>Keep pulling</h3><ul class="today-list">${t.go.map(([n, ref]) => `<li><button class="today-row" data-act="threadStory" data-ref="${ref}"><b>${esc(n)}</b></button></li>`).join("")}</ul>
    ${other ? threadCard(other, "Another thread") : ""}<p class="src">This is our reading of the facts, and people disagree about it. Each stop lists its own sources.</p></div>`);
}
function threadAll() {
  threadView = null; if (S.mode !== "thread") setMode("thread", true); else { stopQuiz(); banner(null); setRoutes([]); threadBorders(null); }
  findActive = null; setHash("thread/all"); resetView(); drawFinds();
  setPanel(`<div class="finds-page"><button class="back" data-mode-go="explore">← Globe</button><div class="eyebrow">Threads</div><h2>Big questions, pulled across the world</h2><p>Each one joins stories from different places and centuries.</p>${threadList().map(t => threadCard(t, threadSaved(t).done ? "Followed" : threadSaved(t).i >= 0 ? `Stop ${threadSaved(t).i + 1} of ${t.stops.length}` : `${t.stops.length} stops`)).join("")}</div>`);
}
/* One quiet card, used on the home screen and at the foot of any story a thread runs through. */
function threadCard(t, label) {
  const r = threadSaved(t), on = threadActive() === t && !r.done;
  return `<button class="thread-card" style="--thread:${t.c}" data-act="${on ? "threadOpen" : "threadIntro"}" data-t="${t.id}" data-i="${Math.max(0, r.i)}">${packIs(t) ? packMini(t) : findIcon(t.art, t.c)}<span><small>${packSealed(t) && r.i < 0 ? "A sealed sachet · tear it open" : label}</small><b>${esc(t.q)}</b><span>${esc(t.t)}</span></span></button>`;
}
function threadHome() {
  const list = threadList(); if (!list.length) return "";
  const now = threadActive(), fresh = list.filter(t => !threadSaved(t).done), pool = fresh.length ? fresh : list, t = now || pool[DAY() % pool.length];
  return threadCard(t, now ? `Your thread is waiting · stop ${threadSaved(t).i + 1} of ${t.stops.length}` : "Pull a thread");
}
function threadFoot(match, label = "This story is part of a thread") {
  if (!threadList().length) return;
  const through = threadList().filter(t => t.stops.some(s => match(s.ref, s))); if (!through.length) return;
  const now = through.find(t => t === threadActive()), t = now || through.find(t => !threadSaved(t).done) || through[0];
  const html = `<div class="thread-foot">${threadCard(t, now ? "Back to your thread" : label)}</div>`, src = panel.querySelector(".journey-sources");
  src ? src.insertAdjacentHTML("beforebegin", html) : panel.insertAdjacentHTML("beforeend", html);
}
const threadSetPanel = setPanel;
setPanel = function (html) {
  threadSetPanel(html);
  if (!["time", "find", "race", "today", "journeys"].includes(S.mode)) return;
  if (S.mode === "today" && !panel.querySelector(".today-verdict")) return; // a question comes before what follows from it
  let ref = ""; try { ref = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  if (S.mode === "journeys") { const c = journeyRecord()?.cursor; if (c?.view !== "story" || !panel.querySelector(".journey-sources")) return; ref += "/" + journeyData().stops[c.stop]?.id; }
  threadFoot((r, s) => r === ref || s.also === ref);
};
const threadSelect = selectCountry;
selectCountry = function (k, fly, keepMode) {
  threadSelect(k, fly, keepMode); const f = featByKey.get(k);
  if (f && S.mode === "explore") threadFoot((r, s) => { const c = threadStop(s).c; return c && d3.geoContains(f, c); }, "A thread runs through here");
};
// Coming back from a country's page returns to the stop you left, with its line and borders.
const threadPopView = popView;
popView = function () {
  if (S.mode !== "thread" || !threadView || !VIEW.length) return threadPopView();
  VIEW.length = 0; hidePeek(); const {t, i} = threadView; i < 0 ? threadIntro(t) : threadShow(t, i);
};
ACT.threadAll = threadAll;
ACT.threadIntro = el => threadIntro(threadBy(el.dataset.t));
ACT.threadOpen = el => threadShow(threadBy(el.dataset.t), Number(el.dataset.i));
ACT.threadStory = el => threadGo(el.dataset.ref);
ACT.threadShare = async el => { const t = threadBy(el.dataset.t), url = shareURL("thread/" + t.id), text = t.think;
  try { if (navigator.share) { await navigator.share({title: t.t, text, url}); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text + "\n" + url); toast("Copied. Paste it into a chat."); } catch (e) { toast(url, 6000); } };
MODES.thread = () => { const t = threadActive(); t ? threadShow(t, Math.max(0, threadSaved(t).i)) : threadAll(); };
const routeHashThread = routeHash;
routeHash = function (initial) {
  let h = ""; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  const [, id, at] = /^thread(?:\/([\w-]+))?(?:\/(\w+))?$/.exec(h) || [], t = threadBy(id);
  if (!D.threads || !/^thread(\/|$)/.test(h)) return routeHashThread(initial);
  routing = true;
  try { !t ? threadAll() : at === "end" ? threadEnd(t) : t.stops[at - 1] ? threadShow(t, at - 1) : threadIntro(t); } finally { routing = false; }
};
