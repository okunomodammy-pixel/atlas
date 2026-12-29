"""Travel in time: the slider, the two finished years, the map corrections, saves, addresses, loading and phone layout."""
import json
import os

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "harness.py")).read())
results = []


def check(name, ok, detail=""):
    results.append((name, bool(ok)))
    print(("PASS " if ok else "FAIL ") + name + ("  " + str(detail) if detail else ""), flush=True)


def app(browser, width=1280, height=800, hash="", url="http://127.0.0.1:8765/_t.html", dark=False, extra=None):
    ctx = browser.new_context(viewport={"width": width, "height": height}, reduced_motion="reduce", color_scheme="dark" if dark else "light", service_workers="block")
    p = ctx.new_page(); errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.add_init_script("if (!localStorage.getItem('mma.v1') && !localStorage.getItem('mma.explorers.v1')) localStorage.setItem('mma.v1', '{\"welcomed\":1}');")
    p.route("**/*", route)
    if extra: p.route("**/history.json", extra)
    p.goto(url + hash); p.wait_for_selector("#loading", state="hidden"); p.evaluate("closeOverlay()")
    return ctx, p, errors


load = lambda n: json.load(open(os.path.join(A, "src", "data", n)))
T, hist = load("time.json"), load("hist.json")
source = lambda y: {g["properties"].get("NAME") for g in next(iter(hist[y]["objects"].values()))["geometries"]}
years = [s[0] for s in T["stops"]]
check("every stop has a map, in order, and ends today", years[-1] == "now" and years[:-1] == sorted(hist, key=int))
places = [(y, x) for y, v in T["years"].items() for x in v["places"]]
check("every old story gives the background before it begins, and is long enough to stand alone",
      all(len(x["x"].split()) >= 25 and len(" ".join((x["x"], x["here"], x["power"], x["left"])).split()) >= 115 for _, x in places))
check("1500, 1945 and 1960 each have eight places with three parts and sources", set(T["years"]) == {"1500", "1945", "1960"} and len(places) == 24
      and all(x[k] for _, x in places for k in ("n", "t", "here", "power", "left", "src")) and all(s[1].startswith("https://") for _, x in places for s in x["src"]))
check("every question answers every choice", all(len(v["q"]["o"]) == len(v["q"]["r"]) == 4 for v in T["years"].values()))
check("every corrected name exists in the source map", all(n in source(y) for y in T["names"] for n in T["names"][y]), [n for y in T["names"] for n in T["names"][y] if n not in source(y)])
groups = [set(T["africa"][g]) for g in "nbl"]
check("1960 has seventeen new countries and no country in two groups", len(groups[0]) == 17 and not (groups[0] & groups[1] or groups[0] & groups[2] or groups[1] & groups[2]))
check("every African name used is on the source map", set().union(*groups) <= source("1960"), set().union(*groups) - source("1960"))

