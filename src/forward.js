/* Forwarded Many Times: one family group, three evenings, and not enough battery to check everything.
   The family, the town and every message are invented. The tricks are real. Content is in data/play.json, under "fwd". */
Object.assign(FIND_ART, {
  forward: ["#2f6b4a", '<g class="m"><path fill="#fff6e2" d="M-15-11Q-15-14-12-14H12Q15-14 15-11V5Q15 8 12 8H-3L-10 14V8H-12Q-15 8-15 5Z"/><path fill="none" stroke="#dc5841" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M-8-8L-2-3-8 2M1-8L7-3 1 2"/></g>']});
const FWD = {battery: 7, start: 3,
  people: {remi: {n: "Auntie Remi", bg: "#f29576", hair: "wrap", proud: true}, festus: {n: "Uncle Festus", bg: "#83c6b8", hair: "cap", proud: true}, zainab: {n: "Cousin Zainab", bg: "#d9a6d3", hair: "puffs"}, chidi: {n: "Chidi", bg: "#a8b7ea", hair: "short"}, ike: {n: "Grandpa Ike", bg: "#f5b752", hair: "none", old: true}},
  replies: [["pass", "Pass it on", "to your other groups"], ["group", "Say it’s wrong", "in front of everybody"], ["alone", "Message them alone", "kinder, but slower"], ["wait", "Ask them to wait", "until somebody knows"]]};

/* ---------- the rules, apart from the drawing ---------- */
const fwdNew = night => ({night, i: 0, battery: FWD.battery, trust: FWD.start, seen: {}, log: []});
const fwdBad = k => k === "false" || k === "old";
/* How many people end up believing something false, how many get something useful, and whether the family listens to you more or less. */
function fwdReply(s, m, how) {
  const proof = m.c.some((c, j) => c[2] && s.seen[j]), ear = s.trust / 5, proud = !!FWD.people[m.who].proud; let wrong = 0, right = 0, trust = 0;
  if (fwdBad(m.k)) {
    if (how === "pass") { wrong = 1; trust = -1; }
    else if (how === "group") { wrong = proof ? .5 - .45 * ear : .7; trust = proof ? proud ? -1 : 1 : 0; }
    else if (how === "alone") { wrong = proof ? .6 - .45 * ear : .75; trust = proof ? 1 : 0; }
    else wrong = .5;
  } else if (m.k === "true") {
    if (how === "pass") { right = 1; trust = proof ? 1 : 0; }
    else if (how === "group") trust = -2;
    else if (how === "alone") right = .5;
    else right = .4;
  } else if (how === "pass") { wrong = .8; trust = -1; }
  else if (how === "wait") { wrong = proof ? .1 : .2; trust = proof ? 1 : 0; }
  else { wrong = how === "group" ? .4 : .3; trust = how === "group" ? -1 : 0; }
  const was = s.trust; s.trust = Math.max(0, Math.min(5, s.trust + trust));
  const out = {how, proof, wrong: Math.round(m.r * wrong), right: Math.round(m.r * right), trust: s.trust - was, r: m.r, k: m.k};
  s.log.push(out); return out;
}
const fwdTotals = s => ({wrong: s.log.reduce((a, o) => a + o.wrong, 0), right: s.log.reduce((a, o) => a + o.right, 0),
  risk: s.log.reduce((a, o) => a + (o.k === "true" ? 0 : o.r), 0), good: s.log.reduce((a, o) => a + (o.k === "true" ? o.r : 0), 0)});
const fwdStars = s => { const t = fwdTotals(s); return [t.wrong <= t.risk * .35, t.right >= t.good * .8, s.trust >= 4]; };

