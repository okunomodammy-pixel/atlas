/* A thread can arrive as a sealed sachet. Drag along the top, or just tap, and its cards fly out to their places on the globe.
   The strip never seals itself again: it stays torn where you left it. The words and stops are the thread's own. */
const packIs = t => !!t?.pack;
const packOpened = t => (saved.packs || []).includes(t.id);
const packSealed = t => packIs(t) && !packOpened(t);
const PACK_W = 220, PACK_H = 310, PACK_TOP = 36;
let packTorn = {}, packLive = null;   // how far each sachet is torn, and the one on screen
const packEdge = (y, dir, from = 0, to = PACK_W) => { let d = ""; for (let x = from, i = 0; x < to; x += 10, i++) d += `L${Math.min(x + 5, to)} ${y + dir * 4}L${Math.min(x + 10, to)} ${y}`; return d; };
const packLines = (name, size) => { const words = name.split(" "), lines = [""]; for (const w of words) (lines[lines.length - 1] + " " + w).trim().length > size ? lines.push(w) : lines[lines.length - 1] = (lines[lines.length - 1] + " " + w).trim(); return lines; };
let packIds = 0;
function packArt(t, open = false, cls = "") {
  const id = "pk" + (++packIds), art = FIND_ART["st-" + t.pack.face[0]], n = t.stops.length + 1, lines = packLines(t.t, 12);
  const card = (x, r, c) => `<g transform="translate(${x} 26) rotate(${r})"><rect x="-42" width="84" height="120" rx="8" fill="${c}" stroke="#143c4c" stroke-opacity=".25"/></g>`;
  return `<svg class="pack-art ${cls}" viewBox="0 0 ${PACK_W} ${PACK_H}" aria-hidden="true">
    <defs><linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".09" stop-color="#fff" stop-opacity=".3"/><stop offset=".2" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#fff" stop-opacity=".12"/><stop offset=".78" stop-color="#000" stop-opacity=".04"/><stop offset=".93" stop-color="#fff" stop-opacity=".24"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>
      <pattern id="${id}p" width="44" height="44" patternUnits="userSpaceOnUse"><g fill="none" stroke="#fff6e2" stroke-opacity=".17" stroke-width="1.6"><circle cx="22" cy="22" r="5"/><circle cx="22" cy="22" r="11" stroke-dasharray="3 3"/><circle cx="22" cy="22" r="17"/><path d="M0 0l7 7M44 0l-7 7M0 44l7-7M44 44l-7-7"/></g></pattern>
      <pattern id="${id}c" width="5" height="9" patternUnits="userSpaceOnUse"><path d="M1 0V9" stroke="#fff" stroke-opacity=".2" stroke-width="1.5"/></pattern>
      <clipPath id="${id}k"><rect class="pack-gap" x="-30" y="-40" width="${open ? 280 : 0}" height="220"/></clipPath><clipPath id="${id}r"><rect class="pack-rest" x="0" y="-6" width="${open ? 0 : PACK_W}" height="60"/></clipPath></defs>
    <g class="pack-in" clip-path="url(#${id}k)"><g class="pack-lift" transform="translate(0 ${open ? -24 : 14})">${card(74, -8, "#7cc3c9")}${card(146, 8, "#ffd081")}${card(110, 0, "#fff6e2")}</g></g>
    <path fill="${t.pack.foil || t.c}" d="M4 ${PACK_TOP}${packEdge(PACK_TOP, 1, 4, 216)}Q212 170 217 ${PACK_H - 6}${"L" + [...Array(21)].map((_, i) => `${212 - i * 10} ${PACK_H - (i % 2 ? 6 : 1)}`).join("L")}L3 ${PACK_H - 6}Q8 170 4 ${PACK_TOP}Z"/>
    <path fill="url(#${id}p)" d="M5 ${PACK_TOP + 5}H215Q212 170 216 ${PACK_H - 28}H4Q8 170 5 ${PACK_TOP + 5}Z"/>
    <g text-anchor="middle" font-family="IBM Plex Serif, Georgia, serif" font-weight="700" fill="#fff6e2">${lines.map((l, i) => `<text x="110" y="${78 + i * 29}" font-size="28">${esc(l)}</text>`).join("")}</g>
    <g transform="translate(110 ${lines.length > 2 ? 206 : 188}) scale(${lines.length > 2 ? 2.15 : 2.6})"><circle r="23" fill="#fff6e2"/><circle r="20" fill="${t.pack.face[1]}"/><g>${art[1]}</g></g>
    <g transform="translate(110 ${PACK_H - 39})"><rect x="-62" y="-13" width="124" height="22" rx="11" fill="#143c4c"/><text y="3" text-anchor="middle" font-family="IBM Plex Sans, sans-serif" font-weight="600" font-size="12.5" fill="#ffd081">${n} cards inside</text></g>
    <rect x="4" y="${PACK_H - 22}" width="212" height="16" fill="url(#${id}c)"/>
    <path fill="url(#${id}s)" d="M4 ${PACK_TOP}${packEdge(PACK_TOP, 1, 4, 216)}Q212 170 217 ${PACK_H - 6}H3Q8 170 4 ${PACK_TOP}Z"/>
    <g class="pack-strip"><g clip-path="url(#${id}r)"><path fill="${t.pack.foil || t.c}" d="M3 5${packEdge(5, -1, 3, 217)}L216 ${PACK_TOP}${"L" + [...Array(43)].map((_, i) => `${213 - i * 5} ${PACK_TOP + (i % 2 ? 0 : 3)}`).filter(p => parseFloat(p) > 3).join("L")}L4 ${PACK_TOP}Z"/><rect x="3" y="6" width="214" height="16" fill="url(#${id}c)"/><rect x="3" y="2" width="214" height="${PACK_TOP}" fill="url(#${id}s)"/></g><path class="pack-dash" d="M8 ${PACK_TOP - 5}H212"/><g class="pack-curl"></g></g>
  </svg>`;
}
const packMini = (t, cls = "") => `<span class="pack-mini ${cls}">${packArt(t, packOpened(t))}</span>`;

