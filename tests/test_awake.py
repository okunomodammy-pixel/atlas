"""Who's awake right now: the sun and the clocks, the lines that change with the hour, your people, and midnight."""
import datetime
import json
import os
import re
import time

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "harness.py")).read())
results, began = [], time.time()


def check(name, ok, detail=""):
    results.append((name, bool(ok)))
    print(f"{time.time() - began:4.0f}s " + ("PASS " if ok else "FAIL ") + name + ("  " + str(detail) if detail else ""), flush=True)


HOU = {"n": "Zainab", "w": "zainab", "c": "Houston", "x": -95.34, "y": 29.82, "z": "America/Chicago"}
TYO = {"n": "Chidi", "w": "chidi", "c": "Tokyo", "x": 139.75, "y": 35.69, "z": "Asia/Tokyo"}


def app(browser, at, width=390, height=844, hash="#awake", dark=False, motion="reduce", tz="Africa/Lagos", people=(), throttle=0):
    ctx = browser.new_context(viewport={"width": width, "height": height}, reduced_motion=motion, color_scheme="dark" if dark else "light", has_touch=width < 900, service_workers="block", timezone_id=tz)
    p = ctx.new_page(); errors = []; p.set_default_timeout(9000)
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.clock.install(time=at)
    p.add_init_script("if (!localStorage.getItem('mma.v1')) localStorage.setItem('mma.v1', JSON.stringify({welcomed: 1, people: %s})); navigator.share = undefined;" % json.dumps(list(people)))
    p.route("**/*", route)
    p.goto("http://127.0.0.1:8765/_t.html" + hash); p.wait_for_selector("#loading", state="hidden"); p.evaluate("closeOverlay()"); p.clock.run_for(400)
    return ctx, p, errors


D = json.load(open(os.path.join(A, "src", "data", "awake.json"))); L = D["lines"]; C = D["cities"]
P = {(c[0], c[1]): c for c in C}
zone = lambda n, c: D["zones"][P[n, c][5]]
check("thousands of cities, biggest first, each on a real clock and a real spot", len(C) > 5000 and all(a[4] >= b[4] for a, b in zip(C, C[1:])) and all(-180 <= c[2] <= 180 and -90 <= c[3] <= 90 and 0 <= c[5] < len(D["zones"]) for c in C), len(C))
check("the clocks people know are right", [zone(*k) for k in [("Lagos", "NGA"), ("Mumbai", "IND"), ("Houston", "USA"), ("Pago Pago", "ASM"), ("Kiritimati", "KIR"), ("Jayapura", "IDN")]] == ["Africa/Lagos", "Asia/Kolkata", "America/Chicago", "Pacific/Pago_Pago", "Pacific/Kiritimati", "Asia/Jayapura"])
check("the whole of China keeps its one official time", {D["zones"][c[5]] for c in C if c[1] == "CHN"} <= {"Asia/Shanghai"})
check("every line belongs to a city on the map, is short, and says where it comes from", all((l["n"], l["c"]) in P and l["src"][1].startswith("https://") and all(6 < len(a["x"].split()) < 23 and a["x"].endswith((".",)) for a in l["at"]) for l in L), len(L))
check("hours are real hours", all(0 <= a < b <= 24 for l in L for x in l["at"] for a, b in x["t"]))
check("curly apostrophes only", not re.search(r"\w'\w", json.dumps([a["x"] for l in L for a in l["at"]])))

