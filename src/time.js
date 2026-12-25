/* Travel in time: a slider on the globe. Each stop redraws the borders and brings its own drawings.
   A stop with an entry in D.time.years is finished; the others show the map and a short summary. */
Object.assign(FIND_ART, {
  hourglass: ["#7D5BA6", '<g class="m"><path fill="#fff6e2" d="M-9-13H9V-10Q9-3 2 0 9 3 9 10V13H-9V10Q-9 3-2 0-9-3-9-10Z"/><path fill="#ed865b" d="M-6-6H6Q4-2 0-1-4-2-6-6ZM-7 11Q-5 5 0 4 5 5 7 11Z"/><path fill="#ffd081" d="M-11-15H11V-12H-11ZM-11 12H11V15H-11Z"/></g>'],
  bronze: ["#0d6070", '<g class="m"><path fill="#b9772f" d="M-7-6Q-7-14 0-14T7-6V3Q6 8 0 9-6 8-7 3Z"/><path fill="#dc5841" d="M-8-7Q-7-16 0-16T8-7L6-9H-6Z"/><path fill="#8a5220" d="M-9 8H9V11H-9ZM-10 12H10V15H-10Z"/><path fill="#ffd081" d="M-9 5H9V8H-9ZM-11 11H11V13H-11Z"/><path fill="#5b3413" d="M-5-3h3v2h-3zM2-3h3v2H2zM-1-1H1L2 3H-2ZM-3 4H3V5.500H-3Z"/></g>'],
  mudtomb: ["#f3cf95", '<circle cx="11" cy="-10" r="4.500" fill="#ed865b"/><path fill="#d79a4f" d="M-20 11H20V20H-20Z"/><g class="m"><path fill="#a5602f" d="M-14 11-9 3-6 3-4-5-2-5 0-13 2-5 4-5 6 3 9 3 14 11Z"/><path stroke="#5b3413" stroke-width="1.400" stroke-linecap="round" d="M-10 6H-13M10 6H13M-5-1H-8M5-1H8M-2-8H-5M2-8H5"/></g>'],
  fort: ["#7cc3c9", '<path fill="#2e8490" d="M-20 12Q0 8 20 12V20H-20Z"/><g class="m"><path fill="#fff6e2" d="M-13 12V-4H-9V-7H-5V-4H-2V-10H4V-4H9V-7H13V12Z"/><path fill="#16232a" d="M-3 12V6Q0 2 3 6V12ZM-10 1h3v3h-3zM7 1h3v3H7z"/><path fill="#dc5841" d="M1-10V-16L8-14 2-12V-10Z"/></g>'],
  lakecity: ["#1e8c86", '<g class="m"><path fill="#e9c98f" d="M-13 9-9 4H9L13 9Z"/><path fill="#fff6e2" d="M-8 4-6 0H6L8 4ZM-5 0-3-4H3L5 0Z"/><path fill="#dc5841" d="M-3-4V-9H-.5V-4ZM.5-4V-9H3V-4Z"/><path fill="#a5602f" d="M-1.500 4V-4H1.500V4Z"/></g><path fill="#5a9a5a" d="M-17 12h7v3h-7zM-7 12H0v3h-7zM3 12h7v3H3zM12 12h5v3h-5z"/>'],
  caravel: ["#7cc3c9", '<g class="m"><path fill="#7d3f28" d="M-14 5H13L9 12H-9Z"/><path fill="#fff6e2" d="M-10-9Q-2-5-3 3H-11ZM0-13Q10-7 9 3H0Z"/><path fill="#dc5841" d="M3-7H5V-4.500H7.500V-2.500H5V0H3V-2.500H.8V-4.500H3Z"/><path stroke="#16232a" stroke-width="1.400" d="M-11-11V5M-1-15V5"/></g><path stroke="#fff6e2" stroke-width="1.600" fill="none" d="M-19 15q4-3 8 0t8 0 8 0 8 0"/>'],
  domes: ["#ed865b", '<path fill="#0d6070" d="M-20 11H20V20H-20Z"/><g class="m"><path fill="#fff6e2" d="M-12 11V3Q-12-1-7-1-6-9 0-10 6-9 7-1 12-1 12 3V11Z"/><path fill="#c9d9e0" d="M-7-1H7V1H-7Z"/><path fill="#fff6e2" d="M-17 11V-8L-15.500-13-14-8V11ZM14 11V-8L15.500-13 17-8V11Z"/><path fill="#0d6070" d="M-2 11V6Q0 3 2 6V11Z"/><path stroke="#ffd081" stroke-width="1.500" d="M0-10V-14"/></g>'],
  pepper: ["#4f8a5b", '<g class="m"><path fill="#d8a35d" d="M-12-1H12L9 13H-9Z"/><path fill="#a5602f" d="M-13-3H13V1H-13Z"/><g fill="#16232a"><circle cx="-8" cy="-5" r="3"/><circle cx="-2" cy="-7" r="3.200"/><circle cx="4" cy="-6" r="3"/><circle cx="9" cy="-4" r="2.600"/><circle cx="1" cy="-10" r="2.600"/></g></g>'],
  press: ["#dc5841", '<path fill="#7d3f28" d="M-14-13H-10V13H-14ZM10-13H14V13H10ZM-14-14H14V-10H-14ZM-14 9H14V13H-14Z"/><g class="m"><path fill="#ffd081" d="M-1.500-10H1.500V-2H-1.500ZM-8-7H8V-5H-8Z"/><path fill="#16232a" d="M-8-2H8V2H-8Z"/></g><path fill="#fff6e2" d="M-8 5H8V9H-8Z"/>'],
  flag: ["#7cc3c9", '<path fill="#fff6e2" d="M-13-15H-11V16H-13Z"/><g class="m"><path fill="#2f7d4f" d="M-11-13H-3V3H-11ZM5-13H13V3H5Z"/><path fill="#fff" d="M-3-13H5V3H-3Z"/></g>'],
  mic: ["#7D5BA6", '<g class="m"><path fill="#fff6e2" d="M-5-13H5Q7-13 7-10V0Q7 4 0 4T-7 0V-10Q-7-13-5-13Z"/><path stroke="#16232a" stroke-width="1.300" d="M-7-8H7M-7-4H7M-7 0H7"/></g><path stroke="#ffd081" stroke-width="2.200" fill="none" d="M0 4V13M-7 14H7M-13-8q-3 4 0 9M13-8q3 4 0 9" stroke-linecap="round"/>'],
  blast: ["#f0c987", '<path fill="#d79a4f" d="M-20 9Q0 5 20 9V20H-20Z"/><g class="m"><path fill="#ed865b" d="M-3 9Q-1 2-3-3H3Q1 2 3 9Z"/><path fill="#dc5841" d="M-12-5Q-13-10-7-11-5-16 0-15 6-16 7-11 13-10 12-5 6-1 0-3-6-1-12-5Z"/><path fill="#ffd081" d="M-6-7Q0-11 6-7 0-5-6-7Z"/></g>'],
  passbook: ["#43565e", '<g class="m"><path fill="#c9a26a" d="M-10-13H10V13H-10Z"/><path fill="#fff6e2" d="M-7-10H7V2H-7Z"/><circle cy="-6" r="2.400" fill="#7d4a2c"/><path fill="#7d4a2c" d="M-4 1Q-4-3 0-3T4 1Z"/><path stroke="#7d4a2c" stroke-width="1.500" d="M-7 6H7M-7 9.500H3"/></g>'],
  table: ["#2f7fb5", '<g class="m"><path fill="#ffd081" d="M-9-11H-5V-3H-9ZM-2-13H2V-3H-2ZM5-11H9V-3H5Z"/></g><path fill="#fff6e2" d="M-16 0Q0-8 16 0V5Q0-3-16 5Z"/><path fill="#7d3f28" d="M-12 5H-9V13H-12ZM9 5H12V13H9ZM-1.500 2H1.500V13H-1.500Z"/>'],
  barrel: ["#d79a4f", '<g class="m"><path fill="#16232a" d="M-9-12H9V12H-9Z"/><path fill="#43565e" d="M-10-13H10V-10H-10ZM-10-5H10V-3H-10ZM-10 4H10V6H-10ZM-10 11H10V14H-10Z"/><path fill="#ffd081" d="M0-3Q4 1 4 3 3 5 0 5T-4 3Q-4 1 0-3Z" transform="translate(0 -.500)"/></g>'],
  runner: ["#1e8c86", '<path fill="#fff6e2" d="M9-14H12L13 11H8Z"/><path fill="#e3c391" d="M-20 11H20V20H-20Z"/><g class="m"><circle cx="-3" cy="-10" r="3" fill="#5b3413"/><path fill="#dc5841" d="M-7-6H0L-2 2H-7Z"/><path stroke="#5b3413" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M-1-4 4-1M-6-4-11-1M-3 2 2 5 1 10M-6 2-8 7-13 7"/></g>'],
  sub: ["#143c4c", '<path fill="#0c2733" d="M-20 12Q-8 7 2 13T20 11V20H-20Z"/><g class="m"><path fill="#fff6e2" d="M-13-6Q-13-10-9-10H9Q13-10 13-6T9-2H-9Q-13-2-13-6Z"/><path fill="#dc5841" d="M-4-14H4V-10H-4Z"/><circle cy="3" r="5" fill="#c9d9e0"/><circle cy="3" r="2" fill="#16232a"/><path fill="#ffd081" opacity=".7" d="M0 6 5 14H-5Z"/></g>'],
  train: ["#f0c987", '<path stroke="#7d3f28" stroke-width="2" d="M-20 13H20"/><g class="m"><path fill="#0d6070" d="M-13-3H4V8H-13ZM4-10H13V8H4Z"/><path fill="#16232a" d="M-11-9H-7V-3H-11Z"/><path fill="#fff6e2" d="M6-7H11V-2H6Z"/><g fill="#dc5841"><circle cx="-8" cy="9" r="3.600"/><circle cx="1" cy="9" r="3.600"/><circle cx="9" cy="9" r="3.600"/></g></g><g class="m"><path fill="#dc5841" d="M-5-17H5L4-10H-4Z"/><path fill="#fff6e2" d="M-3-14.500H3V-12.500H-3Z"/></g>'],
  lectern: ["#7D5BA6", '<g class="m"><path fill="#a5602f" d="M-9 1H9L7 14H-7Z"/><path fill="#7d3f28" d="M-11-2H11V2H-11Z"/><circle cy="-10" r="3.800" fill="#5b3413"/><path fill="#ffd081" d="M-7-2Q-7-6 0-6T7-2Z"/></g><g fill="#fff6e2"><circle cx="-14" cy="14" r="3"/><circle cx="14" cy="14" r="3"/></g>'],
  charter: ["#2f7fb5", '<g class="m"><path fill="#fff6e2" d="M-10-13H8V12H-10Z"/><path stroke="#43565e" stroke-width="1.500" d="M-7-9H5M-7-5H5M-7-1H2"/><path stroke="#0d6070" stroke-width="1.600" fill="none" stroke-linecap="round" d="M-7 7q3-5 4 0t4-1"/><path fill="#dc5841" d="M14-9 17-6 6 7 2 8 3 4Z"/></g>'],
  march: ["#e3c391", '<path fill="#16232a" d="M-6-14H-4V15H-6Z"/><g class="m"><path fill="#2f7d4f" d="M-4-13H4V1H-4Z"/><path fill="#fff" d="M4-13H13V1H4Z"/><path fill="#dc5841" d="M6-10.500A4.500 4.500 0 1 0 6-1.500 5.500 5.500 0 0 1 6-10.500Z"/></g><g fill="#7d4a2c"><circle cx="-13" cy="11" r="3"/><circle cx="2" cy="11" r="3"/><circle cx="10" cy="12" r="3"/></g>'],
  lantern: ["#143c4c", '<path fill="#0c2733" d="M-20 9Q0 6 20 9V20H-20Z"/><g class="m"><path fill="#ffd081" d="M-7-9H7L6 7H-6Z"/><path fill="#fff6e2" d="M-2 5Q-4 0 0-5 4 0 2 5Z"/><path fill="#7d3f28" d="M-9-11H9V-8H-9ZM-10 7H10V10H-10Z"/></g><path stroke="#ffd081" opacity=".6" stroke-width="1.500" stroke-linecap="round" d="M-6 13.500H6M-3 16.500H3"/>'],
  redwhite: ["#4f8a5b", '<path fill="#fff6e2" d="M-13-15H-11V16H-13Z"/><g class="m"><path fill="#ce2b37" d="M-11-13H13V-5H-11Z"/><path fill="#fff" d="M-11-5H13V3H-11Z"/></g><path stroke="#ffd081" stroke-width="1.500" fill="none" stroke-linecap="round" d="M1 13 9 8M1 13q-4 2-5-1t4-1Z"/>'],
  cables: ["#43565e", '<g class="m"><path fill="#16232a" d="M-14-13H14V7H-14Z"/><g fill="#ffd081"><circle cx="-9" cy="-9" r="1.800"/><circle cx="-3" cy="-9" r="1.800"/><circle cx="3" cy="-9" r="1.800"/><circle cx="9" cy="-9" r="1.800"/></g><g fill="none" stroke-width="2" stroke-linecap="round"><path stroke="#dc5841" d="M-9-3Q-6 14 3-3"/><path stroke="#7cc3c9" d="M-3-3Q4 17 9-3"/><path stroke="#fff6e2" d="M-9 3Q-14 14-4 15"/></g></g>'],
  seven: ["#0d6070", '<g class="m"><ellipse rx="8" ry="6" fill="#a5602f"/><g fill="#ffd081"><circle cy="-12.500" r="3"/><circle cx="10" cy="-8" r="3"/><circle cx="13" cy="2" r="3"/><circle cx="6" cy="11" r="3"/><circle cx="-6" cy="11" r="3"/><circle cx="-13" cy="2" r="3"/><circle cx="-10" cy="-8" r="3"/></g><path fill="#fff6e2" d="M-4-2H4V2H-4Z"/></g>']
});

