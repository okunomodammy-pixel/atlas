"""Today's question, and The Phone in Your Hand: content, answers, notes, changed minds, map, phone layout, saves."""
import json
import os

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "harness.py")).read())
results = []


def check(name, ok, detail=""):
    results.append((name, bool(ok)))
    print(("PASS " if ok else "FAIL ") + name + ("  " + str(detail) if detail else ""), flush=True)


def app(browser, width=1280, height=800, hash="", day=0, offline=False):
    ctx = browser.new_context(viewport={"width": width, "height": height}, reduced_motion="reduce", offline=offline)
    p = ctx.new_page(); errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.add_init_script("if (!localStorage.getItem('mma.v1')) localStorage.setItem('mma.v1', '{\"welcomed\":1}');")
    p.route("**/*", route)
    p.goto(("file://" + STANDALONE if offline else "http://127.0.0.1:8765/_t.html") + hash)
    p.wait_for_selector("#loading", state="hidden"); p.evaluate("closeOverlay()")
    if p.is_visible("#map-return"): p.click("#map-return")
    return ctx, p, errors


load = lambda n: json.load(open(os.path.join(A, "src", "data", n)))
today, phone, facts = load("today.json"), load("phone.json"), load("facts.json")
qs, codes = today["questions"], {v["c3"] for v in facts.values()}
check("fourteen questions with unique IDs, sources, a second thought and something to discuss",
      len(qs) == 14 and len({q["id"] for q in qs}) == 14 and all(q["src"] and q["twist"] and q["talk"] and q["reveal"] and len(q["opts"]) == 3 for q in qs))
check("every lens is used", {q["lens"] for q in qs} == set(today["lenses"]))
check("judgement questions test each view; the others name a supported answer",
      all(len(q["views"]) == 3 if q["a"] is None else 0 <= q["a"] < 3 for q in qs) and sum(q["a"] is None for q in qs) >= 2)
check("every country on a question map exists", all(c in codes for q in qs for c in q["map"]["a"] + q["map"]["b"]))
stops = phone["stops"]; tasks = [t for s in stops for t in s["tasks"]]
check("the phone journey has five sourced stops and fifteen hinted tasks",
      len(stops) == 5 and len({t["id"] for t in tasks}) == 15 and all(t["hint"] and t["explanation"] for t in tasks)
      and all(k in phone["sources"] for s in stops for k in s["sources"]))
