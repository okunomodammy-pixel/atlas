/* Three ways to play with the globe itself: things to find, spin and land, and the AI race.
   All three share one layer of small drawn stickers on the map. */
const findData = () => D.finds || {wonders: [], spins: [], race: {places: [], groups: [], now: null}};
const findKept = (key, id) => { const a = saved[key] || []; if (!a.includes(id)) { saved[key] = [...a, id]; store.set(saved); } };
const foundCount = () => findData().wonders.filter(w => (saved.found || []).includes(w.id)).length;
const raceGroup = id => findData().race.groups.find(g => g[0] === id);

/* Cut-out pictures from src/stickers. build/dist.py puts in the ones the stories ask for, by the name "st-…". */
const STICKERS = {/* __STICKERS__ */};
const STICKER_BG = {"thunder": "#5b4a86", "aral": "#7cc3c9", "moai": "#e08a3c", "crane": "#34477f", "ship": "#f0bf4c", "cable": "#f0bf4c", "trunk": "#34477f", "akara": "#f0bf4c", "igbo": "#0d6070", "giraffe": "#7cc3c9", "jollof": "#2f7fb5", "seeds": "#5b4a86", "penguin": "#7cc3c9", "benin": "#0d6070", "askia": "#2f7fb5", "fort": "#e08a3c", "mexico": "#f0bf4c", "carrack": "#7cc3c9", "istanbul": "#c4633f", "pepper": "#0d6070", "press": "#0d6070", "train": "#f0bf4c", "lectern": "#7cc3c9", "charter": "#2f7fb5", "shoes": "#5f9fc4", "sewing": "#7cc3c9", "computer": "#e08a3c", "coffee": "#5b4a86", "flag": "#f0bf4c", "podium": "#7cc3c9", "geiger": "#c4633f", "passbook": "#5f9fc4", "chairs": "#0d6070", "oil": "#f0bf4c", "runner": "#c4633f", "trieste": "#174c60"};
/* Each drawing fits a circle of radius 20 around 0,0. The part marked "m" moves when it is opened. */
const FIND_ART = {
  ship: ["#7cc3c9", '<path fill="#e9c98f" d="M-20-20H20V-11H-20Z"/><g class="m"><path fill="#16232a" d="M-16 5H17L13 12H-12Z"/><path fill="#dc5841" d="M-11-1h7v6h-7z"/><path fill="#ffd081" d="M-3-1h7v6h-7zM-7-7h7v6h-7z"/><path fill="#0d6070" d="M5-1h6v6H5z"/><path fill="#fff6e2" d="M12-6h3V5h-3z"/></g><path stroke="#fff6e2" stroke-width="1.6" fill="none" d="M-19 15q4-3 8 0t8 0 8 0 8 0"/>'],
  octopus: ["#174c60", '<path d="M-20 12Q0 5 20 13" stroke="#ffd081" stroke-width="3" fill="none"/><g class="m"><path fill="#ed865b" d="M-9 1Q-11-15 0-15 11-15 9 1Q13 10 16 6M9 1Q8 13 3 5Q1 14-3 5-8 13-9 1Q-13 10-16 6"/><path d="M-9 2q-3 7-7 4M9 2q3 7 7 4M-5 4q-2 9-6 8M5 4q2 9 6 8M0 4v10" stroke="#ed865b" stroke-width="3.4" stroke-linecap="round" fill="none"/><circle cx="-3.6" cy="-6" r="2.4" fill="#fff"/><circle cx="3.6" cy="-6" r="2.4" fill="#fff"/><circle cx="-3" cy="-5.6" r="1.2"/><circle cx="4.2" cy="-5.6" r="1.2"/></g>'],
  axe: ["#8a5b3c", '<path fill="#6d442b" d="M-20 6Q-6 1 6 6T20 5V20H-20Z"/><path fill="#ffd081" d="M4-19-5-6h5l-4 9L8-9H2l6-10z" opacity=".95"/><g class="m"><path fill="#c9d3d2" d="M-9 14Q-13 5-6 0L4-1Q11 6 7 14Q-1 18-9 14Z"/><path fill="#94a5a6" d="M7 14Q-1 18-9 14L-8 11Q-1 14 8 11Z"/></g>'],
  pot: ["#d8a35d", '<path fill="#7d4a2c" d="M-20 9H20V20H-20Z"/><g class="m"><path fill="#3f7467" d="M-6-9H6L5-5Q13-1 11 6 8 13 0 13T-11 6Q-13-1-5-5Z"/><path stroke="#a8d0b3" stroke-width="1.4" fill="none" d="M-10 1Q0 6 10 1M-10 5Q0 10 10 5"/><path fill="#a8d0b3" d="M-7-11H7v2.4H-7z"/></g><g fill="#dc5841"><circle cx="-14" cy="13" r="2"/><circle cx="13" cy="14" r="2"/><circle cx="-5" cy="16" r="1.7"/></g><g fill="#fff6e2"><circle cx="-9" cy="15" r="1.7"/><circle cx="5" cy="16" r="2"/></g>'],
  books: ["#f0c987", '<circle cx="11" cy="-10" r="5" fill="#fff6e2"/><path fill="#d79a4f" d="M-20 7Q-8 0 4 6T20 4V20H-20Z"/><path fill="#5f7680" d="M-13 0H13V13H-13Z"/><g class="m"><path fill="#dc5841" d="M-9-6h5V2h-5z"/><path fill="#0d6070" d="M-3-9h5V2h-5z"/><path fill="#fff6e2" d="M3-5h5V2H3z"/></g><path fill="#43565e" d="M-13 1H13V4H-13ZM-2 5h4v4h-4z"/>'],
  giraffe: ["#7cc3c9", '<path fill="#2e8490" d="M-20 11Q0 7 20 11V20H-20Z"/><g class="m"><path fill="#f0b75a" d="M-3 7 0-12-2-16 2-14 8-12 8-9 4-8 5 7Z"/><g fill="#a5602f"><circle cx="1.6" cy="-6" r="1.4"/><circle cx="2.4" cy="-1" r="1.5"/><circle cx="0" cy="3" r="1.3"/></g><circle cx="4.4" cy="-11.4" r=".9"/><path fill="#7d3f28" d="M-15 5H15Q12 14 7 14H-8Q-13 14-15 5Z"/><path fill="#dc5841" d="M-12-8Q-5-3-11 5H-13Z"/></g>'],
  akara: ["#0d6070", '<path fill="#16232a" d="M-15 1H15Q14 14 0 14T-15 1Z"/><path fill="#ed865b" d="M-15 1Q0 5 15 1T-15 1Z"/><g class="m"><circle cx="-7" cy="-1" r="4.6" fill="#c96a2f"/><circle cx="1" cy="-4" r="5" fill="#dd8440"/><circle cx="8" cy="-1" r="4.4" fill="#c96a2f"/></g><path d="M-8-9q-2-3 0-6M1-12q-2-3 0-5M9-9q-2-3 0-6" stroke="#fff6e2" stroke-width="1.6" stroke-linecap="round" fill="none"/>'],
  rice: ["#2f7fb5", '<path fill="#fff6e2" d="M-16 2H16Q13 13 0 13T-16 2Z"/><path fill="#d8e3e2" d="M-9 11Q0 14 9 11V14H-9Z"/><g class="m"><path fill="#dc5841" d="M-14 2Q-9-9 0-9T14 2Z"/><path fill="#ffd081" d="M-7-3Q0-8 8-3L12-6V2L8-1Q0 2-7-3Z"/><circle cx="-3" cy="-3.4" r=".9"/><path fill="#5a9a5a" d="M-10 0h4v2h-4z"/></g>'],
  wreck: ["#f3cf95", '<path fill="#d9a35f" d="M-20 9Q-8 5 3 9T20 8V20H-20Z"/><g class="m"><path fill="#9a4b32" d="M-15 1 14-3 10 10-9 11Z"/><path fill="#6d3323" d="M-9 11 10 10 11 6-11 8Z"/><path fill="#c6704b" d="M-3-9 7-10V-2L-4-1Z"/><path stroke="#6d3323" stroke-width="1.6" d="M1-10-1-17"/></g><path d="M12 14h5M-16 14h6" stroke="#fff6e2" stroke-width="1.6" stroke-linecap="round"/>'],
  vault: ["#22577c", '<path fill="#e9f2f4" d="M-20 8-6-9 4 0 11-7 20 4V20H-20Z"/><path fill="#7f98a6" d="M-6-3H6V15H-6Z"/><g class="m"><path fill="#ffd081" d="M-3 3H3V15H-3Z"/><path d="M0 11V6M0 8q-3 0-3-3M0 7q3 0 3-3" stroke="#3c7a4e" stroke-width="1.5" fill="none"/></g><g fill="#fff"><circle cx="-13" cy="-9" r="1.2"/><circle cx="1" cy="-13" r="1.2"/><circle cx="13" cy="-13" r="1.2"/></g>'],
  moai: ["#ed865b", '<circle cx="-9" cy="-7" r="5" fill="#ffd081"/><path fill="#4f8a5b" d="M-20 10Q0 5 20 10V20H-20Z"/><g class="m"><path fill="#5c6b70" d="M-5-15H7Q10-6 8 2L10 12H-6L-5 3Q-8-6-5-15Z"/><path fill="#3d4a50" d="M-5-9H8V-6H3V1H-1V-6H-5ZM-2 4H5V6H-2Z"/></g>'],
  penguin: ["#7cc3c9", '<path fill="#f3dba6" d="M-20 9Q0 4 20 9V20H-20Z"/><g class="m"><path fill="#16232a" d="M0-15Q8-15 8-3 10 12 0 13-10 12-8-3-8-15 0-15Z"/><path fill="#fff" d="M0-7Q6-5 5 3 5 11 0 11T-5 3Q-6-5 0-7Z"/><path fill="#ffb23e" d="M-2-9 0-6 2-9ZM-6 12h5v2.4h-5zM1 12h5v2.4H1z"/><circle cx="-3" cy="-10" r="1.1" fill="#fff"/><circle cx="3" cy="-10" r="1.1" fill="#fff"/><path fill="#16232a" d="M-8-2-13 6-7 5ZM8-2 13 6 7 5Z"/></g>'],
  rock: ["", '<g class="m"><path fill="#fff6e2" d="M-11 7-8-6 1-11 11-4 10 8 0 11Z"/><path fill="#e3c391" d="M-11 7-8-6-1 0 0 11Z"/><path fill="#c8a066" d="M-1 0 11-4 10 8 0 11Z"/></g>'],
  quartz: ["", '<g class="m"><path fill="#fff" d="M-9 9V-3L-5-9-1-3V9Z"/><path fill="#d9e9ee" d="M-1 9V-7L4-13 9-7V9Z"/><path fill="#b7cdd6" d="M4-13 9-7V9H4Z"/></g>'],
  design: ["", '<path fill="#fff" d="M-11-11H11V11H-11Z"/><path d="M-7-5H1V3H7M-7 1H-3V7H5" stroke="#2f7fb5" stroke-width="1.8" fill="none"/><g class="m"><path fill="#ffd081" d="M4 3 11-8 14-6 7 5 3 7Z"/></g>'],
  machine: ["", '<path fill="#fff" d="M-13-6H13V10H-13Z"/><path fill="#c9d9e0" d="M-13 4H13V10H-13Z"/><g class="m"><path fill="#7d5ba6" d="M-3-12H3V-6H-3Z"/><path stroke="#dc5841" stroke-width="2" d="M0-5V5"/></g><circle cx="0" cy="7" r="3" fill="#16232a"/>'],
  chip: ["", '<path d="M-6-13V13M0-13V13M6-13V13M-13-6H13M-13 0H13M-13 6H13" stroke="#fff" stroke-width="2"/><g class="m"><path fill="#16232a" d="M-9-9H9V9H-9Z"/><path fill="#ffd081" d="M-4-4H4V4H-4Z"/></g>'],
  memory: ["", '<g class="m"><path fill="#16232a" d="M-12 4H12V9H-12Z"/><path fill="#fff" d="M-12-2H12V3H-12Z"/><path fill="#ffd081" d="M-12-8H12V-3H-12Z"/></g>'],
  server: ["", '<path fill="#fff" d="M-9-13H9V13H-9Z"/><g class="m"><path fill="#16232a" d="M-7-11H7V-5H-7ZM-7-3H7V3H-7ZM-7 5H7V11H-7Z"/><g fill="#ffd081"><circle cx="4" cy="-8" r="1.5"/><circle cx="4" cy="0" r="1.5"/><circle cx="4" cy="8" r="1.5"/></g></g>'],
  cable: ["", '<path d="M-14 9Q-4-12 3 0T14-9" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path class="m" d="M-14 9Q-4-12 3 0T14-9" stroke="#ffd081" stroke-width="2.4" fill="none" stroke-dasharray="4 5"/>'],
  speech: ["", '<g class="m"><path fill="#fff" d="M-13-10H13V5H1L-6 12V5H-13Z"/><path d="M-8-5H8M-8 0H3" stroke="#7d5ba6" stroke-width="2.2" stroke-linecap="round"/></g>'],
  people: ["", '<g class="m"><g fill="#fff"><circle cx="-6" cy="-5" r="4"/><path d="M-13 9Q-12 1-6 1T1 9Z"/></g><g fill="#ffd081"><circle cx="6" cy="-3" r="4"/><path d="M-1 11Q0 3 6 3T13 11Z"/></g></g>'],
  globe: ["#0d6070", '<g class="m"><circle r="12" fill="#7cc3c9"/><path fill="#ffd081" d="M-4-10Q3-11 5-5 2-2 5 2 1 9-1 4-5 1-6-3Z"/><ellipse rx="17" ry="5" fill="none" stroke="#fff6e2" stroke-width="2" transform="rotate(-20)"/></g>']
};
for (const n in STICKERS) FIND_ART["st-" + n] = [STICKER_BG[n] || "#143c4c", `<image class="m" href="${STICKERS[n]}" x="-16" y="-16" width="32" height="32"/>`];
const findDraw = (art, colour) => { const a = FIND_ART[art]; return `<circle r="20" fill="${colour || a[0]}"/>${a[1]}`; };
let findClip = 0;
const findIcon = (art, colour, cls = "") => { if (art.startsWith("st-")) return `<span class="${cls === "big" ? "find-stick" : "find-icon stick"}" aria-hidden="true"><img src="${STICKERS[art.slice(3)]}" alt="" draggable="false"></span>`; const id = "fc" + (++findClip); return `<svg class="find-icon ${cls}" viewBox="-22 -22 44 44" aria-hidden="true"><clipPath id="${id}"><circle r="20"/></clipPath><circle r="22" fill="#fff6e2"/><g clip-path="url(#${id})">${findDraw(art, colour)}</g></svg>`; };

