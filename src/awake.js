/* Who's awake right now: the globe at this minute, in its real light. The sun's place, every clock and every
   sunrise are worked out on the phone, so it is right on any day of any year, with or without a signal. */
NAV_LABEL.awake = "who’s awake";
const RAD = Math.PI / 180, HOUR = 36e5, MINUTE = 6e4;
const awakeStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- the sun and the clocks ---------- */
function sunAt(t) {
  const n = t / 864e5 - 10957.5, g = (357.529 + .98560028 * n) * RAD, L = (280.459 + .98564736 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD, e = 23.439 * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L)), gm = (18.697374558 + 24.06570982441908 * n) * 15;
  return [((ra / RAD - gm) % 360 + 540) % 360 - 180, dec / RAD];
}
const sunHeight = (s, x, y) => Math.asin(Math.max(-1, Math.min(1, Math.sin(y * RAD) * Math.sin(s[1] * RAD) + Math.cos(y * RAD) * Math.cos(s[1] * RAD) * Math.cos((x - s[0]) * RAD)))) / RAD;
const SUNRISE = -.83;
/* The next time the sun crosses the horizon, looking forwards or back, or null if it doesn't within a day. */
function sunCross(t, x, y, way = 1) {
  const up = sunHeight(sunAt(t), x, y) > SUNRISE;
  for (let m = 5; m <= 1440; m += 5) if (sunHeight(sunAt(t + way * m * MINUTE), x, y) > SUNRISE !== up) return m;
  return null;
}
const zoneClock = new Map();
/* Minutes ahead of UTC. A phone too old to know a zone falls back to where the place is on the globe. */
function zoneOffset(z, t, x = 0) {
  let f = zoneClock.get(z);
  if (f === undefined) { try { f = new Intl.DateTimeFormat("en-GB", {timeZone: z, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric"}); } catch (e) { f = null; } zoneClock.set(z, f); }
  if (!f) return Math.round(x / 15) * 60;
  const o = {}; for (const p of f.formatToParts(t)) o[p.type] = +p.value;
  return Math.round((Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute) - Math.floor(t / MINUTE) * MINUTE) / MINUTE);
}
/* A place's own clock and date: read it with the UTC getters. */
const localDate = (p, t) => new Date(t + zoneOffset(p.z, t, p.x) * MINUTE);
const localHour = (p, t) => { const d = localDate(p, t); return d.getUTCHours() + d.getUTCMinutes() / 60; };
const clockText = d => `${d.getUTCHours() % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${d.getUTCHours() < 12 ? "am" : "pm"}`;
const dayPart = h => h < 5 ? "at night" : h < 12 ? "in the morning" : h < 17 ? "in the afternoon" : h < 21 ? "in the evening" : "at night";
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const dayNumber = d => Math.floor(d / 864e5);
const isUp = h => h >= 6 && h < 23;
const awhile = m => m < 8 ? "a few minutes" : m < 50 ? `about ${Math.round(m / 10) * 10} minutes` : m < 90 ? "about an hour" : `about ${Math.round(m / 60)} hours`;

/* ---------- places and people ---------- */
let awakePlaces = null;
function places() {
  if (awakePlaces) return awakePlaces;
  const land = new Map(Object.values(D.facts).map(f => [f.c3, f.n]));
  return awakePlaces = D.awake.cities.map(([n, c, x, y, p, z, a]) => ({n, c, x, y, p, z: D.awake.zones[z], a: a || "", k: land.get(c) || ""}));
}
const placeOf = (n, c) => places().find(p => p.n === n && p.c === c);
let awakeHome = null;
/* Home is the biggest city that keeps the phone's own time zone. */
function homePlace() {
  if (awakeHome) return awakeHome;
  const same = z => { try { return new Intl.DateTimeFormat("en", {timeZone: z}).resolvedOptions().timeZone; } catch (e) { return z; } };
  let z = ""; try { z = same(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) {}
  return awakeHome = places().find(p => p.z === z) || places().find(p => same(p.z) === z) || placeOf("Lagos", "NGA");
}
const AWAKE_FACES = {remi: ["Aunty", "#ed865b"], ike: ["Grandpa", "#f0bf4c"], mum: ["Mum", "#7cc3c9"], festus: ["Uncle", "#7cc3c9"], bayo: ["Man", "#ed865b"], zainab: ["Young woman", "#d9a5d6"], chidi: ["Young man", "#7cc3c9"], teni: ["Girl", "#ffd081"], sade: ["Woman", "#d9a5d6"], mei: ["Friend", "#ffd081"]};
const awakeFace = w => `<span class="sky-face" style="--g:${AWAKE_FACES[w][1]}" aria-hidden="true"><img src="${PORTRAITS[w]}" alt="" draggable="false"></span>`;
const myFace = () => explorerFace(activeExplorer()?.icon).replace("explorer-face", "explorer-face sky-face");
const people = () => saved.people || [];
const personState = h => h >= 23 || h < 6 ? "asleep" : h < 7.5 ? "getting up" : h >= 22 ? "winding down" : "up";
/* The next quarter of an hour when it is a decent time to call at both ends. */
function goodTime(p, t) {
  const home = homePlace(), from = Math.ceil(t / (15 * MINUTE)) * 15 * MINUTE;
  for (let i = 0; i < 96; i++) { const at = from + i * 15 * MINUTE, a = localHour(p, at), b = localHour(home, at); if (a >= 8 && a < 21.5 && b >= 7 && b < 22) return at; }
  return null;
}

/* ---------- what is happening there ---------- */
/* New Year is the news from the first midnight on Earth until six in the morning at home. After that, the day is. */
function yearTurn(t) {
  const y = new Date(t + 14 * HOUR).getUTCFullYear(), last = new Date(t - 13 * HOUR).getUTCFullYear(), at = Date.UTC(y, 0, 1);
  return y === last || localDate(homePlace(), t) - at >= 6 * HOUR ? null : {y, at};
}
const inHours = (h, spans) => spans.some(([a, b]) => h >= a && h < b);
function lineFor(p, t) {
  const own = D.awake.lines.find(l => l.n === p.n && l.c === p.c); if (!own) return null;
  const d = localDate(p, t), h = d.getUTCHours() + d.getUTCMinutes() / 60, m = d.getUTCMonth(), day = d.getUTCDate(), wd = d.getUTCDay();
  const turn = (m === 11 && day === 31) || (m === 0 && day === 1), rest = (m === 11 && day > 23) || (m === 0 && day < 5);
  const hit = l => inHours(h, l.t) && (!l.ny || (turn && yearTurn(t) && (l.t.length < 2 || (h >= 12) === (m === 11)))) && (!l.w || (wd > 0 && wd < 6 && !rest)) && (!l.dark || sunCross(t, p.x, p.y) === null && sunHeight(sunAt(t), p.x, p.y) < 0);
  const l = own.at.find(l => l.ny && hit(l)) || own.at.find(l => !l.ny && hit(l)); if (!l) return null;
  const e = Math.round(h * 60) % 720, eh = Math.floor(((e + 360) % 720) / 60) || 12;
  return {x: (l.y && m === 0 ? l.y : l.x).replace("{eth}", `${eh}:${String(e % 60).padStart(2, "0")}`), src: l.s || own.src, ref: l.ref, ny: l.ny};
}
function sunLine(p, t) {
  const up = sunHeight(sunAt(t), p.x, p.y) > SUNRISE, next = sunCross(t, p.x, p.y), past = sunCross(t, p.x, p.y, -1);
  if (next === null) return up ? "The sun won’t set there today." : "The sun won’t come up there today.";
  if (past !== null && past < 75) return up ? `The sun came up ${awhile(past)} ago.` : `The sun went down ${awhile(past)} ago.`;
  return up ? `The sun sets in ${awhile(next)}.` : `The sun comes up in ${awhile(next)}.`;
}
const peopleThere = h => h >= 23 || h < 5 ? "Most people are probably asleep." : h < 7 ? "People are starting to get up." : h >= 21 ? "People are getting ready for bed." : "";
/* Big places, one to a country, that fit. */
function bigPlaces(test, n = 3) {
  const out = []; for (const p of places()) { if (p.p < 150) break; if (!out.some(q => q.c === p.c) && test(p)) { out.push(p); if (out.length === n) break; } } return out;
}
const listOf = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a.at(-1);
function countdown(ms) { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} h ${m} min` : m ? `${m} min ${s % 60} s` : `${s} seconds`; }

/* How much of the world is probably up: everybody in the atlas's cities, by the hour where they live. */
let zonePeople = null;
function shareUp(t) {
  if (!zonePeople) { zonePeople = new Map(); for (const p of places()) { const z = zonePeople.get(p.z) || {p, n: 0}; z.n += p.p; zonePeople.set(p.z, z); } }
  let up = 0, all = 0; for (const {p, n} of zonePeople.values()) { all += n; if (isUp(localHour(p, t))) up += n; } return up / all;
}
const worldUp = s => s >= .9 ? "Nearly the whole world is up." : s >= .6 ? "Most of the world is up." : s > .4 ? "About half the world is up." : "Most of the world is asleep.";
/* The two big cities whose day is least like yours. */
const partOf = h => h < 5 || h >= 23 ? "night" : h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
function elsewhere(t, h) {
  const out = []; for (const part of ["night", "evening", "morning", "afternoon"]) { if (part === partOf(h) || out.length === 2) continue; const p = bigPlaces(p => partOf(localHour(p, t)) === part, 1)[0]; if (p) out.push(`${part} in ${p.n}`); }
  const x = out.join(", "); return x && x[0].toUpperCase() + x.slice(1) + ".";
}

/* One headline and one line under it, for this place at this minute. */
function awakeWords(t) {
  const home = homePlace(), d = localDate(home, t), h = d.getUTCHours() + d.getUTCMinutes() / 60, turn = yearTurn(t);
  const small = `${home.n}, ${clockText(d).replace(/ .m$/, "")} ${dayPart(h)}`, off = p => zoneOffset(p.z, t, p.x) * MINUTE;
  if (turn) {
    const mine = turn.at - off(home), left = mine - t, groups = new Map();
    for (const p of places()) { const o = off(p); const had = groups.get(o); if (!had || had.n.length > 13 && p.n.length <= 13) groups.set(o, p); }
    const by = [...groups].sort((a, b) => b[0] - a[0]), there = by.filter(([o]) => turn.at - o <= t), next = by.find(([o]) => turn.at - o > t);
    const last = there.at(-1)?.[1];
    if (left > 0) return {small, h: left < HOUR ? `${home.n} is nearly in ${turn.y}.` : last ? `It’s ${turn.y} in ${last.n}.` : `${turn.y} is about to begin.`, sub: `${home.n} gets there in ${countdown(left)}.`, p: last};
    return {small, h: -left < 3 * HOUR ? `Happy New Year, ${home.n}.` : `Welcome to ${turn.y}.`, sub: next ? `Next is ${next[1].n}, in ${countdown(turn.at - next[0] - t)}.` : "Everywhere is there now."};
  }
  const a = sunHeight(sunAt(t), home.x, home.y), rising = sunHeight(sunAt(t + 10 * MINUTE), home.x, home.y) > a, sub = elsewhere(t, h);
  if (h >= 23 || h < 5) return {small, h: "You’re not the only one up.", sub};
  const head = a > -7 && a < 8 ? a > SUNRISE ? rising ? `The sun is up in ${home.n}.` : `The sun is leaving ${home.n}.` : rising ? `Almost sunrise in ${home.n}.` : `The sun has set in ${home.n}.` : worldUp(shareUp(t));
  return {small, h: head, sub};
}

/* ---------- the colours of the sky ---------- */
const SKY_AT = [-90, -22, -12, -5, 0, 6, 16, 40, 90];
const skyScale = c => d3.scaleLinear(SKY_AT, c).interpolate(d3.interpolateRgb);
const skySea = skyScale(["#101b3d", "#14224a", "#33306f", "#8a4a86", "#e0736a", "#f3b06c", "#7cc3c9", "#3f9fa9", "#3f9fa9"]);
const skyLand = skyScale(["#1c2b58", "#22316a", "#4c3f86", "#b4587f", "#f08a5d", "#ffc266", "#fde0a4", "#f4dfac", "#f4dfac"]);
/* The sky stays the atlas's own deep teal. Only the horizon warms at dusk and dawn. */
const skyBand = c => d3.scaleLinear([-90, -16, -6, 0, 6, 15, 90], c).interpolate(d3.interpolateRgb);
const skyTop = skyBand(["#081d2d", "#081d2d", "#0a2738", "#0d3142", "#0f3a4b", "#114354", "#124657"]), skyMid = skyBand(["#0b2b41", "#0b2b41", "#153650", "#23445a", "#1d5263", "#175867", "#175a69"]), skyLow = skyBand(["#0d2e45", "#10314a", "#4b3b61", "#8c4a55", "#865446", "#1f6673", "#1f6a78"]);
const luma = c => { const f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, {r, g, b} = d3.rgb(c); return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
const skyLook = a => ({top: skyTop(a), mid: skyMid(a), low: skyLow(a)});
const skyCss = a => { const s = skyLook(a); return `linear-gradient(${s.top}, ${s.mid} 58%, ${s.low})`; };
const skyDay = () => { const out = []; for (let i = 0; i <= 48; i++) { const h = i / 2; out.push(`${skyLand(h < 12 ? Math.max(-40, Math.min(40, (h - 6.3) * 13)) : Math.max(-40, Math.min(40, (18.7 - h) * 13)))} ${(i / 48 * 100).toFixed(1)}%`); } return `linear-gradient(90deg,${out})`; };

/* ---------- the globe, drawn dot by dot ---------- */
let skyMask = null, skyLut = null, skyDots = null;
function skyReady() {
  if (skyMask) return;
  const W = 2048, H = 1024, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d", {willReadFrequently: true});
  const path = d3.geoPath(d3.geoEquirectangular().translate([W / 2, H / 2]).scale(W / 2 / Math.PI), x);
  x.fillStyle = "#000"; x.fillRect(0, 0, W, H); x.beginPath(); path(topojson.feature(D.world, D.world.objects.land)); x.fillStyle = "#f00"; x.fill();
  x.globalCompositeOperation = "lighter"; x.beginPath(); path(topojson.mesh(D.world, D.world.objects.countries, (a, b) => a !== b)); x.strokeStyle = "#0f0"; x.lineWidth = 1.5; x.stroke();
  const px = x.getImageData(0, 0, W, H).data, land = new Uint8Array(W * H), edge = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) { land[i] = px[i * 4]; edge[i] = px[i * 4 + 1]; }
  skyMask = {W, H, land, edge};
  const lut = f => { const a = new Uint8Array(721 * 3); for (let i = 0; i <= 720; i++) { const q = d3.rgb(f(i / 4 - 90)); a.set([q.r, q.g, q.b], i * 3); } return a; };
  skyLut = {sea: lut(skySea), land: lut(skyLand)};
  const dot = (r, stops) => { const e = document.createElement("canvas"); e.width = e.height = 64; const y = e.getContext("2d"), g = y.createRadialGradient(32, 32, 0, 32, 32, 32); stops.forEach(([o, k]) => g.addColorStop(o, k)); y.fillStyle = g; y.fillRect(0, 0, 64, 64); return e; };
  const star = dot(32, [[0, "rgba(255,246,226,1)"], [.12, "rgba(255,226,150,.8)"], [.34, "rgba(255,200,100,.16)"], [1, "rgba(255,190,80,0)"]]), y = star.getContext("2d"); y.fillStyle = "#fff6e2"; y.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 4 : 27; y.lineTo(32 + r * Math.sin(a), 32 - r * Math.cos(a)); } y.fill();
  skyDots = {star, up: dot(32, [[0, "rgba(255,214,130,1)"], [.17, "rgba(255,190,84,.85)"], [.28, "rgba(255,176,60,.34)"], [1, "rgba(255,150,40,0)"]]), down: dot(32, [[0, "rgba(140,168,240,.75)"], [.2, "rgba(120,150,225,.5)"], [.3, "rgba(120,150,225,0)"]])};
}
function skyGlobe(v, quick) {
  const cv = v.canvas, box = v.size, k = Math.min(devicePixelRatio || 1, 2), N0 = Math.round(box * k); if (!box) return;
  if (cv.width !== N0) cv.width = cv.height = N0;
  const x = cv.getContext("2d"), r = box * k * .455, N = Math.round(r * 2 / (quick ? 2 : 1)), rr = N / 2, t = v.t, s = sunAt(t), {W, H, land, edge} = skyMask;
  const m = v.tile ||= document.createElement("canvas"); if (m.width !== N) m.width = m.height = N;
  const mx = m.getContext("2d"), I = mx.createImageData(N, N), out = I.data, cp = v.at[1] * RAD, sp = Math.sin(cp), co = Math.cos(cp), l0 = v.at[0];
  // The sun as seen from the middle of this view, so each dot needs only one multiplication for its light.
  const cs = Math.cos(s[1] * RAD), dl = (s[0] - l0) * RAD, sx = cs * Math.sin(dl), su = cs * Math.cos(dl), sz = Math.sin(s[1] * RAD);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const X = (i + .5 - rr) / rr, Y = (rr - j - .5) / rr, q = X * X + Y * Y; if (q > 1) continue;
    const Z = Math.sqrt(1 - q), u = Z * co - Y * sp, w = Z * sp + Y * co, a = Math.round((Math.asin(Math.max(-1, Math.min(1, X * sx + u * su + w * sz))) / RAD + 90) * 4) * 3;
    let fx = ((Math.atan2(X, u) / RAD + l0 + 540) % 360 + 360) % 360 / 360 * W - .5, fy = (.5 - Math.asin(Math.max(-1, Math.min(1, w))) / Math.PI) * H - .5, g, e;
    if (quick) { const p = Math.min(H - 1, Math.max(0, Math.round(fy))) * W + (Math.round(fx) + W) % W; g = land[p]; e = edge[p]; }
    else { const x0 = Math.floor(fx), y0 = Math.max(0, Math.min(H - 2, Math.floor(fy))), ax = fx - x0, ay = Math.max(0, Math.min(1, fy - y0)), a0 = y0 * W + (x0 + W) % W, a1 = y0 * W + (x0 + 1) % W;
      g = (land[a0] * (1 - ax) + land[a1] * ax) * (1 - ay) + (land[a0 + W] * (1 - ax) + land[a1 + W] * ax) * ay; e = (edge[a0] * (1 - ax) + edge[a1] * ax) * (1 - ay) + (edge[a0 + W] * (1 - ax) + edge[a1 + W] * ax) * ay; }
    const f = g / 255, n = (j * N + i) * 4, dim = .7 + .3 * Z, b = e / 255 * (a > 1110 ? -.3 : .22);
    for (let c = 0; c < 3; c++) { const base = (skyLut.sea[a + c] * (1 - f) + skyLut.land[a + c] * f) * dim; out[n + c] = b < 0 ? base * (1 + b) : base + (255 - base) * b; }
    out[n + 3] = 255 * Math.min(1, (1 - Math.sqrt(q)) * rr);
  }
  mx.putImageData(I, 0, 0); x.clearRect(0, 0, N0, N0); const c = N0 / 2;
  const glow = x.createRadialGradient(c, c, r * .97, c, c, r * 1.1); glow.addColorStop(0, "rgba(131,213,215,.5)"); glow.addColorStop(1, "rgba(131,213,215,0)"); x.fillStyle = glow; x.beginPath(); x.arc(c, c, r * 1.1, 0, 7); x.fill();
  x.drawImage(m, c - r, c - r, r * 2, r * 2);
  // Every dot is a city: gold where people are probably up, blue where they are probably asleep. A star is a city where the new year began within the hour.
  const stars = [], turn = yearTurn(t), zones = new Map(); x.globalCompositeOperation = "lighter";
  for (const p of places()) {
    const la = p.y * RAD, lo = (p.x - l0) * RAD, cl = Math.cos(la), Z = Math.sin(la) * sp + cl * Math.cos(lo) * co; if (Z < .06) continue;
    let on = zones.get(p.z); if (on === undefined) { const d = localDate(p, t); zones.set(p.z, on = turn && d - turn.at >= 0 && d - turn.at < HOUR ? 2 : isUp(d.getUTCHours()) ? 1 : 0); }
    if (on < 2 && cs * cl * Math.cos((p.x - s[0]) * RAD) + sz * Math.sin(la) > -.017) continue;
    const X = c + r * cl * Math.sin(lo), Y = c - r * (Math.sin(la) * co - cl * Math.cos(lo) * sp), z = (.5 + Math.sqrt(p.p / 1000) * 2) * k * box / 390 * 7;
    if (on === 2 && p.p > 90 && !stars.some(([q, w]) => Math.hypot(q - X, w - Y) < 13 * k)) { stars.push([X, Y]); const q = Math.min(24 * k, z * 1.6 + 9 * k); x.drawImage(skyDots.star, X - q / 2, Y - q / 2, q, q); }
    else x.drawImage(on ? skyDots.up : skyDots.down, X - z / 2, Y - z / 2, z, z);
  }
  x.globalCompositeOperation = "source-over";
}
/* Facing home, with a little of the east. */
const skyHomeAt = () => { const home = homePlace(); return [home.x + 8, Math.max(-25, Math.min(25, home.y + 4))]; };
const skyPoint = (v, p) => { const la = p.y * RAD, lo = (p.x - v.at[0]) * RAD, cp = v.at[1] * RAD, r = v.size * .455, c = v.size / 2; return [c + r * Math.cos(la) * Math.sin(lo), c - r * (Math.sin(la) * Math.cos(cp) - Math.cos(la) * Math.cos(lo) * Math.sin(cp)), Math.sin(la) * Math.sin(cp) + Math.cos(la) * Math.cos(lo) * Math.cos(cp)]; };

/* ---------- the screen ---------- */
let sky = null;
MODES.awake = () => {
  if (!D.awake) return MODES.explore();
  boreScreen(["Who’s awake right now?", "The globe at this minute: who is up, who is asleep, and where the sun is.", "awake"]); resetView(); skyReady();
  const stop = S.quiz.stop, home = homePlace(); let from = skyFrom; 
  setPanel(`<div class="sky-view"><canvas class="sky-stars" aria-hidden="true"></canvas>
    <button class="sky-back" data-mode-go="explore" aria-label="Back to the globe"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <div class="sky-words"><small></small><h2></h2><p></p></div>
    <div class="sky-globe"><canvas aria-hidden="true"></canvas><div class="sky-pins"></div></div>
    <div class="sky-foot"><div class="sky-key"></div><section class="sky-card" aria-live="polite"></section>
      <div class="sky-day" role="slider" tabindex="0" aria-label="Move through the day" aria-valuemin="-24" aria-valuemax="24"><div class="sky-track" style="background:${skyDay()}"><i aria-hidden="true"></i></div><div class="sky-marks"></div></div>
      <div class="sky-shift"><span>Slide to another time of day</span><button data-act="skyNow" hidden>Back to now</button><button data-act="skyPeople">${people().length ? "Your people" : "Add your people"}</button></div></div>
    <canvas class="sky-party" aria-hidden="true"></canvas></div>`);
  const q = s => panel.querySelector(s), el = q(".sky-view");
  const v = sky = {el, canvas: q(".sky-globe canvas"), box: q(".sky-globe"), pins: q(".sky-pins"), at: skyFrom?.at || skyHomeAt(), shift: 0, t: Date.now(), size: 0, pick: null, held: false};
  S.quiz.stop = () => { clearInterval(v.timer); cancelAnimationFrame(v.frame); cancelAnimationFrame(v.party); v.watch.disconnect(); if (sky === v) sky = null; stop(); };
  let wide = 0;
  v.watch = new ResizeObserver(() => { if (el.clientWidth !== wide) { wide = el.clientWidth; skyRoom(); } const b = v.box.getBoundingClientRect(), n = Math.floor(Math.min(b.width, b.height)); if (n !== v.size) { v.size = n; v.canvas.style.width = v.canvas.style.height = v.pins.style.width = v.pins.style.height = n + "px"; skyStars(v); skyDraw(); if (from) { skyArrive(v, from); from = null; } } }); v.watch.observe(v.box);
  v.last = Math.floor(v.t / MINUTE); v.was = yearTurn(v.t) && localDate(home, v.t).getUTCFullYear();
  v.timer = setInterval(() => {
    v.t = Date.now() + v.shift; const minute = Math.floor(v.t / MINUTE);
    if (minute !== v.last) { v.last = minute; skyAll(); } else if (yearTurn(v.t)) skyWords();
    const y = localDate(home, Date.now()).getUTCFullYear(); if (v.was && y > v.was) skyParty(v); v.was = y;
  }, 1000);
  skyFrom = null; skyTouch(v); 
  // Somebody of yours who would be glad of a call now comes before anywhere else.
  const call = people().findIndex(q => { const at = goodTime(personPlace(q), v.t); return at !== null && at - v.t <= 16 * MINUTE; }); v.pick = call < 0 ? skyNext(v) : {i: call}; skyAll();
  const turn = yearTurn(v.t); if (turn) { const since = v.t - (turn.at - zoneOffset(home.z, v.t, home.x) * MINUTE); if (since >= 0 && since < HOUR) skyParty(v); }
};
/* The globe on the front screen becomes this one: it slides from where it was, and turns to you. */
let skyFrom = null;
function skyLeave() {
  const b = $("#map .sphere")?.getBoundingClientRect(), r = projection.rotate?.(); skyFrom = S.mode === "explore" && S.proj === "globe" && r && b?.width > 60 && b.width < innerWidth * 1.1 ? {x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, at: [-r[0], -r[1]]} : null;
}
function skyArrive(v, from) {
  const to = skyHomeAt(); if (awakeStill() || !v.box.animate) { v.at = to; return skyDraw(); }
  const b = v.canvas.getBoundingClientRect(), k = from.w / (b.width * .91), ease = "cubic-bezier(.3,.1,.2,1)";
  v.canvas.animate([{transform: `translate(${from.x - b.x - b.width / 2}px,${from.y - b.y - b.height / 2}px) scale(${k})`}, {transform: "none"}], {duration: 700, easing: ease});
  for (const s of [".sky-words", ".sky-foot", ".sky-pins", ".sky-stars", ".sky-back"]) v.el.querySelector(s).animate([{opacity: 0}, {opacity: 0, offset: .35}, {opacity: s === ".sky-stars" ? getComputedStyle(v.el.querySelector(s)).opacity : 1}], {duration: 800});
  skyFly(to);
}
/* Room for the longest thing the words will say, so that nothing moves while you slide. */
function skyRoom() {
  const box = sky.el.querySelector(".sky-words"), n = homePlace().n, sub = "Night in Mexico City, morning in Los Angeles.", all = [[`The sun is leaving ${n}.`, sub], ["Nearly the whole world is up.", sub], ["You’re not the only one up.", sub]]; if (yearTurn(sky.t)) all.push(["It’s 2027 in Los Angeles.", `${n} gets there in 12 h 59 min.`], [`Happy New Year, ${n}.`, "Next is Los Angeles, in 59 min 59 s."]);
  const test = box.cloneNode(true); test.style.cssText = `position:absolute;visibility:hidden;min-height:0;box-sizing:border-box;width:${box.offsetWidth}px`; test.setAttribute("aria-hidden", "true"); sky.el.append(test); let most = 0;
  for (const [h, p] of all) { test.querySelector("small").textContent = "Lagos"; test.querySelector("h2").textContent = h; test.querySelector("p").textContent = p; most = Math.max(most, test.offsetHeight); }
  test.remove(); box.style.minHeight = most + "px";
}
function skyStars(v) {
  const c = v.el.querySelector(".sky-stars"), b = v.el.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), rnd = d3.randomLcg(7); c.width = b.width * k; c.height = b.height * k; const x = c.getContext("2d"); x.scale(k, k); x.fillStyle = "#fff6e2";
  for (let i = 0; i < b.width * b.height / 2200; i++) { x.globalAlpha = .25 + .7 * rnd(); x.beginPath(); x.arc(b.width * rnd(), b.height * rnd(), .5 + rnd() * .9, 0, 7); x.fill(); }
}
function skyAll() { if (!sky) return; skyWords(); skyLight(); skyCard(); skyRibbon(); skyDraw(); }
function skyWords() {
  const w = awakeWords(sky.t); sky.first = w.p; const box = sky.el.querySelector(".sky-words"), set = (s, x) => { const e = box.querySelector(s); if (e.textContent !== x) e.textContent = x; };
  set("small", w.small); set("h2", w.h); set("p", w.sub);
}
function skyLight() {
  const home = homePlace(), a = sunHeight(sunAt(sky.t), home.x, home.y), turn = yearTurn(sky.t), eve = turn && localDate(home, sky.t).getUTCFullYear() < turn.y;
  sky.el.style.background = skyCss(a); sky.el.querySelector(".sky-stars").style.opacity = Math.max(0, Math.min(1, (2 - a) / 12));
  const key = sky.el.querySelector(".sky-key"), html = `<p>Probably <i class="up"></i>up <i class="down"></i>asleep${turn ? `<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z"/></svg>Just reached ${turn.y}</span>` : ""}</p>`; if (key.dataset.h !== html) { key.dataset.h = html; key.innerHTML = html; }
  // The end of the strip is midnight, and tonight that is the edge of a new year.
  const edge = sky.el.querySelector(".sky-track i"), near = turn && Math.abs(turn.at - localDate(home, sky.t)) <= 24 * HOUR, clear = [home, ...people().map(personPlace)].every(p => { const h = localHour(p, sky.t); return eve ? h < 18.8 : h > 5.2; }); edge.textContent = near && clear ? turn.y : ""; edge.className = eve ? "end" : "";
}

/* Pins are your own face at home, and the people you added. Places with something going on carry their name. */
const personPlace = p => ({n: p.c, x: p.x, y: p.y, z: p.z});
function skyDraw(quick) {
  if (!sky?.size) return; skyGlobe(sky, quick);
  const home = homePlace(), all = [{html: myFace(), p: home, act: "skyHome", label: `You, in ${home.n}`, me: 1}, ...people().map((q, i) => ({html: awakeFace(q.w), p: personPlace(q), act: "skyPerson", i, label: `${q.n}, in ${q.c}`}))];
  const used = []; let names = D.awake.lines.map(l => placeOf(l.n, l.c)).filter(p => lineFor(p, sky.t));
  if (sky.pick?.p) names = [sky.pick.p, ...names.filter(p => p !== sky.pick.p)];
  const turn = yearTurn(sky.t); if (sky.first && !names.includes(sky.first)) names.splice(1, 0, sky.first);
  let out = "";
  for (const m of all.reverse()) { let [x, y, z] = skyPoint(sky, m.p); if (z < .12) continue; let turn = 0; while (used.some(u => Math.hypot(u[0] - x, u[1] - y) < 38) && turn++ < 8) x += 40; used.push([x, y, 26]); out += `<button class="sky-pin${m.me ? " me" : ""}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" data-act="${m.act}" ${m.i === undefined ? "" : `data-i="${m.i}"`} aria-label="${esc(m.label)}">${m.html}</button>`; }
  for (const p of names) { const [x, y, z] = skyPoint(sky, p), on = sky.pick?.p === p; if (z < .4 || y < 30 || used.some(u => Math.abs(u[0] - x) < u[2] + 26 && Math.abs(u[1] - y) < u[2] + 6)) continue; used.push([x, y, 22]); out += `<button class="sky-name${on ? " on" : ""}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" data-act="skyPlace" data-n="${esc(p.n)}" data-c="${p.c}"><span>${esc(p.n)}${p === sky.first && turn ? ` <b>${turn.y}</b>` : ""}</span></button>`; }
  sky.pins.innerHTML = out;
}

/* ---------- the card ---------- */
function skyCard() {
  const box = sky.el.querySelector(".sky-card"), k = sky.pick; if (!k) return; let html, links = "";
  if (k.i !== undefined && people()[k.i]) {
    const q = people()[k.i], p = personPlace(q), d = localDate(p, sky.t), h = localHour(p, sky.t), s = personState(h), call = goodTime(p, sky.t), home = homePlace();
    const wait = call !== null && call - sky.t > 16 * MINUTE, a = wait && localDate(home, call), same = wait && dayNumber(a) === dayNumber(localDate(home, sky.t));
    html = `<h3>${esc(q.n)} is probably ${s}.</h3><p>It’s ${clockText(d)} in ${esc(q.c)}. ${wait ? `Try from ${clockText(a)} ${same ? "today" : "tomorrow"}. It’ll be ${clockText(localDate(p, call))} there.` : call === null ? "" : "A good time to say hello."}</p>`;
  } else {
    const p = k.p, d = localDate(p, sky.t), h = localHour(p, sky.t), l = lineFor(p, sky.t), here = localDate(homePlace(), sky.t), far = dayNumber(d) !== dayNumber(here), year = d.getUTCFullYear(), turn = yearTurn(sky.t)?.y || (year !== here.getUTCFullYear() && Math.max(year, here.getUTCFullYear()));
    html = `<h3>${esc(p.n)}, ${clockText(d)}${turn ? ` <small>${year < turn ? "still" : "already"} ${year}</small>` : far ? ` <small>${DAYS[d.getUTCDay()]}</small>` : ""}</h3><p>${l ? esc(l.x) : esc([peopleThere(h), sunLine(p, sky.t)].filter(Boolean).join(" "))}</p>`;
    links = `${l?.ref ? `<button data-act="storyOpen" data-ref="${l.ref}">Read the story</button>` : p.k ? `<button data-act="skyCountry" data-c="${p.c}">See ${esc(p.k)}</button>` : ""}${l ? `<a href="${esc(l.src[1])}" target="_blank" rel="noopener" aria-label="Source: ${esc(l.src[0])}">Source ↗</a>` : ""}`;
  }
  html += `<div class="sky-links">${links}<button class="sky-next" data-act="skyNext">Next place</button></div>`;
  if (box.dataset.h !== html) { const had = document.activeElement?.dataset?.act, inside = box.contains(document.activeElement); box.dataset.h = html; box.innerHTML = html; if (inside && had) box.querySelector(`[data-act="${had}"]`)?.focus({preventScroll: true}); }
}
/* Goes round the places with something to say first, then big cities that are up. */
function skyNext(v) {
  const seen = v.seen ||= new Set(), home = homePlace(), said = D.awake.lines.map(l => placeOf(l.n, l.c)).filter(p => p !== home && lineFor(p, v.t)), up = bigPlaces(p => p !== home && isUp(localHour(p, v.t)), 12), first = Math.floor(v.t / HOUR) % (said.length || 1), list = [...new Set([...said.slice(first), ...said.slice(0, first), ...up])];
  // The first card is about somewhere you can already see.
  if (!seen.size) list.sort((a, b) => (skyPoint({at: skyHomeAt(), size: 1}, b)[2] > .4) - (skyPoint({at: skyHomeAt(), size: 1}, a)[2] > .4));
  // On the last night of the year, the places that are celebrating come first.
  if (yearTurn(v.t)) { const party = p => { const l = lineFor(p, v.t); return l?.ny ? p.c === "ETH" ? 1 : 2 : 0; }; list.sort((a, b) => party(b) - party(a)); }
  let p = list.find(p => !seen.has(p.n)); if (!p) { seen.clear(); p = list[0]; } seen.add(p.n); return {p};
}
function skyShow(pick, fly = true) { sky.pick = pick; skyCard(); const p = pick.p || personPlace(people()[pick.i]); fly ? skyFly([p.x, Math.max(-50, Math.min(50, p.y))]) : skyDraw(); }
ACT.skyNext = () => skyShow(skyNext(sky));
ACT.skyPlace = el => skyShow({p: placeOf(el.dataset.n, el.dataset.c)});
ACT.skyHome = () => skyShow({p: homePlace()});
ACT.skyPerson = el => skyShow({i: +el.dataset.i});
ACT.skyCountry = el => { const k = byC3.get(el.dataset.c); setMode("explore", true); MODES.explore(); selectCountry(k, true); };
function skyFly(to) {
  const v = sky, from = [...v.at]; cancelAnimationFrame(v.frame); const dx = ((to[0] - from[0]) % 360 + 540) % 360 - 180, dy = to[1] - from[1];
  if (awakeStill() || Math.hypot(dx, dy) < 2) { v.at = to; return skyDraw(); }
  const t0 = performance.now(), ms = 450 + Math.abs(dx) * 4;
  const step = now => { if (sky !== v) return; const f = Math.min(1, Math.max(0, (now - t0) / ms)), e = f < .5 ? 4 * f ** 3 : 1 - (-2 * f + 2) ** 3 / 2; v.at = [from[0] + dx * e, from[1] + dy * e]; skyDraw(f < 1); if (f < 1) v.frame = requestAnimationFrame(step); }; v.frame = requestAnimationFrame(step);
}

/* ---------- the day ---------- */
/* How wide a name really is, in this phone's own letters. */
function skyWide(words) {
  const x = skyWide.x ||= document.createElement("canvas").getContext("2d"); x.font = `600 13px ${getComputedStyle(document.documentElement).getPropertyValue("--sans").trim() || "sans-serif"}`;
  return x.measureText(words).width;
}
document.fonts?.addEventListener?.("loadingdone", () => { if (sky) skyRibbon(); });
function skyRibbon() {
  const home = homePlace(), marks = sky.el.querySelector(".sky-marks"), all = [{html: myFace(), p: home, n: home.n, me: 1}, ...people().map(q => ({html: awakeFace(q.w), p: personPlace(q), n: q.n}))].map(m => ({...m, h: localHour(m.p, sky.t)})).sort((a, b) => a.h - b.h);
  let edge = -99, face = -99; const w = sky.el.querySelector(".sky-day").clientWidth || 350;
  marks.innerHTML = all.map(m => { let x = Math.max(6, Math.min(94, m.h / 24 * 100)); if (x / 100 * w - face < 26) x = Math.min(94, (face + 26) / w * 100); face = x / 100 * w; const words = `${m.n.length > 11 ? m.n.slice(0, 10) + "…" : m.n} ${clockText(localDate(m.p, sky.t)).replace(" ", "")}`, half = skyWide(words) / 2 + 4, mid = Math.max(half, edge + half, Math.min(w - half, face)), tag = mid + half <= w + 2; if (tag) edge = mid + half; return `<span class="sky-mark" style="left:${x.toFixed(2)}%">${m.html}</span>${tag ? `<b style="left:${mid.toFixed(1)}px">${esc(words)}</b>` : ""}`; }).join("");
  const day = sky.el.querySelector(".sky-day"), hrs = sky.shift / HOUR, now = !sky.shift, words = now ? "Now" : `${countdown(Math.abs(sky.shift))} ${hrs > 0 ? "from now" : "ago"}`;
  day.setAttribute("aria-valuenow", hrs.toFixed(2)); day.setAttribute("aria-valuetext", `${words}. ${clockText(localDate(home, sky.t))} in ${home.n}`);
  const s = sky.el.querySelector(".sky-shift"); s.firstElementChild.textContent = now ? "Slide through the day" : words; s.querySelector("[data-act=skyNow]").hidden = now; s.querySelector("[data-act=skyPeople]").hidden = !now;
}
function skyShift(ms, quick) { sky.shift = Math.max(-24 * HOUR, Math.min(24 * HOUR, Math.round(ms / (5 * MINUTE)) * 5 * MINUTE)); sky.t = Date.now() + sky.shift; skyWords(); skyLight(); skyRibbon(); skyCard(); skyDraw(quick); }
ACT.skyNow = () => { skyShift(0); sky.el.querySelector(".sky-day").focus({preventScroll: true}); };
function skyTouch(v) {
  const day = v.el.querySelector(".sky-day"), globe = v.box; let start = null, queued = null;
  const later = f => { if (queued) { queued = f; return; } queued = f; requestAnimationFrame(() => { const g = queued; queued = null; if (sky === v) g(); }); };
  const drag = (el, begin, move, end) => {
    el.addEventListener("pointerdown", e => { if (e.button) return; cancelAnimationFrame(v.frame); start = {id: e.pointerId, x: e.clientX, y: e.clientY, far: 0, ...begin(e)}; });
    el.addEventListener("pointermove", e => { if (!start || start.id !== e.pointerId) return; const dx = e.clientX - start.x, dy = e.clientY - start.y; start.far = Math.max(start.far, Math.hypot(dx, dy)); if (start.far < 6) return; if (!el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId); const s = start; later(() => move(s, dx, dy, true)); });
    const done = e => { if (!start || start.id !== e.pointerId) return; const s = start; start = null; later(() => end(s, e)); };
    el.addEventListener("pointerup", done); el.addEventListener("pointercancel", done);
  };
  drag(day, () => ({was: v.shift}), (s, dx) => skyShift(s.was + dx / day.clientWidth * 24 * HOUR, true), s => { if (s.far >= 6) skyDraw(); });
  drag(globe, () => ({at: [...v.at]}), (s, dx, dy) => { const f = 1 / (v.size * .455) / RAD; v.at = [s.at[0] - dx * f, Math.max(-75, Math.min(75, s.at[1] + dy * f))]; skyDraw(true); }, (s, e) => {
    if (s.far >= 6) return skyDraw(); if (e.type === "pointercancel" || e.target.closest?.("button")) return;
    const b = v.canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = null, least = 30;
    for (const p of places()) { const [X, Y, Z] = skyPoint(v, p); if (Z < .1) continue; const d = Math.hypot(X - x, Y - y); if (d < 30 && d - Math.sqrt(p.p) * .45 < least) { least = d - Math.sqrt(p.p) * .45; best = p; } }
    if (best) skyShow({p: best}, false);
  });
  day.addEventListener("keydown", e => { const step = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 6, PageDown: -6}[e.key]; if (e.key === "Home") skyShift(0); else if (step) skyShift(v.shift + step * HOUR); else return; e.preventDefault(); });
}

/* ---------- midnight ---------- */
function skyParty(v) {
  const c = v.el.querySelector(".sky-party"), w = v.el.clientWidth, h = v.el.clientHeight, k = Math.min(devicePixelRatio || 1, 2), x = c.getContext("2d"), col = ["#ffd081", "#dc5841", "#7cc3c9", "#fff6e2", "#ed865b", "#b78bd0"], rnd = Math.random;
  c.width = w * k; c.height = h * k; x.scale(k, k); cancelAnimationFrame(v.party); c.dataset.on = "1";
  const bits = Array.from({length: 130}, (_, i) => ({x: rnd() * w, y: -rnd() * h, s: 60 + rnd() * 90, a: rnd() * 6, c: col[i % 6]})), fire = Array.from({length: 7}, (_, i) => ({x: w * (.12 + .76 * rnd()), y: h * (.08 + .4 * rnd()), at: .3 + i * .9, r: 34 + rnd() * 34, c: col[i % 6]}));
  const draw = s => {
    x.clearRect(0, 0, w, h);
    for (const b of bits) { x.save(); x.translate(b.x + Math.sin(s * 2 + b.a) * 12, b.y + b.s * s); x.rotate(b.a + s * 2); x.fillStyle = b.c; x.globalAlpha = Math.max(0, Math.min(1, 9 - s)); x.fillRect(-4, -2, 8, 4); x.restore(); }
    for (const f of fire) { const q = (s - f.at) / 1.3; if (q < 0 || q > 1) continue; x.strokeStyle = f.c; x.lineWidth = 2.6; x.lineCap = "round"; x.globalAlpha = 1 - q; x.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, e = 1 - (1 - q) ** 3; x.moveTo(f.x + Math.cos(a) * f.r * e * .55, f.y + Math.sin(a) * f.r * e * .55); x.lineTo(f.x + Math.cos(a) * f.r * e, f.y + Math.sin(a) * f.r * e); } x.stroke(); x.globalAlpha = 1; }
  };
  if (awakeStill()) { bits.forEach(b => { b.y += h; }); fire.length = 0; draw(0); return; }
  const t0 = performance.now(), step = now => { if (sky !== v) return; const s = (now - t0) / 1000; draw(s); if (s < 9) v.party = requestAnimationFrame(step); else { x.clearRect(0, 0, w, h); delete c.dataset.on; } }; v.party = requestAnimationFrame(step);
}

/* ---------- your people ---------- */
let newPlace = null;
ACT.skyPeople = () => peopleScreen();
function peopleScreen(note = "") {
  stopQuiz(); boreScreen(["Who’s awake right now?", "The globe at this minute: who is up, who is asleep, and where the sun is.", "awake"]); newPlace = null;
  const t = Date.now(), list = people(), full = list.length >= 12;
  setPanel(`<div class="play-page sky-people"><button class="back" data-mode-go="awake">← Who’s awake</button><h2>Your people</h2>
    <p>Put them on the globe and see whether they’re probably up. Names and cities stay on this device.</p>${note}
    ${list.length ? `<ul>${list.map((q, i) => { const p = personPlace(q); return `<li>${awakeFace(q.w)}<span><b>${esc(q.n)}</b><small>${esc(q.c)} · ${clockText(localDate(p, t))}, probably ${personState(localHour(p, t))}</small></span><button data-act="personGone" data-i="${i}" aria-label="Remove ${esc(q.n)}">Remove</button></li>`; }).join("")}</ul>` : ""}
    ${full ? "<p>That’s twelve people, which is as many as fit.</p>" : `<form class="sky-form" autocomplete="off" novalidate><h3>Add someone</h3>
      <label for="person-name">What do you call them?</label><input id="person-name" maxlength="24" placeholder="Aunty Ngozi" required>
      <fieldset><legend>Pick a face</legend><div>${Object.entries(AWAKE_FACES).map(([w, [n]], i) => `<label><input type="radio" name="face" value="${w}" aria-label="${n}" ${i ? "" : "checked"}>${awakeFace(w)}</label>`).join("")}</div></fieldset>
      <label for="person-city">Where do they live?</label><input id="person-city" maxlength="60" placeholder="Type a city" role="combobox" aria-expanded="false" aria-controls="person-cities" aria-autocomplete="list" required>
      <ul id="person-cities" aria-label="Cities"></ul><p class="sky-wrong" role="alert"></p>
      <button class="btn primary" type="submit">Put them on the globe</button></form>`}</div>`);
  const form = panel.querySelector(".sky-form"); if (!form) return;
  const city = form.querySelector("#person-city"), out = form.querySelector("#person-cities"), wrong = form.querySelector(".sky-wrong");
  const shut = () => { out.innerHTML = ""; city.setAttribute("aria-expanded", "false"); };
  const take = p => { newPlace = p; city.value = placeName(p); shut(); wrong.textContent = ""; };
  city.addEventListener("input", () => { newPlace = null; const hits = cityHits(city.value); out.innerHTML = hits.map((p, i) => `<li><button type="button" data-i="${i}">${esc(placeName(p))}</button></li>`).join(""); city.setAttribute("aria-expanded", String(!!hits.length)); out.querySelectorAll("button").forEach((b, i) => { b.onclick = () => { take(hits[i]); city.focus(); }; }); });
  form.addEventListener("submit", e => {
    e.preventDefault(); const n = form.querySelector("#person-name").value.trim(); if (!newPlace) { const hits = cityHits(city.value); if (hits.length === 1 || (hits[0] && norm(hits[0].n) === norm(city.value.trim()) && !(hits[1] && norm(hits[1].n) === norm(hits[0].n)))) take(hits[0]); }
    if (!n) { wrong.textContent = "Give them a name first."; return form.querySelector("#person-name").focus(); }
    if (!newPlace) { wrong.textContent = city.value.trim() ? "Choose a city from the list. If theirs isn’t there, pick the nearest big one." : "Type their city first."; return city.focus(); }
    const p = newPlace; saved.people = [...people(), {n, w: form.querySelector("[name=face]:checked").value, c: p.n, x: p.x, y: p.y, z: p.z}]; store.set(saved);
    setMode("awake"); skyShow({i: people().length - 1});
  });
}
const placeName = p => [p.n, p.a, p.k].filter((x, i, a) => x && a.indexOf(x) === i).join(", ");
function cityHits(text) {
  const [q, ...rest] = norm(text).split(",").map(s => s.trim()); if (q.length < 2) return []; const starts = [], inside = [];
  for (const p of places()) { const n = p.q ||= norm(p.n), far = norm(p.a + " " + p.k); if (rest.length && !rest.every(r => far.includes(r))) continue; if (n.startsWith(q)) starts.push(p); else if (n.includes(" " + q) || n.includes("-" + q)) inside.push(p); if (starts.length >= 6) break; }
  return [...starts, ...inside].slice(0, 6);
}
let personLost = null;
ACT.personGone = el => { const i = +el.dataset.i; personLost = [i, people()[i]]; saved.people = people().filter((_, j) => j !== i); store.set(saved); peopleScreen(`<p class="sky-undo" role="status">${esc(personLost[1].n)} is off the globe. <button class="lnk" data-act="personBack">Undo</button></p>`); panel.querySelector("[data-act=personBack]").focus(); };
ACT.personBack = () => { if (!personLost) return; const a = [...people()]; a.splice(personLost[0], 0, personLost[1]); saved.people = a; personLost = null; store.set(saved); peopleScreen(); };

/* ---------- the way in ---------- */
/* The main map stays a map: night is only drawn where a key explains it. One labelled button leads there, and it is always in the same place. */
function awakeKey() { $("#awakebtn").hidden = !D.awake || S.mode !== "explore"; }
const awakeRender = render; render = function () { awakeRender(); awakeKey(); };
const awakeMode = setMode; setMode = function (m, silent) { if (m === "awake") skyLeave(); awakeMode(m, silent); awakeKey(); };
$("#awakebtn").addEventListener("click", () => setMode("awake"));

/* The same thing in the notes: a plain row, with the globe as it is this minute for a picture. */
function awakeCard() {
  if (!D.awake) return "";
  const t = Date.now(), w = awakeWords(t), turn = yearTurn(t), line = `${w.h} ${w.sub}`;
  return `<button class="awake-card" data-mode-go="awake"><canvas width="112" height="112" aria-hidden="true"></canvas><span><b>${turn ? `Who’s in ${turn.y}?` : "Who’s awake right now?"}</b><small>${esc(line)}</small></span></button>`;
}
function awakeThumb() {
  const c = panel.querySelector(".awake-card canvas"); if (!c || c.dataset.on) return; c.dataset.on = "1";
  requestAnimationFrame(() => { if (!c.isConnected) return; skyReady(); const home = homePlace(), x = c.getContext("2d"), v = {canvas: document.createElement("canvas"), size: 112 / Math.min(devicePixelRatio || 1, 2), t: Date.now(), at: [home.x + 8, home.y], year: false}; skyGlobe(v); x.drawImage(v.canvas, (112 - v.canvas.width) / 2, (112 - v.canvas.height) / 2); });
}
const awakePanel = setPanel; setPanel = function (html) { awakePanel(html); awakeThumb(); };
setInterval(() => { if (document.hidden || !D.awake) return; const c = panel.querySelector(".awake-card"); if (c && document.activeElement !== c) { c.outerHTML = awakeCard(); awakeThumb(); } }, MINUTE);
document.addEventListener("visibilitychange", () => { if (!document.hidden && sky) skyShift(sky.shift); });
const awakeIndex = searchIndex;
searchIndex = function () { const out = awakeIndex(); out.push({t: "Who’s awake right now?", sub: "On the globe", keys: "who's whos awake asleep time night day sun clock time zones new year people", go: () => setMode("awake")}); return out; };