let timeYear = "1500", timeSeen = null;
const timeStop = y => D.time.stops.findIndex(s => s[0] === y);
const timeName = y => y === "now" ? "Today" : y === "200" ? "AD 200" : y;
const timeKey = (y, p) => y + "-" + p.id;
const timeStickers = () => (D.time?.years[timeYear]?.places || []).map(p => ({id: timeKey(timeYear, p), n: p.n, c: p.c, art: p.art, met: (saved.times || []).includes(timeKey(timeYear, p)), open: () => timePlace(timeYear, p)}));

/* 1945: who signed the UN Charter, who was ruled by somebody else, and who was left outside.
   1960: who was free, who had just become free, and who wasn't yet. */
const TIME_UN = [["m", "#F2B63C", "Signed the UN Charter"], ["c", "#C9705A", "Ruled from somewhere else"], ["o", "#AEBAC0", "Not in the UN yet"]];
const TIME_KEY = [["n", "#F2B63C", "Independent in 1960"], ["b", "#4FA39D", "Independent before"], ["l", "#C9705A", "Not independent yet"]];
/* Some names in the source cover hundreds of separate societies. They are drawn plain, so they don’t look like one state. */
const TIME_BROAD = /hunter|farmers|peoples|cultures|gatherers|Khoisan|^Arabs$|Polynesians|Siberians|^Islamic|city-states|aboriginal/i;
function timeFill(y) {
  if (y === "1945") return p => TIME_UN.find(([g]) => p.NAME in D.time.un[g])?.[1] || "#E6DCC3";
  if (y !== "1960") return p => TIME_BROAD.test(p.NAME || "") ? "#D5C69E" : null;
  return p => { const k = TIME_KEY.find(([g]) => D.time.africa[g][p.NAME]); return k ? k[1] : "#E6DCC3"; };
}
const timeRuled = ([by, year]) => `Ruled by ${by}. ${year ? `Independent in ${year}.` : `Still linked to ${by} today.`}`;
function timeStatus1945(p) {
  const {m, c, o} = D.time.un, n = p.NAME;
  if (n in m) return `At the table: it signed the UN Charter. ${m[n]}`.trim();
  if (n in c) return Array.isArray(c[n]) ? timeRuled(c[n]) : c[n];
  return o[n] || "";
}
function timeStatus(p) {
  const a = D.time.africa, n = a.n[p.NAME], b = a.b[p.NAME], l = a.l[p.NAME];
  if (n) return `Became independent this year: ${n}.`;
  if (b) return b[0].toUpperCase() + b.slice(1) + ".";
  if (l) return `Ruled by ${l[0]}. ${l[1] ? `Independent in ${l[1]}.` : "Its status is still disputed today."}`;
  return "";
}
function timeArea(ev, d) {
  const y = timeYear, p = d.properties, name = histName(y, p), status = y === "1960" ? timeStatus(p) : y === "1945" ? timeStatus1945(p) : "", part = p.SUBJECTO && p.SUBJECTO !== p.NAME ? p.SUBJECTO : "", broad = !status && TIME_BROAD.test(name);
  showPeekHTML(`<span class="ps">In ${esc(timeName(y))}</span><b class="pn">${esc(name || "No name on this map")}</b>
    ${status || part ? `<span class="ps">${esc(status || "Part of " + part)}</span>` : ""}
    <p class="ps" style="margin:6px 0 8px">${broad ? "This is the source’s broad label for many separate peoples. It wasn’t one state." : name ? `How sure is this border? The source calls it ${histPrecision(p)}.` : "People lived here too. The source just doesn’t say who."}</p>${histToday(ev)}`);
}
/* Redraws the borders for one stop. Safe to call many times while the slider is moving. */
function timeDraw(y) {
  timeYear = y; findActive = null; hidePeek();
  $("#timeslider").value = timeStop(y); $("#timeslider").setAttribute("aria-valuetext", `${timeName(y)}: ${D.time.stops[timeStop(y)][1]}`);
  $("#timeyear").textContent = timeName(y); $("#timetitle").textContent = D.time.stops[timeStop(y)][1];
  if (y === "now") { G.hist.selectAll("*").remove(); G.histlabels.selectAll("*").remove(); for (const g of ["countrylabels", "seas", "phys"]) G[g].attr("display", null); timeSeen = y; render(); return; }
  if (D.hist) { if (timeSeen !== y) { drawEra(y, timeFill(y), timeArea); timeSeen = y; } drawFinds(); return; }
  drawFinds();
  loadHist().then(() => { if (S.mode === "time" && timeYear === y) timeDraw(y); }, () => { if (S.mode === "time") $("#timetitle").textContent = HIST_MISSING; });
}
function timeEnter(y, hash) {
  const fresh = S.mode !== "time";
  if (fresh) { setMode("time", true); timeSeen = null; if (S.proj !== "globe") { mapChoice = "globe"; setProjection("globe"); } } else stopQuiz();
  $("#timebar").hidden = false; timeDraw(y); setHash(hash); return fresh;
}
const timeRow = (y, p) => `<li><button class="today-row find-row" data-act="timeOpen" data-y="${y}" data-id="${p.id}">${findIcon(p.art)}<span><b>${esc(p.t)}</b><small>${esc(p.n)}${(saved.times || []).includes(timeKey(y, p)) ? " · visited" : ""}</small></span></button></li>`;
const TIME_MAPS = [["Historical borders: historical-basemaps by André Ourednik (GPL-3.0), simplified", "https://github.com/aourednik/historical-basemaps"]];
function timeQuestion(y, q) {
  const pick = saved.timeq?.[y];
  return `<h3>One question</h3><p>${esc(q.q)}</p>${pick == null ? `<div class="opts">${q.o.map((o, i) => `<button data-act="timePick" data-y="${y}" data-i="${i}">${esc(o)}</button>`).join("")}</div>`
    : `<div class="today-verdict" role="status" id="time-verdict" tabindex="-1"><b>${esc(q.o[pick])}</b><p>${esc(q.r[pick])}</p><p>${esc(q.w)}</p></div><div class="btnrow"><button class="btn" data-act="timeAgain" data-y="${y}">Choose again</button></div>`}`;
}
function timeShow(y) {
  const fresh = timeEnter(y, "time/" + y); S.quiz = {fit: () => resetView()}; if (fresh) { if (W < 600) projection.rotate(S.rot = [-15, 14, 0]); resetView(); } // on a phone, keep Africa clear of the slider
  const key = {1945: TIME_UN, 1960: TIME_KEY}[y], full = D.time.years[y], [, title] = D.time.stops[timeStop(y)];
  const top = `<button class="back" data-mode-go="explore">← Globe</button><div class="eyebrow">Travel in time</div><h2>${esc(timeName(y))}: ${esc(title)}</h2>`;
  if (y === "now") setPanel(`<div class="finds-page">${top}<p class="lede">These are the borders you know. Every one of them is younger than it looks.</p>
    <p>Slide back and see which names disappear first.</p><div class="btnrow"><button class="btn primary" data-act="timeGo" data-y="1960">Back to 1960</button><button class="btn" data-act="race">What’s moving now: the AI race</button></div></div>`);
  else setPanel(`<div class="finds-page">${top}
    ${full ? `<p class="lede">${esc(full.x)}</p>` : `<p class="lede">${ERAS[y]}</p>`}
    ${key ? `<ul class="time-key">${key.map(([, c, n]) => `<li><i style="background:${c}"></i>${n}</li>`).join("")}</ul>` : ""}
    ${full ? `<p>Tap a drawing, or any place on the map.</p><ul class="today-list">${full.places.map(p => timeRow(y, p)).join("")}</ul>${timeQuestion(y, full.q)}`
      : `<p>Tap any place on the map to see its name then and now. This year’s drawings are still being made.</p><div class="btnrow">${Object.keys(D.time.years).map((v, i) => `<button class="btn${i ? "" : " primary"}" data-act="timeGo" data-y="${v}">Go to ${v}</button>`).join("")}</div>`}
    <p class="src">Old borders are best guesses. Many states ruled people and roads, and not neat shapes, so treat every line as a sketch.${y === "1960" ? " The source map uses later names and shapes for much of Africa. We’ve put the 1960 names back and coloured it by who was independent." : y === "1945" ? " The source map uses some later names and borders, so we’ve put the 1945 names back." : ""}</p>
    ${findSources(TIME_MAPS, "We draw these maps more simply than the source does.")}</div>`);
}
function timePlace(y, p) {
  findKept("times", timeKey(y, p)); timeEnter(y, `time/${y}/${p.id}`); findActive = timeKey(y, p);
  const list = D.time.years[y].places, i = list.indexOf(p), next = list[(i + 1) % list.length];
  S.quiz = {fit: () => flyToPoint(p.c, 1.9)};
  setPanel(`<div class="finds-page"><div class="journey-top"><button class="back" data-act="timeGo" data-y="${y}">← ${esc(timeName(y))}</button><span>${i + 1} / ${list.length}</span></div>
    <div class="find-hero">${findIcon(p.art, "", "big")}<div><small>${esc(p.n)} · ${esc(timeName(y))}</small><h2>${esc(p.t)}</h2></div></div>
    <p class="lede">${esc(p.x)}</p>
    <section class="time-part"><h3>What was happening</h3><p>${esc(p.here)}</p></section>
    <section class="time-part"><h3>Who had the power</h3><p>${esc(p.power)}</p></section>
    <section class="time-part today"><h3>What it left behind</h3><p>${esc(p.left)}</p></section>
    <div class="btnrow"><button class="btn primary" data-act="timeOpen" data-y="${y}" data-id="${next.id}">Next: ${esc(next.n)}</button></div>
    ${findSources(p.src, "Checked on 25 December 2026.")}</div>`);
  flyToPoint(p.c, 1.9); drawFinds();
}
ACT.time = () => timeShow(D.time.years[timeYear] ? timeYear : "1500");
ACT.timeGo = el => timeShow(el.dataset.y);
ACT.timeOpen = el => timePlace(el.dataset.y, D.time.years[el.dataset.y].places.find(p => p.id === el.dataset.id));
ACT.timePick = el => { saved.timeq = {...saved.timeq, [el.dataset.y]: Number(el.dataset.i)}; store.set(saved); const at = panel.scrollTop; timeShow(el.dataset.y); panel.scrollTop = at; $("#time-verdict")?.focus({preventScroll: true}); $("#time-verdict")?.scrollIntoView({block: "nearest"}); };
ACT.timeAgain = el => { const q = {...saved.timeq}; delete q[el.dataset.y]; saved.timeq = q; store.set(saved); const at = panel.scrollTop; timeShow(el.dataset.y); panel.scrollTop = at; };
MODES.time = () => ACT.time();