/* ---------- pictures people forward ---------- */
const FWD_PICS = {
  onion: '<path fill="#f7d9a8" d="M0 0h240v150H0z"/><path fill="#fff" stroke="#16232a" stroke-width="2" d="M84 18h42v58l46 22q14 8 8 20-5 12-22 12H96q-12 0-12-14Z"/><path fill="#dc5841" d="M84 26h42v8H84zM84 42h42v8H84z"/><path fill="#a4508b" stroke="#16232a" stroke-width="2" d="M46 74q24 14 24 34 0 22-24 22T22 108q0-20 24-34Z"/><path fill="none" stroke="#e8b9da" stroke-width="2" d="M46 82q-13 22 0 46M46 82q13 22 0 46"/><path fill="none" stroke="#3f7f4f" stroke-width="4" stroke-linecap="round" d="M46 76q-4-14-10-18M46 76q2-14 10-20"/><g transform="rotate(-8 190 34)"><path fill="#dc5841" d="M148 18h86v30h-86z"/><text x="191" y="39" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">PROVED!!</text></g>',
  data: '<path fill="#5a2a82" d="M0 0h240v150H0z"/><circle cx="30" cy="20" r="46" fill="#7b41ab"/><circle cx="222" cy="140" r="54" fill="#7b41ab"/><text x="120" y="50" text-anchor="middle" font-size="24" font-weight="700" fill="#ffd081">FREE 50GB</text><text x="120" y="74" text-anchor="middle" font-size="14" fill="#fff">ends in 00:59:58</text><rect x="22" y="92" width="196" height="34" rx="17" fill="#fff"/><text x="120" y="114" text-anchor="middle" font-size="15" fill="#174ea6" text-decoration="underline">sunny-m0bile.win/gift</text>',
  sky: '<path fill="#101b3c" d="M0 0h240v150H0z"/><g fill="#fff"><circle cx="24" cy="18" r="1.5"/><circle cx="70" cy="34" r="1"/><circle cx="204" cy="22" r="1.5"/><circle cx="222" cy="70" r="1"/><circle cx="120" cy="14" r="1"/></g><path fill="#8fe3ea" opacity=".45" d="M168 26Q110 40 60 96 112 70 172 46Z"/><path fill="#d8fbff" d="M174 24q12 4 8 16-5 12-16 4-8-12 8-20Z"/><path fill="#26365e" d="M0 124L34 92 62 116 96 86 132 122 176 100 240 128V150H0Z"/><path fill="#fff" d="M34 92L20 105 30 103 36 109 44 101ZM96 86L80 100 92 99 99 106 110 99Z"/><path fill="#0a1126" d="M0 138Q120 126 240 140V150H0Z"/>',
  bridge: '<path fill="#8da3ad" d="M0 0h240v150H0z"/><path fill="#6d838d" d="M0 60Q60 40 120 58T240 50V150H0Z"/><path fill="#4f7f8d" d="M0 104h240v46H0z"/><path stroke="#c8dde2" stroke-width="2" fill="none" d="M10 122q14-7 28 0t28 0M130 134q14-7 28 0t28 0M176 116q14-7 28 0t28 0"/><path fill="#d8cfbd" stroke="#16232a" stroke-width="2" d="M0 70H86L104 104H88L78 88H0ZM240 70H154L136 104H152L162 88H240Z"/><g transform="rotate(24 116 112)"><rect x="94" y="102" width="44" height="17" rx="5" fill="#dc5841" stroke="#16232a" stroke-width="2"/><path fill="#c8dde2" stroke="#16232a" stroke-width="2" d="M103 102l5-11h16l6 11Z"/></g><rect x="70" y="36" width="100" height="26" rx="4" fill="#1f5a3d" stroke="#fff" stroke-width="2"/><path stroke="#16232a" stroke-width="3" d="M82 62v10M158 62v10"/><text x="120" y="54" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">HILL BRIDGE</text>',
  appeal: '<path fill="#f3dccb" d="M0 0h240v150H0z"/><path fill="#8fb4c0" d="M0 74Q60 64 120 74T240 72V104H0Z"/><path fill="#8a5b3c" stroke="#16232a" stroke-width="2" d="M78 36h84v48H78z"/><path fill="#dc5841" stroke="#16232a" stroke-width="2" d="M68 38L120 10 172 38Z"/><path fill="#ffd081" d="M92 48h18v16H92zM130 48h18v16h-18z"/><path fill="#8fb4c0" stroke="#fff" stroke-width="2" d="M-2 72q15-8 30 0t30 0 30 0 30 0 30 0 30 0 30 0 34 0V106H-2Z"/><path fill="#c2412d" d="M208 18q-8-10-15-2-6 9 15 23 21-14 15-23-7-8-15 2Z"/><path fill="#fff" d="M18 94h204v44H18z"/><text x="120" y="112" text-anchor="middle" font-size="13" fill="#16232a">Send to: GRACE (personal)</text><text x="120" y="130" text-anchor="middle" font-size="13" fill="#5c6c74">Account •••• ••••</text>',
  notice: '<path fill="#d9cbb0" d="M0 0h240v150H0z"/><path fill="#fff" stroke="#16232a" stroke-width="2" d="M36 8h168v136H36z"/><text x="120" y="34" text-anchor="middle" font-size="15" font-weight="700" fill="#16232a">PUBLIC NOTICE</text><path stroke="#94a5a6" stroke-width="3" d="M54 48h132M54 58h112"/><text x="54" y="84" font-size="13" fill="#16232a">Even numbers:</text><text x="54" y="104" font-size="18" font-weight="700" fill="#c2412d">MONDAY</text><path stroke="#94a5a6" stroke-width="3" d="M54 120h60M54 130h44"/><g transform="rotate(-14 172 106)" fill="none" stroke="#7a2f8a" stroke-width="3"><circle cx="172" cy="106" r="24"/><circle cx="172" cy="106" r="17" stroke-width="1.5"/><path d="M172 95l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z" fill="#7a2f8a" stroke="none"/></g>',
  crowd: () => `<path fill="#9fc8d2" d="M0 0h240v150H0z"/><path fill="#5d9a5a" d="M0 52h240v98H0z"/><path fill="none" stroke="#fff" stroke-width="4" d="M160 66V30H216V66"/><path stroke="#fff" stroke-width="1" opacity=".8" d="M170 30V62M181 30V62M192 30V62M203 30V62M160 40H216M160 50H216"/><path stroke="#16232a" stroke-width="2" d="M44 66V22M96 74V34"/><path fill="#ffd081" d="M44 22h28v14H44zM96 34h26v13H96z"/>${Array.from({length: 48}, (_, i) => { const r = Math.floor(i / 12), x = 8 + i % 12 * 20 + r % 2 * 9, y = 72 + r * 21; return `<path fill="#dc5841" d="M${x - 9} ${y + 24}q0-15 9-15t9 15Z"/><path stroke="#fff" stroke-width="2.5" d="M${x} ${y + 10}v13"/><circle cx="${x}" cy="${y + 3}" r="6.5" fill="${["#7c4027", "#8b4c32", "#623524"][i % 3]}"/>`; }).join("")}`,
  party: () => `<path fill="#2a1e4d" d="M0 0h240v150H0z"/><path fill="#3b2c66" d="M0 78h34V60h30v18h40V52h36v26h44V64h30v14h26v72H0Z"/><g fill="#ffd081"><path d="M42 68h6v6h-6zM112 60h6v6h-6zM126 60h6v6h-6zM196 72h6v6h-6z"/></g>${[[52, 30, "#dc5841"], [128, 24, "#ffd081"], [198, 34, "#7cc3c9"]].map(([x, y, c]) => `<path stroke="${c}" stroke-width="3" stroke-linecap="round" d="${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const r = a * Math.PI / 180, q = n => `${(x + n * Math.cos(r)).toFixed(1)} ${(y + n * Math.sin(r)).toFixed(1)}`; return `M${q(7)}L${q(17)}`; }).join("")}"/>`).join("")}${[24, 72, 120, 168, 216].map((x, i) => `<path fill="none" stroke="${["#7c4027", "#8b4c32", "#623524"][i % 3]}" stroke-width="6" stroke-linecap="round" d="M${x - 9} 124L${x - 18} 96M${x + 9} 124L${x + 18} 96"/><path fill="${["#dc5841", "#ffd081", "#1d8a99", "#7d5ba6", "#2f8f5b"][i]}" d="M${x - 14} 150q0-34 14-34t14 34Z"/><circle cx="${x}" cy="106" r="10" fill="${["#7c4027", "#8b4c32", "#623524"][i % 3]}"/>`).join("")}`,
  clip: '<path fill="#24465a" d="M0 0h240v150H0z"/><path fill="#1a3444" d="M0 100h240v50H0z"/><path fill="#623167" d="M84 150q2-52 36-52t36 52Z"/><path fill="#7c4027" d="M112 82h16v18l-8 6-8-6z"/><ellipse cx="120" cy="66" rx="20" ry="24" fill="#8b4c32"/><path fill="#282039" d="M98 66Q94 34 120 34T142 66Q138 48 120 48T98 66Z"/><circle cx="113" cy="66" r="2.2" fill="#211926"/><circle cx="127" cy="66" r="2.2" fill="#211926"/><ellipse cx="120" cy="79" rx="5" ry="3.5" fill="#3c1a17"/><path stroke="#94a5a6" stroke-width="4" stroke-linecap="round" d="M148 146L134 106"/><circle cx="133" cy="103" r="6" fill="#16232a" stroke="#94a5a6"/><circle cx="206" cy="116" r="22" fill="#000" opacity=".55"/><path fill="#fff" d="M199 104l20 12-20 12Z"/><rect x="10" y="126" width="46" height="18" rx="9" fill="#000" opacity=".7"/><text x="33" y="139" text-anchor="middle" font-size="12" fill="#fff">0:02</text>'};
