/* One index of every story in the atlas, so search, country pages, lessons and stories all lead to each other.
   A story is named by the same address the threads use, such as find/suez or time/1945/cairo. Nothing is written twice. */
const LESSON_STORIES = {
  learn: ["spin/KIR", "spin/FRA"],
  regions: ["spin/PNG", "spin/MDG"],
  africa: ["find/timbuktu", "spin/ETH", "time/1960/kinshasa"],
  nigeria: ["find/igbo", "today/census", "ai/abuja"],
  ngstory: ["time/1500/benin", "time/1945/lagos", "time/1960/lagos"],
  story: ["find/giraffe", "find/akara", "time/1500/mexico"],
  history: ["time/1500/istanbul", "time/1945/setif", "time/1960/newyork"],
  borders: ["spin/DJI", "spin/FRA", "time/1945/jakarta"],
  geo: ["sea", "find/suez", "spin/BOL"],
  politics: ["time/1945/sanfrancisco", "today/arms", "ai/hsinchu"],
  money: ["today/petrol", "thread/ground", "time/1960/baghdad"]
};
const CHOKE_GATES = {"Strait of Hormuz": "hormuz", "Bab el-Mandeb": "suez", "Suez Canal": "suez", "Turkish Straits": "turkish", "Strait of Malacca": "malacca", "Panama Canal": "panama"};