/* ---------- the stickers on the map ---------- */
G.finds = root.append("g").attr("class", "finds");
svg.append("defs").append("clipPath").attr("id", "findclip").append("circle").attr("r", 20);
let showStoryPins = false;
let findShown = "", findActive = null;
function findList() {
  if (S.mode === "race") return findData().race.places.map(p => ({id: p.id, n: p.n, c: p.c, art: p.art, colour: raceGroup(p.g)[2], open: () => raceShow(p)}));
  if (S.mode === "time") return timeStickers();
  if (S.mode === "thread") return threadStickers();
  const home = S.mode === "explore" && !S.sel && !S.theme && !S.color && !S.tool && !S.quiz && !VIEW.length;
  return (home && showStoryPins) || S.mode === "find" ? findData().wonders.map(w => ({id: w.id, n: w.n, c: w.c, art: w.art, met: (saved.found || []).includes(w.id), open: () => findShow(w)})) : [];
}
function drawFinds() {
  if (!D.finds || !G.finds) return;
  const list = findList(), key = ["race", "time", "thread", "sea"].includes(S.mode) ? S.mode : list.length ? "wonders" : "";
  $("#spinbtn").hidden = !["explore", "find", "spin"].includes(S.mode);
  if (key !== findShown) { findShown = key; svg.attr("role", key ? "group" : "img"); }
  const g = G.finds.selectAll("g.find").data(list, d => d.id).join(enter => {
    const n = enter.append("g").attr("tabindex", 0).attr("role", "button");
    n.append("path").attr("class", "stalk");
    n.append("circle").attr("class", "spot").attr("r", 5.5);
    const pic = n.append("g").attr("class", "pic");
    pic.append("circle").attr("class", "touch").attr("fill", "transparent");
    pic.append("circle").attr("class", "ring").attr("r", 23);
    // A cut-out sticker has its own white edge, so it stands on the map with nothing behind it.
    pic.append("g").attr("clip-path", d => d.art.startsWith("st-") ? null : "url(#findclip)").html(d => d.art.startsWith("st-") ? `<image class="m" href="${STICKERS[d.art.slice(3)]}" x="-25" y="-25" width="50" height="50"/>` : findDraw(d.art, d.colour));
    n.select(".spot").style("fill", d => d.art.startsWith("st-") && d.colour || null);
    return n;
  }).attr("class", d => `find${d.art.startsWith("st-") ? " free" : ""}${d.met ? " met" : ""}${d.id === findActive ? " on" : ""}`)
    .attr("aria-label", d => `${S.mode === "race" ? "AI race" : S.mode === "time" ? "In " + timeYear : S.mode === "thread" ? "On this thread" : S.mode === "sea" ? "Sea gate" : d.met ? "Found" : "Something to find"}: ${d.n}`)
    .on("click", (e, d) => { e.stopPropagation(); d.open(); })
    .on("keydown", (e, d) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); d.open(); } });
  // A dot marks the place and the picture stands beside it, so it never hides what it is about.
  // Neighbours never crowd each other: the later one waits until there is room, so zooming in uncovers more.
  const k = S.proj === "globe" ? 1 : S.k, size = findSize(), gap = W < 600 ? 38 : 46, placed = [];
  const order = [...list].sort((a, b) => (b.id === findActive) - (a.id === findActive));
  const spot = new Map(order.map(d => {
    const p = projection(d.c), at = p && (S.proj === "globe" ? p : S.t.apply(p));
    if (!p || !visibleOnGlobe(d.c) || placed.some(q => Math.hypot(q[0] - at[0], q[1] - at[1]) < gap)) return [d.id, null];
    placed.push(at); return [d.id, p];
  }));
  g.attr("display", d => spot.get(d.id) && !findSide.get(d.id)?.wait ? null : "none")
    .attr("transform", d => { const p = spot.get(d.id); return p ? `translate(${p}) scale(${size * (d.id === findActive ? 1.2 : 1) / k})` : null; });
  g.select(".touch").attr("r", d => Math.max(24, 22 / (size * (d.id === findActive ? 1.2 : 1))));
  findStand(g); clearTimeout(findTimer); findTimer = setTimeout(findSettle, 170);
}
const FIND_ARM = 36, FIND_SIDES = [-90, -45, -135, 0, 180, 45, 135, 90, -68, -112, -22, -158, 22, 158, 68, 112], findSide = new Map(); let findTimer = 0;
const findSize = () => W < 600 ? .58 : .72;
const findAt = (id, less = 0) => { const a = (findSide.get(id)?.a ?? -90) * Math.PI / 180, arm = (findSide.get(id)?.arm || FIND_ARM) - less; return [Math.cos(a) * arm, Math.sin(a) * arm]; };
function findStand(g) { g.select(".pic").attr("transform", d => `translate(${findAt(d.id)})`); g.select(".stalk").attr("d", d => `M0 0L${findAt(d.id, 22)}`); }
/* Once the map stops moving, each picture picks the side that hides least: names first, then other pictures and lines, then land. */
function findSettle() {
  if (!G.finds || !W) return;
  const rect = svg.node().getBoundingClientRect(), all = G.finds.selectAll("g.find"), k = S.proj === "globe" ? 1 : S.k, used = [], size = findSize();
  const spots = new Map(all.data().map(d => { const p = projection(d.c), at = p && visibleOnGlobe(d.c) && (S.proj === "globe" ? p : S.t.apply(p)); return [d.id, at]; }));
  const on = all.filter(function (d) { return spots.get(d.id) && (this.getAttribute("display") !== "none" || findSide.get(d.id)?.wait); });
  // A name with a dot on it moves just above or below the dot. Buttons and tags count as things to keep clear of.
  const texts = [...svg.node().querySelectorAll(".labels text, .histlabels text, .pinlab text")], dots = on.data().map(d => spots.get(d.id));
  for (const t of texts) { if (!t.closest(".countrylabels, .countries, .histlabels")) continue; t.removeAttribute("dy"); const r = t.getBoundingClientRect(); if (!r.width) continue;
    const q = dots.find(q => q[0] > r.left - rect.left - 5 && q[0] < r.right - rect.left + 5 && q[1] > r.top - rect.top - 4 && q[1] < r.bottom - rect.top + 4);
    if (q) t.setAttribute("dy", q[1] > (r.top + r.bottom) / 2 - rect.top ? "-.95em" : ".95em"); }
  const names = [...texts, ...document.querySelectorAll(".mapwrap .zoom, #spinbtn, #awakebtn, #banner, #timebar, .mapwrap .legend")].map(t => t.getBoundingClientRect()).filter(r => r.width).map(r => [r.left - rect.left, r.top - rect.top, r.right - rect.left, r.bottom - rect.top]);
  const top = Math.max(0, ...[...document.querySelectorAll(".mapwrap .search")].map(e => e.getBoundingClientRect().bottom - rect.top)), line = [];
  G.routes.selectAll("path").each(function () { const n = this.getTotalLength(); for (let i = 0; i <= 30 && n; i++) { const q = this.getPointAtLength(n * i / 30); line.push(S.proj === "globe" ? [q.x, q.y] : S.t.apply([q.x, q.y])); } });
  const data = on.data().sort((a, b) => (b.id === findActive) - (a.id === findActive));
  for (const d of data) {
    const at = spots.get(d.id), s = size * (d.id === findActive ? 1.2 : 1), r = 23 * s, was = findSide.get(d.id)?.a;
    let best = null;
    for (const arm of [FIND_ARM, 54, 74, 92]) FIND_SIDES.forEach((a, i) => {
      const x = at[0] + Math.cos(a * Math.PI / 180) * arm * s, y = at[1] + Math.sin(a * Math.PI / 180) * arm * s, near = (q, m) => Math.hypot(q[0] - x, q[1] - y) < m;
      const crowd = used.some(q => near(q, r + q[2] + 1));
      let cost = i * .05 + (arm - FIND_ARM) * .05 - (a === was ? .3 : 0) + (crowd ? 20 : 0);
      for (const n of names) if (Math.hypot(x - Math.max(n[0], Math.min(x, n[2])), y - Math.max(n[1], Math.min(y, n[3]))) < r) cost += 4;
      for (const o of data) if (o !== d && near(spots.get(o.id), r + 4)) cost += 3;
      if (line.some(q => near(q, r))) cost += 1.5;
      if (x < r || x > W - r || y < top + r || y > H - r) cost += 6;
      if ((!best || cost < best.cost) && document.elementsFromPoint(x + rect.left, y + rect.top).some(e => e.parentNode === G.countries.node())) cost += .6;
      if (!best || cost < best.cost) best = {a, arm, cost, x, y, crowd};
    });
    const wait = best.crowd && d.id !== findActive;
    if (!wait) used.push([best.x, best.y, r]);
    findSide.set(d.id, {a: best.a, arm: best.arm, wait});
  }
  on.attr("display", d => findSide.get(d.id).wait ? "none" : null); findStand(all);
}
const findRender = render; render = function () { findRender(); drawFinds(); };
const findScale = updateLabelScale; updateLabelScale = function () { findScale(); drawFinds(); };
const findPaint = paint; paint = function () { findPaint(); drawFinds(); };

