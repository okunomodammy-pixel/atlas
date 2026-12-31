/* The family chat: conversations you're part of. The words are in data/chats.json; this file is how they're played.
   Each explorer talks to people in their own way (care: the person first, count: the sums first, link: how things connect).
   It starts from the animal they picked and follows what they say. It decides what they're offered to say and who comes to
   them in private. It never decides what is true: every road through a chat passes the same facts. */
const TALK = {seed: {octopus: {link: 3}, giraffe: {link: 2, count: 1}, leopard: {count: 3}, penguin: {count: 2, care: 1}, pangolin: {care: 3}, parrot: {care: 2, link: 1}}, ways: ["care", "count", "link"],
  guess: [1, 2, 3, 5, 10, 20, 50, 100, 200, 400, 1000], oil: ["Abia", "Akwa Ibom", "Bayelsa", "Cross River", "Delta", "Edo", "Imo", "Ondo", "Rivers"]};
let talk = null;
const talkRank = tally => TALK.ways.slice().sort((a, b) => (tally[b] || 0) - (tally[a] || 0));
function talkWay() { // strongest first
  const animal = EXPLORER_FACES[Math.max(0, EXPLORER_ICONS.indexOf(activeExplorer()?.icon))][0], t = {...saved.talk};
  for (const [k, n] of Object.entries(TALK.seed[animal] || {})) t[k] = (t[k] || 0) + n; return talkRank(t);
}
/* Two replies that come naturally, and one that doesn't. Short lists only change their order. */
function talkOffer(list, way, has) {
  const all = list.map((o, i) => ({...o, i})).filter(o => talkIf(o.if, has)), free = all.filter(o => !o.v), by = w => all.filter(o => o.v === w);
  const named = all.length - free.length > 3 ? [...by(way[0]).slice(0, 2), by(way[2]).at(-1)] : way.flatMap(by);
  return [...named, ...free];
}
const talkIf = (need, has) => (need || []).every(k => k[0] === "!" ? !has.has(k.slice(1)) : has.has(k));
const talkEnding = s => s.c.rule.find(([, r]) => s.heat >= (r.heat ?? -9) && s.deep >= (r.deep ?? -9) && (!r.f || s.has.has(r.f)))[0];
const talkFace = w => fwdFace(w), talkName = w => FWD.people[w].n;
const talkRec = id => saved.chats?.[id] || {};
/* A private chat is never written down: people share phones. */
const talkSeen = new Set();
const talkSave = (id, rec) => { if (D.chats[id].private) return; saved.chats = {...saved.chats, [id]: rec}; store.set(saved); };

/* ---------- playing it ----------
   Everything you do is written down with the number of messages before it, so a chat you leave can be played back to where you were. */
class TalkGone extends Error {}
async function talkStart(id) {
  const c = D.chats[id], rec = talkRec(id), old = rec.log?.length && rec.v === c.v ? rec : null, way = old?.way || talkWay();
  boreScreen(["The family chat", "One noisy family, and the chat goes the way you take it. Which ending would you get?", "play/forwarded"]);
  const s = talk = {id, c, way, log: old ? old.log.slice() : [], back: old ? old.log.slice() : [], n: 0, has: new Set(["v-" + way[0]]), heat: 0, deep: 0, tally: {[way[0]]: 1}, text: {}, mins: c.at[0] * 60 + c.at[1], prev: "", last: ""};
  const said = c.steps.find(x => x.ask === "open")?.o[rec.said]; if (said) { s.has.add("again"); s.text.last = said.t; }
  chatOpen({title: c.n, faces: c.faces.map(talkFace).join(""), cls: "fwd talk" + (c.dm ? " dm" : ""), day: c.day});
  if (c.private) chatNow.log.insertAdjacentHTML("beforeend", '<p class="chat-tip">Nothing you do in this chat is saved.</p>');
  else if (!Object.values(saved.chats || {}).some(r => r.end)) chatNow.log.insertAdjacentHTML("beforeend", '<p class="chat-tip">Hold a message to react to it.</p>');
  const b = panel.querySelector(".chat-back"); b.removeAttribute("data-mode-go"); b.dataset.act = "talkBack"; b.setAttribute("aria-label", "Back to the chats");
  talkSub(c.sub); talkIdle(); talkReacts(chatNow);
  try { await talkPlay(c.steps); } catch (e) { if (!(e instanceof TalkGone)) throw e; }
}
const talkLive = s => { if (talk !== s || !chatNow?.el.isConnected) throw new TalkGone(); };
const talkSub = line => chatSub(line);
const talkFast = s => s.back.length > 0;
const talkRest = async ms => { const s = talk; if (!talkFast(s) && !chatStill()) await new Promise(r => { const now = chatNow, go = () => { clearTimeout(t); now.hurry = null; r(); }, t = setTimeout(go, ms); now.hurry = go; }); talkLive(s); };
const talkDown = () => { const l = chatNow.log; if (chatNow.up) return; l.scrollTo({top: l.scrollHeight, behavior: chatStill() || talkFast(talk) ? "auto" : "smooth"}); };
const talkIdle = () => { const {cut} = talk; chatTray(cut ? `<button class="talk-cut" data-act="talkCut"><span>${esc(cut.cut)}</span>${talkSend}</button>${chatStill() ? '<button class="talk-more" data-act="talkMore">Keep reading</button>' : ""}` : '<p class="talk-idle" aria-hidden="true">Message</p>'); };
const talkSend = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-3-7z"/></svg>';
const talkClock = (s, on) => { if (!on) s.mins++; return `<time>${Math.floor(s.mins / 60)}:${String(s.mins % 60).padStart(2, "0")}</time>`; };
const talkFill = t => t.replace(/\{(\w+)\}/g, (_, k) => talk.text[k] ?? "");
function talkDo(s, d, line) { if (!d) return; s.heat = Math.max(-2, s.heat + (d.heat || 0)); s.deep += d.deep || 0; if (d.heat > 0) s.text.worst = line; if (d.f) s.has.add(d.f); }