/* The slider redraws at every step; the page beside it changes when you let go. */
$("#timeslider").addEventListener("input", e => timeDraw(D.time.stops[+e.target.value][0]));
$("#timeslider").addEventListener("change", e => { timeShow(D.time.stops[+e.target.value][0]); e.target.focus({preventScroll: true}); });
const timePaint = paint;
paint = function () {
  timePaint(); if (!D.time) return;
  if (S.mode !== "time") { $("#timebar").hidden = true; return; }
  if (!$("#timeticks").childElementCount) { $("#timeslider").max = D.time.stops.length - 1;
    $("#timeticks").innerHTML = D.time.stops.map(([y], i, a) => `<i class="${D.time.years[y] ? "full " : ""}${D.time.years[y] || !i || i === a.length - 1 ? "key" : ""}"><span>${y === "now" ? "Now" : y}</span></i>`).join(""); }
};
const routeHashTime = routeHash;
routeHash = function (initial) {
  let h = ""; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  const [, y, id] = /^time(?:\/(\w+))?(?:\/([\w-]+))?$/.exec(h) || [];
  if (!D.time || !/^time(\/|$)/.test(h)) return routeHashTime(initial);
  routing = true;
  try { const p = D.time.years[y]?.places.find(x => x.id === id); p ? timePlace(y, p) : timeShow(timeStop(y) >= 0 ? y : "1500"); } finally { routing = false; }
};