let storyList = null, storyMap = null;
function stories() {
  if (storyList) return storyList;
  const out = [], add = (ref, kind, t, where, o = {}) => out.push({ref, kind, t, where, art: "globe", ...o});
  for (const w of findData().wonders) add("find/" + w.id, "Things to find", w.t, w.n, {c: w.c, art: w.art, from: w});
  for (const p of findData().race.places) add("ai/" + p.id, "The AI race", p.t, p.n, {c: p.c, art: p.art, colour: raceGroup(p.g)[2], from: p});
  for (const [y, v] of Object.entries(D.time?.years || {})) for (const p of v.places || []) add(`time/${y}/${p.id}`, "In " + y, p.t, p.n, {c: p.c, art: p.art, from: p});
  for (const j of journeyList()) for (const s of j.stops) add(`journey/${j.id}/${s.id}`, "Journey", s.title, s.name, {c3: [s.country || "NGA"], art: "rock", colour: "#2B55A5", from: s});
  for (const s of findData().spins) add("spin/" + s.c3, "Spin the globe", s.t, nameOf(byC3.get(s.c3)), {c3: [s.c3], from: s});
  // A question belongs to a country only when it is about one or two of them, not when it colours half a continent.
  for (const q of todayList()) add("today/" + q.id, "Question", q.q, "", {c3: q.map.a.length < 3 ? [...q.map.a, ...(q.map.b.length < 4 ? q.map.b : [])] : [], art: "speech", colour: "#143c4c", from: {hook: q.hook}});
  for (const t of threadList()) add("thread/" + t.id, "Thread", t.q, t.t, {art: t.art, colour: t.c, from: t});
  if (seaGates().length) add("sea", "What if?", "What if this route closed?", "Five sea gates", {art: "shut", from: {}});
  for (const g of seaGates()) add("sea/" + g.id, "What if?", `What if ${g.id === "turkish" ? "the Turkish Straits" : g.n.startsWith("Strait") || g.n.endsWith("Canal") ? "the " + g.n : "the Red Sea and Suez"} closed?`, g.where, {art: "gate", from: g});
  return storyList = out;
}
const storyBy = ref => stories().find(s => s.ref === ref);
/* The words inside a story, without its sources, so a search for a person or a thing finds the story it is in. */
const storyWords = s => s.words ||= norm(JSON.stringify(s.from, (k, v) => ["src", "sources", "art", "c", "coordinate", "id"].includes(k) ? undefined : v));
/* Harbours often sit just outside the simplified coastline, so a near miss counts. */
const storyCountry = s => s.k === undefined ? s.k = storyFind(s) : s.k;
function storyFind({c, where}) {
  // "Saint-Louis, Senegal" says which side of the river it is on; the map is too coarse to.
  const named = where.split(", ").pop(), k = Object.keys(D.facts).find(k => D.facts[k].n === named); if (k && where !== named) return k;
  const all = [...featByKey.values()], hit = all.find(f => d3.geoContains(f, c)); if (hit) return hit.key;
  let best = null, least = 130 / 6371;
  for (const f of all) for (const poly of f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) for (const p of poly[0]) {
    if (Math.abs(p[1] - c[1]) > 2) continue; const d = d3.geoDistance(p, c); if (d < least) { least = d; best = f.key; }
  }
  return best;
}
function storiesOf(k) {
  if (!storyMap) {
    storyMap = new Map();
    for (const s of stories()) for (const key of s.c3 ? s.c3.map(c => byC3.get(c)) : s.c ? [storyCountry(s)] : []) if (key) storyMap.set(key, [...(storyMap.get(key) || []), s]);
  }
  // One of each kind first, so three stories show three different sides of a country.
  const list = storyMap.get(k) || [], turn = new Map();
  return list.map(s => { const n = turn.get(s.kind) || 0; turn.set(s.kind, n + 1); return [n, s]; }).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
function storyGo(ref) {
  VIEW.length = 0; hidePeek();
  if (ref.startsWith("thread/")) return threadIntro(threadBy(ref.slice(7)));
  threadGo(ref);
}
const storyRow = (s, place = true) => `<li><button class="today-row find-row story-row" data-act="storyOpen" data-ref="${s.ref}">${findIcon(s.art, s.colour)}<span><b>${esc(s.t)}</b><small>${esc(s.kind)}${place && s.where ? " · " + esc(s.where) : ""}</small></span></button></li>`;
ACT.storyOpen = el => storyGo(el.dataset.ref);

/* ---------- search ---------- */
const linkIndex = searchIndex;
searchIndex = function () {
  const out = linkIndex();
  for (const s of stories()) out.push({t: s.t, sub: s.kind + (s.where ? " · " + s.where : ""), keys: `${s.t} ${s.where} ${s.kind}`, go: () => storyGo(s.ref), deep: () => storyWords(s)});
  COURSE.forEach(([id, n, x]) => out.push({t: n, sub: "Lesson", keys: n + " " + x, go: () => setMode(id)}));
  return out;
};

/* ---------- country pages ---------- */
function countryStories() {
  const slot = panel.querySelector(".stories-slot"); if (!slot) return;
  const list = storiesOf(slot.dataset.k), cards = [...panel.querySelectorAll(":scope > .thread-foot, :scope > .sea-foot")];
  if (!list.length && !cards.length) return slot.remove();
  const rows = l => `<ul class="today-list">${l.map(s => storyRow(s)).join("")}</ul>`, few = list.length < 5 ? list : list.slice(0, 3), more = list.slice(few.length);
  slot.innerHTML = `<h3>Stories from here</h3>${few.length ? rows(few) : ""}${more.length ? `<details class="stories-more"><summary>${more.length} more ${more.length === 1 ? "story" : "stories"}</summary>${rows(more)}</details>` : ""}`;
  slot.append(...cards);
}
const linkSetPanel = setPanel;
setPanel = function (html) { linkSetPanel(html); countryStories(); storyFoot(); };
const linkSelect = selectCountry;
selectCountry = function (k, fly, keepMode) { linkSelect(k, fly, keepMode); countryStories(); };

/* ---------- from a story to its country and the lesson behind it ---------- */
function storyFoot() {
  if (!["find", "time", "race", "today"].includes(S.mode) || (S.mode === "today" && !panel.querySelector(".today-verdict"))) return;
  let ref = ""; try { ref = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  const s = storyBy(ref); if (!s) return;
  const k = s.c ? storyCountry(s) : s.c3?.length ? byC3.get(s.c3[0]) : null, others = k ? storiesOf(k).filter(x => x !== s).length : 0;
  const lesson = COURSE.find(([id]) => LESSON_STORIES[id]?.includes(ref)), chips = [];
  if (k) chips.push(`<button class="chip" data-go="${k}">${esc(nameOf(k))}${others ? ` · ${others} more ${others === 1 ? "story" : "stories"}` : ""}</button>`);
  if (lesson && !panel.querySelector(`[data-kind=m][data-to="${lesson[0]}"]`)) chips.push(`<button class="chip" data-mode-go="${lesson[0]}">Lesson: ${esc(lesson[1])}</button>`);
  if (!chips.length && !playFor(ref)) return;
  const at = panel.querySelector(".sea-foot, .thread-foot, .journey-sources"), html = `<div class="story-on"><h4>Carry on from here</h4><div class="chips">${chips.join("")}</div></div>`;
  at ? at.insertAdjacentHTML("beforebegin", html) : panel.insertAdjacentHTML("beforeend", html);
}

/* ---------- lessons ---------- */
const linkAfterMode = afterMode;
afterMode = function (m) {
  linkAfterMode(m); const list = (LESSON_STORIES[m] || []).map(storyBy).filter(Boolean); if (!list.length) return;
  const html = `<section class="lesson-stories"><h3>See it in a story</h3><ul class="today-list">${list.map(s => storyRow(s)).join("")}</ul></section>`, check = panel.querySelector("#checkcard");
  check ? check.insertAdjacentHTML("beforebegin", html) : panel.insertAdjacentHTML("beforeend", html);
};
const linkChoke = ACT.choke;
ACT.choke = el => {
  linkChoke(el); const g = seaBy(CHOKE_GATES[CHOKE[el.dataset.i].n]); if (!g) return;
  $("#chokeinfo").insertAdjacentHTML("beforeend", `<p class="btnrow"><button class="btn primary" data-act="storyOpen" data-ref="sea/${g.id}">Close it and see what happens</button></p>`);
};