/* The torn part of the strip rolls up behind your finger. */
function packDraw(p) {
  const el = packLive?.svg; if (!el) return;
  const x = p * PACK_W, t = packLive.t, len = Math.min(x, 150), steps = 16;
  el.querySelector(".pack-rest").setAttribute("x", x); el.querySelector(".pack-rest").setAttribute("width", Math.max(0, PACK_W - x));
  const gap = el.querySelector(".pack-gap"); gap.setAttribute("width", p >= 1 ? 280 : x ? x + 30 : 0); if (packLive.flip) gap.setAttribute("x", p >= 1 ? -30 : PACK_W - x); else gap.setAttribute("x", -30);
  el.querySelector(".pack-lift").setAttribute("transform", `translate(0 ${14 - 38 * p})`);
  el.querySelector(".pack-strip").setAttribute("transform", packLive.flip ? `translate(${PACK_W} 0) scale(-1 1)` : "");
  let a = -1.75, at = [x, PACK_TOP], out = "", tilt = [31, 9]; const seg = len / steps;
  for (let i = 0; i < steps && x > 2; i++) {
    a -= .05 + i * .021; const to = [at[0] + Math.cos(a) * seg, at[1] + Math.sin(a) * seg], w = 1 - i * .018, light = Math.round(50 + 34 * Math.sin(a * 1.7 + 1));
    out += `<path d="M${at}L${to}l${-tilt[0] * w * .55} ${-tilt[1] * w}L${at[0] - tilt[0] * w * .55} ${at[1] - tilt[1] * w}Z" fill="color-mix(in srgb, ${t.pack.foil || t.c} ${light}%, ${Math.sin(a) < 0 ? "#fff1e2" : "#1c1210"})"/>`; at = to;
  }
  el.querySelector(".pack-curl").innerHTML = out;
}
// On a phone the page covers the foot of the map, so the sachet is sized by what is left to see.
function packFit() {
  const box = document.querySelector(".pack-stage"); if (!box) return;
  const r = box.getBoundingClientRect(), page = panel.closest(".sheet, aside, .panelwrap") || panel, top = page.getBoundingClientRect().top;
  const seen = (top > r.top + 80 ? Math.min(r.bottom, top) : r.bottom) - r.top, h = Math.max(150, Math.min(440, seen - 62));
  box.style.setProperty("--pack-h", h + "px"); box.firstElementChild.style.marginTop = Math.max(44, (seen - h) / 2 + 10) + "px";
}
addEventListener("resize", packFit);
function packClear() { packLive?.box.remove(); packLive = null; document.querySelector(".mapwrap").classList.remove("packing"); }
function packStage(t) {
  packClear(); if (!packSealed(t)) return;
  const box = document.createElement("div"); box.className = "pack-stage";
  box.innerHTML = `<button class="pack" aria-label="Sealed sachet: ${esc(t.t)}. Press to open it.">${packArt(t)}<i class="pack-hint" aria-hidden="true"></i></button>`;
  const wrap = document.querySelector(".mapwrap"), btn = box.firstElementChild; wrap.append(box); wrap.classList.add("packing"); packFit(); setTimeout(packFit, 360);
  packLive = {t, box, svg: btn.querySelector("svg"), flip: false, busy: false}; const live = packLive, torn = packTorn[t.id];
  let p = torn?.p || 0, from = null, start = 0, moved = false; live.flip = !!torn?.flip; live.p = () => p;
  if (p) { btn.classList.add("torn"); packDraw(p); }
  live.set = v => { p = v; packTorn[t.id] = {p, flip: live.flip}; packDraw(p); };
  btn.addEventListener("pointerdown", e => { if (live.busy) return; from = e.clientX; start = p; moved = false; try { btn.setPointerCapture(e.pointerId); } catch (x) {} });
  btn.addEventListener("pointermove", e => { if (from === null || live.busy) return; let d = e.clientX - from; if (!moved && Math.abs(d) < 7) return;
    if (!moved) { moved = true; btn.classList.add("torn"); if (!p) live.flip = d < 0; }
    // Either direction works, and so does going back for a second pull.
    d = live.flip ? -d : d; const was = p, v = Math.min(1, start + Math.max(0, d) / btn.getBoundingClientRect().width * 1.1); if (v > p) live.set(v);
    if (Math.floor(was * 9) < Math.floor(p * 9)) navigator.vibrate?.(5);
    if (p > .86) { from = null; packTear(); } });
  const up = () => { if (from === null) return; from = null; if (moved && p < .86) packSay("Keep going. It’ll stay torn right where you left it."); live.dragged = moved; };
  btn.addEventListener("pointerup", up); btn.addEventListener("pointercancel", up);
  btn.addEventListener("click", () => { if (live.dragged) { live.dragged = false; return; } packTear(); });
}
const packSay = text => { const s = panel.querySelector(".pack-say"); if (s) s.textContent = text; };
const packWait = ms => new Promise(r => setTimeout(r, ms));
async function packTear() {
  const live = packLive; if (!live || live.busy) return; live.busy = true; const t = live.t, still = matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden, here = () => packLive === live;
  live.box.firstElementChild.classList.add("torn");
  const finish = () => { delete packTorn[t.id]; if (!packOpened(t)) { saved.packs = [...(saved.packs || []), t.id]; store.set(saved); } threadShow(t, 0); };
  if (still) return finish();
  const from = live.p(), began = performance.now(), last = 420 * (1 - from) + 60;
  await new Promise(done => { const step = now => { if (!here()) return done(); const q = Math.min(1, (now - began) / last); live.set(from + (1 - from) * q); q < 1 ? requestAnimationFrame(step) : done(); }; requestAnimationFrame(step); });
  if (!here()) return; packSay("Watch where they land.");
  live.svg.querySelector(".pack-strip").classList.add("gone");
  packBits(live, t);
  const box = live.box.getBoundingClientRect(), pack = live.svg.getBoundingClientRect(), home = [pack.x + pack.width / 2 - box.x, pack.y + pack.height * .22 - box.y];
  const cards = [...t.stops.map(threadStop), {art: "", last: true}].map((o, i) => {
    const at = o.c && visibleOnGlobe(o.c) ? projection(o.c) : [box.width / 2, box.height + 60], el = document.createElement("span");
    el.className = "pack-fly"; el.innerHTML = packStick(o.last ? t.pack.last : t.stops[i].sticker); live.box.append(el);
    const spot = (x, y, r, s) => `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${r}deg) scale(${s})`, lean = (i - 2) * 9;
    el.animate([{transform: spot(...home, 0, .7), opacity: 0}, {opacity: 1, offset: .12}, {transform: spot(home[0] + (i - 2) * 44, home[1] - 40, lean, 1.05), offset: .42, easing: "ease-in-out"}, {transform: spot(home[0] + (i - 2) * 44, home[1] - 40, lean, 1.05), offset: .55, easing: "cubic-bezier(.5,0,.3,1)"}, {transform: spot(...at, 0, o.last ? .9 : .42)}], {duration: 1500, delay: i * 90, fill: "both"});
    // A ring spreads where each card lands.
    if (!o.last) { const ring = document.createElement("i"); ring.className = "pack-ring"; ring.style.left = at[0] + "px"; ring.style.top = at[1] + "px"; live.box.append(ring); ring.animate([{transform: "translate(-50%,-50%) scale(.2)", opacity: 0}, {opacity: 1, offset: .15}, {transform: "translate(-50%,-50%) scale(1.5)", opacity: 0}], {duration: 700, delay: 1400 + i * 90, fill: "both"}); }
    return el;
  });
  live.box.firstElementChild.classList.add("empty");
  await packWait(1500 + cards.length * 90 + 160);
  if (here()) finish();
}
/* Scraps of foil, thrown up by the last of the tear. */
function packBits(live, t) {
  const r = live.svg.getBoundingClientRect(), b = live.box.getBoundingClientRect(), tint = [t.pack.foil || t.c, "#ffd081", "#7cc3c9", "#fff6e2"];
  for (let i = 0; i < 22; i++) { const e = document.createElement("i"), x = r.x - b.x + r.width * (i + .5) / 22, y = r.y - b.y + r.height * .1, dx = (i - 10.5) * 9 + (i % 3 - 1) * 16, up = 40 + (i * 37 % 60);
    e.className = "pack-bit"; e.style.background = tint[i % 4]; live.box.append(e);
    e.animate([{transform: `translate(${x}px,${y}px) rotate(0)`, opacity: 1}, {transform: `translate(${x + dx * .6}px,${y - up}px) rotate(${i * 50}deg)`, opacity: 1, offset: .35, easing: "ease-in"}, {transform: `translate(${x + dx}px,${y + 190}px) rotate(${i * 130}deg)`, opacity: 0}], {duration: 1200 + i % 5 * 130, easing: "ease-out", fill: "both"}); }
}
ACT.packOpen = () => packTear();
ACT.packSeal = el => { const t = threadBy(el.dataset.t); saved.packs = (saved.packs || []).filter(x => x !== t.id); delete packTorn[t.id]; store.set(saved); threadIntro(t); };

