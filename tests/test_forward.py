"""Forwarded many times: the rules, the content and a whole evening on a phone."""
import os
import time

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "harness.py")).read())
results, began = [], time.time()


def check(name, ok, detail=""):
    results.append((name, bool(ok))); print(f"{time.time() - began:4.0f}s {'PASS' if ok else 'FAIL'} {name}  {detail if not ok else ''}", flush=True)


def app(browser, width=390, height=844, hash="", dark=False):
    ctx = browser.new_context(viewport={"width": width, "height": height}, has_touch=True, is_mobile=width < 700, reduced_motion="reduce", color_scheme="dark" if dark else "light", service_workers="block")
    ctx.add_init_script("if(!localStorage.getItem('mma.v1'))localStorage.setItem('mma.v1',JSON.stringify({welcomed:1}))")
    p = ctx.new_page(); p.set_default_timeout(6000); errors = []; p.on("pageerror", lambda e: errors.append(str(e))); p.route("**/*", route)
    p.goto("http://127.0.0.1:8765/_t.html" + hash); p.wait_for_selector("#loading", state="hidden", timeout=60000); p.evaluate("closeOverlay()"); return ctx, p, errors


# Plays every evening 200 times with one way of behaving, and counts the stars.
PLAY = """f=>{f=eval(f);return D.play.fwd.nights.map((N,i)=>{const c=[0,0,0,0];for(let q=0;q<200;q++){const s=fwdNew(i);for(const m of N.m){s.seen={};const [how,look]=f(m);
  if(look)for(const j of shuffle([0,1,2])){if(!s.battery)break;s.battery--;s.seen[j]=1;if(m.c[j][2])break}
  fwdReply(s,m,look&&!m.c.some((x,j)=>x[2]&&s.seen[j])?'wait':how)}c[fwdStars(s).filter(Boolean).length]++}return c.map(x=>x/200)})}"""