const findSources = (src, note = "Checked on 24 December 2026.") => `<details class="journey-detail journey-sources"><summary>Sources</summary>${src.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join("")}<p>${note} The drawings are ours.</p></details>`;
const findParts = s => s.map(([h, t]) => `<section class="find-part"><h3>${esc(h)}</h3><p>${esc(t)}</p></section>`).join("");
const lagosLine = c => { const d = km(LAGOS, c); return `<b>${fmt(Math.round(d / 10) * 10)} km</b> from Lagos, heading ${COMPASS_W[compass(bearing(LAGOS, c))]}`; };
function findEnter(mode, hash) { if (S.mode !== mode) setMode(mode, true); else stopQuiz(); setHash(hash); }

/* The home screen's three doors onto the globe. */
function globeRow() {
  if (!D.finds) return "";
  const n = foundCount(), all = findData().wonders.length, r = Object.keys(saved.race || {}).length;
  const tile = (act, art, colour, title, text) => `<button data-act="${act}">${findIcon(art, colour)}<b>${title}</b><span>${text}</span></button>`;
  return `<section class="globe-row" aria-label="Play with the globe">${tile("spin", "globe", "", "Spin the globe", "Land somewhere new")}${D.time ? tile("time", "hourglass", "#7D5BA6", "Travel in time", "Slide back to 1500") : ""}${tile("findAll", "octopus", "", "Things to find", n ? `${n} of ${all} found` : "Browse the clues")}${tile("race", "chip", "#2F7FB5", "The AI race", r ? `${r} of ${findData().race.places.length} explored` : "Ten places behind it")}</section>`;
}