/* The thread's own pages, dressed as cards. */
const packIntro = threadIntro;
threadIntro = function (t) {
  const r = threadSaved(t), going = r.i > 0 && !r.done; packIntro(t); packClear(); if (!packIs(t)) return; if (packOpened(t)) packThumbs(t, threadSaved(t).done ? t.stops.length : threadSaved(t).i);
  if (packOpened(t)) { panel.querySelector(".eyebrow").insertAdjacentHTML("beforebegin", packMini(t, "beside")); panel.querySelector(".btnrow").insertAdjacentHTML("beforeend", `<button class="btn" data-act="packSeal" data-t="${t.id}">Seal it and tear it again</button>`); return; }
  panel.querySelector(".thread-beads").remove(); panel.querySelector(".eyebrow").textContent = `Sealed · ${t.stops.length + 1} cards inside`;
  panel.querySelector(".btnrow").innerHTML = `<button class="btn primary" data-act="packOpen">Open it for me</button>${going ? `<button class="btn" data-act="threadOpen" data-t="${t.id}" data-i="${r.i}">Carry on from ${esc(threadStop(t.stops[r.i]).short)}</button>` : ""}`;
  panel.querySelector(".btnrow").insertAdjacentHTML("beforebegin", `<p class="pack-say" role="status">Drag along the top to tear it open.</p>`);
  panel.querySelector(".src").textContent = "Leave whenever you like. Your place is kept on this device.";
  packStage(t);
};
const packShow = threadShow;
threadShow = function (t, i) {
  packClear(); if (packIs(t) && !packOpened(t)) { saved.packs = [...(saved.packs || []), t.id]; store.set(saved); }
  packShow(t, i); if (packIs(t) && i < t.stops.length) packCard(t, i);
};
const packEnd = threadEnd;
threadEnd = function (t) { packClear(); packEnd(t); if (!packIs(t)) return;
  const think = panel.querySelector(".thread-think"); think.classList.add("pack-last"); think.insertAdjacentHTML("afterbegin", `<div class="pack-pic">${packStick(t.pack.last)}</div>`); packThumbs(t, t.stops.length); think.querySelector("small").textContent = `Card ${t.stops.length + 1} of ${t.stops.length + 1} · Something to argue about`;
  think.querySelector("p").insertAdjacentHTML("afterend", `<div class="pack-chat">${filmChat(t.pack.chat)}</div>`);
  panel.querySelector(".eyebrow").before(think);
  panel.querySelector(".lede").insertAdjacentHTML("afterend", `<h3>${["", "", "", "All three", "All four", "All five", "All six"][t.stops.length]}, side by side</h3><p class="pack-key">${esc(t.pack.ask[0])}, and then: ${esc(t.pack.ask[1][0].toLowerCase() + t.pack.ask[1].slice(1))}</p><ul class="pack-rows">${t.stops.map((s, i) => { const o = threadStop(s); return `<li><button data-act="threadOpen" data-t="${t.id}" data-i="${i}"><span class="pack-thumb">${packStick(s.sticker)}</span><span><b>${esc(o.short)}</b><span>${esc(s.tell[0])}</span><span class="pack-is">${s.mark ? packHome(s) : ""}${esc(s.tell[1])}</span></span></button></li>`; }).join("")}</ul>`); };