/* Played back from the record if there is one, otherwise it waits for you. */
async function talkInput(kind, wait) {
  const s = talk, b = s.back[0]; let v;
  if (b && b[0] === s.n && b[1] === kind) v = s.back.shift()[2];
  else {
    s.back = []; v = await wait(); talkLive(s); s.log = s.log.slice(0, s.at || 0);
    s.log.push([s.n, kind, v]); talkSave(s.id, {...talkRec(s.id), v: s.c.v, way: s.way, log: s.log});
  }
  s.at = (s.at || 0) + 1; return v;
}
const talkAsk = (html, wake) => new Promise(r => { chatTray(html); talk.wake = v => { talk.wake = null; r(v); }; talkDown(); wake?.(); });
async function talkMine(line, extra = "", mark) {
  const s = talk; talkIdle(); const el = chatAdd(`<div class="fwd-row me"><div class="fwd-bubble">${extra}<p>${esc(line)}</p>${talkClock(s)}${chatTicks}</div></div>`); talkDown(); s.prev = ""; await talkRest(650); el.classList.add("read"); await talkRest(350);
  if (mark) { el.querySelector(".fwd-bubble").insertAdjacentHTML("beforeend", `<span class="talk-mark" role="img" aria-label="They reacted: ${mark}">${mark}</span>`); await talkRest(400); }
}
/* What you do out of turn: butt in, or answer a private message. */
async function talkAside() {
  const s = talk, b = s.back[0]; let hit = s.hit; s.hit = null;
  if (b && b[0] === s.n && (b[1] === "c" && s.cut || b[1] === "p" && s.ping)) hit = b[1];
  if (hit === "c" && s.cut) {
    const cut = s.cut; await talkInput("c", async () => 1); s.cut = null; talkDo(s, cut.do, cut.cut);
    await talkMine(cut.cut, `<blockquote><b>${esc(talkName(s.on.w))}</b>${esc(s.on.t)}</blockquote>`); await talkPlay(cut.r);
  } else if (hit === "p" && s.ping) {
    const p = s.ping; await talkInput("p", async () => 1); talkUnping(); s.has.add("opened"); await talkDM(p.ping, p.r);
  } else return false;
  return true;
}
const talkUnping = () => { talk.ping = null; chatNow.el.querySelector(".talk-ping")?.remove(); };
async function talkDM(who, steps) {
  const s = talk, {log, el} = chatNow, crew = el.querySelector(".fwd-crew"), name = el.querySelector(".chat-head > b").firstChild, was = [[...log.childNodes], crew.innerHTML, name.data, chatNow.line, s.cut];
  await talkRest(500); s.cut = null; s.prev = ""; log.replaceChildren(); el.classList.add("dm"); crew.innerHTML = talkFace(who); name.data = talkName(who); talkSub("Only you two can see this"); talkIdle();
  await talkPlay(steps); await talkTurnPage();
  chatFree(); log.replaceChildren(...was[0]); el.classList.remove("dm"); crew.innerHTML = was[1]; name.data = was[2]; talkSub(was[3]); s.cut = was[4]; s.prev = ""; talkIdle(); talkDown(); await talkRest(700);
}
/* Before a screen changes. With less motion nothing is timed, so it waits for a tap: otherwise the last words would vanish unread. */
async function talkTurnPage() { const s = talk; if (!chatStill() || talkFast(s)) return talkRest(2400); s.cut = null; await talkAsk('<button class="btn primary talk-on" data-act="talkMore">Carry on</button>'); talkLive(s); }
/* After something painful, nobody talks over it: the family waits until you're ready. */
async function talkPause() { const s = talk; if (talkFast(s)) return; s.cut = null; await talkAsk('<button class="btn primary talk-on" data-act="talkMore">Carry on</button>'); talkLive(s); }
async function talkScene(x) {
  const s = talk, {log, el} = chatNow; await talkTurnPage(); s.cut = null; s.prev = ""; if (x.at) s.mins = x.at[0] * 60 + x.at[1];
  chatFree(); log.innerHTML = `<p class="chat-day">${esc(x.day)}</p>`; el.classList.toggle("dm", !!x.dm); el.querySelector(".fwd-crew").innerHTML = x.faces.map(talkFace).join(""); el.querySelector(".chat-head > b").firstChild.data = x.n; talkSub(x.sub); talkIdle(); await talkRest(900);
}
async function talkPlay(steps) {
  const s = talk;
  for (const x of steps) {
    talkLive(s); while (await talkAside());
    if (!talkIf(x.if, s.has)) continue;
    if (x.wait) await talkRest(x.wait);
    else if (x.w) await talkSay(x);
    else if (x.mine) await talkMine(x.mine);
    else if (x.cut) { s.cut = x; s.on = {w: s.last, t: s.lastText}; talkIdle(); if (chatStill() && !talkFast(s)) { talkDown(); const v = await new Promise(r => { s.wake = v => { s.wake = null; r(v); }; }); talkLive(s); if (v === "c") s.hit = "c"; else s.cut = null, talkIdle(); } }
    else if (x.uncut) { s.cut = null; talkIdle(); }
    else if (x.ping) talkPing(x);
    else if (x.dm) await talkDM(x.dm, x.r);
    else if (x.scene) await talkScene(x.scene);
    else if (x.unping) { if (s.ping) talkUnping(); }
    else if (x.gone) { chatAdd(`<div class="fwd-row">${talkFace(x.gone)}<div class="fwd-bubble"><b class="who-${x.gone}">${esc(talkName(x.gone))}</b><p class="talk-gone">This message was deleted.</p>${talkClock(s)}</div></div>`); s.prev = ""; }
    else if (x.left) { chatAdd(`<p class="chat-day">${esc(talkName(x.left))} left</p>`); s.prev = ""; talkSub("Remi, Zainab, Chidi, Ike, you"); s.n++; }
    else if (x.road) s.has.add("r-" + talkRank({...s.tally, [s.way[0]]: (s.tally[s.way[0]] || 0) + .5})[0]);
    else if (x.ask) await talkChoose(x);
    else if (x.land) await talkLand(x);
    else if (x.say) await talkWrite(x);
    else if (x.mood) s.low = x.mood === "low";
    else if (x.hes) await talkHes(x.hes);
    else if (x.rest) await talkPause();
    else if (x.guess) await talkGuess();
    else if (x.state) await talkState();
    else if (x.finish) return talkFinish();
  }
}
/* A real question, with no right answer and nothing riding on it. Your words stay on this phone. */
const talkTold = key => saved.told?.[key] || "";
const talkQuestion = key => { const [id, k] = key.split("."), c = D.chats[id]; return c?.steps.find(x => x.say === k)?.q || c?.ends[k]?.ask; };
/* They answer what you wrote about, if it's something they know; if not, they say what they always said. Anything that sounds painful comes first, and is never joked about. A word in another sense (light rain, light-skinned) or a kind word about a place is not a complaint. */
const TALK_ASIDE = /\b(?:(?:in|bring|brought|came|comes?) (?:the |to )?light (?:of|to)|light[- ]?(?:skinned|skin|blue|green|brown|weight|hearted)|light(?: of my life| sleeper)|traffic lights? (?:colou?rs?|jokes?)|work (?:friends?|mates?|colleagues?)|rent boy|glo up|(?:drank|drink|drinking|drunk) water|(?:eat|eating|something|pack|travel|keep it) light|light (?:rain|sleep|food|meal|dinner|lunch|breakfast|jacket|traffic|everything)|wifi password|water (?:my|the|his|her|our) (?:plants?|garden|flowers|lawn)|(?:doesn.?t|don.?t|dont|not|never|does|to|only|nothing) works?(?: like that)?|(?:is|are|was|it) work(?:ing|s)?)\b/g;
const TALK_FIGURE = /\b(?:(?:traffic|light|heat|network|fuel|queue|noise|situation|prices?|stress|rent|it|joke|that) (?:\w+ )?(?:is |was |has )?(?:killing|killed|kills) (?:me|us)|(?:phone|battery|network|laptop|car|signal|line|data)(?: and \w+)? (?:just |always |has |is |was )?(?:died|dies|dead)|dying (?:to|of laughter|of boredom|for a)|killing it|kill for|(?:i.?d|would) (?:die|kill) for|dead tired|war of words|beats? me|missing (?:drain|cover|road)s?|dead (?:end|sea|fish|bulbs?|batter(?:y|ies)|rats?|line)s?|missing (?:teachers?|books?|chairs?|signs?|street ?lights?|money)|(?:transformer|cable|fuse|bulb|wire|generator|gen)(?: \w+)? (?:got |was |has |is )?burnt|(?:app|site|website|bank app|portal|server)s? (?:always |keeps? |just )?crash(?:es|ing|ed)?|(?:scared|afraid) of (?:heights|spiders|what|the price|prices)|i.?m (?:dying|dead)(?= *(?:$|lol|😂|🤣))|crying (?:laughing|with laughter)|heart attack)\b/g;
const TALK_KIND = /\b(?:lovely|beautiful|amazing|nice|love|great|good|fine|perfect|happy|wonderful|excellent|enjoy|brilliant|the best)\b/, TALK_BUT = /\b(?:no|not|never|nobody|none|nothing|but|need|want|wish|should|would|could|if|used|lack|gone?|goes|off|bad|only|too|why|when|until|except|without|costs?|expensive|\w+n[’']?t)\b/, TALK_NOWT = /^(?:idk|dunno|nothing(?: really| much)?|none|no idea|not sure.*|i (?:don[’']?t|do not) (?:really )?know(?: tbh| really)?|(?:i )?can[’']?t think of (?:anything|one)|no|nah|n\/?a|pass|skip)[.! ]*$/;
/* The family only plays when it's plainly an everyday complaint. If it's about a person, or about you, it may be a hurt in ordinary words ("I sleep at the bus stop"), and no list of words will ever catch them all: so they stay gentle. */
const TALK_SAFE = /\b(?:my (?:rent|network|data|phone|internet|wi-?fi|signal|battery|salary|pay|area|street|road|estate|city|town|village|state|country|side|place|house|flat|compound|hostel|school|class|office|neighbou?r(?:'s)?|landlord(?:'s)?|whole life|people)|my (?:\w+ )?\w+ (?:says?|said|thinks|complains|told me|keeps saying)|(?:since|when|before) i was (?:born|small|little|a (?:child|kid))|i (?:love|like|hate|think|guess|swear|mean|pay|buy|spend|can.?t (?:find|afford|get)|don.?t (?:know|understand|get) (?:why|how|who|what|where))|(?:tell|ask|show|charge|give|stop|bill)s? me|people)\b/g;
const TALK_CLOSE = /\b(?:i|i'?m|i'?ve|i'?d|me|my|mine|myself|he|she|him|her|his|hers|he'?s|she'?s|mum|mom|mama|mummy|dad|papa|daddy|father|mother|brother|sister|cousin|uncle|aunt|aunty|auntie|wife|husband|son|daughter|baby|babies|child|children|kid|kids|girls?|boys?|friend|friends|grandma|grandpa|widow|gone now|never came back|never (?:returned|came home)|with people|people (?:on|in|inside)|soldiers?|famil(?:y|ies)|classmates?|neighbou?rs? (?:is|was|were|are) (?:gone|taken))\b/;
function talkHear(x, t) {
  const said = norm(t).replace(/’/g, "'").replace(TALK_FIGURE, m => m.replace(/\b(?:kill\w*|die[sd]?|dying|dead|war|beats?|missing|scared|afraid|burnt|crash\w*|crying|attack)\b/g, "")), plain = said.replace(TALK_ASIDE, " "), hear = x.hear || [];
  const find = (h, w) => { const m = h.m && w.match(new RegExp(`(?<![a-z0-9])(?:${h.m})(?![a-z0-9])`)); return m ? m.index : -1; };
  const grave = hear.find(h => (h.k === "self" || h.k === "heavy") && find(h, said) >= 0); if (grave) return grave.r;
  if (hear.length && TALK_NOWT.test(said.trim())) return x.no;
  const all = hear.map((h, i) => ({h, i, at: h.k === "self" || h.k === "heavy" ? -1 : find(h, plain)})).filter(q => q.at >= 0).sort((a, b) => a.at - b.at || a.i - b.i);
  if (all.length && TALK_KIND.test(said) && !TALK_BUT.test(said)) return hear.find(h => h.k === "good").r;
  if (TALK_CLOSE.test(plain.replace(TALK_SAFE, " "))) return x.r;
  return all.length ? all[0].h.r : x.r;
}
const talkBox = (key, ph, label) => `<div class="talk-box"><textarea aria-label="${esc(label)}" rows="2" maxlength="280" placeholder="${esc(ph)}">${esc(talkTold(key))}</textarea></div>`;
function talkTell(key, box) { const t = box.value.replace(/\s+/g, " ").trim(); if (!t) { box.focus(); return ""; } saved.told = {...saved.told, [key]: t}; store.set(saved); return t; }
async function talkWrite(x) {
  const s = talk, key = `${s.id}.${x.say}`; s.cut = null;
  const v = await talkTurn("w", `<div class="talk-write">${talkBox(key, x.ph, x.q)}<div class="talk-say two"><button data-act="talkPick" data-i="0">Not now</button><button class="go" data-act="talkSend" data-k="${key}">Send</button></div><small>This stays on your phone unless you share it.</small></div>`), t = v && talkTold(key);
  if (t) { await talkMine(t); const r = talkHear(x, t); if (r.some(m => m.rest)) s.has.add("grave"); await talkPlay(r); } else { talkIdle(); await talkPlay(x.no); }
}
ACT.talkSend = el => { if (talkTell(el.dataset.k, chatNow.tray.querySelector("textarea"))) talkWake(1); };
/* The question at the end can be answered too, and answered differently next year. */
const talkAnswer = (key, edit) => { const t = talkTold(key); return `<div class="talk-answer">${t && !edit ? `<blockquote><b>You wrote</b>${esc(t)}</blockquote><button class="talk-src" data-act="talkRewrite" data-k="${key}">Change it</button>` : `${talkBox(key, "What would you say?", talkQuestion(key))}<button class="btn" data-act="talkKeep" data-k="${key}">Keep my answer</button><small>This stays on your phone unless you share it.</small>`}</div>`; };
ACT.talkKeep = el => { const box = el.closest(".talk-answer"); if (talkTell(el.dataset.k, box.querySelector("textarea"))) { box.outerHTML = talkAnswer(el.dataset.k); chatNow.log.querySelector(".talk-answer button")?.focus({preventScroll: true}); } };
ACT.talkRewrite = el => { const box = el.closest(".talk-answer"); box.outerHTML = talkAnswer(el.dataset.k, true); chatNow.log.querySelector(".talk-answer textarea").focus(); };
const talkToldList = () => Object.keys(saved.told || {}).filter(k => talkQuestion(k));
const talkToldBook = () => { const all = talkToldList(); return all.length ? `<details class="fwd-book talk-told"><summary><b>What you’ve told the family</b><small>${all.length} ${all.length === 1 ? "answer" : "answers"}</small></summary><ul>${all.map(k => `<li><b>${esc(talkQuestion(k))}</b>${esc(talkTold(k))}<button data-act="talkUntell" data-k="${k}">Delete</button></li>`).join("")}</ul><p class="src">These are only on this phone. If you share them with whoever gave you the atlas, they could shape the next story.</p><button class="btn" data-act="talkShare">Share my answers</button></details>` : ""; };
ACT.talkUntell = el => { delete saved.told[el.dataset.k]; store.set(saved); fwdHome(); const d = panel.querySelector(".talk-told"); if (d) d.open = true; };
ACT.talkShare = () => playSend("What I told the family", talkToldList().map(k => `${talkQuestion(k)}\n${talkTold(k)}`).join("\n\n"), "play/forwarded");
/* The keyboard covers half the phone: keep the box and the last messages above it. */
window.visualViewport?.addEventListener("resize", () => { const el = chatNow?.el, box = document.activeElement; if (!el?.isConnected) return; const open = box?.matches(".talk-box textarea") && el.contains(box) && innerHeight - visualViewport.height > 120;
  el.style.height = open ? `${Math.round(visualViewport.height - Math.max(0, el.getBoundingClientRect().top))}px` : ""; if (open) { scrollTo(0, 0); chatNow.tray.contains(box) ? talkDown() : box.scrollIntoView({block: "nearest"}); } });
/* Somebody starts to type, and stops. */
async function talkHes(w) {
  const s = talk; if (talkFast(s) || chatStill()) return; const was = chatNow.line;
  await talkRest(500); await new Promise(r => chatWait(talkFace(w), `${talkName(w)} is typing…`, 1500, r)); talkLive(s); chatSub(was); await talkRest(s.low ? 1500 : 800);
}
/* The same idea as a picture, a sum or a story, for as long as somebody wants another one. */
async function talkLand(x) {
  const s = talk, left = s.way.flatMap(w => x.o.map((o, i) => ({...o, i})).filter(o => o.v === w)); s.cut = null;
  for (let first = true;; first = false) {
    const i = await talkTurn("l", `<div class="talk-say">${left.map(o => `<button data-act="talkPick" data-i="${o.i}">${esc(o.t)}</button>`).join("")}<button data-act="talkPick" data-i="-1" class="go">${esc(x.done)}</button></div>`);
    const o = x.o[i]; await talkMine(o ? o.t : x.done); if (!o) return talkPlay(x.after);
    left.splice(left.findIndex(q => q.i === i), 1); s.tally[o.v] = (s.tally[o.v] || 0) + 1; await talkPlay(o.r); if (!left.length) return talkPlay(x.after);
  }
}
async function talkSay(x) {
  const s = talk, on = s.prev === x.w, text = talkFill(x.t);
  if (!talkFast(s) && !chatStill()) {
    await talkRest(on ? 200 : 420); const was = chatNow.line; await new Promise(r => chatWait(talkFace(x.w), `${talkName(x.w)} is typing…`, (s.low ? 1.35 : 1) * Math.min(2400, (on ? 380 : 620) + text.length * 15), r)); talkLive(s); chatSub(was);
  }
  chatAdd(`<div class="fwd-row ${on ? "on" : ""}">${talkFace(x.w)}<div class="fwd-bubble">${on ? "" : `<b class="who-${x.w}">${esc(talkName(x.w))}</b>`}${x.chart ? talkChart() : x.map ? talkMap(s.state, true) : ""}<p>${esc(text)}</p>${talkClock(s, on)}${x.s ? `<button class="talk-src" data-act="talkSrc" data-s="${x.s}" aria-expanded="false">Where’s that from?</button>` : ""}</div></div>`);
  s.prev = s.last = x.w; s.lastText = text; s.n++; await talkRest((s.low ? 1.35 : 1) * Math.min(3000, 380 + text.length * 21));
}
async function talkChoose(x) {
  const s = talk, list = talkOffer(x.o, s.way, s.has); s.cut = null; let i;
  for (;;) {
    const b = s.back[0]; if (b && b[1] === "p" && b[0] === s.n) { await talkAside(); continue; }
    i = await talkInputOr("a", () => talkAsk(`<div class="talk-say">${list.map(o => `<button data-act="talkPick" data-i="${o.i}" class="${o.quiet ? "quiet" : ""}">${esc(o.t)}</button>`).join("")}</div>`));
    if (i !== "p") break; s.hit = "p"; await talkAside();
  }
  const o = x.o[i]; if (!o) { talkSave(s.id, {...talkRec(s.id), log: []}); return fwdHome(); }
  if (x.ask === "open") s.said = i; if (o.v) s.tally[o.v] = (s.tally[o.v] || 0) + 1; talkDo(s, o.do, o.t);
  s.prev = ""; talkIdle(); if (o.quiet || o.t.startsWith("Message him")) await talkRest(1200); else await talkMine(o.t, "", o.e);
  await talkPlay(o.r);
}
/* An answer is written down. Opening a private message instead is not an answer: talkAside writes that down itself. */
async function talkInputOr(kind, ask) {
  const s = talk, b = s.back[0]; if (b && b[0] === s.n && b[1] === kind) return talkInput(kind);
  s.back = []; const v = await ask(); talkLive(s); return v === "p" ? v : talkInput(kind, async () => v);
}
async function talkTurn(kind, html, wake) { for (;;) { const s = talk, b = s.back[0]; if (b && b[1] === "p" && b[0] === s.n) { await talkAside(); continue; } const v = await talkInputOr(kind, () => talkAsk(html, wake)); if (v !== "p") return v; s.hit = "p"; await talkAside(); } }
async function talkGuess() {
  const s = talk, G = TALK.guess, v = await talkTurn("g", `<div class="talk-guess"><label for="talk-g">Barrels each, in a year</label><output for="talk-g">50</output><input id="talk-g" type="range" min="0" max="${G.length - 1}" value="6" aria-valuetext="50 barrels"><button class="btn primary" data-act="talkGuessed">Send my guess</button></div>`,
    () => { const r = chatNow.tray.querySelector("input"); r.oninput = () => { const g = G[r.value].toLocaleString("en"); chatNow.tray.querySelector("output").textContent = g; r.setAttribute("aria-valuetext", `${g} barrels`); }; });
  s.guess = G[v] || 50; s.text.guess = s.guess.toLocaleString("en"); s.has.add(s.guess <= 5 ? "g-lo" : s.guess < 100 ? "g-mid" : "g-hi"); await talkMine(`${s.text.guess} ${s.guess === 1 ? "barrel" : "barrels"}`);
}
function talkMap(pick, answer) {
  const f = ngStates(), path = d3.geoPath(d3.geoMercator().fitSize([300, 236], {type: "FeatureCollection", features: f})), live = pick === undefined && !answer, at = pick && f.find(x => x.properties.name === pick);
  const pin = answer ? path.centroid({type: "FeatureCollection", features: f.filter(x => TALK.oil.includes(x.properties.name))}) : at ? path.centroid(at) : null;
  return `<svg class="talk-map" viewBox="-4 -4 308 244" ${live ? 'role="group" aria-label="Map of Nigeria’s states"' : `role="img" aria-label="${answer ? "The oil states along the coast of the Niger Delta" : esc(pick)}"`}>${f.map(x => { const n = x.properties.name; return `<path d="${path(x)}" class="${answer && TALK.oil.includes(n) ? "oil" : n === pick ? "pick" : ""}" ${live ? `data-act="talkState" data-n="${esc(n)}" tabindex="0" role="button" aria-label="${esc(n)}"` : ""}/>`; }).join("")}${pin ? `<g transform="translate(${pin.map(v => v.toFixed(1))})"><path class="pin" d="M0 0C-3-8-9-11-9-18a9 9 0 0 1 18 0C9-11 3-8 0 0Z"/><circle cy="-18" r="3.4" fill="#fff"/></g>` : ""}</svg>`;
}
async function talkState() {
  const s = talk, v = await talkTurn("m", `<div class="talk-place">${talkMap()}<p role="status">Tap the state where you think most of it comes from</p><button class="btn primary" data-act="talkPlaced" disabled>Drop the pin</button></div>`), ok = TALK.oil.includes(v);
  s.state = v; s.has.add(ok ? "m-yes" : "m-no"); if (ok) s.deep++; await talkMine(v, talkMap(v));
}
function talkChart() {
  const g = talk.guess, top = Math.max(190, g), rows = [["You said", g, String(g.toLocaleString("en")), "#ffd081"], ["Nigeria", 2.5, "about 2½", "#dc5841"], ["Kuwait", 190, "about 190", "#2a8a97"]];
  return `<svg class="talk-chart" viewBox="0 0 250 146" role="img" aria-label="Barrels of oil per person in a year. You said ${g}. Nigeria: about two and a half. Kuwait: about 190."><text y="13" class="h">Barrels each, in a year</text>${rows.map(([n, v, t, c], i) => { const w = Math.max(3, v / top * 160), y = 26 + i * 41; return `<text y="${y + 11}">${n}</text><rect y="${y + 16}" width="${w}" height="17" rx="3" fill="${c}"/><text x="${w + 7}" y="${y + 30}" class="h">${t}</text>`; }).join("")}</svg>`;
}
function talkPing(x) {
  const s = talk; s.ping = x; chatNow.el.querySelector(".talk-ping")?.remove();
  chatNow.log.insertAdjacentHTML("beforebegin", `<button class="talk-ping" data-act="talkPing">${talkFace(x.ping)}<span><b>${esc(talkName(x.ping))}</b><small>${esc(x.r[0].t)}</small></span><i>Open</i></button>`);
}
async function talkFinish() {
  const s = talk, c = s.c, end = talkEnding(s), e = c.ends[end]; if (s.ping) talkUnping(); s.text.worst ||= "sums don’t lie"; s.cut = null;
  await talkPlay(e.r); await talkRest(1100); s.back = [];
  const rec = talkRec(s.id), ends = [...new Set([...(rec.ends || []), end])], all = Object.keys(c.ends).length, more = c.more && storyBy(c.more);
  s.end = end; talkSeen.add(s.id); if (!c.private) saved.talk = Object.fromEntries(TALK.ways.map(w => [w, Math.min(20, Math.round((saved.talk?.[w] || 0) / 2) + (s.tally[w] || 0))]));
  talkSave(s.id, {v: c.v, ends, end, said: s.said ?? 0});
  await talkAsk('<button class="btn primary talk-on" data-act="talkMore">How it ended</button>'); talkLive(s);
  chatAdd(`<section class="fwd-after talk-end"><h2>${esc(e.n)}</h2><p>${esc(e.x)}</p><h3>True, whoever you agree with</h3><ul>${c.facts.map(([t, k]) => `<li>${esc(t)}${k ? ` <button class="talk-src" data-act="talkSrc" data-s="${k}" aria-expanded="false">Where’s that from?</button>` : ""}</li>`).join("")}</ul><h3>Still up for argument</h3><p>${esc(c.still)}</p><p class="talk-q">${esc(e.ask)}</p>${c.private ? "" : talkAnswer(`${s.id}.${end}`)}<small>${c.private ? "This chat can end three ways. If this one is close to you, you don’t have to explain yourself to anybody tonight. Find one person who has kept a secret well before." : ends.length === all ? "You’ve seen all three ways this can end." : `This chat can end three ways. You’ve seen ${ends.length === 1 ? "one" : "two"}.`}</small></section>${more ? `<ul class="today-list">${storyRow(more, false)}</ul>` : ""}`);
  chatTray('<div class="talk-say two"><button data-act="talkOpen" data-id="' + s.id + '">Talk to them again</button><button data-act="talkBack" class="go">Back to the chats</button></div>'); const card = chatNow.log.querySelector(".talk-end"); chatNow.log.scrollTo({top: card.offsetTop - 12});
}

/* ---------- what you tap ---------- */
/* Hold a message (or right-click it) to react. The chat waits where it is while you choose. */
function talkReacts(now) {
  let timer, at; const {log} = now, stop = () => clearTimeout(timer), bubble = e => e.target.closest("button") ? null : e.target.closest(".fwd-row:not(.me, .chat-typing) .fwd-bubble");
  const open = el => { talkUnpick(); const row = el.getBoundingClientRect(), box = log.getBoundingClientRect(), up = row.top - box.top > 62, mine = el.querySelector(".talk-mark")?.textContent;
    now.pick = {el, up: now.up}; now.up = true;
    log.insertAdjacentHTML("beforeend", `<div class="talk-picker" role="group" aria-label="React" style="top:${Math.round((up ? row.top - 56 : Math.min(row.bottom + 6, box.bottom - 58)) - box.top + log.scrollTop)}px;left:${Math.round(Math.max(8, Math.min(row.left - box.left, box.width - 244)))}px">${["❤️", "👏🏾", "😮", "😢", ...(talk?.low ? [] : ["😂"])].map(e => `<button data-act="talkReact" data-e="${e}" aria-pressed="${e === mine}">${e}</button>`).join("")}</div>`); };
  log.addEventListener("pointerdown", e => { now.held = false; if (now.pick && !e.target.closest(".talk-picker")) talkUnpick(); const el = bubble(e); if (!el || e.pointerType === "mouse") return; at = [e.clientX, e.clientY]; stop(); timer = setTimeout(() => { now.held = true; open(el); }, 420); });
  log.addEventListener("pointermove", e => { if (at && Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 9) stop(); });
  for (const e of ["pointerup", "pointercancel", "pointerleave"]) log.addEventListener(e, stop);
  log.addEventListener("contextmenu", e => { const el = bubble(e); if (!el) return; e.preventDefault(); if (!now.held) { stop(); open(el); } });
}
function talkUnpick() { const now = chatNow, was = now?.pick; if (!was) return; now.pick = null; now.el.querySelector(".talk-picker")?.remove(); if (!was.up) { chatFree(); talkDown(); } }
ACT.talkReact = b => { const {el} = chatNow.pick, had = el.querySelector(".talk-mark"), same = had?.textContent === b.dataset.e; had?.remove(); if (!same) el.insertAdjacentHTML("beforeend", `<span class="talk-mark" role="img" aria-label="You reacted: ${b.dataset.e}">${b.dataset.e}</span>`); talkUnpick(); };
const talkWake = v => talk?.wake?.(v);
ACT.talkOpen = el => talkStart(el.dataset.id);
ACT.talkBack = () => { talk = null; fwdHome(); };
ACT.talkPick = el => talkWake(Number(el.dataset.i));
ACT.talkGuessed = () => talkWake(Number(chatNow.tray.querySelector("input").value));
ACT.talkState = el => { const t = chatNow.tray; t.querySelector(".pick")?.classList.remove("pick"); el.classList.add("pick"); t.querySelector("p").textContent = el.dataset.n; const b = t.querySelector(".btn"); b.disabled = false; b.dataset.n = el.dataset.n; };
ACT.talkPlaced = el => talkWake(el.dataset.n);
ACT.talkMore = () => talkWake("k");
ACT.talkCut = () => { if (!talk?.cut) return; if (talk.wake) return talkWake("c"); talk.hit = "c"; chatNow.tray.inert = true; chatNow.hurry?.(); };
ACT.talkPing = () => { if (!talk?.ping) return; if (talk.wake) return talkWake("p"); talk.hit = "p"; chatNow.el.querySelector(".talk-ping").disabled = true; chatNow.hurry?.(); };
ACT.talkSrc = el => { const open = el.getAttribute("aria-expanded") !== "true"; el.setAttribute("aria-expanded", open); el.textContent = open ? "Hide the source" : "Where’s that from?"; if (open) el.insertAdjacentHTML("afterend", `<p class="talk-fact">${esc(talk.c.src[el.dataset.s])}</p>`); else el.nextElementSibling?.remove(); };
ACT.talkForget = () => { delete saved.talk; store.set(saved); toast("Done. The family will meet you fresh."); };
panel.addEventListener("keydown", e => { const p = e.target.closest?.(".talk-place path[data-n]"); if (p && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); ACT.talkState(p); } });

/* ---------- the list of chats ---------- */
const chatLine = ({act, face, name, line, side, fresh}) => `<li><button class="chat-line ${fresh ? "fresh" : ""}" ${act}>${face}<span><b>${esc(name)}</b><small>${esc(line)}</small></span>${side || (fresh ? '<i class="chat-new" role="img" aria-label="New"></i>' : "")}</button></li>`;
function talkLines() {
  return Object.entries(D.chats || {}).map(([id, c]) => { const r = talkRec(id), half = r.log?.length && r.v === c.v, [w, t] = half ? [null, "You left halfway through. They’re still talking."] : r.end ? c.ends[r.end].last : c.hook;
    return chatLine({act: `data-act="talkOpen" data-id="${id}"`, face: c.dm ? talkFace(c.faces[0]) : `<span class="chat-pair" aria-hidden="true">${c.faces.slice(0, 2).map(talkFace).join("")}</span>`, name: c.n, line: (w ? talkName(w).split(" ").at(-1) + ": " : "") + t, fresh: !r.end && !talkSeen.has(id)}); }).join("");
}