const FWD_SAY = {onion: "Drawing of an onion beside a striped sock, stamped PROVED", data: "Advert: free 50GB, sunny-m0bile.win/gift", sky: "Photo of a glowing streak in a night sky over white-topped hills", bridge: "Photo of a broken bridge with a car in the river and a sign reading Hill Bridge", appeal: "Picture of a flooded house. Send to: Grace, personal account", notice: "Public notice with a big stamp: even numbers, Monday", crowd: "Photo of a crowd in matching shirts, with a goalpost behind", party: "Picture of people dancing in the street under fireworks", clip: "Video of a woman at a microphone, 2 seconds long"};
const fwdPic = (m, tap) => { if (!m.p) return ""; if (m.p === "voice") return `<div class="fwd-voice" role="img" aria-label="Voice note, 14 seconds"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4l13 8-13 8Z"/></svg><span aria-hidden="true">${[6, 12, 20, 9, 16, 26, 14, 8, 22, 17, 10, 24, 13, 7, 18, 11, 21, 9, 14, 6].map(h => `<i style="height:${h}px"></i>`).join("")}</span><small>0:14</small></div>`;
  const art = FWD_PICS[m.p]; if (!art) return "";
  const j = m.c.findIndex(c => c[3]), z = j >= 0 && m.c[j][3];
  return `<div class="fwd-pic"><svg viewBox="0 0 240 150" role="img" aria-label="${esc(FWD_SAY[m.p])}">${typeof art === "function" ? art() : art}</svg>${tap && z ? `<button class="fwd-spot" data-act="fwdSpot" data-j="${j}" aria-label="Look closer at this part of the picture" style="left:${z[0] - z[2] / 2}%;top:${z[1] - z[3] / 2}%;width:${z[2]}%;height:${z[3]}%"></button>` : ""}</div>`; };