/* ---------- things to find ---------- */
function findShow(w) {
  const first = !(saved.found || []).includes(w.id); findKept("found", w.id);
  findActive = w.id; findEnter("find", "find/" + w.id);
  S.quiz = {fit: () => flyToPoint(w.c, 2.4)};
  setPanel(`<div class="finds-page"><div class="journey-top"><button class="back" data-mode-go="explore">← Globe</button><button class="lnk" data-act="findAll">${foundCount()} of ${findData().wonders.length} found</button></div>
    <div class="find-hero">${findIcon(w.art, "", "big")}<div><small>${first ? "You found it" : "Found"} · ${esc(w.n)}</small><h2>${esc(w.t)}</h2></div></div>
    <p class="lede">${esc(w.x)}</p>
    ${findParts(w.s)}
    <div class="field-note"><b>Wonder about it</b><p>${esc(w.w)}</p></div>
    <p>${lagosLine(w.c)}.</p>
    <div class="btnrow"><button class="btn primary" data-act="findNext">Find another</button><button class="btn" data-act="findGo" data-kind="${w.go[1]}" data-to="${esc(w.go[2])}">${esc(w.go[0])}</button></div>
    ${findSources(w.src, "Checked on 25 December 2026.")}</div>`);
  flyToPoint(w.c, 2.4); drawFinds();
}
function findAll() {
  findActive = null; findEnter("find", "find/all"); resetView();
  const list = findData().wonders, met = w => (saved.found || []).includes(w.id), n = foundCount();
  setPanel(`<div class="finds-page"><button class="back" data-mode-go="explore">← Globe</button><div class="eyebrow">Things to find</div><h2>${n === list.length ? "You found all twelve" : "The globe is hiding things"}</h2>
    <p>${n === list.length ? "Every one is still here to visit again." : "Turn the globe and tap a little picture. Some only appear when you zoom in. If you’re stuck, use a clue."}</p>
    <ul class="today-list">${list.map(w => `<li><button class="today-row find-row" data-act="findOpen" data-id="${w.id}">${met(w) ? findIcon(w.art) : '<span class="find-blank" aria-hidden="true">?</span>'}<span>${met(w) ? `<b>${esc(w.t)}</b><small>${esc(w.n)}</small>` : `<b>${esc(w.hint)}</b><small>Show me where</small>`}</span></button></li>`).join("")}</ul></div>`);
  drawFinds();
}
ACT.findAll = findAll;
ACT.findOpen = el => findShow(findData().wonders.find(w => w.id === el.dataset.id));
ACT.findNext = () => {
  const list = findData().wonders, at = projection.rotate(), here = [-at[0], -at[1]];
  const rest = list.filter(w => !(saved.found || []).includes(w.id)).sort((a, b) => km(here, a.c) - km(here, b.c));
  rest.length ? findShow(rest[0]) : findAll();
};
ACT.findGo = el => { const {kind, to} = el.dataset;
  if (kind === "r") return raceShow(findData().race.places.find(p => p.id === to));
  if (kind === "t") return ACT.todayOpen({dataset: {q: to}});
  if (kind === "j") return ACT.jopen({dataset: {j: to}});
  setMode("explore", true); selectCountry(byC3.get(to), true); };