with sync_playwright() as pw:
    browser = pw.chromium.launch()

    # An ordinary evening, and everything that is worked out rather than looked up.
    ctx, p, errors = app(browser, "2027-02-13T18:05:00Z", people=[HOU, TYO])
    sun = p.evaluate("[['2027-03-20T12:00:00Z'],['2027-06-21T12:00:00Z'],['2027-12-22T12:00:00Z']].map(([d])=>sunAt(+new Date(d)))")
    check("the sun stands over the right part of the world on the equinox and both solstices", abs(sun[0][1]) < .5 and abs(sun[1][1] - 23.44) < .1 and abs(sun[2][1] + 23.44) < .1 and all(abs(s[0]) < 3 for s in sun), [[round(v, 2) for v in s] for s in sun])
    # Published sunset for Lagos on 13 February is 18:55; London sunrise on 21 June is 04:43 BST.
    gone = p.evaluate("sunCross(+new Date('2027-02-13T12:00:00Z'), 3.39, 6.45)"); up = p.evaluate("sunCross(+new Date('2027-06-21T00:00:00Z'), -.12, 51.5)")
    check("sunset in Lagos and sunrise in London land within five minutes of the published times", abs(gone - 355) <= 6 and abs(up - 223) <= 6, [gone, up])
    check("the headline knows the sun has just gone", "The sun has set in Lagos." in p.inner_text(".sky-words") and "Lagos, 7:05 in the evening" in p.inner_text(".sky-words"))
    check("tomorrow is named where it is already tomorrow", "Night in Tokyo" in p.inner_text(".sky-words p") and "Sunday" in p.evaluate("(()=>{skyShow({p:placeOf('Tokyo','JPN')},false);const x=document.querySelector('.sky-card h3').textContent;skyShow({p:homePlace()},false);return x})()"))
    check("everybody is on the day ribbon with their own time", all(x in p.inner_text(".sky-marks") for x in ["Lagos 7:05pm", "Zainab 12:05pm", "Chidi 3:05am"]), p.inner_text(".sky-marks"))
    check("dots are explained in words, not only colour", re.sub(r"\s+", " ", p.inner_text(".sky-key")).strip() == "Probably up asleep")
    p.evaluate("skyShow({i: 1})")
    check("a sleeping friend gets a better time to call, in both clocks", "Chidi is probably asleep." in p.inner_text(".sky-card") and "Try from 7:00 am tomorrow. It’ll be 3:00 pm there." in p.inner_text(".sky-card"), p.inner_text(".sky-card"))
    p.evaluate("skyShow({i: 0})")
    check("a friend who is up can be called now", "Zainab is probably up." in p.inner_text(".sky-card") and "A good time to say hello." in p.inner_text(".sky-card"))
    seen = []
    for _ in range(9): p.click("[data-act=skyNext]"); seen.append(p.inner_text(".sky-card h3").split(",")[0])
    check("somewhere new every time", len(set(seen)) == 9, seen)
    before = p.inner_text(".sky-words small"); p.focus(".sky-day"); p.keyboard.press("ArrowRight"); p.keyboard.press("ArrowRight")
    check("the arrow keys move the day", p.inner_text(".sky-words small") == "Lagos, 9:05 at night" and "2 h 0 min from now" in p.inner_text(".sky-shift"), [before, p.inner_text(".sky-words small")])
    check("and a screen reader hears it", "9:05 pm in Lagos" in p.get_attribute(".sky-day", "aria-valuetext"))
    p.click("[data-act=skyNow]"); check("one tap comes back to now", p.inner_text(".sky-words small") == before and p.is_hidden("[data-act=skyNow]"))
    b = p.locator(".sky-day").bounding_box(); p.mouse.move(b["x"] + 100, b["y"] + 25); p.mouse.down(); p.mouse.move(b["x"] + 100 + b["width"] / 4, b["y"] + 25, steps=5); p.clock.run_for(100); p.mouse.up(); p.clock.run_for(100)
    check("dragging the ribbon a quarter of its length is six hours", abs(p.evaluate("sky.shift") / 36e5 - 6) < .2, p.evaluate("sky.shift") / 36e5)
    p.click("[data-act=skyNow]"); at = p.evaluate("[...sky.at]"); b = p.locator(".sky-globe").bounding_box(); x, y = b["x"] + b["width"] * .3, b["y"] + b["height"] * .7
    p.mouse.move(x, y); p.mouse.down(); p.mouse.move(x + 90, y - 30, steps=5); p.clock.run_for(100); p.mouse.up(); p.clock.run_for(100); now = p.evaluate("[...sky.at]")
    check("dragging the globe turns it with the finger", now[0] < at[0] - 15 and now[1] < at[1] - 5, [at, now])
    p.evaluate("skyShow({p: placeOf('Nairobi','KEN')})"); spot = p.evaluate("(()=>{const q=placeOf('Khartoum','SDN'),[x,y]=skyPoint(sky,q),b=sky.canvas.getBoundingClientRect();return[b.left+x,b.top+y]})()"); p.mouse.click(*spot); p.clock.run_for(100)
    check("tapping a dot says what time it is there", re.search(r"\d+:05 pm", p.inner_text(".sky-card h3")) and "Nairobi" not in p.inner_text(".sky-card h3"), p.inner_text(".sky-card h3"))
    p.click("[data-act=skyCountry]"); p.clock.run_for(300)
    check("and leads to the country's page on the real globe", p.evaluate("S.mode") == "explore" and p.evaluate("!!S.sel") and not p.evaluate("!!sky") and not p.locator(".app.playing").count())
    check("nothing broke", not errors, errors); ctx.close()

    # Lines appear at their hour and not at others.
    ctx, p, errors = app(browser, "2027-02-10T12:00:00Z")
    says = lambda n, c, t: p.evaluate("([n,c,t])=>lineFor(placeOf(n,c),+new Date(t))?.x||''", [n, c, t])
    check("Tokyo's tuna is sold at half past five on a working day", "tuna" in says("Tokyo", "JPN", "2027-02-09T20:35:00Z") and not says("Tokyo", "JPN", "2027-02-10T03:00:00Z") and not says("Tokyo", "JPN", "2027-02-13T20:35:00Z"))
    check("no work lines in the holidays", not says("Tokyo", "JPN", "2026-12-30T20:35:00Z") and not says("Lagos", "NGA", "2027-01-01T04:30:00Z"))
    check("Ethiopia's own hour is worked out", "it’s 1:00." in says("Addis Ababa", "ETH", "2027-02-10T04:00:00Z") and "it’s 6:30." in says("Addis Ababa", "ETH", "2027-02-10T09:30:00Z"))
    check("Svalbard's sun is away only while it really is", "since October" in says("Longyearbyen", "SJM", "2027-01-10T12:00:00Z") and not says("Longyearbyen", "SJM", "2027-03-10T12:00:00Z") and not says("Longyearbyen", "SJM", "2027-06-10T12:00:00Z"))
    turn = [says("Madrid", "ESP", t) for t in ("2026-12-31T22:30:00Z", "2026-12-31T23:30:00Z", "2027-01-01T22:30:00Z", "2026-12-30T23:30:00Z")]
    check("the grapes are ready before midnight and eaten after it", "ready" in turn[0] and "eaten" in turn[1] and turn[2:] == ["", ""], turn)
    check("bells, churches and white clothes keep to their own midnight too", "bells" in says("Tokyo", "JPN", "2026-12-31T14:45:00Z") and not says("Tokyo", "JPN", "2027-01-01T14:45:00Z") and "crossover" in says("Lagos", "NGA", "2026-12-31T22:00:00Z") and not says("Lagos", "NGA", "2027-01-01T22:00:00Z"))
    odd = p.evaluate("""()=>{const bad=[];for(let i=0;i<120;i++){const t=+new Date('2026-12-28T00:00:00Z')+i*7.3*36e5,w=awakeWords(t);if([w.small,w.h,w.sub].some(x=>/undefined|NaN|null/.test(x))||!w.h||!w.sub)bad.push([t,w]);for(const p of [placeOf('Longyearbyen','SJM'),placeOf('Lagos','NGA'),placeOf('Suva','FJI')]){const l=sunLine(p,t);if(!l||/undefined|NaN/.test(l))bad.push([t,l]);}}return bad}""")
    check("a year of odd moments always has something to say", not odd, odd[:2])
    look = p.evaluate("""()=>{let low=99,weak=0,n=0;for(let a=-60;a<=60;a+=.5){const s=skyLook(a),t=luma('#fff6e2')+.05;for(const c of [s.top,s.mid,s.low]){const l=luma(c)+.05;const q=Math.max(t,l)/Math.min(t,l);low=Math.min(low,q);n++;weak+=q<4.5;}}return[low,weak/n]}""")
    check("words can be read on every colour of sky", look[0] >= 4.5, [round(v, 3) for v in look])
    check("a phone that doesn't know a zone still gets a sensible hour", p.evaluate("zoneOffset('Moon/Base', Date.now(), 45)") == 180)
    check("still nothing broke", not errors, errors); ctx.close()

    # People: add, remove, undo, keep, and survive a backup.
    ctx, p, errors = app(browser, "2027-02-14T08:05:00Z")
    p.click("[data-act=skyPeople]"); p.fill("#person-name", "Aunty Ngozi"); p.click(".sky-form [type=submit]")
    check("it asks for the city", "Type their city first." in p.inner_text(".sky-wrong"))
    p.fill("#person-city", "Atlantis"); p.click(".sky-form [type=submit]"); check("and is helpful when it doesn't know one", "nearest big one" in p.inner_text(".sky-wrong"))
    p.fill("#person-city", "birmingham"); names = p.locator("#person-cities button").all_inner_texts()
    check("two cities with one name can be told apart", len(names) >= 2 and len(set(names)) == len(names) and any("United Kingdom" in n for n in names) and any("United States" in n for n in names), names)
    p.fill("#person-city", "sao p"); check("accents don't matter", "São Paulo" in p.inner_text("#person-cities"))
    p.fill("#person-city", "houston"); p.click("#person-cities button"); p.evaluate("document.querySelector('[name=face][value=mum]').click()"); p.click(".sky-form [type=submit]"); p.clock.run_for(300)
    check("she is on the globe, asleep, with a time to call", "Aunty Ngozi is probably asleep." in p.inner_text(".sky-card") and "3:00 pm today" in p.inner_text(".sky-card") and p.locator(".sky-pin[aria-label='Aunty Ngozi, in Houston']").count() == 1, p.inner_text(".sky-card"))
    p.reload(); p.wait_for_selector("#loading", state="hidden"); p.evaluate("closeOverlay()"); p.clock.run_for(300)
    check("she is still there after closing the app", "Aunty N" in p.inner_text(".sky-marks"))
    check("a backup keeps her", p.evaluate("cleanExplorerData(saved).people[0].n") == "Aunty Ngozi")
    bad = ["[{...saved.people[0],w:'nobody'}]", "[{...saved.people[0],n:''}]", "[{...saved.people[0],x:400}]", "[{...saved.people[0],z:'<b>'}]", "Array(13).fill(saved.people[0])"]
    check("a broken backup is refused", all(p.evaluate("(()=>{try{cleanExplorerData({...saved,people:%s});return false}catch(e){return true}})()" % x) for x in bad))
    p.click("[data-act=skyPeople]"); p.click("[data-act=personGone]"); check("removing is one tap", p.evaluate("saved.people.length") == 0 and "is off the globe" in p.inner_text(".sky-undo"))
    p.click("[data-act=personBack]"); check("and can be undone", p.evaluate("saved.people[0].n") == "Aunty Ngozi")
    p.evaluate("saved.people=[{...saved.people[0],n:'<img src=x onerror=boom()>',c:'<b>x</b>'}]"); p.click("[data-mode-go=awake]"); p.clock.run_for(200); p.evaluate("skyShow({i:0})")
    check("a name is only ever words", p.locator(".sky-view b b, .sky-view img[src=x]").count() == 0 and "<img" in p.inner_text(".sky-card"))
    check("no trouble with people", not errors, errors); ctx.close()

    # The last night of the year, up to and over midnight, with the page open.
    ctx, p, errors = app(browser, "2026-12-31T22:59:40Z", motion="no-preference")
    check("the countdown is running", "Lagos is nearly in 2027." in p.inner_text(".sky-words") and "seconds" in p.inner_text(".sky-words p"), p.inner_text(".sky-words p"))
    check("one globe says both: who's up, and where the year has just turned", p.locator(".sky-switch, [data-act=skyYear]").count() == 0 and "Just reached 2027" in p.inner_text(".sky-key") and "up" in p.inner_text(".sky-key"))
    check("the card says which year it is there", "still 2026" in p.inner_text(".sky-card h3"), p.inner_text(".sky-card h3"))
    check("no fireworks yet", not p.evaluate("document.querySelector('.sky-party').dataset.on||''"))
    p.clock.run_for(24000)
    check("midnight arrives by itself, with fireworks", "Happy New Year, Lagos." in p.inner_text(".sky-words") and "Next is London" in p.inner_text(".sky-words p") and p.evaluate("document.querySelector('.sky-party').dataset.on||''") == "1", p.inner_text(".sky-words"))
    p.clock.run_for(12000); check("and they end", not p.evaluate("document.querySelector('.sky-party').dataset.on||''"))
    check("no trouble at midnight", not errors, errors); ctx.close()
    for tz, at, want in [("Pacific/Auckland", "2026-12-31T11:05:00Z", "Happy New Year, Auckland."), ("America/New_York", "2027-01-01T03:00:00Z", "New York"), ("Pacific/Pago_Pago", "2027-01-01T11:20:00Z", "Everywhere is there now."), ("Africa/Lagos", "2027-01-01T04:30:00Z", "Welcome to 2027."), ("Africa/Lagos", "2027-01-01T08:56:00Z", "Most of the world is up.\nNight in New York, evening in Tokyo."), ("Africa/Lagos", "2027-01-06T12:10:00Z", "Nearly the whole world is up."), ("Asia/Calcutta", "2026-12-31T19:00:00Z", "Happy New Year, Mumbai.")]:
        ctx, p, errors = app(browser, at, tz=tz); said = p.inner_text(".sky-words")
        check(f"right in {tz}", want in re.sub(r"\n+", "\n", said) and not errors, [said.replace("\n", " "), errors]); ctx.close()

    # The morning after: New Year is over at home, so the screen is about the day again.
    ctx, p, errors = app(browser, "2027-01-01T08:56:00Z"); all_ = p.inner_text(".sky-view")
    check("by breakfast New Year is no longer the news", "2027" not in all_ and "New Year" not in all_, all_)
    check("only a place still in the old year says so", "still 2026" in p.evaluate("(()=>{skyShow({p:placeOf('Honolulu','USA')||places().find(p=>p.z==='Pacific/Honolulu')},false);return document.querySelector('.sky-card h3').textContent})()"))
    check("nothing broke that morning", not errors, errors); ctx.close()
    ctx, p, errors = app(browser, "2027-01-06T12:10:00Z")
    check("the first card is about a place you can see, named on the globe", p.evaluate("document.querySelector('.sky-card h3').textContent.startsWith(document.querySelector('.sky-name.on span')?.textContent||'?')"), p.inner_text(".sky-card h3"))
    up = p.evaluate("[...Array(24)].map((_,k)=>shareUp(+new Date('2027-01-06T00:10:00Z')+k*36e5))"); check("how much of the world is up is counted from its cities", max(up) < 1 and min(up) < .5 and up.index(max(up)) in (12, 13, 14), [round(x, 2) for x in up]); ctx.close()
    ctx, p, errors = app(browser, "2027-02-14T15:05:00Z", people=[HOU, TYO])
    check("somebody of yours who is up comes first", "A good time to say hello." in p.inner_text(".sky-card"), p.inner_text(".sky-card")); ctx.close()

    # The way in, and out.
    ctx, p, errors = app(browser, "2027-02-14T00:30:00Z", hash="")
    check("the main map stays the map, by night too", p.locator(".nightfall").count() == 0 and p.locator("#map .lit").count() == 0)
    check("the way in says what it is", p.inner_text("#awakebtn").strip() == "Who’s up?" and p.locator("#awakebtn").bounding_box()["height"] >= 44)
    p.click("#awakebtn"); p.clock.run_for(300); check("one tap opens the sky", p.locator(".sky-view").count() == 1 and p.evaluate("location.hash") == "#awake" and "Evening in New York, morning in Tokyo." in p.inner_text(".sky-words"), p.inner_text(".sky-words"))
    p.click(".sky-back"); p.clock.run_for(300); check("and one tap goes home", p.evaluate("S.mode") == "explore" and p.is_visible("#awakebtn") and not p.evaluate("!!sky"))
    p.click("#map-return"); p.clock.run_for(200); check("the notes have a row for it, with a picture of this minute", "Evening in New York, morning in Tokyo." in p.inner_text(".awake-card") and p.evaluate("(()=>{const c=panel.querySelector('.awake-card canvas');return c.getContext('2d').getImageData(56,56,1,1).data[3]})()") == 255)
    p.evaluate("foldNotes(true)"); p.clock.run_for(600); where = p.locator("#awakebtn").bounding_box(); p.evaluate("selectCountry(byC3.get('KEN'), true)"); p.clock.run_for(1500); p.evaluate("foldNotes()"); p.clock.run_for(600)
    check("it stays in the same place when you choose a country", p.locator("#awakebtn").bounding_box() is not None and abs(p.locator("#awakebtn").bounding_box()["x"] - where["x"]) < 2 and abs(p.locator("#awakebtn").bounding_box()["y"] - where["y"]) < 2, [where, p.locator("#awakebtn").bounding_box()])
    for w, h in ((320, 640), (375, 667), (390, 844), (844, 390), (1280, 800)):
        p.set_viewport_size({"width": w, "height": h}); p.clock.run_for(500)
        check(f"Spin, Who’s up and zoom don’t touch at {w}", p.evaluate("(()=>{const r=['#spinbtn','#awakebtn','.zoom'].map(s=>document.querySelector(s).getBoundingClientRect()),hit=(a,b)=>a.left<b.right+4&&b.left<a.right+4&&a.top<b.bottom&&b.top<a.bottom;return r.every(x=>x.width>=42)&&!hit(r[0],r[1])&&!hit(r[1],r[2])&&!hit(r[0],r[2])})()"))
    for face in ("Verdana, 'DejaVu Sans'", "Arial, 'Liberation Sans'"):
        p.add_style_tag(content=f".mapkeys button, .zoom button {{ font-family: {face}, sans-serif !important; }}")
        for w, h in ((320, 640), (360, 740), (375, 667), (390, 844)):
            p.set_viewport_size({"width": w, "height": h}); p.clock.run_for(300)
            gap = p.evaluate("document.querySelector('.zoom').getBoundingClientRect().left-document.querySelector('#awakebtn').getBoundingClientRect().right")
            check(f"room for wider letters at {w}, {face.split(',')[0]}", gap >= 4, gap)
    p.set_viewport_size({"width": 390, "height": 844})
    p.evaluate("setMode('learn')"); p.click("#panel [data-mode-go=awake]"); check("the time zones lesson leads here", p.locator(".sky-view").count() == 1)
    p.evaluate("setMode('explore')"); p.fill("#q", "awake"); p.clock.run_for(300); check("search finds it", "Who’s awake right now?" in p.inner_text("#results"))
    check("no trouble getting in", not errors, errors); ctx.close()

    # Every size fits, taps are big enough, nothing sits on anything else.
    for w, h, dark in [(390, 844, False), (320, 640, True), (375, 667, False), (430, 932, True), (1280, 800, False), (844, 390, False)]:
        for at in ("2026-12-31T17:20:00Z", "2027-02-13T18:05:00Z"):
            ctx, p, errors = app(browser, at, w, h, dark=dark, people=[HOU, TYO])
            m = p.evaluate("""()=>{const r=e=>e.getBoundingClientRect(),v=document.querySelector('.sky-view'),small=[...v.querySelectorAll('button,a')].filter(e=>r(e).width&&!e.closest('.sky-pins')&&(r(e).height<43.5||r(e).width<43.5)).map(e=>e.innerText),W=innerWidth,wide=[...v.querySelectorAll('.sky-words *,.sky-card *,.sky-marks b,.sky-key *,.sky-shift *')].filter(e=>r(e).width&&(r(e).right>W+1||r(e).left<-1)).map(e=>e.innerText),b=[...v.querySelectorAll('.sky-words p,.sky-card,.sky-day,.sky-shift')].map(r),hit=b.some((a,i)=>b.some((c,j)=>j>i&&a.bottom>c.top+1&&c.bottom>a.top+1&&a.right>c.left+1&&c.right>a.left+1)),over=document.documentElement.scrollWidth>W,tags=[...v.querySelectorAll('.sky-marks b')].map(r),clash=tags.some((a,i)=>tags.some((c,j)=>j>i&&a.right>c.left&&c.right>a.left));return{small,wide,hit,over,clash,globe:sky.size,reach:v.scrollHeight<=v.closest('#panel').scrollHeight+1&&(v.scrollHeight<=innerHeight+1||getComputedStyle(v.closest('#panel')).overflowY!=='hidden')}}""")
            check(f"fits {w}x{h} at {at[:10]}", not (m["small"] or m["wide"] or m["hit"] or m["over"] or m["clash"]) and m["globe"] >= 180 and m["reach"] and not errors, [m, errors]); ctx.close()

    # Phones draw letters at different widths; the names under the day must never touch.
    for font in ("DejaVu Sans", "Liberation Sans", "monospace"):
        for w in (320, 390):
            ctx, p, errors = app(browser, "2027-02-13T18:05:00Z", w, 760, people=[HOU, TYO]); p.evaluate("f=>{document.documentElement.style.setProperty('--sans',f);skyRibbon()}", f"'{font}', sans-serif" if font != "monospace" else font)
            m = p.evaluate("(()=>{const t=[...document.querySelectorAll('.sky-marks b')].map(e=>e.getBoundingClientRect());return [t.length, t.some((a,i)=>t.some((c,j)=>j>i&&a.right>c.left&&c.right>a.left)), t.some(a=>a.left<-1||a.right>innerWidth+1)]})()")
            check(f"names keep apart in {font} at {w}", m[0] >= 2 and not m[1] and not m[2] and not errors, [m, errors]); ctx.close()

    # It belongs to the atlas: the same bar and tabs, and a globe that keeps its size and place while the day moves.
    for at, w in (("2026-12-31T17:20:00Z", 390), ("2027-02-13T12:00:00Z", 390), ("2026-12-31T17:20:00Z", 320)):
        ctx, p, errors = app(browser, at, w, 797)
        check("the atlas stays around it", all(p.locator(s).evaluate("e=>getComputedStyle(e).visibility") == "visible" for s in (".brand", ".actions", "nav.primary")) and p.evaluate("(()=>{const v=document.querySelector('#side').getBoundingClientRect(),n=document.querySelector('nav.primary').getBoundingClientRect(),b=document.querySelector('.brand').getBoundingClientRect();return Math.abs(v.top-b.bottom)<2&&Math.abs(v.bottom-n.top)<2})()"))
        sizes = p.evaluate("(()=>{const o=new Set();for(let h=-23;h<=23;h++){skyShift(h*36e5);const b=document.querySelector('.sky-globe').getBoundingClientRect(),q=document.querySelector('.sky-foot').getBoundingClientRect();o.add([b.top,b.height,q.top].map(Math.round).join())}return [...o]})()")
        check("nothing jumps while you slide through the day", len(sizes) == 1, sizes)
        p.evaluate("skyShift(0)"); p.locator("nav.primary button", has_text="Play").first.click(); p.clock.run_for(300); check("a tab takes you straight there", p.evaluate("S.mode") != "awake" and not p.evaluate("!!sky") and not errors, [p.evaluate("S.mode"), errors]); ctx.close()
    ctx, p, errors = app(browser, "2027-02-13T18:05:00Z", hash="", motion="no-preference"); ball = p.locator("#map .sphere").first.bounding_box(); p.click("#awakebtn"); first = p.evaluate("(()=>{const b=sky.canvas.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,b.width*.91]})()"); p.wait_for_timeout(100); p.clock.run_for(3000); p.wait_for_timeout(900)
    check("the globe you were looking at becomes this one", abs(first[0] - ball["x"] - ball["width"] / 2) < 25 and abs(first[1] - ball["y"] - ball["height"] / 2) < 60 and first[2] > ball["width"] * .75 and p.locator("#panel .sky-pin.me").count() == 1 and not errors, [first, ball, errors]); ctx.close()

    # Smooth on a slow phone: four times slower than this machine.
    ctx, p, errors = app(browser, "2027-02-13T18:05:00Z", people=[HOU, TYO]); cdp = ctx.new_cdp_session(p); cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
    # The page's own clock is held still here, so the time is taken outside it.
    t0 = time.time(); p.evaluate("for(let i=0;i<20;i++){sky.at[0]+=3;skyDraw(true)}"); quick = (time.time() - t0) / 20 * 1000
    check("turning the globe keeps up on a slow phone", quick < 130, f"{quick:.0f} ms a frame")
    ctx.close(); browser.close()

bad = [n for n, ok in results if not ok]
print(f"\n{len(results) - len(bad)}/{len(results)} passed"); print("Failed:", bad) if bad else None
raise SystemExit(1 if bad else 0)
