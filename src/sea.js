/* What if this route closed? Five narrow seas. You shut one, watch the ships, and follow the effect home to Lagos.
   The paths are real sea lanes, simplified. The arrows for Lagos are our own reading, and the page says so. */
Object.assign(FIND_ART, {
  barrel: ["#C2412D", '<g class="m"><path fill="#16232a" d="M-9-12Q0-15 9-12L10 0 9 12Q0 15-9 12L-10 0Z"/><path stroke="#ffd081" stroke-width="2" fill="none" d="M-9.500-5Q0-2 9.500-5M-9.500 5Q0 8 9.500 5"/><path fill="#fff6e2" d="M0-2Q4 3 0 5-4 3 0-2Z"/></g>'],
  wheat: ["#A8640A", '<path stroke="#fff6e2" stroke-width="2" d="M0 16V-4"/><g class="m" fill="#ffd081"><path d="M0-15Q4-10 0-5-4-10 0-15ZM-1-3Q-9-3-9-10-2-10-1-3ZM1-3Q9-3 9-10 2-10 1-3ZM-1 5Q-9 5-9-2-2-2-1 5ZM1 5Q9 5 9-2 2-2 1 5Z"/></g>'],
  lock: ["#2F7FB5", '<path fill="#fff6e2" d="M-20 2H-7V20H-20Z"/><path fill="#d8e3e2" d="M7 9H20V20H7Z"/><path fill="#7cc3c9" d="M-7 2H7V20H-7Z"/><g class="m"><path fill="#16232a" d="M-11-5H10L6 2H-8Z"/><path fill="#dc5841" d="M-6-11H0V-5H-6Z"/><path fill="#ffd081" d="M1-9H6V-5H1Z"/></g>'],
  crate: ["#0D6070", '<g class="m"><path fill="#ed865b" d="M-14-7H14V10H-14Z"/><path stroke="#16232a" stroke-width="1.500" d="M-9-7V10M-4-7V10M4-7V10M9-7V10"/><path fill="#fff6e2" d="M-3-3H3V6H-3Z"/></g>'],
  coin: ["#3F7467", '<g class="m"><circle r="12" fill="#ffd081"/><path stroke="#16232a" stroke-width="2.200" fill="none" d="M-5 6V-6L5 6V-6M-8-2H8M-8 2H8"/></g>'],
  gate: ["#7cc3c9", '<path fill="#fff6e2" d="M-15-12H-9V14H-15ZM9-12H15V14H9Z"/><path fill="#dc5841" d="M-15-15H-9V-11H-15ZM9-15H15V-11H9Z"/><g class="m"><path fill="#16232a" d="M-6 4H6L4 9H-4Z"/><path fill="#ffd081" d="M-3-2H3V4H-3Z"/></g>'],
  shut: ["#dc5841", '<path fill="#fff6e2" d="M-15-12H-9V14H-15ZM9-12H15V14H9Z"/><path fill="#16232a" d="M-15-5H15V4H-15Z"/><path fill="#ffd081" d="M-12-5H-7L-10 4H-15ZM-2-5H3L0 4H-5ZM8-5H13L10 4H5Z"/>']
});
const seaGates = () => D.sea?.gates || [];
const seaBy = id => seaGates().find(g => g.id === id);
const seaTried = g => (saved.sea || []).includes(g.id);
const seaWord = n => ["Little change", "Up a bit", "Up a lot"][n];
let seaView = null; // {g, step}: step is "open", "closed" or "lagos"

