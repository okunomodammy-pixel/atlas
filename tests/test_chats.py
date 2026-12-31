"""The family chat: every explorer's road through it, what it remembers, and how it feels on a phone."""
import os
import time

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "harness.py")).read())
results, began = [], time.time()


def check(name, ok, detail=""):
    results.append((name, bool(ok))); print(f"{time.time() - began:4.0f}s {'PASS' if ok else 'FAIL'} {name}  {detail if not ok else ''}", flush=True)


def app(browser, width=390, height=844, dark=False, still=True):
    ctx = browser.new_context(viewport={"width": width, "height": height}, has_touch=True, is_mobile=width < 700, reduced_motion="reduce" if still else "no-preference", color_scheme="dark" if dark else "light", service_workers="block")
    ctx.add_init_script("if(!localStorage.getItem('mma.v1'))localStorage.setItem('mma.v1',JSON.stringify({welcomed:1}))")
    p = ctx.new_page(); p.set_default_timeout(8000); errors = []; p.on("pageerror", lambda e: errors.append(str(e))); p.route("**/*", route)
    p.goto("http://127.0.0.1:8765/_t.html"); p.wait_for_selector("#loading", state="hidden", timeout=60000); p.evaluate("closeOverlay()"); return ctx, p, errors


# Plays a whole chat inside the page. `pick` chooses from what is on offer; `eager` opens private messages and butts in.
PLAY = """async ({icon, eager, mode, seed, id = 'oil'}) => { let a = seed; const rnd = n => (a = (a * 48271) % 2147483647) % n, wait = () => new Promise(r => setTimeout(r)); activeExplorer().icon = icon; delete saved.talk; saved.chats = {}; const kept = JSON.stringify(saved); talkStart(id); const seen = [], offers = [], wide = []; let dm = false;
  for (let i = 0; i < 300; i++) { await wait(); const t = panel.querySelector('.chat-tray'); if (!t) break; for (const e of panel.querySelectorAll('.fwd-bubble p')) if (!seen.includes(e.textContent)) seen.push(e.textContent); if (panel.querySelector('.dm')) dm = true;
    if (panel.querySelector('.chat-log').scrollWidth > panel.querySelector('.chat-log').clientWidth) wide.push(i);
    if (panel.querySelector('.talk-end')) return {end: talk.end, same: JSON.stringify(saved) === kept, clean: !(localStorage.getItem('mma.explorers.v1') || '').includes('zainab'), seen, offers, dm, talk: saved.talk, rec: saved.chats[id], html: panel.innerText, wide};
    const g = s => panel.querySelector(s); if (g('.talk-on')) { ACT.talkMore(); continue; } if (eager && g('.talk-ping')) { ACT.talkPing(); continue; } if (g('.talk-cut')) { eager ? ACT.talkCut() : ACT.talkMore(); continue; }
    const o = [...panel.querySelectorAll('.talk-say button')]; if (o.length && !g('.talk-write')) { offers.push(o.map(b => b.textContent)); (mode === 'random' ? o[rnd(o.length)] : mode === 'last' ? o[o.length - 1] : o[0]).click(); continue; }
    if (g('.talk-write')) { if (rnd(2)) ACT.talkPick({dataset: {i: 0}}); else { g('textarea').value = 'the drains'; ACT.talkSend(g('[data-act=talkSend]')); } continue; }
    if (g('.talk-guess')) { g('.talk-guess input').value = rnd(11); ACT.talkGuessed(); continue; }
    if (g('.talk-place')) { const s = [...panel.querySelectorAll('.talk-place path')]; s[rnd(s.length)].dispatchEvent(new MouseEvent('click', {bubbles: true})); g('.talk-place .btn').click(); } } return {stuck: panel.innerText.slice(-300), seen, offers, dm, wide}; }"""

