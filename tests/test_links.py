"""One index of stories: search, country pages, lessons and stories all lead to each other."""
import json
import os
import time

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "harness.py")).read())
results, began = [], time.time()


def check(name, ok, detail=""):
    results.append((name, bool(ok)))
    print(f"{time.time() - began:4.0f}s " + ("PASS " if ok else "FAIL ") + name + ("  " + str(detail) if detail else ""), flush=True)


def app(browser, width=390, height=844, hash="", dark=False, motion="reduce", url="http://127.0.0.1:8765/_t.html"):
    ctx = browser.new_context(viewport={"width": width, "height": height}, reduced_motion=motion, color_scheme="dark" if dark else "light", has_touch=width < 900, service_workers="block")
    p = ctx.new_page(); errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.add_init_script("if (!localStorage.getItem('mma.v1')) localStorage.setItem('mma.v1', '{\"welcomed\":1}'); navigator.share = undefined;")
    p.route("**/*", route)
    p.goto(url + hash); p.wait_for_selector("#loading", state="hidden"); p.evaluate("closeOverlay()")
    return ctx, p, errors


with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx, p, errors = app(b)
    n = p.evaluate("""()=>{const kinds=stories().reduce((m,s)=>(m[s.ref.split('/')[0]]=(m[s.ref.split('/')[0]]||0)+1,m),{});
      return {kinds,all:stories().length,same:new Set(stories().map(s=>s.ref)).size,
        want:findData().wonders.length+findData().race.places.length+findData().spins.length+Object.values(D.time.years).reduce((n,y)=>n+(y.places||[]).length,0)+journeyList().reduce((n,j)=>n+j.stops.length,0)+todayList().length+threadList().length+seaGates().length+1}}""")
    check("the index holds every story once", n["all"] == n["same"] == n["want"] and n["all"] > 90, n)
    check("each has a title, a drawing and something to search", p.evaluate("stories().every(s=>s.t&&FIND_ART[s.art]&&s.kind)"))
    check("lessons point only at stories that exist, and every lesson has some", p.evaluate("COURSE_IDS.every(id=>LESSON_STORIES[id]?.length>=2)&&Object.values(LESSON_STORIES).flat().every(storyBy)"))
    lost = p.evaluate("stories().filter(s=>s.c&&!storyCountry(s)).map(s=>s.ref)"); check("only two stories happen in the open sea", sorted(lost) == ["find/octopus", "time/1960/trieste"], lost)
    where = p.evaluate("Object.fromEntries(['find/jollof','find/suez','time/1500/venice','time/1500/mina','find/penguin','time/1500/calicut'].map(r=>[r,byKey.get(storyCountry(storyBy(r))).c3]))")
    check("stories are filed under the right country", where == {"find/jollof": "SEN", "find/suez": "EGY", "time/1500/venice": "ITA", "time/1500/mina": "GHA", "find/penguin": "ZAF", "time/1500/calicut": "IND"}, where)
    # every story opens from its address, and lands where it says
    ways = p.evaluate("stories().filter(s=>{storyGo(s.ref);return !(S.mode!=='explore'&&panel.innerText.length>100)}).map(s=>s.ref)"); check("every story opens", not ways, ways)

    for q, title in (("jollof", "Sorry, Nigeria"), ("nkrumah", "The meeting that planned"), ("nvidia", "The company that draws"), ("1945", "The day the trains stopped"), ("hormuz", "What if the Strait of Hormuz"), ("money", "Money and economies")):
        p.fill("#q", q); hit = p.locator("#results button", has_text=title); check(f"searching “{q}” finds “{title}…”", hit.count() == 1)
    p.fill("#q", "jollof"); p.locator("#results button").first.tap(); check("and tapping it opens the story", p.evaluate("location.hash") == "#find/jollof")
    for q, first in (("chad", "Chad"), ("lagos", "Lagos"), ("ghana", "Ghana"), ("iran", "Iran")):
        p.fill("#q", q); check(f"places still come first for “{q}”", p.locator("#results button span").first.inner_text() == first)
    p.evaluate("$('#results').hidden=true")

    p.evaluate("selectCountry('566')"); slot = p.locator(".stories-slot")
    kinds = p.evaluate("[...document.querySelectorAll('.stories-slot>.today-list small')].map(e=>e.textContent.split(' · ')[0])")
    check("Nigeria shows three stories of different kinds and folds the rest", len(kinds) == 3 == len(set(kinds)) and slot.locator("details .story-row").count() >= 10 and slot.count() == 1, kinds)
    slot.locator("summary").tap(); row = slot.locator("details .story-row").last; row.scroll_into_view_if_needed(); row.tap(); check("a folded story opens", p.evaluate("S.mode") != "explore")
    p.go_back(); p.wait_for_timeout(100); check("Back returns to the country", p.evaluate("location.hash") == "#c/NGA" and p.locator(".stories-slot").count() == 1)
    p.evaluate("selectCountry('818')"); check("Egypt gathers its story, its thread and its sea gate in one place", p.locator(".stories-slot .story-row").count() >= 2 and p.locator(".stories-slot .thread-foot").count() == 1 and p.locator(".stories-slot .sea-foot").count() == 1)
    p.evaluate("selectCountry('703')"); check("a country with no stories shows nothing extra", p.locator(".stories-slot").count() == 0 and "Stories from here" not in p.inner_text("#panel"))
    p.evaluate("storyGo('time/1945/cairo');openProfile('404')"); p.locator(".stories-slot .story-row").first.tap(); check("a story opens from a country page laid over another story", p.evaluate("VIEW.length") == 0 and p.evaluate("location.hash") in ("#find/giraffe", "#ai/nairobi"))

    p.evaluate("storyGo('time/1500/istanbul')"); chips = p.inner_text(".story-on"); check("a story leads to its country and its lesson", "Türkiye" in chips and "Lesson: History through maps" in chips, chips)
    p.locator(".story-on [data-mode-go]").tap(); check("the lesson opens, and leads back to its stories", p.evaluate("S.mode") == "history" and p.locator(".lesson-stories .story-row").count() == 3)
    p.evaluate("todayRetry='petrol';ACT.todayOpen({dataset:{q:'petrol'}})"); check("a question still comes before what follows from it", p.locator(".story-on").count() == 0)
    bad = p.evaluate("COURSE_IDS.filter(id=>{setMode(id);return document.querySelectorAll('.lesson-stories .story-row').length!==LESSON_STORIES[id].length})"); check("every lesson ends in stories", not bad, bad)
    p.evaluate("setMode('geo')"); p.locator("[data-act=choke]", has_text="Turkish").tap(); p.locator("#chokeinfo .btn").tap(); check("the chokepoints lesson lets you close one", p.evaluate("location.hash") == "#sea/turkish")
    p.evaluate("setMode('geo')"); p.locator("[data-act=choke]", has_text="Gibraltar").tap(); check("but only where there is a gate to close", p.locator("#chokeinfo .btn").count() == 0)
    check("no script errors", not errors, errors); ctx.close()

    for width, height, dark in ((320, 640, False), (390, 844, True), (1280, 800, False)):
        ctx, p, errors = app(b, width, height, dark=dark)
        bad = p.evaluate("""()=>{const bad=[],look=(n,go)=>{go();document.querySelectorAll('.stories-more').forEach(d=>d.open=true);
          if(!(panel.scrollWidth<=panel.clientWidth+1&&[...panel.querySelectorAll('.story-row,.story-on .chip,.stories-more summary')].every(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.left>=0&&r.right<=innerWidth+1})))bad.push(n)};
          ['566','818','840','156'].forEach(k=>look(k,()=>selectCountry(k)));['find/suez','ai/hsinchu','time/1960/newyork'].forEach(r=>look(r,()=>storyGo(r)));['geo','money','africa'].forEach(m=>look(m,()=>setMode(m)));return bad}""")
        check(f"{width}px{' dark' if dark else ''}: everything fits and is big enough to tap", not bad and not errors, (bad, errors)); ctx.close()

    ctx = b.new_context(offline=True, reduced_motion="reduce"); p = ctx.new_page(); errors = []; p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto("file://" + os.path.join(A, "out", "standalone", "Mental-Map-Atlas.html") + "#c/KEN"); p.wait_for_selector("#loading", state="hidden")
    check("it works from the single file with no connection", p.locator(".stories-slot .story-row").count() == 3 and not errors, errors); ctx.close(); b.close()

bad = [n for n, ok in results if not ok]
print(f"\n{len(results) - len(bad)}/{len(results)} passed")
raise SystemExit(1 if bad else 0)