MODES.find = findAll;

/* ---------- spin and land ---------- */
let spinTimer = null, spinLast = null;
// Countries without a hand-written story still get a true surprise, worked out from the atlas's own figures.
function spinSurprise(f) {
  const ng = D.facts["566"], out = [], times = x => x >= 10 ? fmt(x) : x.toFixed(1).replace(/\.0$/, "");
  const area = f.a / ng.a, density = f.pop && f.pop / f.a, near = f.b.length, age = D.wpp?.[f.c3]?.ma, c = centroid.get(f.key || byC3.get(f.c3));
  if (area > 1.5) out.push(["Bigger than it feels", `You could fit Nigeria inside ${f.n} about ${times(area)} times.`]);
  if (area < .05 && f.a > 0) out.push(["Small, but a whole country", `${f.n} would fit inside Nigeria about ${fmt(1 / area)} times.`]);
  if (f.pop && f.pop < ng.pop / 15) out.push(["Count the people", `For every person in ${f.n}, there are about ${fmt(ng.pop / f.pop)} in Nigeria.`]);
  if (density && density < 12) out.push(["Room to breathe", `On average, only about ${Math.max(1, Math.round(density))} ${Math.round(density) > 1 ? "people live" : "person lives"} on each square kilometre here. In Nigeria it’s about ${fmt(ng.pop / ng.a)}.`]);
  if (density && density > 2 * ng.pop / ng.a) out.push(["Standing room", `Each square kilometre here holds about ${fmt(density)} people on average. In Nigeria it’s about ${fmt(ng.pop / ng.a)}.`]);
  if (age && age > 38) out.push(["Half the country is over " + Math.floor(age), `The middle age here is about ${Math.round(age)}. In Nigeria it’s about ${Math.round(D.wpp.NGA.ma)}. Think what that does to schools, jobs and hospitals.`]);
  if (f.land && near) out.push(["No beach of its own", `${f.n} has no coast. Everything that arrives by sea has to cross ${near === 1 ? "its one neighbour" : "one of its " + near + " neighbours"} first.`]);
  if (near >= 7) out.push(["Busy borders", `${f.n} touches ${near} countries. How many can you name before you look?`]);
  if (!out.length) out.push(["Hello, " + f.n, `${f.n} is about ${area >= 1 ? times(area) + " times the size of Nigeria" : Math.max(1, Math.round(area * 100)) + "% of Nigeria’s size"}${f.pop ? ` and home to about ${shortNum(f.pop)} people` : ""}.`]);
  return out[(DAY() + f.n.length) % out.length];
}
const spinPoint = k => featByKey.has(k) ? labelPoint(featByKey.get(k)) : centroid.get(k);
function spinPick() {
  const told = findData().spins.map(s => byC3.get(s.c3)), been = new Set(saved.landed || []);
  const fresh = told.filter(k => !been.has(k) && k !== spinLast), all = UNKEYS().filter(k => k !== spinLast && k !== "566" && centroid.has(k)), later = all.filter(k => !been.has(k));
  const pool = fresh.length && Math.random() < .7 ? fresh : later.length ? later : all;
  return pool[Math.floor(Math.random() * pool.length)];
}
function spinLand(k) {
  spinLast = k; findKept("landed", k);
  const f = byKey.get(k), s = findData().spins.find(x => x.c3 === f.c3), [title, text] = s ? [s.t, s.x] : spinSurprise({...f, key: k}), c = spinPoint(k);
  setHash("spin/" + f.c3); S.sel = k; paint();
  setPins([{c}]); setRoutes([{geo: {type: "LineString", coordinates: [LAGOS, c]}}]);
  S.quiz = {fit: () => flyToPoint(c, 1.9)};
  setPanel(`<div class="finds-page"><div class="journey-top"><button class="back" data-mode-go="explore">← Globe</button><span>${(saved.landed || []).length === 1 ? "Your first landing" : "Landing " + saved.landed.length}</span></div>
    <div class="eyebrow">You landed in</div><h2>${esc(f.flag)} ${esc(f.n)}</h2>
    <div class="spin-card" role="status"><b>${esc(title)}</b><p>${esc(text)}</p></div>
    <p>${lagosLine(c)}. A plane flying straight there would take about ${Math.max(1, Math.round(km(LAGOS, c) / 850))} ${Math.round(km(LAGOS, c) / 850) > 1 ? "hours" : "hour"}.</p>
    <div class="btnrow"><button class="btn primary" data-act="spin">Spin again</button><button class="btn" data-act="spinOpen" data-k="${k}">Look around ${esc(f.n)}</button></div>
    ${s?.src ? findSources([s.src]) : `<p class="src">Worked out from this atlas’s own country figures. Distances are straight lines to the middle of the country.</p>`}</div>`);
  flyToPoint(c, 1.9);
}
function spin(dir = 1) {
  if (spinTimer) return;
  if (S.mode !== "spin") setMode("spin", true); else { stopQuiz(); setPins([]); setRoutes([]); S.sel = null; paint(); }
  if (S.proj !== "globe") { mapChoice = "globe"; setProjection("globe"); }
  findActive = null; setHash("spin"); svg.interrupt("orbit");
  const k = spinPick(), c = spinPoint(k), ms = motionTime(3200);
  setPanel(`<div class="finds-page"><button class="back" data-mode-go="explore">← Globe</button><div class="eyebrow">Spinning</div><h2>Where will it stop?</h2><p>Say a country out loud before it lands.</p></div>`);
  svg.call(zoom.transform, d3.zoomIdentity);
  if (!ms) return spinLand(k);
  const r = projection.rotate(), turn = ((-c[0] - r[0]) % 360 + 360) % 360, dx = dir > 0 ? turn + 720 : turn - 1080, names = G.countrylabels.style("display");
  G.countrylabels.style("display", "none");
  const stop = () => { spinTimer?.stop(); spinTimer = null; G.countrylabels.style("display", names === "none" ? "none" : null); };
  S.quiz = {stop, onClick() {}, onSea() {}};
  spinTimer = d3.timer(t => {
    const p = Math.min(1, t / ms), e = 1 - (1 - p) ** 3;
    projection.rotate([r[0] + dx * e, r[1] + (-c[1] - r[1]) * e, 0]); S.rot = projection.rotate(); render();
    if (p === 1) { stopQuiz(); spinLand(k); }
  });
}
ACT.spin = () => spin(1);
ACT.spinOpen = el => { setMode("explore", true); selectCountry(el.dataset.k, true); };
MODES.spin = () => spin(1);
$("#spinbtn").onclick = () => spin(1);
// In spin mode a quick flick of the globe spins it too; an ordinary drag still just turns it.
let flick = null;
svg.node().addEventListener("pointerdown", e => { flick = S.mode === "spin" && !spinTimer && e.isPrimary ? {x: e.clientX, t: e.timeStamp} : null; }, true);
addEventListener("pointerup", e => { if (!flick || !e.isPrimary) return; const dx = e.clientX - flick.x, dt = Math.max(1, e.timeStamp - flick.t); flick = null;
  if (S.proj === "globe" && Math.abs(dx) > 50 && Math.abs(dx) / dt > .7) setTimeout(() => spin(dx > 0 ? 1 : -1), 0); }, true);

