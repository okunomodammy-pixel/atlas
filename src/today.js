/* Today's question: guess, look at the map, read the evidence, then explain it in your own words.
   Everyone sees the same question on the same day, so a family can talk about it. */
const TODAY_REST = 7; // days before a question is asked afresh
const todayList = () => D.today?.questions || [];
const todayQuestion = () => { const n = todayList().length; return n ? todayList()[(((DAY() - D.today.start) % n) + n) % n] : null; };
const todayRecord = q => saved.today?.[q.id];
const todayFresh = (q, r = todayRecord(q)) => !r || (q === todayQuestion() && DAY() - r.d >= TODAY_REST);
const todayDate = d => new Date(d * 864e5).toLocaleDateString("en-GB", {day: "numeric", month: "long", timeZone: "UTC"});
let todayRetry = null;
function todayCard() {
  const q = todayQuestion(); if (!q) return "";
  const fresh = todayFresh(q);
  return `<section class="today-card" aria-label="Today's question"><small>Today’s question · ${esc(D.today.lenses[q.lens])}</small><h2>${esc(q.q)}</h2>
    <button class="btn primary" data-act="today">${fresh ? "Make a guess" : "See your answer"}</button></section>`;
}
function todayMap(q, open) {
  const m = q.map, keys = list => list.map(c => byC3.get(c));
    // Neutral until there is a guess, so the map invites a closer look without giving the answer away.
  colorGroups(open ? [[m.a, "var(--sel)"], [m.b, "var(--c-sa)"]] : [[[...m.a, ...m.b], "var(--nb)"]], {fly: false, dim: false});
  legend(open ? [["--sel", m.la], ...(m.lb ? [["--c-sa", m.lb]] : [])] : null);
  setPins(open ? m.pins.map(([x, y, t]) => ({c: [x, y], t})) : []);
  setRoutes(open && m.route ? [{geo: {type: "LineString", coordinates: m.route}}] : []);
  const pts = [...keys([...m.a, ...m.b]).map(k => centroid.get(k)).filter(Boolean), ...m.pins.map(p => [p[0], p[1]]), ...(m.route || [])];
  const fit = () => {
    const box = {type: "MultiPoint", coordinates: pts}, lone = pts.length < 3;
    if (lone && featByKey.has(keys(m.a)[0])) flyTo(featByKey.get(keys(m.a)[0]), {pad: .5, maxk: 7, duration: 0});
    else flyTo(box, {pad: .72, maxk: 6, duration: 0});
  };
  S.quiz = {fit, onSea() {}, onClick() {}};
  fit();
}
function todayShow(q) {
  const r = todayRecord(q), ask = todayRetry === q.id || todayFresh(q), order = q.opts.map((_, i) => (i + q.id.length) % q.opts.length);
  if (S.mode !== "today") setMode("today", true);
  setHash("today/" + q.id); stopQuiz(); todayMap(q, !ask);
  const head = `<div class="journey-top"><button class="back" data-mode-go="explore">← Home</button><button class="lnk" data-act="todayPast">All questions</button></div>
    <div class="eyebrow">${q === todayQuestion() ? "Today’s question" : "Question"} · ${esc(D.today.lenses[q.lens])}</div><h2>${esc(q.q)}</h2>`;
  if (ask) {
    setPanel(`<div class="today">${head}<p class="lede">${esc(q.hook)}</p>
      ${r ? `<p class="today-again">You answered this on ${todayDate(r.d)}. Choose again, and we’ll show you whether your view has changed.</p>` : ""}
      <p><b>${q.a == null ? "There’s no single right answer. Where do you lean?" : "What’s your guess?"}</b></p>
      <div class="opts">${order.map(i => `<button data-act="todayPick" data-q="${q.id}" data-i="${i}">${esc(q.opts[i])}</button>`).join("")}</div></div>`);
    return;
  }
  const judged = q.a == null, ok = r.g === q.a, [label, kind, to] = q.go;
  const verdict = judged ? "Your view, tested" : ok ? "Good guess" : "Not quite, and now you know why";
  setPanel(`<div class="today">${head}
    <div class="today-verdict" role="status" id="today-verdict" tabindex="-1"><b>${verdict}</b>
      <p>You chose: ${esc(q.opts[r.g])}.${!judged && !ok ? ` The evidence points to: <b>${esc(q.opts[q.a])}</b>.` : ""}</p>
      ${judged ? `<p>${esc(q.views[r.g])}</p>` : ""}
      ${r.p ? `<p class="today-again">On ${todayDate(r.p.d)} you chose: ${esc(q.opts[r.p.g])}. ${r.p.g === r.g ? "You still think so." : "You’ve changed your mind. What convinced you?"}</p>` : ""}</div>
    <p class="lede">${esc(q.reveal)}</p>
    <div class="field-note"><b>Think twice</b><p>${esc(q.twist)}</p></div>
    <div class="mm"><h4>Talk about it</h4><p>${esc(q.talk)}</p></div>
    <label for="today-note"><b>Explain it in your own words</b><br>One or two sentences, as if to a friend.</label>
    <textarea class="journey-note" id="today-note" data-tnote="${q.id}" maxlength="600" placeholder="I think it’s because…">${esc(r.n || "")}</textarea>
    <p class="src">Saved on this device only.</p>
    <div class="btnrow"><button class="btn primary" data-act="todayGo" data-kind="${kind}" data-to="${esc(to)}">${kind === "j" ? "Take the journey: " : "Keep going: "}${esc(label)}</button><button class="btn" data-act="todayAgain" data-q="${q.id}">Answer it again</button></div>
    <details class="journey-detail journey-sources"><summary>Sources</summary>${q.src.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join("")}<p>Checked on 24 December 2026.${q.map.route ? " The route on the map is a sketch." : ""}</p></details></div>`);
}
function todayPast() {
  if (S.mode !== "today") setMode("today", true);
  setHash("today/all"); stopQuiz(); clearMap(); resetView();
  const now = todayQuestion(), met = todayList().filter(todayRecord), rest = todayList().filter(q => q !== now && !todayRecord(q));
  const changed = met.filter(q => todayRecord(q).p && todayRecord(q).p.g !== todayRecord(q).g).length;
  const row = q => { const r = todayRecord(q); return `<li><button class="today-row" data-act="todayOpen" data-q="${q.id}"><small>${esc(D.today.lenses[q.lens])}${r ? ` · ${todayDate(r.d)}` : ""}</small><b>${esc(q.q)}</b>${r ? `<span>You chose: ${esc(q.opts[r.g])}</span>${r.n ? `<q>${esc(r.n)}</q>` : ""}` : ""}</button></li>`; };
  setPanel(`<div class="today"><button class="back" data-mode-go="explore">← Home</button><div class="eyebrow">Questions</div><h2>What you’ve been thinking about</h2>
    <p>${met.length} of ${todayList().length} questions answered${changed ? `. You’ve changed your mind on ${changed}` : ""}.</p>
    ${now && !todayRecord(now) ? `<h4>Today</h4><ul class="today-list">${row(now)}</ul>` : ""}
    ${met.length ? `<h4>Your answers</h4><ul class="today-list">${met.sort((a, b) => todayRecord(b).d - todayRecord(a).d).map(row).join("")}</ul>` : ""}
    ${rest.length ? `<h4>Can’t wait?</h4><ul class="today-list">${rest.map(row).join("")}</ul>` : ""}</div>`);
}
MODES.today = () => { const q = todayQuestion(); if (q) todayShow(q); else setPanel("<h2>Today’s question</h2><p>This copy does not contain the questions. Reopen a complete atlas download to continue.</p>"); };
ACT.today = () => MODES.today();
ACT.todayPast = todayPast;
ACT.todayOpen = el => { const q = todayList().find(x => x.id === el.dataset.q); todayRetry = todayRecord(q) ? null : q.id; todayShow(q); };
ACT.todayAgain = el => { todayRetry = el.dataset.q; todayShow(todayList().find(x => x.id === el.dataset.q)); };
ACT.todayPick = el => {
  const q = todayList().find(x => x.id === el.dataset.q), old = todayRecord(q), g = Number(el.dataset.i);
  // Keep one earlier answer. A second try on the same day replaces today's answer, not the older one.
  const earlier = old ? old.d < DAY() ? {g: old.g, d: old.d} : old.p : null;
  saved.today = {...saved.today, [q.id]: {g, d: DAY(), n: old?.n || "", ...(earlier ? {p: earlier} : {})}};
  store.set(saved); todayRetry = null; todayShow(q); $("#today-verdict")?.focus({preventScroll: true});
};
ACT.todayGo = el => { const {kind, to} = el.dataset;
  if (kind === "m") return setMode(to);
  if (kind === "c") { setMode("explore", true); return selectCountry(byC3.get(to), true); }
  const [id, stop] = to.split("/"); useJourney(id); setMode("journeys", true); visitJourneyStop(journeyData().stops.findIndex(s => s.id === stop)); };
panel.addEventListener("input", e => { const id = e.target.dataset?.tnote; if (!id || !saved.today?.[id]) return;
  saved.today[id].n = e.target.value.slice(0, 600); store.set(saved); });
const routeHashToday = routeHash;
routeHash = function (initial) {
  let h = ""; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  const m = /^today\/([\w-]+)$/.exec(h), q = m && todayList().find(x => x.id === m[1]);
  if (m && D.today) { routing = true; try { if (q) { todayRetry = todayRecord(q) ? null : q.id; todayShow(q); } else if (m[1] === "all") todayPast(); else setMode("today", true), MODES.today(); } finally { routing = false; } return; }
  routeHashToday(initial);
};