/* ---------- ships on the globe ---------- */
G.sea = root.insert("g", ".finds").attr("class", "seaships");
let seaShips = [], seaFrame = 0;
function seaLine(id) {
  const pts = D.sea.paths[id], legs = pts.slice(1).map((p, i) => ({at: d3.geoInterpolate(pts[i], p), d: d3.geoDistance(pts[i], p)})), all = d3.sum(legs, l => l.d);
  return t => { let left = t * all; for (const l of legs) { if (left <= l.d) return l.at(l.d ? left / l.d : 0); left -= l.d; } return pts[pts.length - 1]; };
}
/* A ship already at sea carries on from the nearest point of its new route, so closing a gate looks like a change of course. */
function seaLaunch(list) {
  const was = seaShips.map(s => s.c);
  seaShips = list.flatMap(([id, kind], r) => {
    if (kind === "land") return [];
    const at = seaLine(id), n = Math.min(6, Math.max(3, Math.round(d3.geoLength({type: "LineString", coordinates: D.sea.paths[id]}) * 2)));
    return d3.range(n).map(i => {
      let t = (i + .5 + r * .3) / n % 1; const c = was.pop();
      if (c) { const near = d3.least(d3.range(0, 1, .01), u => d3.geoDistance(at(u), c)); if (d3.geoDistance(at(near), c) < .08) t = near; }
      return {at, t, kind, speed: .000028 / d3.geoLength({type: "LineString", coordinates: D.sea.paths[id]}) * 2.4, c: at(t)};
    });
  });
  if (seaView?.step !== "open") for (const c of seaView?.g.stuck || []) seaShips.push({c, still: true, kind: "sea"});
  G.sea.selectAll("g").data(seaShips).join(e => { const n = e.append("g"); n.append("path").attr("class", "hull").attr("d", "M-8 1H8L5.500 6H-5.500Z"); n.append("path").attr("class", "load").attr("d", "M-5-4H4V1H-5Z"); return n; }).attr("class", d => "seaship " + d.kind + (d.still ? " still" : ""));
}
function seaPlace() {
  if (!seaShips.length) return;
  const k = S.proj === "globe" ? 1 : S.k;
  G.sea.selectAll("g").attr("transform", d => { const p = visibleOnGlobe(d.c) && projection(d.c); return p ? `translate(${p}) scale(${1 / k})` : null; }).attr("display", d => visibleOnGlobe(d.c) ? null : "none");
}
function seaSail(now, last = now) {
  if (S.mode !== "sea" || !seaShips.length) { seaFrame = 0; return; }
  const dt = Math.min(60, now - last);
  for (const s of seaShips) if (!s.still) { s.t = (s.t + dt * s.speed) % 1; s.c = s.at(s.t); }
  seaPlace(); seaFrame = requestAnimationFrame(n => seaSail(n, now));
}
function seaClear() { cancelAnimationFrame(seaFrame); seaFrame = 0; seaShips = []; G.sea.selectAll("*").remove(); }
const seaRender = render; render = function () { seaRender(); seaPlace(); };

const seaFindList = findList;
findList = function () {
  if (S.mode !== "sea") return seaFindList();
  if (seaView) { const {g, step} = seaView, shut = step !== "open"; return [{id: g.id + (shut ? "-shut" : "-gate"), n: g.n + (shut ? ", closed" : ", open"), c: g.c, art: shut ? "shut" : "gate", met: shut, open: () => shut ? seaShow(g, "open") : seaShow(g, "closed")}]; }
  return seaGates().map(g => ({id: "sea-" + g.id, n: g.n, c: g.c, art: g.art, colour: g.col, met: seaTried(g), open: () => seaShow(g, "open")}));
};

function seaMap(move) {
  const {g, step} = seaView, shut = step !== "open", now = shut ? g.after : g.before;
  const line = (id, cls) => ({geo: {type: "LineString", coordinates: D.sea.paths[id]}, cls});
  findActive = g.id + (shut ? "-shut" : "-gate");
  setRoutes([...(shut ? g.old.map(id => line(id, "gone")) : []), ...now.flatMap(([id, kind]) => kind === "land" ? [line(id, "land")] : [line(id, "glow"), line(id, kind)])]);
  G.routes.selectAll("path").attr("class", d => "route sea-" + d.cls);
  setPins([{c: LAGOS, t: "Lagos"}]);
  if (move) { seaLaunch(now); cancelAnimationFrame(seaFrame); seaFrame = 0; if (motionTime(1)) seaFrame = requestAnimationFrame(seaSail); }
  // The last step pulls back until Lagos is in sight too.
  const [c, k] = !shut ? g.view : step === "lagos" && g.view2[1] > 1.5 ? [d3.geoInterpolate(g.c, LAGOS)(.45), 1] : g.view2;
  S.quiz = {fit: () => flyToPoint(c, k)}; if (move || step === "lagos") S.quiz.fit();
  banner(shut ? `${g.n}: closed` : null, true); drawFinds(); seaPlace();
}
function seaEnter(g, step) {
  const move = !seaView || seaView.g !== g || (seaView.step === "open") !== (step === "open") || S.mode !== "sea";
  if (S.mode !== "sea") { setMode("sea", true); if (S.proj !== "globe") { mapChoice = "globe"; setProjection("globe"); } } else S.quiz = null;
  seaView = {g, step}; setHash("sea/" + g.id + (step === "open" ? "" : "/" + step)); seaMap(move);
}