/* ---------- the group chat ---------- */
PLAYS.forwarded = {n: "Forwarded many times", art: "forward", line: "The family group is on fire. What’s true, and how do you say so?", feel: "Three evenings · 11 tricks to spot"};
let fwd = null;
const fwdMsg = () => D.play.fwd.nights[fwd.night].m[fwd.i];
const fwdFace = who => { const p = FWD.people[who]; if (PORTRAITS[who]) return `<img class="bore-face" src="${PORTRAITS[who]}" alt="" style="background:${p.bg}">`; const face = boreFace(p); return p.old ? face.replace("</svg>", '<path fill="#eef0ee" d="M12 23Q10 12 18 11 14 17 14 24ZM36 23Q38 12 30 11 34 17 34 24ZM15 29Q15 40 24 40T33 29Q30 35 24 34T15 29Z"/><g fill="none" stroke="#211926" stroke-width="1.4"><circle cx="19.5" cy="25" r="4"/><circle cx="28.5" cy="25" r="4"/></g></svg>') : face; };
const fwdTricks = () => { const all = D.play.fwd.tricks; return (saved.tricks || []).filter(t => all[t]); };
function fwdHome() {
  stopQuiz(); fwd = null; boreScreen(["Forwarded many times", "Would you have forwarded it? Three evenings in one very noisy family group.", "play/forwarded"]); resetView();
  const got = fwdTricks(), all = Object.entries(D.play.fwd.tricks);
  setPanel(`<div class="play-page fwd-home">${playTop("forwarded")}
    <div class="fwd-cover" aria-hidden="true"><div>${Object.keys(FWD.people).map(fwdFace).join("")}</div><p>${fwdLabel}<span>You people should READ this!!!</span></p></div>
    <h2>Forwarded many times</h2>
    <p>Your family believes you more than it believes the news. So when something arrives in the group, everybody waits to see what you’ll do.</p>
    <p>Some of it is false. <b>Some of it is true, and people need it.</b> Your battery won’t last long enough to check everything.</p>
    <h4>Choose an evening</h4><ul class="today-list">${D.play.fwd.nights.map((n, i) => `<li><button class="today-row bore-street" data-act="fwdNight" data-n="${i}"><span><b>${esc(n.n)}</b><small>${esc(n.x)}</small></span><i class="bore-stars" aria-label="${saved.best["play:fwd" + i] || 0} of 3 stars">${"★".repeat(saved.best["play:fwd" + i] || 0)}${"☆".repeat(3 - (saved.best["play:fwd" + i] || 0))}</i></button></li>`).join("")}</ul>
    <details class="fwd-book" ${got.length ? "open" : ""}><summary><b>Your trick book</b><small>${got.length} of ${all.length} found</small></summary><ul>${all.map(([k, [n, x]]) => got.includes(k) ? `<li><b>${esc(n)}</b>${esc(x)}</li>` : `<li class="none"><b>?</b>Not met yet</li>`).join("")}</ul></details>
    <p class="src">The family, the town and the messages are made up. The tricks are real.</p></div>`);
}
const fwdLabel = `<small class="fwd-label"><svg viewBox="0 0 20 14" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M3 2l5 5-5 5M11 2l5 5-5 5"/></svg>Forwarded many times</small>`;
ACT.fwdNight = el => { fwd = fwdNew(Number(el.dataset.n)); fwdDraw(true); };
const fwdBattery = n => `<span class="fwd-batt" role="img" aria-label="Battery: ${n} of ${FWD.battery} checks left"><span aria-hidden="true">${Array.from({length: FWD.battery}, (_, i) => `<i class="${i < n ? n < 3 ? "low" : "on" : ""}"></i>`).join("")}</span></span>`;
const fwdEar = n => `<span class="fwd-ear" role="img" aria-label="The family listens to you: ${n} of 5"><span aria-hidden="true">${"♥".repeat(n)}<em>${"♥".repeat(5 - n)}</em></span></span>`;
/* ---------- the phone: one chat screen that games can share ----------
   A header, a log that scrolls by itself, and a tray where the keyboard would be. Nothing already on the screen moves. */
const chatStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const chatDots = '<span class="chat-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
const chatTicks = '<svg class="chat-ticks" viewBox="0 0 20 12" aria-hidden="true"><path d="M1 6.5l3.6 3.6L12 2M8 9l1.2 1.1L17.5 2"/></svg>';
let chatNow = null;
function chatOpen({title, faces, cls = "", day}) {
  setPanel(`<div class="chat-screen ${cls}"><header class="chat-head"><button class="chat-back" data-mode-go="quiz" aria-label="Back to games"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="fwd-crew" aria-hidden="true">${faces}</div><b>${esc(title)}<small></small></b><div class="fwd-meters"></div></header>
    <div class="fwd-chat chat-log" role="log" tabindex="-1">${day ? `<p class="chat-day">${esc(day)}</p>` : ""}</div><div class="chat-tray" tabindex="-1"></div></div>`);
  const $q = s => panel.querySelector(s); chatNow = {el: $q(".chat-screen"), log: $q(".chat-log"), tray: $q(".chat-tray"), sub: $q(".chat-head small"), meters: $q(".fwd-meters"), line: "", hurry: null};
  chatNow.log.addEventListener("click", () => chatNow?.hurry?.());
}
const chatSub = line => { chatNow.line = chatNow.sub.textContent = line; };
const chatTray = (html, quiet) => { const t = chatNow.tray, had = t.contains(document.activeElement); t.innerHTML = html; t.inert = !!quiet; if (had && !quiet) t.focus({preventScroll: true}); };
/* Adds to the end and follows it down, but never so far that the top of `from` leaves the screen. */
function chatAdd(html, from) {
  const {log} = chatNow; log.insertAdjacentHTML("beforeend", html); const el = log.lastElementChild; if (!chatStill()) el.classList.add("pop");
  const start = from || el, top = Math.min(log.scrollHeight - log.clientHeight, start.offsetTop - 12); log.scrollTo({top, behavior: chatStill() ? "auto" : "smooth"}); return el;
}
/* Somebody is typing. Tapping the chat hurries them up, and people who have asked for less motion never wait. */
function chatWait(face, line, ms, then) {
  if (chatStill()) return then();
  const now = chatNow, dots = chatAdd(`<div class="fwd-row chat-typing">${face}<div class="fwd-bubble">${chatDots}</div></div>`); now.sub.textContent = line;
  const go = () => { clearTimeout(timer); if (now.hurry !== go) return; now.hurry = null; if (now !== chatNow || !now.el.isConnected) return; dots.remove(); now.sub.textContent = now.line; then(); }, timer = setTimeout(go, ms); now.hurry = go;
}