check("answers point at real options", all(all(0 <= i < len(t["options"]) for i in (t["answer"] if isinstance(t["answer"], list) else [t["answer"]])) for t in tasks if t["type"] != "location"))

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx, p, errors = app(b)
    check("the question is the first thing on the home screen", p.evaluate("document.querySelector('#panel').firstElementChild.classList.contains('today-card')"))
    check("the same date gives everyone the same question", p.evaluate("""(()=>{const real=DAY; const seen=[]; for(let i=0;i<14;i++){const q=D.today.questions[(((real()+i-D.today.start)%14)+14)%14];seen.push(q.id)} return new Set(seen).size===14 && todayQuestion().id===seen[0]})()"""))
    p.click("#panel [data-act=today]")
    check("the answer and map key stay hidden before a guess", p.locator("[data-act=todayPick]").count() == 3 and p.locator("#today-verdict").count() == 0 and p.evaluate("document.querySelector('#legend').hidden"))
    p.locator("[data-act=todayPick]").first.click()
    check("a guess opens the evidence, sources and map key", p.locator("#today-verdict").count() == 1 and p.locator("#panel .journey-sources a").count() >= 1 and p.evaluate("!document.querySelector('#legend').hidden"))
    note = "Because </textarea><script>window.injected=1</script>"
    p.fill("#today-note", note)
    qid = p.evaluate("todayQuestion().id")
    p.reload(); p.wait_for_selector("#loading", state="hidden")
    check("a shared question address reopens the answer with its note, safely", p.input_value("#today-note") == note and not p.evaluate("window.injected"), p.evaluate("location.hash"))
    p.click("[data-act=todayAgain]"); p.locator("[data-act=todayPick]").nth(1).click()
    check("a second try on the same day is not reported as a change of mind", not p.evaluate(f"saved.today['{qid}'].p"))
    p.evaluate(f"saved.today['{qid}'].d -= 14; store.set(saved); setMode('explore')")
    p.click("#map-return")
    check("a fortnight later the question is fresh again", "Make a guess" in p.inner_text(".today-card"))
    p.click("#panel [data-act=today]")
    check("the page says it was answered before", "You answered this on" in p.inner_text("#panel"))
    p.locator("[data-act=todayPick]").nth(2).click()
    check("a changed answer is shown beside the old one, and the note is kept", "changed your mind" in p.inner_text("#today-verdict") and p.input_value("#today-note") == note)
    p.click("[data-act=todayPast]")
    check("the list keeps past thinking", "1 of 14" in p.inner_text("#panel") and "changed your mind on 1" in p.inner_text("#panel") and p.locator(".today-row").count() == 14)
    for q in qs:
        p.evaluate(f"ACT.todayOpen({{dataset:{{q:'{q['id']}'}}}})")
        if p.locator("[data-act=todayPick]").count(): p.locator("[data-act=todayPick]").first.click()
        shown = p.inner_text("#panel"); p.click("[data-act=todayGo]")
        check(f"{q['id']}: opens its evidence and its next step", q["reveal"][:40] in shown and p.evaluate("S.mode!=='today' && document.querySelector('#panel').innerText.length>200"))
    p.evaluate("setMode('explore')")
    check("leaving a question clears its map", p.evaluate("!S.color && !document.querySelector('.route') && document.querySelector('#legend').hidden"))
    check("saved answers pass the explorer checks and damaged ones do not", p.evaluate("""(()=>{cleanExplorerData(structuredClone(saved)); const bad=structuredClone(saved); Object.values(bad.today)[0].g='x'; try{cleanExplorerData(bad);return false}catch(e){return true}})()"""))
    p.evaluate("location.hash='today'"); p.wait_for_timeout(200)
    check("a short #today address works", p.evaluate("S.mode==='today'"))
    p.evaluate("location.hash='today/not-a-question'"); p.wait_for_timeout(200)
    check("an unknown question address falls back to today", p.evaluate("todayQuestion().q === document.querySelector('#panel h2').textContent"))
    check("no script errors", not errors, errors); ctx.close()

    ctx, p, errors = app(b, offline=True)
    p.click("[data-act=jopen]")
    check("the phone journey opens from home with five map markers", p.locator(".journey-marker").count() == 5 and "battery" in p.inner_text("#panel h2"))
    check("the Nigeria journey keeps its own record", p.evaluate("!Object.keys(journeyRecord(D.journeys).visited).length && Object.keys(journeyRecord().visited).length===1"))
    for i, stop in enumerate(stops):
        if i: p.evaluate(f"visitJourneyStop({i})")
        p.click("[data-act=jchallenge]")
        for t in stop["tasks"]:
            if t["type"] == "location": p.click(f'[data-janswer="{stop["id"]}"]')
            elif isinstance(t["answer"], list):
                for a in t["answer"]: p.click(f'[data-jtoggle="{a}"]')
                p.click("[data-act=jcheck]")
            else: p.click(f'[data-janswer="{t["answer"]}"]')
            ok = p.evaluate("journeyRecord().cursor.answer.ok")
            if t is not stop["tasks"][-1]: p.click("[data-act=jnextquestion]")
            check(f"{t['id']} accepts its answer", ok)
    p.click("[data-act=jnextquestion]")
    for i in range(5):
        p.click(f'[data-janswer="{p.evaluate("currentJourneyTask().stop.id")}"]')
        if i == 4: check("the final reconstruction counts five places", "5 of 5" in p.inner_text("#panel"))
        p.click("[data-act=jnextquestion]")
    p.evaluate("setMode('journeys');ACT.jjournal()")
    check("finishing earns this journey's own stamp", "THE PHONE IN YOUR HAND" in p.inner_text(".journal-stamp"))
    p.evaluate("for (const t of journeyTasks()) saved.srs[journeyTaskKey(t)].d = DAY(); store.set(saved); setMode('journeys'); ACT.jpick({dataset:{j:'nigeria-again'}}); setMode('explore')")
    p.click("#map-return")
    check("due reviews appear even when the other journey is open", p.locator("[data-act=jreview]").count() == 1 and "The Phone in Your Hand" in p.inner_text("#panel"))
    p.click("[data-act=jreview]")
    check("review opens the right journey", p.evaluate("journeyData().id==='phone-in-hand' && !!currentJourneyTask()"))
    p.evaluate("location.hash='journey/nigeria-again/lagos'"); p.wait_for_timeout(200)
    check("a Nigeria address switches journeys and restores its map", p.evaluate("journeyData().id==='nigeria-again' && S.sel==='566'"))
    p.evaluate("location.hash='journey/phone-in-hand/dublin'"); p.wait_for_timeout(200)
    check("a phone address opens its stop", "electricity bill" in p.inner_text("#panel h2"))
    p.click("[data-act=jcountry]")
    check("a stop leads to its country and removes the journey map", "Ireland" in p.inner_text("#panel") and p.locator(".journey-marker").count() == 0)
    check("no offline script errors", not errors, errors); ctx.close()

    for width, height in [(360, 640), (390, 844)]:
        ctx, p, errors = app(b, width, height)
        p.click("[data-act=today]"); p.locator("[data-act=todayPick]").first.click()
        clear = "(s,t)=>{const a=document.querySelector(s).getBoundingClientRect(),b=document.querySelector(t).getBoundingClientRect();return !a.width||a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom}"
        check(f"{width}: map key stays clear of the zoom buttons", p.evaluate(f"({clear})('#legend','.zoom')"))
        check(f"{width}: no sideways scrolling", p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        p.evaluate("ACT.jopen({dataset:{j:'phone-in-hand'}})"); 
        check(f"{width}: the first pin stays above the reading panel", p.evaluate("document.querySelector('.journey-marker.active .disc').getBoundingClientRect().bottom <= document.querySelector('#side').getBoundingClientRect().top"))
        for proj in ["globe", "flat"]:
            p.evaluate(f"setProjection('{'globe' if proj == 'globe' else 'equal'}')")
            p.evaluate("journeyRecord().cursor.view='stop'; showJourneyCursor()"); p.click("[data-act=jchallenge]"); p.wait_for_timeout(300)
            p.screenshot(path=os.path.join(OUT, f"phone-task-{width}-{proj}.png"))
            check(f"{width}: answer pins are apart, tappable and clear of controls ({p.evaluate('S.proj')})", p.evaluate("""(()=>{const r=[...document.querySelectorAll('.journey-marker .disc')].map(e=>e.getBoundingClientRect());
                const block=['.search','#layersbtn','.zoom','#side'].map(s=>document.querySelector(s).getBoundingClientRect());
                return r.length===5 && r.every((a,i)=>a.width>0 && a.left>=0 && a.right<=innerWidth && r.slice(i+1).every(b=>Math.hypot(a.x-b.x,a.y-b.y)>=30) && block.every(b=>a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom))})()"""))
        check(f"{width}: no phone script errors", not errors, errors); ctx.close()
    b.close()
bad = [n for n, ok in results if not ok]
print(f"{len(results)-len(bad)}/{len(results)} passed")
sys.exit(bool(bad))