/* ---------- the pages ---------- */
const seaTop = `<div class="journey-top"><button class="back" data-mode-go="explore">← Globe</button><button class="lnk" data-act="seaAll">All five gates</button></div>`;
const seaHero = (g, art, small, title) => `<div class="find-hero">${findIcon(art, art === g.art ? g.col : "", "big")}<div><small>${esc(small)}</small><h2>${esc(title)}</h2></div></div>`;
function seaShow(g, step) {
  seaEnter(g, step);
  if (step === "open") return setPanel(`<div class="finds-page sea-page">${seaTop}${seaHero(g, g.art, g.where, g.n)}<div class="btnrow"><button class="btn primary sea-close" data-act="seaStep" data-g="${g.id}" data-s="closed">Close it</button><span class="src">or tap the gate on the globe</span></div>
    <p class="lede">${esc(g.x)}</p>
    <p class="src">The ships on the globe are following a real sea lane.${g.before.some(b => b[1] === "lagos") ? " The gold ones are heading for Lagos." : ""}</p>${findSources(g.src, "Checked on 25 December 2026.")}</div>`);
  if (step === "closed") return setPanel(`<div class="finds-page sea-page">${seaTop}${seaHero(g, "shut", "Closed: " + g.n, g.road)}
    ${g.extra ? `<p class="sea-extra">${esc(g.extra)}</p>` : ""}<p class="lede">${esc(g.go)}</p>
    <h3>Now follow it to Lagos</h3><p class="sea-ask" id="seaask">${esc(g.ask)}</p>
    <div class="opts" role="group" aria-labelledby="seaask">${g.o.map((o, i) => `<button class="opt" data-act="seaGuess" data-i="${i}">${esc(o)}</button>`).join("")}</div>
    <div class="btnrow"><button class="btn" data-act="seaStep" data-g="${g.id}" data-s="open">Open it again</button></div></div>`);
  const pick = seaView.pick = seaPick?.g === g.id ? seaPick.i : null;
  if (!seaTried(g)) { saved.sea = [...(saved.sea || []), g.id]; store.set(saved); }
  const next = seaGates().find(x => !seaTried(x));
  setPanel(`<div class="finds-page sea-page">${seaTop}${seaHero(g, "shut", "Closed: " + g.n, "What reaches Lagos")}
    <p class="sea-ask">${esc(g.ask)}</p>${pick == null || pick === g.a ? "" : `<p class="src">You said: ${esc(g.o[pick])}</p>`}
    <p class="lede sea-why">${esc(g.why)}</p>
    <h3>What might change, and by how much</h3>
    <ul class="sea-things">${D.sea.things.map(([k, n, art]) => { const [d, t] = g.lagos[k]; return `<li>${findIcon(art)}<div><b>${esc(n)}</b><span>${esc(t)}</span></div><strong class="up${d}"><i aria-hidden="true">${d ? "▲".repeat(d) : "●"}</i> ${seaWord(d)}</strong></li>`; }).join("")}</ul>
    <p class="src">These arrows are our own reading, not a forecast. How long a gate stays shut matters most of all.</p>
    <section><h3>${esc(g.real[0])}</h3><p class="sea-real">${esc(g.real[1])}</p></section>
    <section><h3>What this helps explain</h3><p class="sea-real">${esc(g.help)}</p></section>
    <div class="thread-think"><small>Something to argue about</small><p>${esc(g.think)}</p><button class="btn primary" data-act="seaShare" data-g="${g.id}">Send this question to someone</button></div>
    <div class="btnrow">${next ? `<button class="btn primary" data-act="seaStep" data-g="${next.id}" data-s="open">Try the next gate: ${esc(next.n)}</button>` : `<button class="btn primary" data-act="seaAll">Compare all five</button>`}<button class="btn" data-act="seaStep" data-g="${g.id}" data-s="open">Open it again</button></div>
    ${findSources(g.src, "Checked on 25 December 2026. Sea lanes are simplified from Eurostat’s SeaRoute map, and extra days assume a ship doing about 26 km an hour.")}</div>`);
}
let seaPick = null;
function seaAll() {
  seaView = null; seaPick = null; if (S.mode !== "sea") { setMode("sea", true); if (S.proj !== "globe") { mapChoice = "globe"; setProjection("globe"); } } else { S.quiz = null; banner(null); setPins([]); }
  seaClear(); setRoutes([]); findActive = null; setHash("sea"); S.quiz = {fit: () => flyToPoint([62, 14], 1)}; S.quiz.fit(); drawFinds();
  const done = seaGates().filter(seaTried);
  setPanel(`<div class="finds-page sea-page"><button class="back" data-mode-go="explore">← Globe</button><div class="eyebrow">What if?</div><h2>What if this route closed?</h2>
    <p class="lede">Most of the things around you came on a ship. The sea looks wide open, but ships keep squeezing through the same few narrow places. Shut one, and see what happens at home.</p>
    <ul class="today-list">${seaGates().map(g => `<li><button class="today-row find-row" data-act="seaStep" data-g="${g.id}" data-s="open">${findIcon(g.art, g.col)}<span><b>${esc(g.n)}</b><small>${seaTried(g) ? "You closed this one" : esc(g.where)}</small></span></button></li>`).join("")}</ul>
    ${done.length > 1 ? `<h3>What you’ve found so far</h3><div class="sea-tablewrap"><table class="sea-table"><thead><tr><th scope="col">In Lagos</th>${done.map(g => `<th scope="col">${findIcon(g.art, g.col)}<span class="sr">${esc(g.n)}</span></th>`).join("")}</tr></thead><tbody>${D.sea.things.map(([k, n]) => `<tr><th scope="row">${esc(n)}</th>${done.map(g => `<td class="up${g.lagos[k][0]}"><i aria-hidden="true">${g.lagos[k][0] ? "▲".repeat(g.lagos[k][0]) : "●"}</i><span class="sr">${seaWord(g.lagos[k][0])}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="src">▲▲ up a lot, ▲ up a bit, ● little change. Our own reading.</p>` : ""}</div>`);
}

/* ---------- ways in ---------- */
function seaCard(g, label) {
  return `<button class="sea-card" style="--thread:${g ? g.col : "#C2412D"}" data-act="${g ? "seaStep" : "seaAll"}" ${g ? `data-g="${g.id}" data-s="open"` : ""}>${findIcon(g ? "gate" : "shut")}<span><small>${label}</small><b>${g ? `What if ${esc(g.id === "turkish" ? "these straits" : "this route")} closed?` : "What if this route closed?"}</b><span>${g ? esc(g.n) : "Shut a sea gate and follow the price to Lagos"}</span></span></button>`;
}
const seaHome = () => { const n = seaGates().filter(seaTried).length; return seaGates().length ? seaCard(null, n ? `${n} of ${seaGates().length} gates closed` : "Try it on the globe") : ""; };
function seaFoot(g, label) {
  const at = panel.querySelector(".thread-foot, .journey-sources"), html = `<div class="sea-foot">${seaCard(g, label)}</div>`;
  at ? at.insertAdjacentHTML("beforebegin", html) : panel.insertAdjacentHTML("beforeend", html);
}
const seaSetPanel = setPanel;
setPanel = function (html) {
  seaSetPanel(html);
  if (!D.sea || !["time", "find", "today"].includes(S.mode) || (S.mode === "today" && !panel.querySelector(".today-verdict"))) return;
  let ref = ""; try { ref = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  const g = seaBy(D.sea.links[ref]); if (g) seaFoot(g, "Try it on the globe");
};
const seaSelect = selectCountry;
selectCountry = function (k, fly, keepMode) {
  seaSelect(k, fly, keepMode); const g = seaGates().find(g => g.near.includes(String(k)));
  if (g && S.mode === "explore") seaFoot(g, "A narrow sea near here");
};
const seaPopView = popView;
popView = function () {
  if (S.mode !== "sea" || !VIEW.length) return seaPopView();
  VIEW.length = 0; hidePeek(); const v = seaView; seaView = null; v ? seaShow(v.g, v.step) : seaAll();
};
const seaSetMode = setMode;
setMode = function (m, silent) { if (m !== "sea") { seaView = null; seaClear(); } return seaSetMode(m, silent); };
const seaThreadGo = threadGo;
threadGo = ref => ref.startsWith("sea") ? (g => g ? seaShow(g, "open") : seaAll())(seaBy(ref.split("/")[1])) : seaThreadGo(ref);
MODES.sea = seaAll;
ACT.seaAll = seaAll;
ACT.seaStep = el => { seaPick = null; seaShow(seaBy(el.dataset.g), el.dataset.s); };
ACT.seaGuess = el => { const {g} = seaView; seaPick = {g: g.id, i: Number(el.dataset.i)}; seaShow(g, "lagos"); };
ACT.seaShare = async el => { const g = seaBy(el.dataset.g), url = shareURL("sea/" + g.id), text = g.think;
  try { if (navigator.share) { await navigator.share({title: "What if this route closed?", text, url}); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text + "\n" + url); toast("Copied. Paste it into a chat."); } catch (e) { toast(url, 6000); } };
const routeHashSea = routeHash;
routeHash = function (initial) {
  let h = ""; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  const [, id, step] = /^sea(?:\/([\w-]+))?(?:\/(\w+))?$/.exec(h) || [], g = seaBy(id);
  if (!D.sea || !/^sea(\/|$)/.test(h)) return routeHashSea(initial);
  routing = true; try { g ? seaShow(g, ["closed", "lagos"].includes(step) ? step : "open") : seaAll(); } finally { routing = false; }
};