/* ---------- the AI race ---------- */
function raceMap(p) {
  const {places, groups} = findData().race;
  setRoutes([]); legend(groups.map(([, n], i) => ["--race" + i, n]));
  findActive = p?.id || null;
  const lit = new Set((p ? [p] : places).map(x => byC3.get(x.c3)));
  S.color = k => lit.has(k) ? "var(--c-af)" : null; paint();
  S.quiz = {fit: () => p ? flyToPoint(p.c, 1.9) : resetView()}; S.quiz.fit(); drawFinds();
}
function raceHome() {
  findEnter("race", "ai"); raceMap(null);
  const {places, groups, now} = findData().race, seen = saved.race || {};
  setPanel(`<div class="finds-page"><button class="back" data-mode-go="explore">← Globe</button><div class="eyebrow">The AI race</div><h2>AI looks weightless. It isn’t.</h2>
    <p class="lede">AI is a computer program that learned from huge numbers of examples. It runs on chips, tiny slices of silicon that do the sums, and the race is about who gets the best ones. Behind every clever answer are rocks, machines, electricity, cables and people. Visit ten places that hold it up, and at each one ask: what if this stopped?</p>
    <div class="btnrow"><button class="btn primary" data-act="raceNext">${Object.keys(seen).length ? "Carry on" : "Start with a rock"}</button></div>
    <section class="race-now"><small>${esc(now.t)} · ${esc(now.date)}</small><ul>${now.x.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p><b>${esc(now.w)}</b></p><p>This story is moving. Check the news for what has happened since.</p></section>
    ${groups.map(([id, n, colour]) => `<h4>${esc(n)}</h4><ul class="today-list">${places.filter(p => p.g === id).map(p => `<li><button class="today-row find-row" data-act="raceOpen" data-id="${p.id}">${findIcon(p.art, colour)}<span><b>${esc(p.t)}</b><small>${esc(p.n)}${seen[p.id] != null ? " · explored" : ""}</small></span></button></li>`).join("")}</ul>`).join("")}
    <p class="src">This is a map of who depends on whom, and not a league table. Pins mark a town, not an exact site.</p>
    ${findSources(now.src)}</div>`);
}
function raceShow(p) {
  findEnter("race", "ai/" + p.id); raceMap(p);
  const {places} = findData().race, i = places.indexOf(p), next = places[(i + 1) % places.length], g = raceGroup(p.g), pick = saved.race?.[p.id], done = pick != null;
  const order = p.o.map((_, n) => (n + i + 1) % p.o.length);
  setPanel(`<div class="finds-page"><div class="journey-top"><button class="back" data-act="race">← The AI race</button><span>${i + 1} / ${places.length}</span></div>
    <div class="find-hero">${findIcon(p.art, g[2], "big")}<div><small>${esc(g[1])} · ${esc(p.n)}</small><h2>${esc(p.t)}</h2></div></div>
    <p class="lede">${esc(p.x)}</p>
    ${findParts(p.s)}
    <h3>What if this stopped?</h3><p>${esc(p.q)}</p>
    ${done ? `<div class="today-verdict" role="status" id="race-verdict" tabindex="-1"><b>${pick === 0 ? "That’s our best reading too" : "We’d lean another way"}</b><p>You chose: ${esc(p.o[pick])}.${pick ? ` We’d say: <b>${esc(p.o[0])}</b>.` : ""}</p><p>${esc(p.r)}</p></div>
      <dl class="race-facts"><dt>Who could step in?</dt><dd>${esc(p.b)}</dd><dt>What nobody knows yet</dt><dd>${esc(p.u)}</dd></dl>
      <div class="btnrow"><button class="btn primary" data-act="raceOpen" data-id="${next.id}">Next: ${esc(next.n)}</button><button class="btn" data-act="raceAgain" data-id="${p.id}">Think again</button></div>`
      : `<div class="opts">${order.map(n => `<button data-act="racePick" data-id="${p.id}" data-i="${n}">${esc(p.o[n])}</button>`).join("")}</div>`}
    ${findSources(p.src, "Checked on 25 December 2026. The “what if” answers are our interpretation of these facts.")}</div>`);
}
const racePlace = el => findData().race.places.find(p => p.id === el.dataset.id);
ACT.race = raceHome;
ACT.raceOpen = el => raceShow(racePlace(el));
ACT.raceNext = () => raceShow(findData().race.places.find(p => saved.race?.[p.id] == null) || findData().race.places[0]);
ACT.racePick = el => { saved.race = {...saved.race, [el.dataset.id]: Number(el.dataset.i)}; store.set(saved); raceShow(racePlace(el)); $("#race-verdict")?.focus({preventScroll: true}); $("#race-verdict")?.scrollIntoView({block: "nearest"}); };
ACT.raceAgain = el => { const r = {...saved.race}; delete r[el.dataset.id]; saved.race = r; store.set(saved); raceShow(racePlace(el)); };
MODES.race = raceHome;

/* Leaving any of these pages puts the ordinary globe back. */
const findSetMode = setMode;
setMode = function (m, silent) { if (!["find", "race"].includes(m)) findActive = null; return findSetMode(m, silent); };
const routeHashFinds = routeHash;
routeHash = function (initial) {
  let h = ""; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  const [, kind, id] = /^(find|spin|ai)(?:\/([\w-]+))?$/.exec(h) || [];
  if (!kind || !D.finds) return routeHashFinds(initial);
  routing = true;
  try {
    if (kind === "find") { const w = findData().wonders.find(x => x.id === id); w ? findShow(w) : findAll(); }
    else if (kind === "ai") { const p = findData().race.places.find(x => x.id === id); p ? raceShow(p) : raceHome(); }
    else if (id && byKey.get(byC3.get(id)) && id !== "NGA") { if (S.mode !== "spin") setMode("spin", true); else stopQuiz(); spinLand(byC3.get(id)); }
    else { setMode("explore", true); MODES.explore(); }
  } finally { routing = false; }
};
