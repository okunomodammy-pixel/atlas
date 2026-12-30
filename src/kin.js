/* The family, everywhere on the map. Each relative knows one side of every country and dangles it as a question:
   Aunty Sade follows the money, Teni follows the people, Uncle Bayo guesses the size, Mei looks ahead to 2050.
   Tapping a question answers it on the globe, then points to another country. Every figure comes from records the atlas already holds. */
const KIN_THE = new Set(["CAF", "COG", "DOM", "GMB", "MDV", "NLD", "MHL", "PHL", "ARE", "GBR", "USA", "BHS", "SLB", "COM"]);
// Where a joke about people leaving would be unkind.
const KIN_GENTLE = new Set(["SDN", "SSD", "SYR", "YEM", "UKR", "PSE", "AFG", "MMR", "HTI", "SOM", "COD", "LBN", "ISR", "ERI", "VEN", "CAF", "MLI", "BFA", "IRQ", "LBY", "IRN", "RUS", "PRK"]);
const KIN_JOB = {Sade: "follows the money", Teni: "follows the people", Bayo: "guesses the size", Mei: "looks ahead"};
const kinName = c => { const n = nameOf(byC3.get(c)); return n && n !== c ? n : ""; };
const kinThe = c => (KIN_THE.has(c) ? "the " : "") + kinName(c);
const kinUp = s => s[0].toUpperCase() + s.slice(1);
const kinPos = s => s + (/s$/.test(s) ? "’" : "’s");
const kinHash = s => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
const kinOne = (c, salt, list) => list[kinHash(c + salt) % list.length];
const kinKm = n => fmt(n >= 1000 ? Math.round(n / 100) * 100 : Math.round(n / 10) * 10);
const kinTimes = n => n >= 10 ? fmt(n >= 100 ? round2(n) : Math.round(n)) : n.toFixed(1).replace(/\.0$/, "");
const kinPeople = n => n >= 1e6 ? shortNum(n).replace(".0 ", " ") : fmt(n >= 100 ? round2(n) : n);
// Nigeria's page is a lesson, not a profile, so the family brings its own words.
const KIN_HOME = {econ: "Crude oil still earns most of Nigeria’s export money.", people: "Hundreds of languages are spoken at home, before anyone switches to English or Pidgin.", phys: "The Niger and the Benue meet at Lokoja, then run south together to the Delta.", why: "No other African country has as many people."};
/* One shipload can turn a small country's trade figures upside down, and the archive has The Gambia selling almost everything to Kazakhstan
   (the World Bank has Guinea-Bissau first). Sade names a buyer only where the figure is steady; elsewhere she says what is sold. */
