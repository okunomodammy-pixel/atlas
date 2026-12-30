"""Threads: the content rules, all four followed with real taps, leaving and coming back, and every way in."""
import json
import os

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "harness.py")).read())
results = []


def check(name, ok, detail=""):
    results.append((name, bool(ok)))
    print(("PASS " if ok else "FAIL ") + name + ("  " + str(detail) if detail else ""), flush=True)


def app(browser, width=390, height=844, hash="", dark=False, motion="reduce", url="http://127.0.0.1:8765/_t.html", extra=None):
    ctx = browser.new_context(viewport={"width": width, "height": height}, reduced_motion=motion, color_scheme="dark" if dark else "light", has_touch=width < 900, service_workers="block")
    p = ctx.new_page(); errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.add_init_script("if (!localStorage.getItem('mma.v1')) localStorage.setItem('mma.v1', '{\"welcomed\":1}'); navigator.share = undefined;")
    p.route("**/*", route)
    if extra: p.route("**/history.json", extra)
    p.goto(url + hash); p.wait_for_selector("#loading", state="hidden"); p.evaluate("closeOverlay()")
    return ctx, p, errors


T = json.load(open(os.path.join(A, "src", "data", "threads.json")))["threads"]
check("four threads, each with a question, an explanation and something to argue about", len(T) == 4 and all(t["q"].endswith("?") and t["think"].endswith("?") and t["help"] and 4 <= len(t["stops"]) <= 5 for t in T))
check("every link says why it follows and how it differs", all(s.get("next") and s.get("diff") for t in T for s in t["stops"][:-1]))
check("every thread crosses at least two centuries or kinds of story", all(len({s["ref"].split("/")[0] for s in t["stops"]}) > 1 for t in T))

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx, p, errors = app(b)
    refs = p.evaluate("threadList().flatMap(t=>t.stops.map(s=>{const o=threadStop(s);return [s.ref,!!(o.n&&o.t&&FIND_ART[o.art]&&o.src.length&&o.short)]}))")
    check("every stop finds its story, drawing and sources", all(ok for _, ok in refs), [r for r, ok in refs if not ok])
    p.click("#map-return")
    home = p.locator("#panel .thread-card"); check("one invitation on the home screen", home.count() == 1 and "sealed sachet" in home.inner_text())
    home.tap(); check("it opens on the question", p.locator("#panel h2").inner_text().endswith("?") and p.locator(".pack-stage .pack").count() == 1)
    for t in T:   # with real taps, from the first page to the last
        p.evaluate(f"threadIntro(threadBy('{t['id']}'))"); p.locator("#panel .btn.primary").tap(); ok = []
        for i, s in enumerate(t["stops"]):
            text, st = p.inner_text("#panel"), p.evaluate("({hash:location.hash,active:document.querySelectorAll('.find.on').length,shown:[...document.querySelectorAll('.find.on')].every(e=>e.getAttribute('display')!=='none'),old:document.querySelectorAll('.hpoly').length,line:document.querySelectorAll('.thread-string').length,top:panel.scrollTop,c:!!threadStop(threadView.t.stops[threadView.i]).c})")
            year = s["ref"].startswith("time/")
            ok.append(s["say"] in text and s.get("next", "") in text and s.get("diff", "") in text and st["hash"] == f"#thread/{t['id']}/{i + 1}" and st["active"] == (1 if st["c"] else 0) and st["shown"] and (st["old"] > 100) == year and p.locator("#banner").is_visible() == year and (st["line"] > 0) == (i > 0) and st["top"] == 0)
            p.locator("#panel .btn.primary").tap()
        check(f"{t['id']}: every stop has its words, place, line and the right borders", all(ok), ok)
        end = p.inner_text("#panel"); check(f"{t['id']}: ends with an explanation and a question", t["help"] in end and t["think"] in end and p.evaluate(f"saved.threads['{t['id']}'].done"))
        for n, ref in t["go"]:
            p.evaluate(f"threadEnd(threadBy('{t['id']}'))"); p.locator("#panel .today-row", has_text=n).tap()
            ok.append(p.evaluate("S.mode") != "thread" and len(p.inner_text("#panel")) > 150)
        check(f"{t['id']}: both doors at the end open", all(ok))
    p.evaluate("threadEnd(threadBy('taken'))"); p.locator("[data-act=threadShare]").tap(); p.wait_for_timeout(100)
    check("sending the question gives a copy or the address", p.locator("#toast").is_visible())
    ctx.close()

    # leaving a thread and coming back
    ctx, p, _ = app(b, hash="#thread/ground/3"); errors += _
    check("a shared address opens that stop", "Kolwezi" in p.inner_text(".pack-card"))
    p.locator("[data-act=threadStory]").tap()
    check("the full story opens, with a way back", p.evaluate("S.mode") == "journeys" and "Back to your thread" in p.inner_text(".thread-foot"))
    p.locator(".thread-foot .thread-card").tap(); check("and the way back works", p.evaluate("location.hash") == "#thread/ground/3" and p.evaluate("!G.journey.selectAll('g').size()"))
    p.locator(".thread-beads button").nth(1).tap(); check("beads go backwards", "Baghdad" in p.inner_text(".pack-card") and p.evaluate("document.querySelectorAll('.hpoly').length>100"))
    p.evaluate("onCountryClick('710')"); check("tapping a country keeps the thread open behind a small card", p.evaluate("S.mode") == "thread" and "South Africa" in p.inner_text("#peek"))
    p.evaluate("openProfile('710')"); check("its full page opens", "South Africa" in p.inner_text("#panel h2")); p.locator("[data-act=popview]").first.tap()
    check("and going back restores the stop, its line and its borders", "Baghdad" in p.inner_text(".pack-card") and p.evaluate("document.querySelectorAll('.hpoly').length>100&&document.querySelectorAll('.thread-string').length>0"))
    p.evaluate("selectCountry('710')"); check("leaving altogether clears the old borders and the line", p.evaluate("S.mode==='explore'&&!document.querySelectorAll('.hpoly').length&&!document.querySelectorAll('.route').length") and not p.locator("#banner").is_visible())
    p.locator("#panel .back", has_text="your thread").tap(); check("the back link returns to the same stop", p.evaluate("location.hash") == "#thread/ground/2")
    p.reload(); p.wait_for_selector("#loading", state="hidden"); p.evaluate("setMode('explore')")
    p.tap("#map-return")
    check("after closing the atlas, the home screen kept the place", "waiting · stop 2 of 5" in p.inner_text("#panel .thread-card"))
    p.go_back(); check("the browser’s back button works", p.evaluate("location.hash") == "#thread/ground/2" and "Baghdad" in p.inner_text(".pack-card"))
    p.evaluate("location.hash='thread/banana'"); p.wait_for_timeout(150); check("a broken address lists all threads", p.locator("#panel .thread-card").count() == 4)

    # ways in
    seen = []
    for t in T:
        for s in t["stops"]:
            p.evaluate(f"threadGo('{s['ref']}')")
            if s["ref"].startswith("today/"):
                seen.append(p.locator(".thread-foot").count() == 0); p.locator("[data-act=todayPick]").first.tap()
            seen.append(p.locator(".thread-foot .thread-card").count() == 1)
    check("every story on a thread offers it once, and questions only after a guess", all(seen), seen)
    p.evaluate("selectCountry('180')"); check("a country page offers the thread that passes through", "A thread runs through here" in p.inner_text("#panel") or "Back to your thread" in p.inner_text("#panel"))
    p.evaluate("selectCountry('352')"); check("a country with no thread stays quiet", p.locator(".thread-foot").count() == 0)
    p.evaluate("findShow(findData().wonders.find(w=>w.id==='penguin'))"); check("so does a story with no thread", p.locator(".thread-foot").count() == 0)
    check("damaged saves are refused", p.evaluate("[{threads:[1]},{threads:{a:{i:'1',done:false}}},{threadNow:4}].every(x=>{try{cleanExplorerData({...structuredClone(saved),...x});return false}catch(e){return true}})"))
    check("no script errors", not errors, errors); ctx.close()

    # with animation on, as most people will see it; and quick taps must not leave the wrong borders behind
    ctx, p, errors = app(b, motion="no-preference", hash="#thread/taken/1")
    for _ in range(3): p.locator("#panel .btn.primary").tap()
    p.wait_for_timeout(1600)
    st = p.evaluate("({h:location.hash,old:document.querySelectorAll('.hpoly').length,c:projection.rotate()})")
    check("three quick taps land in Brazil, with today’s borders", st["h"] == "#thread/taken/4" and st["old"] == 0 and abs(st["c"][0] - 38.5) < 3, st)
    check("no script errors with animation", not errors, errors); ctx.close()

    # the published page without the old maps
    import shutil
    shutil.copytree(os.path.join(A, "out", "site"), os.path.join(A, "out", "dist", "_site"), dirs_exist_ok=True)
    ctx, p, errors = app(b, url="http://127.0.0.1:8765/_site/index.html", hash="#thread/taken/1", extra=lambda r: r.abort())
    p.wait_for_function("document.querySelector('#banner').textContent.includes('need a connection')")
    check("with no connection the thread still reads, and says what is missing", "Benin City" in p.inner_text(".pack-card")); ctx.close()

    for width, height, dark in ((360, 640, False), (390, 844, True), (820, 1100, False), (1280, 800, False)):
        ctx, p, errors = app(b, width, height, dark=dark)
        fit = p.evaluate("""()=>{const bad=[], look=(name,go)=>{go();
          if(!(document.documentElement.scrollWidth<=innerWidth&&panel.scrollWidth<=panel.clientWidth+1&&[...panel.querySelectorAll('.thread-beads button,.thread-card,.thread-page .btn,.thread-page .lnk,.thread-page .back')].every(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.left>=0&&r.right<=innerWidth})))bad.push(name)};
          look('home',MODES.explore);look('all',threadAll);
          for(const t of threadList()){look(t.id+' start',()=>threadIntro(t));for(let i=0;i<=t.stops.length;i++)look(t.id+' '+(i+1),()=>threadShow(t,i));}
          return bad}""")
        check(f"{width}×{height}{' dark' if dark else ''}: everything fits and is big enough to tap", not fit and not errors, fit + errors); ctx.close()
    b.close()

failed = [n for n, ok in results if not ok]
print(f"{len(results) - len(failed)}/{len(results)} passed")
raise SystemExit(1 if failed else 0)