un = [set(T["un"][g]) for g in "mco"]
check("every place on the 1945 map is in exactly one UN group", set().union(*un) == source("1945") - {None} and sum(map(len, un)) == len(set().union(*un)), set().union(*un) ^ (source("1945") - {None}))
# 51 founders: Ukraine and Belarus are drawn inside the Soviet Union; Pakistan, Bangladesh, Xinjiang and Manchuria are drawn apart from India and China.
check("the 1945 map shows all 51 founders of the UN", len(un[0] - {"Pakistan", "Bangladesh", "Xinjiang", "Manchuria"}) + 2 == 51, len(un[0]))

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx, p, errors = app(b)
    slide = lambda y: (p.evaluate(f"(()=>{{const s=document.querySelector('#timeslider');s.value={years.index(y)};s.dispatchEvent(new Event('input',{{bubbles:true}}));s.dispatchEvent(new Event('change',{{bubbles:true}}))}})()"))
    check("the slider stays out of the way until asked for", not p.locator("#timebar").is_visible())
    p.click("#map-return")
    p.click(".globe-row [data-act=time]")
    check("travel in time opens on 1500, still on the globe", p.locator("#timebar").is_visible() and p.inner_text("#timeyear") == "1500" and p.evaluate("S.proj==='globe' && document.querySelectorAll('.hpoly').length>100"))
    check("every drawing exists", p.evaluate("Object.values(D.time.years).every(y=>y.places.every(x=>FIND_ART[x.art]))"))
    african = p.evaluate("""(()=>{const all=new Set(['n','b','l'].flatMap(g=>Object.keys(D.time.africa[g])));
      return histFeatures('1960').filter(f=>f.properties.NAME&&!all.has(f.properties.NAME)).filter(f=>{const c=d3.geoCentroid(f);return [...featByKey.values()].some(m=>byKey.get(m.key)?.reg==='Africa'&&byKey.get(m.key).un&&d3.geoContains(m,c))}).map(f=>f.properties.NAME)})()""")
    check("no African country is left without a status in 1960", not african, african)
    flood = p.evaluate("""(()=>{const views=[];for(let a=-180;a<180;a+=40)for(let b=-60;b<=60;b+=30)views.push(d3.geoPath(d3.geoOrthographic().rotate([a+.3,b+.7]).scale(200).clipAngle(90).precision(.3)));
      return Object.keys(D.hist).flatMap(y=>histFeatures(y).filter(f=>{const most=d3.geoArea(f)*40000*1.3+400;return views.some(v=>v.area(f)>most)}).map(f=>y+' '+f.properties.NAME))})()""")
    check("no old border floods the globe from any side", not flood, flood)
    seen = {}
    for y in years:
        slide(y); seen[y] = p.evaluate("document.querySelectorAll('.hpoly').length")
        ok = p.evaluate("location.hash") == "#time/" + y and p.evaluate("document.activeElement.id") == "timeslider" and len(p.inner_text("#panel")) > 150
        check(f"{y}: the map, the page and the address change together", ok and (seen[y] == 0 if y == "now" else seen[y] > 100), seen[y])
    check("today puts the ordinary labels back", p.evaluate("G.countrylabels.attr('display')===null"))
    p.focus("#timeslider"); p.keyboard.press("ArrowLeft")
    check("arrow keys travel too", p.inner_text("#timeyear") == "1994")
    for y, x in places:
        p.evaluate(f"ACT.timeOpen({{dataset:{{y:'{y}',id:'{x['id']}'}}}})")
        t = p.inner_text("#panel")
        check(f"{y} {x['id']}: story, sticker and address", all(x[k] in t for k in ("t", "here", "power", "left")) and p.evaluate("document.querySelector('.find.on').getAttribute('display')!=='none'") and p.evaluate("location.hash") == f"#time/{y}/{x['id']}")
    slide("1960")
    check("visited places are marked", p.inner_text("#panel").count("visited") == 8)
    check("1960 uses the names of 1960", p.evaluate("(()=>{const t=[...document.querySelectorAll('.hpoly title')].map(e=>e.textContent);return t.includes('Upper Volta')&&t.includes('Southern Rhodesia')&&!t.includes('Zaire')&&!t.includes('Zimbabwe')})()"))
    tap = lambda name: p.evaluate(f"(()=>{{const e=[...document.querySelectorAll('.hpoly')].find(e=>e.querySelector('title').textContent==='{name}');e.dispatchEvent(new MouseEvent('click',{{bubbles:true,clientX:400,clientY:400}}));return document.querySelector('#peek').innerText}})()")
    check("tapping Nigeria gives its date", "1 October" in tap("Nigeria"))
    check("tapping a colony names the ruler and the year it ended", "Portugal" in tap("Angola") and "1975" in tap("Angola"))
    slide("1945")
    check("1945 uses the names of 1945 and explains its colours", p.evaluate("(()=>{const t=[...document.querySelectorAll('.hpoly title')].map(e=>e.textContent);return t.includes('Belgian Congo')&&t.includes('Palestine')&&!t.includes('Zaire')&&!t.includes('Bangladesh')&&!t.some(x=>/Lybia|\\(UK|\\(USA/.test(x))})()") and p.locator(".time-key li").count() == 3)
    check("1945: a founder, a colony and a country left outside", "signed the UN Charter" in tap("Ethiopia") and "Ruled by Britain. Independent in 1960" in tap("Nigeria") and "2002" in tap("Switzerland"))
    slide("1500")
    check("broad labels are explained, not drawn as one state", "many separate peoples" in tap("Bantu peoples"))
    p.locator("[data-act=timePick]").nth(3).click()
    check("a guess gets an answer to that guess", T["years"]["1500"]["q"]["r"][3] in p.inner_text("#panel"))
    p.click("[data-act=timeAgain]"); check("and can be changed", p.locator("[data-act=timePick]").count() == 4)
    p.locator("[data-act=timePick]").nth(0).click()
    p.evaluate("location.hash='time/1960/rome'"); p.wait_for_timeout(200)
    check("a place can be shared by address", "obelisk" in p.inner_text("#panel h2") and p.inner_text("#timeyear") == "1960")
    p.evaluate("location.hash='time/banana'"); p.wait_for_timeout(200)
    check("a broken address still lands somewhere sensible", p.inner_text("#timeyear") == "1500")
    p.click("[data-mode-go=explore]")
    check("leaving clears the old borders and the slider", p.evaluate("document.querySelectorAll('.hpoly').length===0 && G.countrylabels.attr('display')===null") and not p.locator("#timebar").is_visible())
    p.evaluate("setMode('history')"); p.click("[data-act=era][data-y='1960']")
    check("the history lesson still works and shares the corrected names", p.evaluate("[...document.querySelectorAll('.hpoly title')].some(e=>e.textContent==='Upper Volta')") and "Year of Africa" in p.inner_text("#erainfo"))
    p.reload(); p.wait_for_selector("#loading", state="hidden")
    check("visits and answers are remembered", p.evaluate("saved.times.length===24 && saved.timeq['1500']===0"))
    check("damaged saves are refused", p.evaluate("[{times:[1]},{timeq:{a:9}}].every(x=>{try{cleanExplorerData({...structuredClone(saved),...x});return false}catch(e){return true}})"))
    check("no script errors", not errors, errors); ctx.close()

    # the published page: maps arrive on demand, and a failed download can be tried again
    import shutil
    shutil.copytree(os.path.join(A, "out", "site"), os.path.join(A, "out", "dist", "_site"), dirs_exist_ok=True)
    net = {"down": True, "n": 0}
    def history(r):
        net["n"] += 1
        r.abort() if net["down"] else r.continue_()
    ctx, p, errors = app(b, 390, 844, url="http://127.0.0.1:8765/_site/index.html", extra=history)
    check("the globe opens without fetching the old maps", net["n"] == 0 and not p.evaluate("!!D.hist"))
    p.evaluate("setMode('time')"); p.wait_for_function("document.querySelector('#timetitle').textContent.includes('haven’t loaded')")
    check("no connection: it says so, and the stories still open", p.locator(".find-row").count() == 8)
    net["down"] = False; p.evaluate("ACT.timeGo({dataset:{y:'1960'}})"); p.wait_for_selector(".hpoly", state="attached")
    check("back online: the maps load and the message goes", p.inner_text("#timetitle") == "The Year of Africa")
    p.evaluate("setMode('history')"); check("the lesson uses the same maps", p.evaluate("document.querySelectorAll('.hpoly').length>100"))
    check("no script errors on the published page", not errors, errors); ctx.close()

    for width, height, dark in ((360, 640, False), (390, 844, True), (820, 1100, False)):
        ctx, p, errors = app(b, width, height, dark=dark); fit = []
        for js in ("ACT.time()", "ACT.timeGo({dataset:{y:'1960'}})", "ACT.timeOpen({dataset:{y:'1960',id:'kinshasa'}})", "ACT.timeGo({dataset:{y:'1815'}})", "ACT.timeGo({dataset:{y:'now'}})"):
            p.evaluate(js); p.wait_for_timeout(60)
            fit.append(p.evaluate("""(()=>{const t=document.querySelector('#timebar').getBoundingClientRect(),z=document.querySelector('.zoom').getBoundingClientRect(),m=document.querySelector('#mapwrap').getBoundingClientRect(),s=document.querySelector('.search').getBoundingClientRect();
              return document.documentElement.scrollWidth<=innerWidth && panel.scrollWidth<=panel.clientWidth+1 && t.left>=0 && t.right<=m.right && t.bottom<=m.bottom && t.top>s.bottom+60 && (!z.width||t.right<=z.left) &&
              document.querySelector('#timeslider').getBoundingClientRect().height>=36 && document.querySelector('.timehead').scrollWidth<=document.querySelector('.timehead').clientWidth+1})()"""))
        check(f"{width}×{height}{' dark' if dark else ''}: slider and pages fit", all(fit) and not errors, fit + errors); ctx.close()
    b.close()

failed = [n for n, ok in results if not ok]
print(f"{len(results) - len(failed)}/{len(results)} passed")
raise SystemExit(1 if failed else 0)