const KIN_STEADY = new Set(["BTN", "SWZ", "LUX", "ISL", "EST", "MNE", "CPV", "GUY", "BLZ", "FJI"]);
// One or two whole sentences from the country's own profile, never cut in the middle.
function kinSays(c, part) {
  const text = (c === "NGA" ? KIN_HOME[part] : PROFILES[c]?.[part] || "").replace(/<[^>]+>/g, "").replace(/(^|[\s(])'/g, "$1‘").replace(/'/g, "’"), all = text.split(/(?<=[.!?])\s+(?=[A-Z])/);
  return all[1] && (all[0] + all[1]).length < 190 ? all[0] + " " + all[1] : all[0] || "";
}
function kinPoint(k) {
  const f = byKey.get(k), shape = featByKey.get(k);
  return shape ? labelPoint(shape) : f?.ll ? [f.ll[1], f.ll[0]] : centroid.get(k);
}
const kinAll = () => UNKEYS().map(k => byKey.get(k));
const KIN_SRC = {
  trade: ["CIA World Factbook archive", "https://github.com/factbook/factbook.json/tree/144d6977b2b01ac1cbd220de754c0a005616760b"],
  people: ["UN DESA, International Migrant Stock 2024", "https://www.un.org/development/desa/pd/content/international-migrant-stock"],
  future: ["UN World Population Prospects 2024, medium projection", "https://population.un.org/wpp/"]
};

function kinSade(f) {
  const c = f.c3, me = kinThe(c), [year, list] = D.partners?.[c]?.[0] || [], top = list?.find(x => kinName(x[0]));
  if (!top || c === "GMB" || f.w?.p2026 < 15e5 && !KIN_STEADY.has(c)) { const x = kinSays(c, "econ"); if (!x || KIN_GENTLE.has(c) || c === "NRU") return null;
    return {who: "Sade", q: `If ${me} had one stall at my market, what would be on the table?`, a: "Here’s the stall", x, line: kinOne(c, "s", ["Now you know what to ask for.", "Small stall or big stall, somebody has to pay the rent.", "Everybody is known for something. That’s theirs."]), src: null}; }
  const [to, share] = top, them = kinThe(to), next = f.b.includes(to), far = km(kinPoint(byC3.get(c)), kinPoint(byC3.get(to)));
  const q = share >= 40 ? `One customer buys ${share >= 50 ? "at least half of" : "nearly half of"} what ${me} sells abroad. Guess who?`
    : next ? `${kinUp(kinPos(me))} biggest customer lives next door. Which door?`
    : `${kinUp(kinPos(me))} biggest customer is about ${kinKm(far)} km away. Who shops from that far?`;
  const line = share >= 40 ? kinOne(c, "s", ["If one person bought half my tomatoes, I’d know her birthday.", "One customer that big? I’d never let her call go to voicemail.", "Lovely, until that customer changes her mind. Always have a second buyer."])
    : next ? kinOne(c, "s", ["Good. You can argue about the price over the fence.", "A neighbour who pays. Hold on to that one.", "Short trip, fresh goods. That’s how I like it."])
    : kinOne(c, "s", ["And I charge extra after Ibadan.", "Somebody is paying for all that transport. Ask who.", "That’s a long way for a parcel to go. I hope they packed it well."]);
  return {who: "Sade", q, a: kinUp(them), x: `Out of every $100 ${me} earns from exports, about $${Math.round(share)} comes from ${them} (${year}).`,
    more: kinSays(c, "econ"), line, to, src: KIN_SRC.trade};
}
function kinTeni(f) {
  const c = f.c3, me = kinThe(c), m = D.now?.mig?.[c], pop = f.w?.p2024 || f.pop, src = KIN_SRC.people;
  if (!m) return null;
  const from = m.from?.find(x => kinName(x[0])), out = m.to?.find(x => kinName(x[0])), share = m.imm / pop;
  if (from && share > .25 && share < 1) {
    const n = Math.round(share * 10), them = kinThe(from[0]);
    return {who: "Teni", q: `About ${n} in every 10 people living in ${me} moved there from another country. Where did most of them come from?`.replace("did most of them", "do the most"), a: kinUp(them),
      x: `About ${kinPeople(from[1])} people from ${them} live in ${me}. That’s the largest group, out of ${kinPeople(m.imm)} who moved there.`, more: kinSays(c, "people"),
      line: kinOne(c, "t", ["Imagine how many kinds of lunch that is.", "I’d want to hear every accent on one bus.", "So “Where are you from?” is a long conversation there."]), to: from[0], src};
  }
  if (!out || m.emi < 2000) return null;
  const [to, n] = out, them = kinThe(to), next = f.b.includes(to), distant = km(kinPoint(byC3.get(c)), kinPoint(byC3.get(to))) > 1500, gentle = KIN_GENTLE.has(c);
  return {who: "Teni", q: next ? `When people leave ${me}, more of them settle in one neighbouring country than anywhere else. Which one?`
      : `More people from ${me} live in one ${distant ? "faraway " : ""}country than in any other. Which one?`, a: kinUp(them),
    x: `About ${kinPeople(n)} people born in ${me} live there, out of about ${kinPeople(m.emi)} living abroad.`, more: kinSays(c, "people"),
    line: gentle ? "Each of those people has a story much bigger than this number." : next
      ? kinOne(c, "t", ["Close enough to go home for a wedding.", "Two countries, one very busy family group chat.", "So the border has cousins on both sides."])
      : kinOne(c, "t", ["That’s a lot of “When are you coming home?” phone calls.", "Somebody there is hunting for a shop that sells the right pepper.", "Imagine picking a time for the family video call."]), to, src};
}
function kinBayo(f) {
  const c = f.c3, me = kinThe(c), ng = D.facts["566"], r = f.a / ng.a, src = null, more = c === "NGA" ? "" : kinSays(c, "phys");
  if (!f.a) return null;
  if (f.a < 3000 || !featByKey.has(byC3.get(c))) {
    const lagos = stAreas().Lagos, t = lagos / f.a, big = t > 1;
    return {who: "Bayo", q: `I say ${me} is bigger than Lagos State. Teni has gone to fetch a ruler. Am I right?`, a: big ? "Not quite, Uncle" : "He’s right!",
      x: big ? `Lagos State is about ${kinTimes(t)} times the size. ${kinUp(me)} covers ${f.a < 1 ? "less than 1" : fmt(f.a)} km².` : `${kinUp(me)} covers ${fmt(f.a)} km², about ${kinTimes(1 / t)} times Lagos State.`,
      more, line: big ? kinOne(c, "b", ["It felt bigger on the map in my calendar.", "Fine. But could you find a parking space in either?", "I measured with confidence."]) : "Write down today’s date.", src};
  }
  if (r >= 1.5) { const say = Math.round(r * 2) + 1;
    return {who: "Bayo", q: `You could fit ${say} Nigerias inside ${me}. I’m sure of it. Would you check for me?`, a: `About ${kinTimes(r)}, Uncle`,
      x: `${kinUp(me)} covers ${fmt(f.a)} km². The orange shape on the map is Nigeria at its true size.`, more, ghost: ["NGA", c],
      line: kinOne(c, "b", ["I was counting the ones standing up.", "I rounded. Generously.", "So I was nearly right, in a way."]), src}; }
  if (r <= .5 && kinHash(c) % 5 < 3) { const say = Math.max(2, Math.round(1 / r / 3));
    return {who: "Bayo", q: `${kinUp(me)}? It would go into Nigeria ${say === 2 ? "twice" : say + " times"}, no more. Would you check for me?`, a: `About ${kinTimes(1 / r)} times, Uncle`,
      x: `${kinUp(me)} covers ${fmt(f.a)} km². The orange shape on the map is ${me} at its true size, sitting on Nigeria.`, more, ghost: [c, "NGA"],
      line: kinOne(c, "b", ["Then Nigeria has been growing behind my back.", "I had my reading glasses on. The wrong ones.", "I was leaving room for the traffic."]), src}; }
  const twin = kinAll().filter(x => x.c3 !== c && x.reg !== f.reg && x.a && featByKey.has(byC3.get(x.c3))).sort((a, b) => Math.abs(Math.log(a.a / f.a)) - Math.abs(Math.log(b.a / f.a)))[0];
  if (!twin || Math.abs(Math.log(twin.a / f.a)) > .15) return null;
  const them = kinThe(twin.c3);
  return {who: "Bayo", q: `${kinUp(me)} has a twin. Almost the same size, in another part of the world. I met it once. Where?`, a: kinUp(them),
    x: `${kinUp(me)} covers ${fmt(f.a)} km² and ${them} covers ${fmt(twin.a)} km². The orange shape on the map is ${them} at its true size.`, more, ghost: [twin.c3, c], to: twin.c3,
    line: KIN_GENTLE.has(c) || KIN_GENTLE.has(twin.c3) ? "I never forget a shape. Names, yes." : kinOne(c, "b", ["Same size, and neither of them writes.", "I told them they should meet.", "I never forget a shape. Names, yes."]), src};
}
function kinMei(f) {
  const c = f.c3, me = kinThe(c), w = f.w, src = KIN_SRC.future, gentle = KIN_GENTLE.has(c), why = gentle ? "" : kinSays(c, "why"), mate = all => all.length ? kinOne(c, "next", all.filter(x => x.c3 !== c)).c3 : null;
  if (!w?.p2026 || !w.p2050) return null;
  const grow = x => x.w?.p2050 / x.w?.p2026, r = grow(f), pct = Math.round(Math.abs(r - 1) * 100), club = (test, sort) => kinAll().filter(x => x.w?.p2026 > 5000 && test(x)).sort(sort);
  const change = `The UN expects about ${pct}% ${r < 1 ? "fewer" : "more"} people there by 2050: from ${kinPeople(w.p2026)} to ${kinPeople(w.p2050)}.`;
  if (r < .97) { const all = club(x => grow(x) < .97, (a, b) => grow(a) - grow(b)), first = all[0].c3 === c;
    return {who: "Mei", q: `${kinUp(me)} is on my list of ${all.length} countries set to have clearly fewer people by 2050. Want to see who else is?`, a: first ? "It’s at the top of the list" : `${all.length} countries, lit up on the globe`, x: change, more: why, club: all.map(x => x.c3), out: true,
      line: kinOne(c, "m", c === "CHN" ? ["Fewer children today means fewer parents later. We talk about it at dinner."] : ["Fewer children today means fewer parents later. It’s slow, then you notice the empty classrooms.", "China is on it too. We talk about it at dinner.", "More room on the bus. But who’s driving it?"]), to: mate(all), toWhy: "Also on the list", src}; }
  if (r > 1.35 && w.p2026 > 5000) { const all = club(x => grow(x) > 1.35, (a, b) => grow(b) - grow(a));
    return {who: "Mei", q: `Picture a classroom of 30 in ${me} today. If classes grow with the country, how many desks by 2050?`, a: `About ${Math.round(30 * r)} desks`, x: `${change} On the globe are the ${all.length} countries growing by more than a third.`, more: why, club: all.map(x => x.c3), out: true,
      line: kinOne(c, "m", ["I’d order the desks now. And teachers take longer than desks.", gentle ? "Every one of them will need a teacher." : "All those young people will need jobs, homes and somewhere to dance.", "The children who’ll fill them are being born about now."]), to: mate(all), toWhy: "Also growing fast", src}; }
  const age = Math.round(w.ma), all = club(x => Math.abs(x.w.ma - w.ma) <= 1, (a, b) => Math.abs(a.w.ma - w.ma) - Math.abs(b.w.ma - w.ma)).filter(x => x.c3 !== c), ng = Math.round(D.wpp.NGA.ma), cn = Math.round(D.wpp.CHN.ma);
  return {who: "Mei", q: `Line up everyone in ${me} from youngest to oldest. How old is the person right in the middle?`, a: `About ${age}`,
    x: `${c === "NGA" ? "" : `In Nigeria it’s about ${ng}. `}${c === "CHN" ? "" : `In China, where I live, it’s about ${cn}. `}${all.length > 1 ? `The countries lit up on the globe have a middle age close to ${kinPos(me)}.` : ""}`, more: why, club: [c, ...all.map(x => x.c3)], out: true,
    line: kinOne(c, "m", ["I’m not telling you which side of the line I’m on.", "Look at who’s in the middle, and you can guess what the adverts sell.", "Now guess what they argue about on the news."]), to: all[0]?.c3, toWhy: all.length ? "Same middle age" : "", src};
}

const kinTips = new Map();
function kinOf(c) {
  if (kinTips.has(c)) return kinTips.get(c);
  const f = byKey.get(byC3.get(c)); if (!f || !(f.un || f.obs)) return [];
  const list = [kinSade, kinTeni, kinBayo, kinMei].map(fn => fn(f)).filter(Boolean), turn = kinHash(c) % (list.length || 1);
  const out = [...list.slice(turn), ...list.slice(0, turn)]; // a different relative speaks first in each country
  if (D.partners && D.now) kinTips.set(c, out);
  return out;
}
const kinHeard = (c, who) => (saved.kin || []).includes(c + "/" + who);
function kinHear(c, who) { if (!kinHeard(c, who)) { saved.kin = [...(saved.kin || []), c + "/" + who].slice(-900); store.set(saved); } }
const kinFaces = list => `<span class="kin-faces" aria-hidden="true">${list.map(t => familyIcon(t.who)).join("")}</span>`;

/* On a country's page: one question, in one voice. */
function kinCard(f) {
  const list = kinOf(f.c3); if (!list.length) return "";
  const left = list.filter(t => !kinHeard(f.c3, t.who)), t = left[0], rest = left.slice(1);
  if (!t) return `<button class="kin-card done" data-act="kinOpen" data-c="${f.c3}">${kinFaces(list)}<span><small>You’ve heard the whole family</small><b>Listen again, or pick where to go next</b></span></button>`;
  return `<button class="kin-card" data-act="kinOpen" data-c="${f.c3}" data-who="${t.who}">${familyIcon(t.who)}<span><small>${familyCast[t.who][0]} ${KIN_JOB[t.who]}</small><b>${esc(t.q)}</b><em>Show me</em></span></button>${rest.length ? `<button class="kin-rest" data-act="kinOpen" data-c="${f.c3}">${kinFaces(rest)}<span>${rest.map(x => familyCast[x.who][0]).join(rest.length === 2 ? " and " : ", ").replace(/, ([^,]*)$/, " and $1")} ${rest.length > 1 ? "have questions" : "has a question"} too</span></button>` : ""}`;
}
const kinRow = (c, t) => `<li><button class="kin-row${kinHeard(c, t.who) ? " heard" : ""}" data-act="kinOpen" data-c="${c}" data-who="${t.who}">${familyIcon(t.who)}<span><small>${familyCast[t.who][0]}${kinHeard(c, t.who) ? " · heard" : ""}</small><b>${esc(t.q)}</b></span></button></li>`;
function kinShow(c, who) {
  const k = byC3.get(c), f = byKey.get(k), list = kinOf(c); if (!list.length) return k ? selectCountry(k) : MODES.explore();
  const t = list.find(x => x.who === who), others = list.filter(x => x !== t), trips = familyTrips.filter(x => x.codes[0] === c || x.id === "coast" && x.codes.includes(c));
  if (S.mode !== "guide" || S.theme) setMode("guide", true); S.back = null; VIEW.length = 0; hidePeek(); updateNav("explore");
  setHash("guide/" + c + (t ? "/" + t.who : ""));
  kinMap(c, t);
  if (t) kinHear(c, t.who);
  const story = storiesOf(k)[0], mate = c === "NGA" ? "GHA" : "NGA";
  setPanel(`<section class="guide kin"><button class="back" data-act="guideExit" data-code="${c}">← Back to ${esc(f.n)}</button>
    ${t ? `<article class="kin-say" data-who="${t.who}"><header>${familyIcon(t.who)}<p><b>${familyCast[t.who][0]}</b>${esc(t.q)}</p></header>
      <div role="status"><h2>${esc(t.a)}</h2><p>${esc(t.x)}</p>${t.more ? `<p>${esc(t.more)}</p>` : ""}<p class="kin-line">“${esc(t.line)}”</p></div>
      ${t.to ? `<button class="btn primary" data-act="kinOpen" data-c="${t.to}">${t.toWhy ? esc(t.toWhy) + ": " : "Go to "}${esc(kinThe(t.to))} →</button>` : ""}
      ${t.src ? `<small class="src">Figures: <a href="${t.src[1]}" target="_blank" rel="noopener">${esc(t.src[0])} ↗</a></small>` : ""}</article>
      <h3>${others.every(x => kinHeard(c, x.who)) ? "Hear them again" : `Now the others want a word about ${esc(kinThe(c))}`}</h3>`
    : `<h2>The family on ${esc(kinThe(c))}</h2><p>Tap a question and watch the globe.</p>`}
    <ul class="kin-list">${others.map(x => kinRow(c, x)).join("")}</ul>
    ${trips.length ? `<h3>Come along with Teni</h3>${guideCover(f)}` : ""}
    ${story ? `<h3>There’s a story here</h3><ul class="today-list">${storyRow(story)}</ul>` : ""}
    <p class="src">Tap any country on the globe to ask the family about it. <button class="lnk" data-act="guideCompare" data-a="${c}" data-b="${mate}">Compare ${esc(f.n)} with ${esc(kinName(mate))}</button></p></section>`);
  if (t) panel.scrollTop = 0;
}
function kinMap(c, t) {
  const k = byC3.get(c), other = t?.to && !t.club && !t.ghost ? byC3.get(t.to) : null, club = new Set((t?.club || []).map(x => byC3.get(x)));
  G.ghost.selectAll("*").remove(); S.ghost = null; S.sel = null; setRoutes([]); setPins([]);
  S.color = x => x === k ? "#efa341" : x === other || club.has(x) ? "#55baac" : null;
  S.quiz = {onClick(x) { const y = byKey.get(x); if (!y) return; y.un || y.obs ? kinShow(y.c3) : ACT.guideExit({dataset: {code: y.c3}}); }};
  const ghost = t?.ghost?.map(x => byC3.get(x));
  if (ghost && ghost.every(x => featByKey.has(x))) {
    const base = featByKey.get(ghost[1]), shape = featByKey.get(ghost[0]); S.color = x => x === ghost[1] ? "#55baac" : null;
    const laid = rotateFeature(shape, labelPoint(shape), labelPoint(base)); G.ghost.selectAll("path").data([laid]).join("path").attr("class", "ghostshape kin-ghost"); paint();
    // The borrowed shape carries its own name, from a dot on its southern edge.
    let foot = null; const walk = p => typeof p[0] === "number" ? (!foot || p[1] < foot[1]) && (foot = p) : p.forEach(walk); walk(laid.geometry.coordinates); setPins([{c: foot, t: nameOf(ghost[0])}]);
    S.quiz.fit = () => flyTo({type: "FeatureCollection", features: [base, laid]}, {pad: .7, maxk: 30});
  } else if (other) {
    const a = kinPoint(k), b = kinPoint(other); paint();
    setRoutes([{geo: {type: "LineString", coordinates: [a, b]}}]); setPins([{c: a, t: nameOf(k)}, {c: b, t: nameOf(other)}]);
    S.quiz.fit = () => flyTo({type: "LineString", coordinates: [a, b]}, {pad: .62, maxk: 14});
  } else if (club.size) { paint(); if (byKey.get(k).a < 3000) setPins([{c: kinPoint(k), t: nameOf(k)}]); S.quiz.fit = () => { const at = kinPoint(k); resetView(); if (S.proj === "globe") { projection.rotate([-at[0], -at[1] * .6]); render(); } }; }
  else { paint(); const tiny = byKey.get(k).a < 3000 || !featByKey.has(k); if (tiny) setPins([{c: kinPoint(k), t: nameOf(k)}]); S.quiz.fit = () => tiny ? flyToPoint(kinPoint(k), 4) : flyTo(featByKey.get(k), {pad: .5, maxk: 14}); }
  S.quiz.fit();
}
ACT.kinOpen = el => kinShow(el.dataset.c, el.dataset.who);
MODES.guide = () => kinShow("NGA");

/* ---------- Teni's errands: a real route to follow ---------- */
const familyTrips = [
  {id: "central", title: "Dar es Salaam", codes: ["RWA", "TZA"], places: ["Kigali", "Dar es Salaam"],
    note: "One border. Tanzania connects Rwanda to the Indian Ocean. A hold-up at the crossing can delay the coffee before it even reaches the ship."},
  {id: "north", title: "Mombasa", codes: ["RWA", "UGA", "KEN"], places: ["Kigali", "Kampala", "Mombasa"],
    note: "Two borders. The coffee travels through Uganda to Kenya. If one port is congested, a second corridor gives exporters another option, even with more border paperwork."},
  {id: "coast", title: "Accra", codes: ["NGA", "BEN", "TGO", "GHA"], places: ["Lagos", "Cotonou", "Lomé", "Accra"],
    note: "Three borders on one stretch of coast. A delay at any one of them eats into the time a trader has to sell fresh tomatoes. Think you could get all four governments to agree?"}
];
const guideHook = f => f.c3 === "RWA" ? "How does coffee leave a country with no seaport?" : f.c3 === "NGA" ? "How many borders stand between Lagos and Accra?" : f.c3 === "GHA" ? "Follow the tomatoes from Lagos to Accra" : `Where does the Lagos–Accra road cross ${f.n}?`;
const guideCover = f => `<button class="guide-start" data-act="guideStart" data-code="${f.c3}">${familyIcon("Teni")}<span><small>Teni’s errand</small><b>${esc(guideHook(f))}</b></span><i aria-hidden="true">→</i></button>`;
const guideCity = name => { const city = D.cities.find(c => c.n === name); return name === "Mombasa" ? [39.67, -4.05] : [city.x, city.y]; };
function openGuide(code, pick = "") {
  const f = byKey.get(byC3.get(code)), trips = familyTrips.filter(t => t.codes[0] === code || t.id === "coast" && t.codes.includes(code));
  if (!trips.length) return kinShow(code);
  const trip = trips.find(t => t.id === pick), places = trip ? trip.places : [...new Set(trips.flatMap(t => t.places))], coords = places.map(guideCity);
  if (S.mode !== "guide" || S.theme) setMode("guide", true); S.back = null; updateNav("explore"); setHash("trip/" + code);
  G.ghost.selectAll("*").remove(); S.ghost = null;
  const fit = () => flyTo({type: "MultiPoint", coordinates: coords}, {pad: .68, maxk: 18, duration: 0});
  S.quiz = {fit, onClick(x) { const c = byKey.get(x)?.c3, route = trips.find(t => t.codes.includes(c) && c !== t.codes[0]);
    if (route) return openGuide(code, route.id); if (c) kinShow(c); }};
  const keys = (trip ? trip.codes : trips.flatMap(t => t.codes)).map(c => byC3.get(c));
  S.sel = null; S.color = x => x === keys[0] ? "#efa341" : keys.includes(x) ? "#55baac" : null;
  setRoutes(trip ? [{geo: {type: "LineString", coordinates: coords}}] : []);
  setPins(coords.map((c, i) => ({c, t: i === 0 || i === coords.length - 1 || code === "RWA" && !trip && i === 1 ? places[i] : ""}))); paint();
  const intro = code === "RWA" ? "I’ve got coffee in Kigali and a ship to catch. Pick a port. I’ll trace the borders." : "Aunty Sade has tomatoes in Lagos and a buyer in Accra. Come along and count the crossings.";
  const end = trip && trip.codes.at(-1);
  setPanel(`<section class="guide"><button class="back" data-act="kinOpen" data-c="${code}">← Back to the family</button><h2>${esc(guideHook(f))}</h2>
    <div class="guide-line">${familyIcon("Teni")}<div><b>Teni</b>${esc(!trip ? intro : code === "RWA" ? "Try the other port to see what changes." : "You made it. Now try getting those tomatoes through customs.")}</div></div>
    <div class="guide-picks">${trips.map(t => `<button data-act="guidePick" data-code="${code}" data-pick="${t.id}" aria-pressed="${t.id === pick}">${esc(t.title)}</button>`).join("")}</div>
    ${trip ? `<div class="guide-result" role="status"><b>${esc(trip.codes.map(kinName).join(" → "))}</b><p>${esc(trip.note)}</p><small>The lines join cities. Real roads bend.</small>
      ${code === "RWA" ? '<a href="https://documents1.worldbank.org/curated/en/099100011142239233/pdf/P1750520411a5e0a60b2830dc9ba332db5e.pdf#page=83" target="_blank" rel="noopener">World Bank · Trade corridors ↗</a>' : ""}
      ${trip.id === "coast" ? '<button class="btn primary" data-act="startBorder">Negotiate the crossings →</button>' : ""}
      <button class="lnk" data-act="kinOpen" data-c="${end}">Ask the family about ${esc(kinName(end))} →</button></div>` : ""}</section>`);
  fit();
}
ACT.guideStart = el => openGuide(el.dataset.code);
ACT.guidePick = el => openGuide(el.dataset.code, el.dataset.pick);
ACT.guideCompare = el => compareCountries(el.dataset.a, el.dataset.b);
ACT.guideExit = el => { setMode("explore", true); selectCountry(byC3.get(el.dataset.code)); };
const stateGuide = (k, peer) => !peer ? "" : `<button class="kin-card" data-act="stcompare" data-s="${esc(k)}" data-b="${esc(peer)}">${familyIcon("Mei")}<span><small>Mei compares</small><b>${esc(stTitle(k))} and ${esc(stTitle(peer))} struggle with many of the same things. Where do they differ?</b><em>Show me</em></span></button>`;
