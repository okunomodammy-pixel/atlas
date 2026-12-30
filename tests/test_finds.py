"""Things to find, spin and land, and the AI race: content, map stickers, landing, flick, answers, saves, phone layout."""
import json
import os

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "harness.py")).read())
results = []


def check(name, ok, detail=""):
    results.append((name, bool(ok)))
    print(("PASS " if ok else "FAIL ") + name + ("  " + str(detail) if detail else ""), flush=True)


def app(browser, width=1280, height=800, hash="", motion="reduce", offline=False, dark=False):
    ctx = browser.new_context(viewport={"width": width, "height": height}, reduced_motion=motion, offline=offline, color_scheme="dark" if dark else "light")
    p = ctx.new_page(); errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.add_init_script("if (!localStorage.getItem('mma.v1')) localStorage.setItem('mma.v1', '{\"welcomed\":1}');")
    p.route("**/*", route)
    p.goto(("file://" + STANDALONE if offline else "http://127.0.0.1:8765/_t.html") + hash)
    p.wait_for_selector("#loading", state="hidden"); p.evaluate("closeOverlay()")
    return ctx, p, errors


load = lambda n: json.load(open(os.path.join(A, "src", "data", n)))
finds, facts, today = load("finds.json"), load("facts.json"), load("today.json")
wonders, spins, race = finds["wonders"], finds["spins"], finds["race"]
codes = {v["c3"] for v in facts.values()}
places = {p["id"] for p in race["places"]}
targets = {"c": codes, "t": {q["id"] for q in today["questions"]}, "r": places, "j": {"nigeria-again", "phone-in-hand"}}
check("twelve finds, each with a clue, a story, a thought and a source",
      len({w["id"] for w in wonders}) == 12 and all(w[k] for w in wonders for k in ("hint", "t", "x", "w", "src")))
check("every find tells its whole story on the page: a short opening, then at least three titled parts",
      all(len(w["x"].split()) <= 45 and len(w["s"]) >= 3 and all(h and len(t.split()) >= 15 for h, t in w["s"]) and sum(len(t.split()) for _, t in w["s"]) >= 120 for w in wonders))
check("every find leads somewhere that exists", all(w["go"][2] in targets[w["go"][1]] for w in wonders))
check("written landings name real countries", len({s["c3"] for s in spins}) == 14 and all(s["c3"] in codes for s in spins))
check("ten AI places in five groups, each saying who could step in and what is unknown",
      len(places) == 10 and {p["g"] for p in race["places"]} == {g[0] for g in race["groups"]}
      and all(len(p["o"]) == 3 and p["b"] and p["u"] and p["src"] and p["c3"] in codes for p in race["places"]))
check("every AI place says what it is and why it matters before it asks what if",
      all(len(p["s"]) >= 3 and all(h and len(t.split()) >= 12 for h, t in p["s"]) and len((p["x"] + " " + " ".join(t for _, t in p["s"])).split()) >= 120 for p in race["places"]))
