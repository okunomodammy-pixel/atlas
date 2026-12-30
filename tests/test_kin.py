"""The family: every country has questions worth asking, true answers, and a globe that answers with them."""
from pathlib import Path
import re, sys
from playwright.sync_api import sync_playwright

results = []
def check(name, ok, detail=""):
    results.append(bool(ok)); print("PASS" if ok else "FAIL", name, "" if ok else detail, flush=True)

def app(b, w=390, h=844, dark=False, hash="", motion="reduce"):
    p = b.new_page(viewport={"width": w, "height": h}, color_scheme="dark" if dark else "light", reduced_motion=motion, offline=True)
    errors = []; p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(Path("out/standalone/Mental-Map-Atlas.html").resolve().as_uri() + hash); p.wait_for_selector("#loading", state="hidden"); p.evaluate("closeOverlay()")
    return p, errors

with sync_playwright() as pw:
    b = pw.chromium.launch(); p, errors = app(b)
    tips = p.evaluate("Object.fromEntries(kinAll().map(f=>[f.c3,kinOf(f.c3)]))")
    flat = [(c, t) for c, l in tips.items() for t in l]
    check("all 195 countries have at least two questions, and nearly all have four", len(tips) == 195 and min(map(len, tips.values())) >= 2 and sum(len(l) == 4 for l in tips.values()) >= 185, {c: len(l) for c, l in tips.items() if len(l) < 2})
    odd = [(c, t["who"]) for c, t in flat if re.search(r"undefined|NaN|Infinity|null|<|\bthe the\b", " ".join(str(t.get(x) or "") for x in ("q", "a", "x", "more", "line")))]
    check("no broken words or numbers", not odd, odd[:9])
    names = p.evaluate("Object.fromEntries(kinAll().map(f=>[f.c3,f.n]))")  # South Sudan's own name holds its neighbour's
    told = [(c, t["q"]) for c, t in flat if t["who"] in ("Sade", "Teni") and t["a"] in t["q"].replace(names[c], "")]
    check("a question never gives away its answer", not told, told[:5])
    check("every road leads to another real country", all(t.get("to") is None or (t["to"] in tips or p.evaluate("c=>byC3.has(c)", t["to"])) and t["to"] != c for c, t in flat))
    first = {l[0]["who"] for l in tips.values()}; check("a different relative speaks first in different places", len(first) == 4, first)
    gentle = p.evaluate("[...KIN_GENTLE]"); check("no jokes about leaving a country at war", all("bigger than this number" in t["line"] or "accent" in t["line"] or "lunch" in t["line"] or "conversation" in t["line"] for c, t in flat if c in gentle and t["who"] == "Teni"))
    check("doubtful trade figures are left out", "Kazakhstan" not in str(tips["GMB"]) and "Malta" not in str([t for t in tips["KNA"] if t["who"] == "Sade"]))
    size = {c: t for c, t in flat if t["who"] == "Bayo"}
    check("Uncle Bayo's sums are right even when he is not", size["SDN"]["a"] == "About 2, Uncle" and size["GMB"]["a"].startswith("About 86") and "Nigerias inside" in size["BRA"]["q"])
    grow = p.evaluate("(()=>{const f=byKey.get(byC3.get('SDN'));return f.w.p2050/f.w.p2026})()"); check("Mei's desks come from the UN projection", next(t for t in tips["SDN"] if t["who"] == "Mei")["a"] == f"About {round(30 * grow)} desks")

    # as a person meets it
    p.evaluate("selectCountry(byC3.get('SDN'))"); q = p.inner_text(".kin-card b"); who = p.get_attribute(".kin-card", "data-who")
    check("a country page asks one question, before the figures", p.locator(".kin-card").count() == 1 and p.evaluate("document.querySelector('.kin-card').compareDocumentPosition(document.querySelector('.tiles'))&4"))
    p.click(".kin-card"); check("one tap answers it", p.inner_text(".kin-say header").endswith(q) and p.is_visible(".kin-say h2") and p.evaluate("location.hash") == f"#guide/SDN/{who}")
    p.evaluate("kinShow('SDN','Bayo')"); check("Uncle Bayo lays Nigeria over Sudan, and names it", p.locator(".ghostshape").count() == 1 and "Nigeria" in p.evaluate("G.pinlab.text()") )
    p.evaluate("kinShow('SDN','Sade')"); check("Aunty Sade draws the line to the buyer, and the borrowed shape goes away", p.locator(".route").count() == 1 and not p.locator(".ghostshape").count() and p.evaluate("S.color(byC3.get('ARE'))==='#55baac'"))
    p.evaluate("kinShow('SDN','Mei')"); check("Mei lights up everyone on her list", p.evaluate("kinAll().filter(f=>S.color(byC3.get(f.c3))).length") > 40 and not p.locator(".route").count())
    p.evaluate("kinShow('SDN','Teni')"); p.click(".kin-say .btn.primary"); check("the button carries on to the next country", "The family on Chad" in p.inner_text("#panel") and p.evaluate("location.hash") == "#guide/TCD")
    p.evaluate("onCountryClick(byC3.get('EGY'))"); check("tapping the globe asks about another country", "The family on Egypt" in p.inner_text("#panel"))
    p.go_back(); check("the back button goes back", "The family on Chad" in p.inner_text("#panel"))
    p.evaluate("selectCountry(byC3.get('SDN'))"); check("the page remembers who has spoken", "whole family" in p.inner_text(".kin-card") and p.evaluate("saved.kin.length") == 4 and not p.locator(".ghostshape,.route").count())
    p.reload(); p.wait_for_selector("#loading", state="hidden"); check("and still does after closing", p.evaluate("saved.kin.length") == 4)
    check("damaged saves are refused", p.evaluate("[{kin:{}},{kin:[4]}].every(x=>{try{cleanExplorerData({...structuredClone(saved),...x});return false}catch(e){return true}})"))
    check("no script errors", not errors, errors); p.close()
    p, errors = app(b, hash="#guide/JPN/Bayo"); check("an answer can be shared by address", "Uncle Bayo" in p.inner_text(".kin-say")); p.close()

    for w, h, dark in ((320, 640, False), (390, 844, True), (1280, 800, False)):
        p, errors = app(b, w, h, dark)
        if dark: check("dark phones can read it", p.evaluate("(()=>{selectCountry(byC3.get('SDN'),false);const l=c=>{const v=c.match(/\\d+/g).map(Number);return v[0]+v[1]+v[2]};return l(getComputedStyle(panel.querySelector('h2')).color)>500&&l(getComputedStyle(panel).color)>500})()"))
        bad = p.evaluate("""()=>{const bad=[],look=n=>{if(panel.scrollWidth>panel.clientWidth+1||document.documentElement.scrollWidth>innerWidth||[...panel.querySelectorAll('.kin-card,.kin-row,.kin-rest,.kin-say .btn,.guide .back')].some(e=>{const r=e.getBoundingClientRect();return r.height<44||r.left<0||r.right>innerWidth}))bad.push(n)};
          for(const c of ['SDN','ARE','NRU','VCT','CAF','NGA','RWA','PSE']){selectCountry(byC3.get(c),false);look(c);kinShow(c);look(c+' all');for(const t of kinOf(c)){kinShow(c,t.who);look(c+' '+t.who)}}setMode('discover');look('discover');return bad}""")
        check(f"{w}×{h}{' dark' if dark else ''}: everything fits and is easy to tap", not bad and not errors, bad + errors); p.close()
    b.close()
print(f"{sum(results)}/{len(results)} passed"); sys.exit(not all(results))