const fwdClock = (more = 0) => { const t = 18 * 60 + 5 + fwd.night * 17 + fwd.i * 23 + more; return `<time>${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}</time>`; };
const fwdBubble = (m, tap) => `<div class="fwd-row">${fwdFace(m.who)}<div class="fwd-bubble"><b>${esc(FWD.people[m.who].n)}</b>${m.few ? "" : fwdLabel}${fwdPic(m, tap)}<p>${esc(m.t)}</p>${fwdClock()}</div></div>`;
const fwdNote = (m, j) => `<div class="fwd-note"><small>${fwd.seen[j] === 2 ? "You spotted it yourself. No battery used." : esc(m.c[j][0])}</small>${esc(m.c[j][1])}</div>`;
const fwdMeters = () => { chatNow.meters.innerHTML = fwdBattery(fwd.battery) + fwdEar(fwd.trust); };
const fwdLeft = m => playMix([0, 1, 2], fwd.night * 7 + fwd.i + 3).filter(j => !fwd.seen[j]); // the useful check mustn't always come first
function fwdTray(checks, quiet) {
  const m = fwdMsg(), left = fwdLeft(m), n = fwd.battery;
  chatTray(checks ? `<div class="fwd-checks">${left.map(j => `<button data-act="fwdCheck" data-j="${j}" ${n ? "" : "disabled"}>${esc(m.c[j][0])}</button>`).join("")}</div><button class="fwd-look" data-act="fwdBack">Back to replies</button>`
    : `<button class="fwd-look" data-act="fwdLook" ${n && left.length ? "" : "disabled"}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>${!left.length ? "You’ve checked everything" : n ? "Check it first" : "Battery too low to check"}</button>
      <div class="fwd-replies">${FWD.replies.map(([k, t, x]) => `<button data-act="fwdSend" data-h="${k}"><b>${t}</b><small>${x}</small></button>`).join("")}</div>`, quiet);
}
function fwdDraw(first) {
  const n = D.play.fwd.nights[fwd.night], m = fwdMsg();
  if (chatNow?.game !== fwd || !chatNow.el.isConnected) {
    chatOpen({title: "The Big Table", faces: Object.keys(FWD.people).slice(0, 3).map(fwdFace).join(""), cls: "fwd", day: n.n}); chatNow.game = fwd;
    if (!Object.keys(saved.best).some(k => k.startsWith("play:fwd"))) chatNow.log.insertAdjacentHTML("beforeend", '<p class="chat-tip">Each check uses a bar of your battery. The hearts show how much the family listens to you.</p>');
  }
  chatSub(`Message ${fwd.i + 1} of ${n.m.length}`); fwdMeters(); if (!first) return fwdTray();
  fwdTray(false, true); chatWait(fwdFace(m.who), `${FWD.people[m.who].n} is typing…`, 1100, () => { chatAdd(fwdBubble(m, true)); fwdTray(); });
}
ACT.fwdLook = () => { if (fwd && !fwd.done) fwdTray(true); };
ACT.fwdBack = () => { if (fwd && !fwd.done) fwdTray(); };
const fwdSee = (j, how) => { const m = fwdMsg(); fwd.seen[j] = how; if (m.c[j][3]) chatNow.log.querySelector(".fwd-spot")?.remove(); fwdMeters(); chatAdd(fwdNote(m, j)); fwdTray(); };
ACT.fwdCheck = el => { const j = Number(el.dataset.j); if (!fwd || fwd.done || !fwd.battery || fwd.seen[j]) return; fwd.battery--; fwdSee(j, 1); };
ACT.fwdSpot = el => { const j = Number(el.dataset.j); if (fwd && !fwd.done && !fwd.seen[j]) fwdSee(j, 2); };
/* What the group says back. It depends on who sent it, what was true, and whether you had anything to show. */
function fwdAnswer(m, o) {
  const p = FWD.people[m.who], bad = fwdBad(m.k);
  if (o.how === "pass") return bad ? `“See? Even you agree!” Two hours later somebody finds out. “But <b>you</b> sent it.”` : m.k === "open" ? "By evening there are three versions of it, and all of them have your name on." : o.proof ? "“Sent to the whole street. Thank you for checking first.”" : "“Sent to the whole street!” You were right. You just didn’t know that you were.";
  if (o.how === "group") return bad ? o.proof ? p.proud ? "“So I’m a liar now? In front of everybody?” People stop sharing it, but there’s a cold silence." : "“Ah! Thank you. I’ve deleted it.”" : "“How do you know?” You have nothing to show them, so most people carry on sharing." : m.k === "true" ? "“But it was TRUE! Why did you tell people not to believe it?”" : "“Do you know something we don’t?” You don’t. Nobody does.";
  if (o.how === "alone") return bad ? o.proof ? "“Thank you for not saying it in the group. I’ll tell them myself.” It takes a while, but they do." : "“But my friend sent it, and my friend doesn’t lie.” It stays up." : m.k === "true" ? "“I’m telling you, it’s true!” By the time you’ve both agreed, some people have missed it." : "“I only sent what I heard.” It stays up, but nobody adds to it.";
  return bad ? "“OK, we’re waiting.” Some had already sent it on, and nobody told them it was false." : m.k === "true" ? "“Wait for what?” Some people waited too long." : o.proof ? "“Fair enough. Tell us when they say something.” The group goes quiet, in a good way." : "“OK, we’ll wait.”";
}
const FWD_MINE = {pass: {true: "Please read this one. It matters.", "": "Everybody, look at this!"}, group: {1: "This isn’t true. Here’s what I found.", "": "I don’t think this is true."}, alone: {1: "Can I show you something about that message?", "": "Are you sure about that message?"}, wait: {1: "Nobody knows yet. Can we wait before we share it?", "": "Can we wait before we share this?"}};
const fwdCrowd = o => { const n = 40, bad = o.wrong ? Math.max(1, Math.round(n * o.wrong / o.r)) : 0, good = o.right ? Math.max(1, Math.round(n * o.right / o.r)) : 0;
  return `<svg class="fwd-crowd" viewBox="0 0 320 68" aria-hidden="true">${Array.from({length: n}, (_, i) => `<g transform="translate(${8 + i % 20 * 16} ${i < 20 ? 8 : 42})" class="${i < bad ? "bad" : i < bad + good ? "good" : ""}"><circle r="5"/><path d="M-7 18q0-11 7-11t7 11Z"/></g>`).join("")}</svg>`; };
