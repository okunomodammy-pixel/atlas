"""What if this route closed: the content rules, all five gates with real taps, the ships, and every way in."""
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


D = json.load(open(os.path.join(A, "src", "data", "sea.json"))); G = D["gates"]
check("five gates, each with a question about Lagos and something to argue about", len(G) == 5 and all(g["ask"].endswith("?") and g["think"].endswith("?") and len(g["o"]) == 3 and 0 <= g["a"] < 3 for g in G))
check("every gate stands on its own: what it is, what happens, a real case and what it explains", all(len(g["x"].split()) >= 35 and len(g["go"].split()) >= 30 and len(g["real"][1].split()) >= 40 and len(g["help"].split()) >= 15 and len(g["src"]) >= 3 for g in G))
check("Lagos has the same four things each time, from 0 to 2", all(list(g["lagos"]) == [t[0] for t in D["things"]] and all(d in (0, 1, 2) and t for d, t in g["lagos"].values()) for g in G))
check("every path exists, and none is left over", {x[0] for g in G for k in ("before", "after") for x in g[k]} | {x for g in G for x in g["old"]} == set(D["paths"]))
check("only the two dead ends say there is no way round", [g["id"] for g in G if g["road"] == "No way round"] == ["hormuz", "turkish"] and all((g["extra"] == "") == all(k == "land" for _, k in g["after"]) for g in G))

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx, p, errors = app(b)
    # a path that crosses open land would be a visible mistake; canals, straits and coarse coasts are allowed for
    land = p.evaluate("""()=>{const fs=[...featByKey.values()].map(f=>[f,d3.geoCentroid(f),d3.geoBounds(f)]);
      const dry=q=>fs.some(([f,,b])=>q[1]>=b[0][1]&&q[1]<=b[1][1]&&(b[0][0]>b[1][0]||q[0]>=b[0][0]&&q[0]<=b[1][0])&&d3.geoContains(f,q));
      return Object.entries(D.sea.paths).filter(([k])=>!/pipe|train/.test(k)).map(([k,c])=>{const at=seaLine(k),n=300;let run=0,worst=0,where=null;
        for(let i=0;i<=n;i++){const q=at(i/n);if(dry(q)){run++;if(run>worst){worst=run;where=q}}else run=0}
        return [k,Math.round(worst/n*d3.geoLength({type:'LineString',coordinates:c})*6371),where]})}""")
    check("ships stay in the water", all(km < 330 for _, km, _w in land), land)
    check("each closed route really avoids its gate", p.evaluate("seaGates().every(g=>g.after.filter(a=>a[1]!=='land').every(([id])=>{const at=seaLine(id);return d3.range(0,1.001,.002).every(t=>d3.geoDistance(at(t),g.c)*6371>150)})&&g.old.every(id=>{const at=seaLine(id);return d3.range(0,1.001,.001).some(t=>d3.geoDistance(at(t),g.c)*6371<90)}))"))
    longer = p.evaluate("seaGates().filter(g=>g.extra).map(g=>{const L=id=>d3.geoLength({type:'LineString',coordinates:D.sea.paths[id]})*6371,o=L(g.old[0]);return [g.id,g.after.filter(a=>a[1]==='sea').map(a=>Math.round(L(a[0])-o)),(g.extra.match(/[\\d,]{4,} km/g)||[]).map(x=>+x.replace(/\\D/g,'')),g.extra]})")
    ok = []
    for _, real, _k, text in longer:
        said = sorted(int(x.replace(",", "")) for x in __import__("re").findall(r"\d,\d{3}", text)); ok.append(len(said) == len(real) and all(abs(a - r) < 120 for a, r in zip(said, sorted(real))))
    check("the extra distance on the page matches the line on the globe", all(ok) and len(ok) == 3, longer)

    p.click("#map-return")
    card = p.locator("#panel .sea-card"); check("one invitation on the home screen", card.count() == 1 and "What if this route closed?" in card.inner_text())
    card.tap(); check("it opens on five gates", p.evaluate("location.hash") == "#sea" and p.locator("#panel .today-row").count() == 5 and p.evaluate("document.querySelectorAll('.find').length") == 5)
    p.locator("#panel .today-row").first.tap()
    for i, g in enumerate(G):   # with real taps, from the first gate to the last
        st = p.evaluate("({h:location.hash,ships:document.querySelectorAll('.seaship').length,gone:document.querySelectorAll('.sea-gone').length})"); text = p.inner_text("#panel")
        box = p.locator(".sea-close").bounding_box(); opened = g["x"] in text and st["h"] == "#sea/" + g["id"] and st["ships"] >= 3 and not st["gone"] and box["y"] + box["height"] < 844 - 60
        p.locator(".sea-close").tap()
        st = p.evaluate("({h:location.hash,gone:document.querySelectorAll('.sea-gone').length,still:document.querySelectorAll('.seaship.still').length,shown:document.querySelector('.find.on')?.getAttribute('display')})"); text = p.inner_text("#panel")
        closed = g["go"] in text and g["ask"] in text and g["why"] not in text and st["h"].endswith("/closed") and st["gone"] == len(g["old"]) and st["still"] == len(g.get("stuck", [])) and st["shown"] is None and p.locator("#banner").is_visible()
        wrong = (g["a"] + 1) % 3; p.locator("[data-act=seaGuess]").nth(wrong if i % 2 else g["a"]).tap(); text = p.inner_text("#panel")
        lagos = all(x in text for x in (g["why"], g["real"][1], g["help"], g["think"])) and p.locator(".sea-things li").count() == 4 and "our own reading" in text and ("You said" in text) == bool(i % 2)
        check(f"{g['id']}: open, closed and Lagos all work", opened and closed and lagos, (opened, closed, lagos, st, box))
        p.locator("#panel .btnrow .btn.primary").last.tap()
    check("after all five, a table compares them", p.evaluate("location.hash") == "#sea" and p.locator(".sea-table td").count() == 20 and p.evaluate("saved.sea.length") == 5)
    p.evaluate("seaShow(seaBy('suez'),'open')"); p.locator(".find.on").click(); check("tapping the gate on the globe shuts it", p.evaluate("location.hash") == "#sea/suez/closed")
    p.locator(".find.on").click(); check("and tapping again opens it", p.evaluate("location.hash") == "#sea/suez")
    p.locator(".find.on").focus(); p.keyboard.press("Enter"); check("the keyboard works too", p.evaluate("location.hash") == "#sea/suez/closed")
    p.go_back(); p.wait_for_timeout(100); check("the browser’s back button opens it again", p.evaluate("location.hash") == "#sea/suez" and p.locator(".sea-close").count() == 1)
    p.evaluate("seaShow(seaBy('suez'),'lagos')"); p.locator("[data-act=seaShare]").tap(); p.wait_for_timeout(100); check("sending the question gives a copy or the address", p.locator("#toast").is_visible())
    p.evaluate("openProfile('818')"); p.locator("[data-act=popview]").first.tap(); check("coming back from a country page returns to the gate", "What reaches Lagos" in p.inner_text("#panel") and p.locator(".sea-things li").count() == 4)
    p.evaluate("setMode('explore')"); check("leaving clears the ships, lines and banner", p.evaluate("!document.querySelectorAll('.seaship,.route').length&&!seaFrame") and not p.locator("#banner").is_visible())

    # ways in
    seen = []
    for ref, gate in D["links"].items():
        p.evaluate(f"threadGo('{ref}')")
        if ref.startswith("today/"): seen.append(p.locator(".sea-foot").count() == 0); p.locator("[data-act=todayPick]").first.tap()
        seen.append(p.locator(".sea-foot .sea-card").count() == 1 and p.locator(".sea-card").get_attribute("data-g") == gate)
    check("the stories next to a gate offer it once, and questions only after a guess", all(seen), seen)
    near = p.evaluate("seaGates().flatMap(g=>g.near.map(k=>{selectCountry(k);return [k,g.id,document.querySelectorAll('.sea-foot').length,!!featByKey.get(k)]}))"); check("so do the countries around it", all(n == 1 and f for _, _g, n, f in near), [x for x in near if x[2] != 1 or not x[3]])
    p.evaluate("selectCountry('710')"); check("a country with no gate stays quiet", p.locator(".sea-foot").count() == 0)
    p.evaluate("location.hash='sea/banana'"); p.wait_for_timeout(150); check("a broken address lists the gates", p.locator("#panel .today-row").count() == 5)
    check("damaged saves are refused", p.evaluate("[{sea:1},{sea:[1]}].every(x=>{try{cleanExplorerData({...structuredClone(saved),...x});return false}catch(e){return true}})"))
    check("no script errors", not errors, errors); ctx.close()

    # with animation on, as most people will see it
    ctx, p, errors = app(b, motion="no-preference", hash="#sea/suez")
    p.wait_for_timeout(1200); a = p.evaluate("seaShips.map(s=>s.c)"); p.wait_for_timeout(500); c = p.evaluate("seaShips.map(s=>s.c)")
    check("the ships move", a != c and len(a) == len(c)); p.locator(".sea-close").tap()
    kept = p.evaluate("seaShips.filter(s=>s.kind==='sea').length"); p.wait_for_timeout(1300)
    check("closing the canal sends them round the Cape", kept >= 3 and p.evaluate("location.hash") == "#sea/suez/closed" and p.evaluate("Math.abs(projection.rotate()[0]+58)<3"))
    p.evaluate("setMode('explore')"); p.wait_for_timeout(100); check("and the animation stops when you leave", p.evaluate("seaFrame") == 0 and not errors, errors); ctx.close()

    for width, height, dark in ((320, 640, False), (390, 844, True), (1280, 800, False)):
        ctx, p, errors = app(b, width, height, dark=dark); bad = []
        for h in ["#sea"] + [f"#sea/{g['id']}{s}" for g in G for s in ("", "/closed", "/lagos")] + ["#sea"]:
            p.evaluate(f"location.hash='{h}'"); p.wait_for_timeout(60)
            if not p.evaluate("panel.scrollWidth<=panel.clientWidth+1&&[...panel.querySelectorAll('button')].every(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.left>=0&&r.right<=innerWidth+1})"): bad.append(h)
        check(f"{width}px{' dark' if dark else ''}: nothing spills over and every button is big enough", not bad and not errors, (bad, errors)); ctx.close()

    # one file, no connection
    ctx = b.new_context(offline=True, reduced_motion="reduce"); p = ctx.new_page(); errors = []; p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto("file://" + os.path.join(A, "out", "standalone", "Mental-Map-Atlas.html") + "#sea/hormuz/lagos"); p.wait_for_selector("#loading", state="hidden")
    check("it works from the single file with no connection", "₦1,289" in p.inner_text("#panel") and p.locator(".seaship").count() > 0 and not errors, errors); ctx.close(); b.close()

bad = [n for n, ok in results if not ok]
print(f"\n{len(results) - len(bad)}/{len(results)} passed")
raise SystemExit(1 if bad else 0)
