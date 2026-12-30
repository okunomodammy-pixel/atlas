"""Tear-open packs: a thread that arrives as a sealed sachet."""
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / "out/standalone/Mental-Map-Atlas.html").as_uri()
results = []
def check(name, ok, detail=""):
    results.append(bool(ok)); print("PASS" if ok else "FAIL", name, detail if not ok else "")

with sync_playwright() as pw:
    b = pw.chromium.launch()
    def app(w=390, h=844, scheme="light", motion="reduce"):
        c = b.new_context(viewport=dict(width=w, height=h), offline=True, color_scheme=scheme, reduced_motion=motion, has_touch=w < 600)
        p = c.new_page(); p.set_default_timeout(9000); p.errors = []; p.on("pageerror", lambda e: p.errors.append(str(e)))
        p.goto(url); p.wait_for_selector("#loading", state="hidden"); p.evaluate("closeOverlay()"); return p
    def drag(p, a, z, y=.06):
        r = p.locator(".pack").bounding_box(); y = r["y"] + r["height"] * y
        p.mouse.move(r["x"] + r["width"] * a, y); p.mouse.down(); p.mouse.move(r["x"] + r["width"] * z, y, steps=6); p.mouse.up(); p.wait_for_timeout(60)
    pack = "threadIntro(threadBy('taken'))"
    p = app(motion="no-preference")
    p.evaluate("threadAll()")
    check("the list shows the sachet and says it is sealed", p.locator(".thread-card .pack-mini").count() == 4 and "sealed sachet" in p.inner_text("#panel").lower())
    p.click(".thread-card[data-t=taken]"); p.wait_for_selector(".pack"); p.wait_for_timeout(900)
    check("a sealed pack hides its places", p.evaluate("threadStickers().length===0 && !document.querySelector('.thread-beads') && !G.routes.selectAll('path').size()"))
    check("it counts its cards truthfully", "5 cards inside" in p.inner_text("#panel") and p.evaluate("threadBy('taken').stops.length") == 4)
    p.evaluate("document.querySelector('.pack').style.animation='none'")
    drag(p, .05, .1); check("a tiny pull does not open it", p.locator(".pack").count() == 1 and p.evaluate("packLive.p()") < .2)
    drag(p, .1, .5); half = p.evaluate("packLive.p()")
    check("half torn stays half torn", .3 < half < .8 and p.evaluate("!saved.packs?.length"), half)
    p.evaluate("threadAll()"); check("leaving takes the sachet off the map", p.locator(".pack-stage").count() == 0 and p.is_visible(".mapwrap .zoom"))
    p.evaluate(pack); check("and it is still torn when you come back", abs(p.evaluate("packLive.p()") - half) < .01)
    p.evaluate("document.querySelector('.pack').style.animation='none'")
    drag(p, .1, .98); p.wait_for_selector(".pack-fly"); check("five cards fly out", p.locator(".pack-fly").count() == 5)
    p.wait_for_selector(".pack-card"); check("then the first card is dealt", "Card 1 of 5" in p.inner_text(".pack-card") and p.locator(".pack-stage").count() == 0)
    check("every card has its own picture, how it left and whether it is home", p.evaluate("threadList().filter(t=>t.pack).every(t=>t.stops.every(s=>STICKERS[s.sticker[0]]&&s.tell[0]&&s.tell[1]&&(!s.mark||PACK_HOMES[s.mark]))&&STICKERS[t.pack.last[0]]&&STICKERS[t.pack.face[0]]&&t.pack.ask.length===2)") and p.evaluate("document.querySelector('.pack-card img').naturalWidth > 150") and p.locator(".pack-fate dd").count() == 2)
    check("cards you haven't met stay face down", p.evaluate("[...document.querySelectorAll('.pack-hand button svg')].length") == 3 and p.locator('.pack-hand img').count() == 1)
    check("opening it is remembered", p.evaluate("saved.packs.includes('taken') && location.hash==='#thread/taken/1'"))
    for n in range(2, 5):
        p.click(".thread-page > .btnrow .primary"); check(f"card {n} follows", f"Card {n} of 5" in p.inner_text(".pack-card"))
    p.click(".thread-page > .btnrow .primary"); check("the last card is a question to argue about", "Card 5 of 5" in p.inner_text(".pack-last") and p.inner_text(".pack-last p").endswith("?"))
    check("the four stand side by side at the end, flush with the page", p.locator(".pack-rows button").count() == 4 and p.evaluate("Math.abs(document.querySelector('.pack-rows button').getBoundingClientRect().left-document.querySelector('.pack-last').getBoundingClientRect().left)<2"))
    p.locator(".pack-rows button").nth(2).click(); check("and each opens its card", "Card 3 of 5" in p.inner_text(".pack-card"))
    p.evaluate("threadShow(threadBy('taken'),1)")
    swipe = """d=>{const c=document.querySelector('.pack-card'),t=(x)=>new Touch({identifier:1,target:c,clientX:x,clientY:500});c.dispatchEvent(new TouchEvent('touchstart',{touches:[t(200)],changedTouches:[t(200)]}));c.dispatchEvent(new TouchEvent('touchend',{changedTouches:[t(200+d)]}))}"""
    p.evaluate(swipe, -120); check("a swipe deals the next card", "Card 3" in p.inner_text(".pack-card"))
    p.evaluate(swipe, 120); check("and back again", "Card 2" in p.inner_text(".pack-card"))
    p.evaluate(pack); check("an opened pack stays open", p.locator(".pack-stage").count() == 0 and p.locator(".thread-beads").count() == 1)
    p.click("[data-act=packSeal]"); p.wait_for_selector(".pack"); check("it can be sealed and torn again", p.evaluate("packLive.p()") == 0)
    p.evaluate("document.querySelector('.pack').style.animation='none'")
    drag(p, .95, .4); check("it tears from the other side too", p.evaluate("packLive.flip && packLive.p() > .3"))
    p.evaluate("setMode('explore')"); check("changing tab clears it", p.locator(".pack-stage").count() == 0 and p.is_visible(".mapwrap .zoom"))
    check("no errors", not p.errors, p.errors)

    p = app(); p.evaluate(pack); p.locator(".pack").focus(); p.keyboard.press("Enter")
    check("the keyboard opens it, without the show if you prefer less movement", "Card 1 of 5" in p.inner_text(".pack-card") and p.locator(".pack-fly").count() == 0)
    p = app(); p.evaluate(pack); p.click("[data-act=packOpen]"); check("so does the plain button", p.locator(".pack-card").count() == 1)
    p = app(); p.evaluate("threadShow(threadBy('taken'),2)"); check("a link straight to a card still works", "Card 3 of 5" in p.inner_text(".pack-card"))
    turned = "x=>{try{cleanExplorerData({...structuredClone(saved),packs:x});return 'kept'}catch(e){return e.message}}"
    check("a bad saved list is turned away and a good one kept", p.evaluate(turned, [5]) == "Invalid pack record." and p.evaluate(turned, ["taken"]) == "kept", p.evaluate(turned, ["taken"]))
    p.evaluate("threadKeep(threadBy('ground'),2);threadKeep(threadBy('ground'),0);setMode('passport')")
    row = p.locator(".sticker-book section", has_text="under the ground")
    check("the sticker book keeps what you found, even after you turn back", row.locator(".got").count() == 3 and row.locator("button").count() == 6)
    row.locator(".got").nth(2).click(); check("a found sticker opens its card", "Card 3 of 6" in p.inner_text(".pack-card"))
    p.evaluate("setMode('passport')"); p.locator(".sticker-book section", has_text="Who gets to be heard").locator("button").first.click(); check("a shape leads to its pack", p.locator(".pack-stage .pack").count() == 1)
    p.evaluate("findShow(findData().wonders.find(w=>w.id==='jollof'));timePlace('1960',D.time.years['1960'].places[0]);setMode('passport')")
    check("stories found on the globe and in time leave stickers too", p.locator('.sticker-book .got[data-id=jollof]').count() == 1 and p.locator('.sticker-book details .got[data-id=lagos][data-y="1960"]').count() == 1)
    p.click(".sticker-book summary"); p.click('.sticker-book .got[data-y="1960"]'); check("and open the story again, with its picture", p.evaluate("document.querySelector('.find-stick img').naturalWidth") > 150)
    p.evaluate("threadEnd(threadBy('taken'))"); check("two of the family disagree before you do", p.locator(".pack-chat .film-line").count() == 2 and "ladder" in p.inner_text(".pack-chat"))
    p.evaluate("setMode('passport')"); p.click(".passport-me"); p.locator("#explorer-face label").nth(5).click()
    check("a new picture is kept and shows in the passport", p.evaluate("JSON.stringify([activeExplorer().icon,document.querySelector('.passport-me img').src===PORTRAITS.giraffe,document.querySelector('.explorer-choice[aria-current] img').src===PORTRAITS.giraffe])") == '["☀️",true,true]', p.evaluate("activeExplorer().icon")); p.evaluate("closeOverlay()")
    check("the family and the explorers all have pictures", p.evaluate("Object.keys(familyCast).every(k=>PORTRAITS[k.toLowerCase()])&&EXPLORER_FACES.every(f=>PORTRAITS[f[0]])&&Object.keys(FWD.people).every(k=>PORTRAITS[k])&&Object.keys(PORTRAITS).length===17"))
    p.evaluate("threadKeep(threadBy('narrow'),2);threadIntro(threadBy('narrow'))")
    check("a thread half followed before it was a pack can carry on", "Carry on from" in p.inner_text("#panel")); p.click("#panel [data-act=threadOpen]"); check("from the right card", "Card 3 of 5" in p.inner_text(".pack-card"))
    used = p.evaluate("[...new Set(threadList().flatMap(t=>[t.pack.face,t.pack.last,...t.stops.map(s=>s.sticker)]).flat().filter(x=>x[0]!=='#').concat([...findData().wonders,...findData().race.places,...seaGates(),...Object.values(D.time.years).flatMap(y=>y.places)].map(p=>p.art).filter(a=>a.startsWith('st-')).map(a=>a.slice(3))))]")
    check("every sticker made is used, and every picture opens", len(used) == len(list((Path(__file__).resolve().parents[1] / "src/stickers").glob("*.webp"))) and p.evaluate("async()=>(await Promise.all(Object.values(STICKERS).map(u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth>150||i.naturalHeight>150);i.onerror=()=>r(false);i.src=u})))).every(Boolean)"), used)

    bad = []
    for w, h, scheme in [(320, 640, "dark"), (360, 740, "light"), (390, 844, "dark"), (1280, 800, "light")]:
        p = app(w, h, scheme); p.evaluate(pack); p.wait_for_timeout(300)
        fit = p.evaluate("""()=>{const r=document.querySelector('.pack').getBoundingClientRect(),hit=y=>document.elementFromPoint(r.x+r.width/2,y)?.closest('.pack');return [r.top>=80, r.height>=150, !!hit(r.top+8), !!hit(r.bottom-6), panel.scrollWidth<=panel.clientWidth+1]}""")
        if not all(fit): bad.append((w, fit))
        for t, i in p.evaluate("threadList().flatMap(t=>[...t.stops.keys(),t.stops.length].map(i=>[t.id,i]))"):
            p.evaluate("([t,i])=>threadShow(threadBy(t),i)", [t, i])
            if not p.evaluate("panel.scrollWidth<=panel.clientWidth+1 && [...panel.querySelectorAll('.btn')].every(b=>b.getBoundingClientRect().height>=43.5)"): bad.append((w, t, i))
        if p.errors: bad.append((w, p.errors))
    check("the whole sachet shows, and every card fits, on every screen", not bad, bad)
    b.close()
print(f"{sum(results)}/{len(results)} passed"); raise SystemExit(sum(results) != len(results))