with sync_playwright() as pw:
    b = pw.chromium.launch(); ctx, p, errors = app(b); icons = p.evaluate("EXPLORER_ICONS")
    text = p.evaluate("JSON.stringify(D.chats)"); src = [k for c in p.evaluate("Object.values(D.chats)") for k in c["src"]]
    used = p.evaluate("[...new Set(JSON.stringify(D.chats).match(/\"s\":\"\\w+\"/g).map(x => x.slice(5, -1)).concat(Object.values(D.chats).flatMap(c => c.facts.map(f => f[1]).filter(Boolean))))]"); check("every source is used, and every one used exists", set(used) == set(src), set(used) ^ set(src))
    check("the private chat never says what is true about him", not any(w in text for w in ("he’s gay", "he is gay", "came out", "it’s true, he")))
    check("the nine oil states are on the map", p.evaluate("TALK.oil.every(n=>ngStates().some(f=>f.properties.name===n))"))
    runs = {}
    for i, icon in enumerate(icons):
        runs[icon] = [p.evaluate(PLAY, {"icon": icon, "eager": q % 3 > 0, "mode": "random", "seed": 1 + q * 977 + i * 31}) for q in range(36)]
    every = [r for rs in runs.values() for r in rs]
    check("a chat always reaches an ending", all("end" in r for r in every), next((r for r in every if "end" not in r), ""))
    count = {ic: {e: sum(r.get("end") == e for r in rs) for e in ("receipt", "left", "cosy")} for ic, rs in runs.items()}
    print("      ", list(count.values()))
    check("every explorer can reach all three endings", all(min(c.values()) > 0 for c in count.values()), count)
    facts = ["it’s about 2½", "a year", "now look at Kuwait", "1956. near a town"]
    check("the facts are the same whoever you are", all(all(any(t.startswith(f) for t in r["seen"]) for f in facts) and any("less tax than the African average" in t for t in r["seen"]) and any("recording" in t for t in r["seen"]) for r in every))
    check("no message has a gap in it", not any("undefined" in t or "{" in t or "“”" in t for r in every for t in r["seen"]))
    check("nothing runs off the side", not any(r["wide"] for r in every))
    opened = lambda icon: tuple(runs[icon][0]["offers"][0]); check("explorers are offered different things to say", len({opened(i) for i in icons}) >= 3, {opened(i) for i in icons})
    who = {ic: next((t for r in rs if r["dm"] for t in r["seen"] if t in ("Am I foolish?", "be honest. am I being annoying", "he’s not really talking about oil you know")), "") for ic, rs in runs.items()}
    check("different people come to different explorers in private", len(set(who.values())) == 3 and all(who.values()), who)
    check("three replies at most, plus staying quiet or a secret", all(len(o) <= 5 for r in every for o in r["offers"]))
    mute = p.evaluate("""()=>{let top=0;for(const c of Object.values(D.chats)){let n=0;for(const x of c.steps){if(x.w){if(!(x.if||[]).some(k=>k[1]==='-'||['soothed','again'].includes(k)))n+=x.t.split(' ').length}else if(x.ask||x.say||x.land||x.guess||x.state||x.cut||x.ping){top=Math.max(top,n);n=0}}}return top}"""); check("you're never just watching for long", mute <= 125, mute)
    words = p.evaluate("""()=>{const a=[];const go=x=>{if(Array.isArray(x))x.forEach(go);else if(x&&typeof x==='object'){if(x.w)a.push(x.t.split(' ').length);Object.values(x).forEach(go)}};go(D.chats);return a.sort((p,q)=>p-q)}"""); check("people text the way people text", words[len(words) // 2] <= 6 and words[-1] <= 22, (words[len(words) // 2], words[-1]))
    joke = p.evaluate("""()=>{const E=/\\p{Extended_Pictographic}/u,bad=[];for(const c of Object.values(D.chats))for(const list of [c.steps,...Object.values(c.ends).map(e=>e.r)]){let low=false;const go=x=>{if(Array.isArray(x))return x.forEach(go);if(!x||typeof x!=='object')return;if(x.mood)low=x.mood==='low';if(low&&x.w&&E.test(x.t))bad.push(x.t);for(const k of ['r','o','after'])if(x[k])go(x[k])};go(list)}return bad}"""); check("nobody jokes in the heavy moments", not joke, joke)
    lesson = p.evaluate("""()=>{const bad=[];const go=x=>{if(Array.isArray(x))return x.forEach(go);if(!x||typeof x!=='object')return;if(x.o)for(const o of x.o)if(!o.r.length)bad.push(o.t);Object.values(x).forEach(go)};go(D.chats);return bad}"""); check("everything you can say gets a real answer", not lesson, lesson)
    quiet = {ic: [p.evaluate(PLAY, {"icon": ic, "eager": q % 3 > 0, "mode": "random", "seed": 9 + q * 613 + i * 17, "id": "zainab"}) for q in range(30)] for i, ic in enumerate(icons)}; private = [r for rs in quiet.values() for r in rs]
    check("the private chat always reaches an ending", all("end" in r for r in private), next((r for r in private if "end" not in r), ""))
    count = {ic: {e: sum(r.get("end") == e for r in rs) for e in ("ate", "gone", "out")} for ic, rs in quiet.items()}; print("      ", list(count.values()))
    check("every explorer can reach all three of its endings", all(min(c.values()) > 0 for c in count.values()), count)
    check("nothing about it is ever written to the phone", all(r["same"] and r["clean"] for r in private))
    check("nobody can miss what's false, what's law and what does harm", all(all(any(k in t for t in r["seen"]) for k in ("it isn’t a sickness", "Queensland", "in 2014 it was Nigerians", "changing what she meant", "blackmailers", "when it’s family")) for r in private))
    check("it has no gaps and nothing runs off the side", not any(r["wide"] for r in private) and not any("undefined" in t or "{" in t for r in private for t in r["seen"]))
    check("staying silent is noticed", all(any("you were online. I saw you" in t for t in r["seen"]) != any("…He is." in t for t in r["seen"]) for q, r in ((q, r) for rs in quiet.values() for q, r in enumerate(rs)) if q % 3))
    shy = p.evaluate(PLAY, {"icon": icons[0], "eager": False, "mode": "first", "seed": 5}); check("ignoring a private message is noticed", any("never opened my message" in t for t in shy["seen"])); p.wait_for_timeout(300); check("the last page opens at its title", p.evaluate("(()=>{const h=panel.querySelector('.talk-end h2').getBoundingClientRect(),l=panel.querySelector('.chat-log').getBoundingClientRect();return h.top>=l.top&&h.bottom<=l.bottom})()"))
    r = shy["rec"]; check("only the ending and your first line are kept, not the whole chat", set(r) == {"v", "ends", "end", "said"} and set(shy["talk"]) == {"care", "count", "link"}, r)
    p.evaluate("ACT.talkBack()"); check("the list shows how it was left", p.locator(".chat-line.fresh").count() == 0 and "are you alone" in p.inner_text(".chat-lines") and "Why the family talks to you" in p.inner_text(".fwd-home"))
    p.evaluate("void talkStart('oil')"); p.wait_for_selector(".talk-say"); check("next time they remember what you said", "last time you told him" in p.inner_text(".chat-log"))
    p.evaluate("ACT.talkBack()"); p.locator(".chat-about summary").tap(); p.locator("[data-act=talkForget]").tap(); check("you can make them forget how you talk", p.evaluate("saved.talk===undefined"))
    check("the record survives export and nonsense is refused", p.evaluate("(()=>{const ok=JSON.parse(JSON.stringify(saved));ok.talk={care:2,count:0,link:1};ok.chats={oil:{v:1,way:['care','link','count'],log:[[3,'a',1]]}};cleanExplorerData(ok);for(const bad of [{talk:{rude:1}},{talk:{care:99}},{chats:{oil:{log:'x'}}},{chats:{oil:{way:['a']}}},{chats:[]}])try{cleanExplorerData({...ok,...bad});return false}catch(e){}return true})()"))

    # leaving in the middle
    p.evaluate("activeExplorer().icon=EXPLORER_ICONS[4];saved.chats={};delete saved.talk;setMode('quiz')"); p.locator(".play-card.forwarded").tap(); p.locator("[data-act=talkOpen]").first.tap(); p.locator(".talk-say button").first.tap(); p.locator(".talk-guess input").fill("9"); check("the slider says the number", p.inner_text(".talk-guess output") == "400"); p.locator("[data-act=talkGuessed]").tap(); p.wait_for_selector(".talk-say .go"); before = p.inner_text(".chat-log")
    check("your guess is drawn beside the real figures", "400" in p.text_content(".talk-chart") and "I’ll need a bigger compound" in before)
    p.locator(".talk-src").first.tap(); check("a claim shows where it's from", "237.5 million" in p.inner_text(".talk-fact")); p.locator(".talk-src").first.tap()
    p.reload(); p.wait_for_selector("#loading", state="hidden"); check("a chat you left is marked in the list", "left halfway" in p.inner_text(".chat-lines"))
    p.locator("[data-act=talkOpen]").first.tap(); p.wait_for_selector(".talk-say"); check("and opens exactly where you were", p.inner_text(".chat-log") == before)
    p.locator(".talk-say button").first.tap(); p.wait_for_selector(".talk-say .go"); check("you can ask for it another way until it lands", "The table got longer" in p.inner_text(".chat-log") and p.locator(".talk-say button").count() == 3); p.locator(".talk-say .go").tap(); p.locator(".talk-say button").first.tap(); p.wait_for_selector(".talk-cut"); p.locator(".talk-cut").tap(); p.wait_for_selector(".talk-place"); check("butting in quotes the message you're answering", "I heard him" in p.inner_text(".talk blockquote") and "how old men are made" in p.inner_text(".chat-log"))
    check("a private message waits at the top", "Am I foolish" in p.inner_text(".talk-ping")); p.locator(".talk-ping").tap(); p.wait_for_selector(".dm .talk-say"); check("it opens on its own, away from the group", "Only you two" in p.inner_text(".chat-head") and "QUEUE" not in p.inner_text(".chat-log").upper())
    p.locator(".talk-say button").first.tap(); p.wait_for_selector(".talk-on"); check("their last words stay until you carry on", "It’s better if it comes from me" in p.inner_text(".chat-log")); p.locator(".talk-on").tap(); p.wait_for_selector(".talk-place"); check("then you're back in the group where you were", "The Big Table" in p.inner_text(".chat-head") and "I heard him" in p.inner_text(".chat-log"))
    check("no pin until you choose", p.locator("[data-act=talkPlaced]").is_disabled()); p.locator(".talk-place path[data-n=Bayelsa]").focus(); p.keyboard.press("Enter"); check("the map works from a keyboard", p.inner_text(".talk-place p") == "Bayelsa"); p.locator("[data-act=talkPlaced]").tap(); p.wait_for_selector(".talk-say"); check("your pin is in the chat", p.locator(".me .talk-map .pin").count() == 1 and "That small corner" in p.inner_text(".chat-log"))
    p.locator(".chat-back").tap(); check("back goes to the chats, then to the games", p.locator(".chat-lines").count() == 2); p.locator(".play-top .back").tap(); check("and the atlas is back", p.locator(".play-cards").count() == 1 and p.locator("nav.primary").is_visible())
    check("no script errors", not errors, errors); ctx.close()

    ctx, p, errors = app(b, still=False); p.evaluate("playStart('forwarded');void talkStart('oil')"); p.wait_for_selector(".chat-typing"); check("somebody types before each message", "Uncle Festus is typing" in p.inner_text(".chat-head") and p.locator(".talk-idle").count() == 1)
    hurry = lambda sel: p.evaluate("""async sel=>{for(let i=0;i<900&&!panel.querySelector(sel);i++){chatNow?.hurry?.();await new Promise(r=>setTimeout(r,5))}return !!panel.querySelector(sel)}""", sel)
    ok = hurry(".talk-say"); p.locator(".talk-say button").first.tap(); ok &= hurry(".talk-guess"); p.locator("[data-act=talkGuessed]").tap(); ok &= hurry(".talk-say"); p.locator(".talk-say .go").tap(); ok &= hurry(".talk-say:not(:has(.go))"); p.locator(".talk-say button").first.tap(); check("tapping the chat hurries them along", ok)
    hurry(".talk-cut"); p.locator(".talk-cut").tap(); hurry("blockquote"); check("you can butt in while somebody is typing", p.locator("blockquote").count() == 1)
    hurry(".talk-ping"); p.locator(".talk-ping").tap(); hurry(".dm .talk-say"); check("a private message can be opened while the group carries on", p.locator(".dm .talk-say").count() == 1)
    p.locator(".chat-back").tap(); p.wait_for_timeout(1500); check("leaving in the middle is safe", p.locator(".chat-lines").count() == 2 and not errors, errors); ctx.close()

    # a real question, in your own words
    ctx, p, errors = app(b); p.evaluate("playStart('forwarded');saved.chats={oil:{v:D.chats.oil.v}};void talkStart('oil')")
    TO = """async()=>{for(let i=0;i<400;i++){const g=s=>panel.querySelector(s);if(g('.talk-write'))return true;if(g('.talk-on'))ACT.talkMore();else if(g('.talk-cut'))ACT.talkMore();else if(g('.talk-say'))(g('.talk-say .go')||g('.talk-say button')).click();else if(g('.talk-guess'))ACT.talkGuessed();else if(g('.talk-place')){g('.talk-place path[data-n=Bayelsa]').dispatchEvent(new MouseEvent('click',{bubbles:true}));g('.talk-place .btn').click()}await new Promise(r=>setTimeout(r))}return false}"""
    check("the family asks you something real", p.evaluate(TO) and "nobody has ever explained" in p.inner_text(".chat-log")); p.locator("[data-act=talkSend]").tap(); check("an empty answer isn't sent", p.locator(".talk-write").count() == 1)
    said = "<img src=x onerror=alert(1)> why is the light always   gone"; p.fill(".talk-write textarea", said); p.locator("[data-act=talkSend]").tap(); p.wait_for_selector(".talk-write", state="detached"); p.wait_for_timeout(100)
    check("your words go in as you wrote them, and as words only", "<img src=x onerror=alert(1)> why is the light always gone" in p.locator(".me p").last.inner_text() and p.locator(".chat-log img[src=x]").count() == 0)
    check("and the family answers what you wrote about", "has anybody told you why it goes" in p.inner_text(".chat-log") and "small question" not in p.inner_text(".chat-log"))
    HEAR = "t=>{const x=D.chats.oil.steps.find(s=>s.say),r=talkHear(x,t),h=x.hear.find(h=>h.r===r);return h?h.k:null}"
    want = {"The light goes every night!": "light", "NEPA": "light", "potholes on our road": "road", "Rice is too expensive": "prices", "the landlord\u2019s son": "rent", "police stop us for nothing": "safety", "Somebody died at the hospital": "heavy", "blocked gutters": "flood", "ASUU strike": "school", "mosquitoes": None, "my brother takes it all lightly": None, "Birmingham is boring": None, "ok": None, "\U0001f621": None}
    got = {t: p.evaluate(HEAR, t) for t in want}; check("they know the subject, and don't pretend when they don't", got == want, {t: got[t] for t in want if got[t] != want[t]})
    check("every answer is short, and a heavy one has no joke in it", p.evaluate("(()=>{const h=D.chats.oil.steps.find(s=>s.say).hear;return h.every(x=>x.r.filter(m=>m.t).length<=4&&x.r.every(m=>m.t||m.hes))&&!h[0].r.some(m=>m.w==='festus')&&h[0].k==='heavy'&&!h.find(x=>x.k==='safety').r.some(m=>m.w==='festus')})()"))
    before = p.inner_text(".chat-log"); p.reload(); p.wait_for_selector("#loading", state="hidden"); p.evaluate("closeOverlay();playStart('forwarded');void talkStart('oil')"); p.wait_for_timeout(500); check("they're still there when you come back", p.inner_text(".chat-log") == before)
    p.evaluate("""async()=>{for(let i=0;i<400&&!panel.querySelector('.talk-end');i++){const g=s=>panel.querySelector(s);if(g('.talk-on'))ACT.talkMore();else if(g('.talk-cut'))ACT.talkMore();else if(g('.talk-say'))(g('.talk-say .go')||g('.talk-say button')).click();await new Promise(r=>setTimeout(r))}}"""); p.fill(".talk-answer textarea", "Everybody. They show me nothing."); p.locator("[data-act=talkKeep]").tap(); check("the last question can be answered too", "They show me nothing" in p.inner_text(".talk-answer blockquote")); p.locator("[data-act=talkRewrite]").tap(); check("and changed", p.input_value(".talk-answer textarea") == "Everybody. They show me nothing.")
    p.evaluate("window.sent=null;navigator.share=async x=>{sent=x};ACT.talkBack()"); p.locator(".talk-told summary").tap(); check("everything you told them is in one place", p.locator(".talk-told li").count() == 2); p.locator("[data-act=talkShare]").tap(); check("nothing is shared until you ask", "always gone" in p.evaluate("sent.text") and "They show me nothing" in p.evaluate("sent.text"))
    p.locator("[data-act=talkUntell]").first.tap(); check("and you can delete any of it", p.locator(".talk-told li").count() == 1 and p.evaluate("Object.keys(saved.told).length") == 1)
    check("answers survive export, and nonsense is refused", p.evaluate("(()=>{const ok=JSON.parse(JSON.stringify(saved));cleanExplorerData(ok);for(const told of [[],{oil:'x'},{'oil.home':5},{'oil.home':'x'.repeat(281)}])try{cleanExplorerData({...ok,told});return false}catch(e){}return true})()"))
    check("Zainab's chat never asks you to write", p.evaluate("!JSON.stringify(D.chats.zainab).includes('\"say\":')") and not errors, errors); ctx.close()

    # a real thumb: rereading, holding, and the last message
    ctx, p, errors = app(b, still=False); p.evaluate("playStart('forwarded');void talkStart('oil')"); cdp = ctx.new_cdp_session(p); touch = lambda kind, y, x=180: cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [] if kind == "touchEnd" else [{"x": x, "y": y}]})
    def drag(a, z):
        touch("touchStart", a)
        for i in range(1, 9): touch("touchMove", a + (z - a) * i / 8); p.wait_for_timeout(16)
        touch("touchEnd", z); p.wait_for_timeout(500)
    where = lambda: p.evaluate("chatNow.log.scrollTop")
    hurry(".talk-say"); p.locator(".talk-say button").first.tap(); hurry(".fwd-row.me"); hurry(".fwd-row.me ~ .fwd-row:not(.chat-typing)"); p.wait_for_timeout(500); drag(250, 600); at = where(); n = p.locator(".fwd-row:not(.chat-typing)").count(); p.wait_for_function("n=>panel.querySelectorAll('.fwd-row:not(.chat-typing)').length>n+1", arg=n, timeout=20000); p.wait_for_timeout(400)
    check("rereading is never interrupted", abs(where() - at) < 2 and p.locator(".chat-latest button").is_visible() and (lambda r: r["x"] > 60 and r["x"] + r["width"] < 330 and r["height"] >= 44)(p.locator(".chat-latest button").bounding_box()), (at, where()))
    p.locator(".chat-latest button").tap(); p.wait_for_timeout(700); check("one tap brings you back to the newest message", p.evaluate("(l=>l.scrollHeight-l.clientHeight-l.scrollTop)(chatNow.log)") < 60 and p.locator(".chat-latest button").is_hidden())
    hurry(".talk-guess"); p.wait_for_timeout(600); box = p.locator(".fwd-row:not(.me) .fwd-bubble").last.bounding_box(); hold = lambda ms: (touch("touchStart", box["y"] + 12, box["x"] + 20), p.wait_for_timeout(ms), touch("touchEnd", 0), p.wait_for_timeout(100)); mine = p.locator(".talk-mark[aria-label^='You reacted']")
    hold(600); shown = p.locator(".talk-picker button"); n = shown.count(); r = p.locator(".talk-picker").bounding_box(); check("holding a message offers reactions, all on the screen", n == 5 and r["x"] >= 0 and r["x"] + r["width"] <= 390 and r["y"] > 60, (n, r)); shown.nth(1).tap(); check("the one you choose stays on the message", mine.count() == 1 and mine.inner_text() == "👏🏾" and p.locator(".talk-picker").count() == 0)
    clear = p.evaluate("(()=>{const m=panel.querySelector('.talk-mark[aria-label^=\"You\"]'),t=m.parentNode.querySelector('time').getBoundingClientRect(),r=m.getBoundingClientRect();return r.top>=t.bottom-3})()"); check("a reaction never covers the time", clear)
    hold(600); p.locator(".talk-picker [aria-pressed=true]").tap(); check("choosing it again takes it back", mine.count() == 0); hold(80); check("a tap doesn't open anything", p.locator(".talk-picker").count() == 0)
    p.evaluate("talk.low=true"); hold(600); check("nobody is offered a laugh in the heavy moments", "😂" not in p.inner_text(".talk-picker") and p.locator(".talk-picker button").count() == 4); p.evaluate("talk.low=false"); hold(40); check("tapping elsewhere puts them away", p.locator(".talk-picker").count() == 0)
    end = p.evaluate("""async()=>{for(let i=0;i<9000;i++){chatNow?.hurry?.();const g=s=>panel.querySelector(s);if(g('.talk-on')?.textContent==='How it ended')break;if(g('.talk-on'))ACT.talkMore();else if(g('.talk-write'))ACT.talkPick({dataset:{i:0}});else if(g('.talk-say'))[...panel.querySelectorAll('.talk-say button')].at(-1).click();else if(g('.talk-guess'))ACT.talkGuessed();else if(g('.talk-place')){g('.talk-place path[data-n=Bayelsa]').dispatchEvent(new MouseEvent('click',{bubbles:true}));g('.talk-place .btn').click()}await new Promise(r=>setTimeout(r,3))}return panel.querySelector('.talk-on')?.textContent}"""); p.wait_for_timeout(1500)
    check("the last message stays until you ask how it ended", end == "How it ended" and p.locator(".talk-end").count() == 0, end); p.locator(".talk-on").tap(); p.wait_for_selector(".talk-end"); check("no script errors with a thumb", not errors, errors); ctx.close()

    for width, height, dark in ((320, 568, False), (390, 844, True), (1280, 800, False)):
        ctx, p, errors = app(b, width, height, dark=dark); bad = []
        for i, icon in enumerate(icons[:3]):
            r = p.evaluate(PLAY, {"icon": icon, "eager": True, "mode": "random", "seed": 77 + i}); bad += r["wide"] + (["stuck"] if "end" not in r else [])
        p.evaluate("saved.chats={};void talkStart('oil')"); p.locator(".talk-say button").first.tap(); p.wait_for_selector(".talk-guess"); fits = lambda: p.evaluate("(()=>{const s=panel.querySelector('.chat-screen').getBoundingClientRect(),t=panel.querySelector('.chat-tray').getBoundingClientRect(),l=panel.querySelector('.chat-log').getBoundingClientRect();return t.bottom<=innerHeight+1&&l.height>=140&&s.width<=innerWidth&&[...panel.querySelectorAll('.chat-tray button,.chat-tray input,.chat-back,.talk-src')].every(e=>e.getBoundingClientRect().height>=43.5)})()")
        a = fits(); p.locator("[data-act=talkGuessed]").tap(); p.locator(".talk-say .go").tap(); p.locator(".talk-say button").first.tap(); p.wait_for_selector(".talk-cut"); c = fits(); p.locator(".talk-more").tap(); p.wait_for_selector(".talk-place"); d = fits()
        p.evaluate("ACT.talkBack();saved.chats={};void talkStart('oil')"); p.evaluate(TO); w = fits(); c = c and w
        check(f"{width}px{' dark' if dark else ''}: it fits, and everything is big enough to tap", a and c and d and not bad and not errors, (a, c, d, bad, errors)); ctx.close()
    b.close()

bad = [n for n, ok in results if not ok]
print(f"\n{len(results) - len(bad)}/{len(results)} passed")
raise SystemExit(1 if bad else 0)