with sync_playwright() as pw:
    b = pw.chromium.launch(); ctx, p, errors = app(b)
    msgs = p.evaluate("D.play.fwd.nights.flatMap(n=>n.m)"); tricks = p.evaluate("D.play.fwd.tricks")
    check("three evenings of five messages, and every trick is met", len(msgs) == 15 and p.evaluate("D.play.fwd.nights.every(n=>n.m.length===5)") and {m["trick"] for m in msgs} == set(tricks))
    check("every evening mixes true and false, and has something worth passing on", p.evaluate("D.play.fwd.nights.every(n=>n.m.some(m=>m.k==='true')&&n.m.some(m=>fwdBad(m.k)))"))
    check("the useful check isn't always in the same place", p.evaluate("new Set(D.play.fwd.nights.flatMap((n,a)=>n.m.map((m,i)=>playMix([0,1,2],a*7+i+3)[0]))).size===3"))
    check("each message has three checks, and at least one settles it", all(len(m["c"]) == 3 and any(c[2] for c in m["c"]) for m in msgs))
    check("each picture is drawn and described", p.evaluate("D.play.fwd.nights.flatMap(n=>n.m).filter(m=>m.p&&m.p!=='voice').every(m=>FWD_PICS[m.p]&&FWD_SAY[m.p])"))
    text = p.evaluate("JSON.stringify(D.play.fwd)"); check("the messages name no real country's politics, party or platform", not any(w in text for w in ("INEC", "APC", "PDP", "Labour", "Nigeria", "Lagos", "Abuja", "WhatsApp", "Facebook")))
    check("figures stay sensible whatever you do", p.evaluate("""()=>{for(let q=0;q<600;q++){const s=fwdNew(q%3);for(const m of D.play.fwd.nights[q%3].m){s.seen=Math.random()<.5?{0:1,1:1}:{};const o=fwdReply(s,m,FWD.replies[Math.floor(Math.random()*4)][0]);if(o.wrong<0||o.right<0||o.wrong+o.right>m.r||s.trust<0||s.trust>5||(m.k==='true'&&o.wrong)||(m.k!=='true'&&o.right))return false}}return true}"""))
    check("the more they listen, the less a rumour spreads", p.evaluate("(()=>{const m=D.play.fwd.nights[0].m[0],w=t=>fwdReply({trust:t,seen:{0:1},log:[]},m,'group').wrong;return w(5)<w(3)&&w(3)<w(0)})()"))
    three = lambda f: [n[3] for n in p.evaluate(PLAY, f)]
    check("passing everything on never wins", max(three("()=>['pass',0]")) == 0)
    check("believing nothing never wins", max(three("()=>['group',0]")) == 0 and max(three("()=>['alone',0]")) == 0)
    check("always waiting never wins", max(three("()=>['wait',0]")) == 0)
    check("being right but harsh isn't enough", sum(three("m=>[m.k==='true'?'pass':'group',1]")) < 1.5)
    good = three("m=>[m.k==='true'?'pass':m.k==='open'?'wait':FWD.people[m.who].proud?'alone':'group',1]"); check("checking, then answering kindly, usually wins", min(good) > .6, good)

    p.evaluate("setMode('quiz')"); p.locator(".play-card.forwarded").tap(); check("the game opens from the game room at its own address", p.evaluate("location.hash") == "#play/forwarded" and p.locator("[data-act=fwdNight]").count() == 3)
    check("the trick book starts empty", "0 of 11 found" in p.inner_text(".fwd-book"))
    p.locator("[data-act=fwdNight]").first.tap(); check("a message arrives with three checks and four replies", p.locator(".fwd-bubble").count() == 1 and p.locator(".fwd-replies button").count() == 4 and p.evaluate("ACT.fwdLook(),panel.querySelectorAll('.fwd-checks button').length") == 3)
    p.locator(".fwd-checks button").first.tap(); check("a check costs one bar and shows what you found", p.evaluate("fwd.battery") == 6 and p.locator(".fwd-note").count() == 1 and p.evaluate("ACT.fwdLook(),panel.querySelectorAll('.fwd-checks button').length") == 2); p.locator("[data-act=fwdBack]").tap()
    p.locator("[data-h=alone]").tap(); text = p.inner_text("#panel"); check("the answer shows what was true, who was reached and the trick", "It was false" in text and "believed something" in text and "The borrowed expert" in text and "Only to Auntie Remi" in text)
    p.evaluate("ACT.fwdSend({dataset:{h:'pass'}})"); check("one reply for each message", p.evaluate("fwd.log.length") == 1)
    p.locator("[data-act=fwdNext]").tap(); p.locator("[data-h=pass]").tap(); check("a true message can be passed on", "It was true" in p.inner_text("#panel") and "news they could use" in p.inner_text("#panel"))
    p.locator("[data-act=fwdNext]").tap(); bars = p.evaluate("fwd.battery"); p.locator(".fwd-spot").tap(); check("spotting the clue in a picture is free", p.evaluate("fwd.battery") == bars and "spotted it yourself" in p.inner_text(".fwd-chat"))
    p.evaluate("fwd.battery=0;fwdDraw()"); check("an empty battery still lets you answer", p.locator("[data-act=fwdLook]").is_disabled() and p.locator(".fwd-replies button:enabled").count() == 4)
    p.locator("[data-h=group]").tap(); p.locator("[data-act=fwdNext]").tap(); p.locator("[data-h=wait]").tap(); p.locator("[data-act=fwdNext]").tap(); p.locator("[data-h=pass]").tap(); p.locator("[data-act=fwdNext]").tap()
    text = p.inner_text("#panel"); check("the evening ends with what each one was, and three ways on", p.locator(".fwd-list li").count() == 5 and "What it helps explain" in text and p.locator(".story-row").count() == 3)
    check("the shared result doesn't give answers away", p.evaluate("S.quiz.share[1].includes('Would you')&&!/onion|true|false/i.test(S.quiz.share[1])"))
    p.reload(); p.wait_for_selector("#loading", state="hidden"); check("the trick book is remembered", "4 of 11 found" in p.inner_text(".fwd-book"), p.inner_text(".fwd-book")[:40])
    p.locator(".play-top .back").tap(); check("leaving brings the atlas back", p.locator("nav.primary").is_visible() and p.locator(".play-cards").count() == 1)
    p.evaluate("storyGo('today/rumour')"); p.evaluate("()=>panel.querySelector('.opts button, .today-opts button')?.click()"); check("the rumour question leads to the game", p.locator(".story-on [data-p=forwarded]").count() == 1)
    p.evaluate("setMode('explore')"); p.fill("#q", "forwarded"); check("search finds it", p.locator("#results button", has_text="Forwarded many times").count() >= 1); p.fill("#q", "")
    check("the trick book survives export and rejects nonsense", p.evaluate("(()=>{cleanExplorerData(JSON.parse(JSON.stringify(saved)));for(const bad of [{tricks:'a'},{tricks:[1]}])try{cleanExplorerData({...JSON.parse(JSON.stringify(saved)),...bad});return false}catch(e){}return true})()"))
    check("no script errors", not errors, errors); ctx.close()

    ctx = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, service_workers="block"); ctx.add_init_script("localStorage.setItem('mma.v1',JSON.stringify({welcomed:1}))")
    p = ctx.new_page(); p.set_default_timeout(6000); errors = []; p.on("pageerror", lambda e: errors.append(str(e))); p.route("**/*", route); p.goto("http://127.0.0.1:8765/_t.html"); p.wait_for_selector("#loading", state="hidden", timeout=60000); p.evaluate("closeOverlay();playStart('forwarded');ACT.fwdNight({dataset:{n:0}})")
    check("with motion on, somebody types before a message lands, and you can't answer yet", p.locator(".chat-typing").count() == 1 and "Auntie Remi is typing" in p.inner_text(".chat-head") and p.evaluate("panel.querySelector('.chat-tray').inert") and "onion" not in p.inner_text(".chat-log"))
    p.wait_for_function("panel.querySelector('.chat-log').innerText.includes('onion')"); check("then the typing stops and the replies open", p.locator(".chat-typing").count() == 0 and "Message 1 of 5" in p.inner_text(".chat-head") and not p.evaluate("panel.querySelector('.chat-tray').inert"))
    p.locator("[data-h=group]").tap(); p.wait_for_selector(".chat-typing"); p.locator(".chat-typing").tap(); check("tapping the chat hurries them up", p.locator(".chat-typing").count() == 0 and p.locator(".fwd-bubble").count() == 3)
    p.locator("[data-act=fwdNext]").tap(); p.wait_for_selector(".chat-typing"); p.locator(".chat-back").tap(); p.wait_for_timeout(1500); check("leaving while somebody types is safe", p.locator(".play-cards").count() == 1 and not errors, errors); ctx.close()

    for width, height, dark in ((320, 640, False), (390, 844, True), (1280, 800, False)):
        ctx, p, errors = app(b, width, height, dark=dark)
        bad = p.evaluate("""()=>{const bad=[],look=n=>{panel.querySelectorAll('details').forEach(d=>d.open=true);const small=[...panel.querySelectorAll('.play-page button, .play-page summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.height<43.5||r.width<43.5)}).map(e=>e.textContent.trim().slice(0,20)||e.className),over=panel.scrollWidth-panel.clientWidth,cut=[...panel.querySelectorAll('.fwd-replies button,.fwd-checks button,.fwd-bubble,.fwd-look,.chat-log')].filter(e=>e.scrollWidth>e.clientWidth+1).length;if(small.length||over>0||cut)bad.push([n,small,over,cut])};
          playStart('forwarded');look('home');D.play.fwd.nights.forEach((n,a)=>{fwd=fwdNew(a);n.m.forEach((m,i)=>{fwdDraw(true);look(a+'.'+i);ACT.fwdLook();look(a+'.'+i+' checks');[0,1,2].forEach(j=>ACT.fwdCheck({dataset:{j}}));ACT.fwdSend({dataset:{h:FWD.replies[i%4][0]}});look(a+'.'+i+' after');ACT.fwdNext()});look(a+' end')});return bad}""")
        check(f"{width}px{' dark' if dark else ''}: every screen fits and is big enough to tap", not bad and not errors, (bad[:4], errors)); ctx.close()
    b.close()

bad = [n for n, ok in results if not ok]
print(f"\n{len(results) - len(bad)}/{len(results)} passed")
raise SystemExit(1 if bad else 0)