check("the news box carries a date and sources", race["now"]["date"] and len(race["now"]["src"]) >= 2)
links = [s[1] for x in wonders + race["places"] for s in x["src"]] + [s["src"][1] for s in spins if "src" in s] + [s[1] for s in race["now"]["src"]]
check("every source is a secure link", all(u.startswith("https://") for u in links))

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx, p, errors = app(b)
    shown = "[...document.querySelectorAll('.find')].filter(e=>e.getAttribute('display')!=='none')"
    check("Explore starts clear", p.is_visible("#map-return") and p.evaluate(shown + ".length") == 0)
    p.click("#map-art")
    check("pins can be switched on alongside Spin", p.evaluate(shown + ".length") >= 6 and p.locator("#spinbtn").is_visible() and p.locator(".globe-row button").count() == 4)
    check("stickers never cover each other", p.evaluate(f"(()=>{{const r={shown}.map(e=>e.querySelector('.ring').getBoundingClientRect());return r.every((a,i)=>r.every((c,j)=>i===j||Math.hypot(a.x-c.x,a.y-c.y)>=a.width*.95))}})()"))
    p.wait_for_timeout(400)
    # Each picture stands beside its place. The dot is exact, small, and nothing is hidden by the thing that points to it.
    STAND = """(()=>{const map=document.querySelector('#map').getBoundingClientRect(),seen=e=>e.getBoundingClientRect().width>0,bad=[];
      const names=[...document.querySelectorAll('.labels text,.histlabels text')].map(t=>[t.textContent,t.getBoundingClientRect()]).filter(([,r])=>r.width);
      for(const e of [...document.querySelectorAll('.find')].filter(seen)){const d=e.__data__,dot=e.querySelector('.spot').getBoundingClientRect(),pic=e.querySelector('.ring').getBoundingClientRect(),q=projection(d.c),at=S.proj==='globe'?q:S.t.apply(q),dx=dot.x+dot.width/2-map.x,dy=dot.y+dot.height/2-map.y,px=pic.x+pic.width/2,py=pic.y+pic.height/2;
        if(Math.hypot(dx-at[0],dy-at[1])>1.5)bad.push(d.n+' dot is off');
        if(Math.hypot(px-map.x-at[0],py-map.y-at[1])<pic.width/2+1)bad.push(d.n+' covers its place');
        if(pic.width>innerWidth*.095&&innerWidth<600)bad.push(d.n+' is too big');
        if(e.querySelector('.touch').getBoundingClientRect().width<43.5)bad.push(d.n+' is hard to tap');
        for(const [t,r] of names)if(Math.hypot(px-Math.max(r.left,Math.min(px,r.right)),py-Math.max(r.top,Math.min(py,r.bottom)))<pic.width/2-5)bad.push(d.n+' hides '+t);}
      return bad})()"""
    stood = p.evaluate(STAND); check("on the home globe, no picture hides its place or a name", not stood, stood)
    stood = []
    for go in ("ACT.findOpen({dataset:{id:'timbuktu'}})", "storyGo('time/1960/lagos')", "threadShow(threadBy('taken'),1)", "raceHome()", "ACT.seaAll()", "setProjection('equal');setMode('explore')"):
        p.evaluate("()=>{" + go + "}"); p.wait_for_timeout(1300); stood += [(go[:28], x) for x in p.evaluate(STAND) if "hides" not in x or go.startswith("setP")]
    check("the same holds in every other view", not stood, stood); p.evaluate("saved.found=[];saved.times=[];store.set(saved);setProjection('globe');setMode('explore')"); p.wait_for_timeout(400)
    check("every drawing exists", p.evaluate("[...D.finds.wonders,...D.finds.race.places].every(x=>FIND_ART[x.art])"))
    p.locator(".find[aria-label*='Malindi']").click()
    check("tapping one opens its story and counts it", "giraffe" in p.inner_text("#panel h2") and "1 of 12" in p.inner_text("#panel") and p.evaluate("location.hash") == "#find/giraffe")
    p.locator(".find[aria-label*='Malindi']").focus(); p.click("[data-act=findNext]")
    check("find another opens a new one", "2 of 12" in p.inner_text("#panel"))
    p.click("[data-act=findAll]")
    check("the list shows what was found and gives clues for the rest", p.locator(".find-row").count() == 12 and p.locator(".find-blank").count() == 10)
    for w in wonders:
        p.evaluate(f"ACT.findOpen({{dataset:{{id:'{w['id']}'}}}})")
        ok = w["t"] in p.inner_text("#panel") and all(x in p.inner_text("#panel") for part in w["s"] for x in part) and p.evaluate("!!document.querySelector('.find.on') && document.querySelector('.find.on').getAttribute('display')!=='none'")
        p.click("[data-act=findGo]"); p.wait_for_timeout(30)
        check(f"find {w['id']}: story, sticker and next step", ok and p.evaluate("S.mode!=='find' && document.querySelector('#panel').innerText.length>200"))
    p.evaluate("location.hash='find/all'"); p.wait_for_timeout(150)
    check("finding all twelve is noticed", "found all twelve" in p.inner_text("#panel h2"))
    p.evaluate("setMode('explore'); onCountryClick('566')")
    check("stickers step aside for a country page", p.evaluate(shown + ".length") == 0)
    p.evaluate("setMode('quiz')")
    check("no stickers or spin button in games", p.evaluate(shown + ".length") == 0 and not p.locator("#spinbtn").is_visible())

    p.evaluate("setMode('explore')"); p.click("#spinbtn")
    check("a spin lands with a surprise and a distance from Lagos", p.locator(".spin-card p").count() == 1 and "from Lagos" in p.inner_text("#panel") and p.evaluate("location.hash").startswith("#spin/"))
    first = p.evaluate("spinLast"); p.click("#panel [data-act=spin]")
    check("the next spin goes somewhere else", p.evaluate("spinLast") != first)
    # Every country's words are checked; the map is drawn only for the real spins above and below, which keeps this quick.
    bad = p.evaluate("""(()=>{const draw=render,fly=flyToPoint,keep=store.set;render=()=>{};flyToPoint=()=>{};store.set=()=>true;const out=UNKEYS().filter(k=>k!=='566').filter(k=>{try{spinLand(k)}catch(e){return true} const t=document.querySelector('#panel').innerText; return /undefined|NaN|Infinity|null/.test(t)||!document.querySelector('.spin-card p').textContent});render=draw;flyToPoint=fly;store.set=keep;store.set(saved);render();return out})()""")
    check("all 194 other countries have a clean landing", not bad, bad)
    ages = p.evaluate("spinSurprise({...byKey.get('392'),key:'392'}).length")
    check("landings without a written story use the atlas's figures", ages == 2)
    p.evaluate("location.hash='spin/BOL'"); p.wait_for_timeout(150)
    check("a landing can be shared by address", "navy" in p.inner_text(".spin-card"))
    p.click("[data-act=spinOpen]")
    check("look around opens the country", p.evaluate("S.mode==='explore' && byKey.get(S.sel).c3==='BOL' && !document.querySelector('.route')"))

    p.evaluate("ACT.race()")
    check("the AI race opens with ten stickers' worth of places, a key and dated news", p.locator("#panel .find-row").count() == 10 and p.locator("#legend").is_visible() and "24 December 2026" in p.inner_text(".race-now"))
    p.click("[data-act=raceNext]")
    for i, x in enumerate(race["places"]):
        p.evaluate(f"ACT.raceOpen({{dataset:{{id:'{x['id']}'}}}})")
        hidden = x["r"] not in p.inner_text("#panel")
        p.locator("[data-act=racePick]").nth(i % 3).click()
        text = p.inner_text("#panel")
        check(f"AI race {x['id']}: guess first, then the reading", hidden and x["r"] in text and x["u"] in text and p.evaluate("document.querySelector('.find.on').getAttribute('display')!=='none'"))
    p.click("[data-act=raceAgain]")
    check("a place can be thought through again", p.locator("[data-act=racePick]").count() == 3)
    p.evaluate("location.hash='ai/hsinchu'"); p.wait_for_timeout(150)
    check("an AI place can be shared by address", "Hsinchu" in p.inner_text("#panel"))
    p.click("[data-act=race]"); p.click("[data-mode-go=explore]")
    check("leaving puts the ordinary globe back", p.evaluate("!S.color && document.querySelector('#legend').hidden && !findActive"))
    # A random spin above may or may not reach Anguilla, which has a story but is not one of the 194. Land there on purpose, so the total is always 195.
    p.evaluate("spinLand(byC3.get('AIA'))")
    kept = p.evaluate("[saved.found,saved.landed,saved.race]")
    p.reload(); p.wait_for_selector("#loading", state="hidden")
    check("finds, landings and answers are remembered", p.evaluate("[saved.found,saved.landed,saved.race]") == kept and [len(x) for x in kept] == [12, 195, 9], [len(x) for x in kept])
    check("damaged saves are refused", p.evaluate("""[{found:[1]},{landed:'x'},{race:{a:7}}].every(x=>{try{cleanExplorerData({...structuredClone(saved),...x});return false}catch(e){return true}})"""))
    check("no script errors", not errors, errors); ctx.close()

    ctx, p, errors = app(b, 390, 844, motion="no-preference", offline=True)
    p.click("#spinbtn"); p.wait_for_timeout(500)
    check("the globe really turns before it lands", p.evaluate("!!spinTimer") and "Where will it stop" in p.inner_text("#panel"))
    p.wait_for_selector(".spin-card", timeout=15000); p.wait_for_timeout(1500)
    check("it settles facing the landing", p.evaluate("(()=>{const r=projection.rotate();return km([-r[0],-r[1]],spinPoint(spinLast))<60 && !spinTimer && G.countrylabels.style('display')!=='none'})()"))
    landed = p.evaluate("spinLast"); box = p.locator("#map").bounding_box()
    y = box["y"] + box["height"] * .55
    p.mouse.move(100, y); p.mouse.down(); p.mouse.move(130, y); p.wait_for_timeout(600); p.mouse.up(); p.wait_for_timeout(100)
    check("a slow drag only turns it", p.evaluate("!spinTimer && S.mode==='spin'"))
    # Sent inside the page so that a slow test machine does not turn a flick into a drag.
    p.evaluate(f"""(()=>{{const e=(t,x)=>document.querySelector('#map').dispatchEvent(new PointerEvent(t,{{bubbles:true,isPrimary:true,pointerId:9,clientX:x,clientY:{y}}}));e('pointerdown',100);e('pointerup',300)}})()"""); p.wait_for_timeout(200)
    check("a flick spins it again", p.evaluate("!!spinTimer"))
    p.evaluate("setMode('explore')"); p.wait_for_timeout(3600)
    check("leaving mid-spin stops it", p.evaluate("!spinTimer && S.mode==='explore' && spinLast") == landed)
    check("no script errors while spinning", not errors, errors); ctx.close()

    for width, height, dark in ((360, 640, False), (390, 844, True), (820, 1100, False)):
        ctx, p, errors = app(b, width, height, dark=dark)
        fit = []
        for js in ("setMode('explore')", "ACT.findOpen({dataset:{id:'octopus'}})", "ACT.findAll()", "ACT.spin()", "ACT.race()", "ACT.raceOpen({dataset:{id:'sprucepine'}})"):
            p.evaluate(js); p.wait_for_timeout(60)
            fit.append(p.evaluate("""document.documentElement.scrollWidth<=innerWidth && panel.scrollWidth<=panel.clientWidth+1 &&
              [...panel.querySelectorAll('.globe-row button,.find-row,.finds-page .opts button,.finds-page .btn')].every(e=>{const r=e.getBoundingClientRect();return r.height>=40&&r.left>=0&&r.right<=innerWidth+1})"""))
        check(f"{width}×{height}{' dark' if dark else ''}: everything fits and can be tapped", all(fit) and not errors, fit + errors)
        spin = p.evaluate("setMode('explore'),(()=>{const a=document.querySelector('#spinbtn').getBoundingClientRect(),z=document.querySelector('.zoom').getBoundingClientRect();return a.right<z.left||a.bottom<z.top||a.top>z.bottom})()")
        check(f"{width}×{height}: spin button clear of the zoom buttons", spin); ctx.close()
    b.close()

failed = [n for n, ok in results if not ok]
print(f"{len(results) - len(failed)}/{len(results)} passed")
raise SystemExit(1 if failed else 0)