/* The row of stops becomes the hand you hold: pictures for the cards you have met, backs for the rest. */
function packThumbs(t, i) { panel.querySelector(".thread-beads").classList.add("pack-hand"); panel.querySelectorAll(".thread-beads button").forEach((b, n) => { b.innerHTML = n <= i ? packStick(t.stops[n].sticker) : packBack(t.pack.foil || t.c); }); }
function packCard(t, i) {
  const page = panel.querySelector(".thread-page"), hero = page.querySelector(".find-hero"), o = threadStop(t.stops[i]), n = t.stops.length + 1, card = document.createElement("article");
  page.querySelector(".thread-q").remove(); card.className = "pack-card"; card.style.setProperty("--left", Math.min(2, n - i - 1));
  hero.before(card); const lede = page.querySelector(".lede"), full = lede.nextElementSibling;
  card.innerHTML = `<div class="pack-pic">${packStick(t.stops[i].sticker, "live")}<small>Card ${i + 1} of ${n}</small></div><div class="pack-text"><small>${esc(o.n)}</small><h2>${esc(o.t)}</h2></div>`;
  hero.remove(); card.querySelector(".pack-text").append(lede, full); packThumbs(t, i);
  const s = t.stops[i]; lede.insertAdjacentHTML("afterend", `<dl class="pack-fate"><div>${s.mark ? packBag : ""}<dt>${esc(t.pack.ask[0])}</dt><dd>${esc(s.tell[0])}</dd></div><div>${s.mark ? packHome(s) : ""}<dt>${esc(t.pack.ask[1])}</dt><dd>${esc(s.tell[1])}</dd></div></dl>`);
  let x = null, y = 0; card.addEventListener("touchstart", e => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, {passive: true});
  card.addEventListener("touchend", e => { if (x === null) return; const d = e.changedTouches[0].clientX - x, v = e.changedTouches[0].clientY - y; x = null; if (Math.abs(d) < 60 || Math.abs(d) < 2 * Math.abs(v)) return; d < 0 ? threadShow(t, i + 1) : i && threadShow(t, i - 1); });
}
const packAll = threadAll; threadAll = function () { packClear(); packAll(); }; ACT.threadAll = threadAll;
const packMode = setMode; setMode = function (m, silent) { packClear(); return packMode(m, silent); };