ACT.fwdSend = el => {
  if (!fwd || fwd.done) return; const m = fwdMsg(), how = el.dataset.h, o = fwdReply(fwd, m, how), n = D.play.fwd.nights[fwd.night].m.length; fwd.done = true;
  const fresh = !(saved.tricks || []).includes(m.trick); if (fresh) { saved.tricks = [...(saved.tricks || []), m.trick]; store.set(saved); }
  const [name, x] = D.play.fwd.tricks[m.trick], mine = FWD_MINE[how], what = {true: "It was true", false: "It was false", old: "It was an old picture", open: "Nobody knew yet"}[m.k];
  const said = mine[how === "pass" ? m.k === "true" && o.proof ? "true" : "" : o.proof ? 1 : ""];
  chatNow.log.querySelector(".fwd-spot")?.remove(); chatNow.tray.inert = true;
  const sent = chatAdd(`<div class="fwd-row me"><div class="fwd-bubble">${how === "alone" ? "<small>Only to " + esc(FWD.people[m.who].n) + "</small>" : ""}<p>${said}</p>${fwdClock(1)}${chatTicks}</div></div>`);
  const last = `<button class="btn primary" data-act="fwdNext">${fwd.i < n - 1 ? "Next message" : "Say good night"}</button>`, game = fwd;
  const reply = () => { sent.classList.add("read"); chatWait(fwdFace(m.who), `${FWD.people[m.who].n} is typing…`, 1500, () => {
    const back = chatAdd(`<div class="fwd-row">${fwdFace(m.who)}<div class="fwd-bubble"><b>${esc(FWD.people[m.who].n)}</b><p>${fwdAnswer(m, o)}</p>${fwdClock(3)}</div></div>`); fwdMeters();
    const show = () => { if (fwd !== game || !back.isConnected) return; chatAdd(`<div class="fwd-after"><h2>${what}</h2><p>${esc(m.end.replace(/^It was (true|false)\. /, ""))}</p>${fwdCrowd(o)}
      <p class="fwd-count">${o.wrong ? `<b class="bad">About ${o.wrong} people</b> believed something that wasn’t so.` : ""}${o.right ? `<b class="good">About ${o.right} people</b> got news they could use.` : ""}${!o.wrong && !o.right ? "<b class='bad'>Nobody</b> got news they needed." : ""} ${o.trust > 0 ? "The family listens to you a little more." : o.trust < 0 ? "The family listens to you a little less." : ""}</p>
      <div class="fwd-trick"><small>${fresh ? "New in your trick book" : "You’ve met this before"}</small><b>${esc(name)}</b>${esc(x)}</div></div>`, back); chatTray(last); };
    chatStill() ? show() : setTimeout(show, 900); }); };
  chatStill() ? reply() : setTimeout(() => { if (fwd === game && sent.isConnected) reply(); }, 600);
};
ACT.fwdNext = () => { if (!fwd?.done) return; fwd.i++; fwd.done = false; fwd.seen = {}; fwd.i < D.play.fwd.nights[fwd.night].m.length ? fwdDraw(true) : fwdEnd(); };
function fwdEnd() {
  const s = fwd, night = D.play.fwd.nights[s.night], t = fwdTotals(s), won = fwdStars(s), stars = won.filter(Boolean).length, next = s.night + 1;
  playBest("play:fwd" + s.night, stars); playBest("play:forwarded", Math.max(...[0, 1, 2].map(i => saved.best["play:fwd" + i] || 0)));
  S.quiz.share = ["Forwarded many times", `${night.n}: ${"★".repeat(stars)}${"☆".repeat(3 - stars)}\n${s.log.map(o => o.k === "true" ? o.right >= o.r * .8 ? "🟩" : "⬜" : o.wrong <= o.r * .35 ? "🟩" : o.wrong < o.r * .7 ? "🟨" : "🟥").join("")}\nWould you have forwarded it?`, "play/forwarded"];
  const row = (ok, x) => `<li class="${ok ? "yes" : ""}">${ok ? "★" : "☆"} ${x}</li>`;
  setPanel(`<div class="play-page fwd-end">${playTop("forwarded", esc(night.n))}
    <h2 role="status">${stars === 3 ? "The group sleeps well tonight." : stars === 2 ? "A good evening’s work." : stars ? "Your phone is hot, and so is Uncle Festus." : "Tomorrow, everybody will have questions."}</h2>
    <ul class="bore-score">${row(won[0], `Rumours stayed small: ${t.wrong} of ${t.risk} people believed one`)}${row(won[1], `Useful news got through: it reached ${t.right} of ${t.good} people`)}${row(won[2], `The family listens to you: ${s.trust} of 5`)}</ul>
    <h3>What each one was</h3><ul class="fwd-list">${night.m.map((m, i) => { const o = s.log[i], ok = m.k === "true" ? o.right >= o.r * .8 : o.wrong <= o.r * .35; return `<li>${fwdFace(m.who)}<p><b>${esc(D.play.fwd.tricks[m.trick][0])}</b> <i class="${ok ? "good" : "bad"}">${ok ? "handled well" : m.k === "true" ? "held up" : "got away"}</i><small>${esc(m.end)}</small></p></li>`; }).join("")}</ul>
    <div class="btnrow">${next < D.play.fwd.nights.length ? `<button class="btn primary" data-act="fwdNight" data-n="${next}">Next: ${esc(D.play.fwd.nights[next].n)}</button>` : ""}<button class="btn${next < 3 ? "" : " primary"}" data-act="fwdNight" data-n="${s.night}">Try this evening again</button><button class="btn" data-act="playShare">Challenge someone</button><button class="btn" data-act="play" data-p="forwarded">Trick book</button></div>
    <h3>What it helps explain</h3>
    <p>Most people don’t forward a rumour because they’re foolish. They’re frightened, or they care, and sending it feels like helping.</p>
    <p>In 2018, researchers studied about 126,000 stories shared on Twitter over eleven years. True ones took about six times as long as false ones to reach 1,500 people. Robots weren’t the reason. People were, perhaps because false stories feel newer and more surprising.</p>
    <p>That’s also why “Forwarded many times” is a real label. WhatsApp adds it once a message has passed through five or more chats, and then lets you send it to only one chat at a time.</p>
    <p class="play-clue">Who does your family believe first, and why?</p>
    <h4>Keep pulling the thread</h4><ul class="today-list">${["today/rumour", "today/ai-source", "today/census"].map(r => storyRow(storyBy(r))).join("")}</ul>
    <p class="src">Sources: Vosoughi, Roy and Aral, “The spread of true and false news online”, Science, 2018. WhatsApp Help Centre, “About forwarding limits”. The family, the town and the messages are made up.</p></div>`);
  panel.scrollTop = 0;
}