/* The sticker book in the passport: a card you have met leaves its sticker, and the shapes that are left are ways in. */
const packGot = (t, i) => { const r = threadSaved(t); return r.done || i <= (r.far ?? r.i) && i < t.stops.length; };
function stickerBook() {
  const rows = threadList().filter(packIs).map(t => ({t: t.t, g: t.pack.foil || t.c, list: [...t.stops.map((s, i) => ({art: "st-" + s.sticker[0], n: threadStop(s).short, on: packGot(t, i), got: `data-act="threadOpen" data-t="${t.id}" data-i="${i}"`, way: `data-act="threadIntro" data-t="${t.id}"`})),
    {art: "st-" + t.pack.last[0], n: "The last card", on: packGot(t, t.stops.length), got: `data-act="threadOpen" data-t="${t.id}" data-i="${t.stops.length}"`, way: `data-act="threadIntro" data-t="${t.id}"`}]}));
  rows.push({t: "Things to find", g: "#0d6070", list: findData().wonders.map(w => ({art: w.art, n: w.n, on: (saved.found || []).includes(w.id), got: `data-act="findOpen" data-id="${w.id}"`, way: 'data-mode-go="find"'}))});
  for (const [y, v] of Object.entries(D.time?.years || {})) if (v.places) rows.push({y, t: "In " + y, g: "#c4633f", list: v.places.map(p => ({art: p.art, n: p.n, on: (saved.times || []).includes(timeKey(y, p)), got: `data-act="timeOpen" data-y="${y}" data-id="${p.id}"`, way: `data-act="timeGo" data-y="${y}"`}))});
  const all = rows.flatMap(r => r.list), got = all.filter(x => x.on).length;
  const page = r => `<section style="--g:${r.g}"><h4>${esc(r.t)}</h4><div>${r.list.map(x => `<button class="${x.on ? "got" : ""}" ${x.on ? x.got : x.way} aria-label="${x.on ? esc(x.n) : "Not found yet"}">${x.art.startsWith("st-") ? `<img src="${STICKERS[x.art.slice(3)]}" alt="" draggable="false">` : findIcon(x.art)}</button>`).join("")}</div></section>`, years = rows.filter(r => r.y);
  return `<h3>My stickers</h3><p>${got === all.length ? `All ${got} found.` : `${got} of ${all.length} found. Tap a shape to go looking for it.`}</p><div class="sticker-book">${rows.filter(r => !r.y).map(page).join("")}<details class="journey-detail"><summary>Stickers from ${years.map(r => r.y).join(", ")}</summary><div class="sticker-book">${years.map(page).join("")}</div></details></div>`;
}
