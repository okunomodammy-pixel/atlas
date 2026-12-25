"""The game room: Drop the pin, Which came first? and The borehole."""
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
    lock = "at=>{pinTap=at;S.quiz.onSea();document.querySelector('#pin-lock').click()}"
    # content
    check("every clue leads to a story, and none gives its place away", p.evaluate("""()=>D.play.pins.length===30&&D.play.pins.every(q=>{const s=storyBy(q.ref);if(!s||!pinPoint(q))return false;
      const name=(s.c?s.where:nameOf(byC3.get(s.c3[0]))).split(/[,(]/)[0].trim();return !norm(q.a+' '+q.b).includes(norm(name))})"""))
    check("moments have years, places, a reason and a source or a story", p.evaluate("D.play.first.length>=35&&new Set(D.play.first.map(d=>d.t)).size===D.play.first.length&&D.play.first.every(d=>d.y>800&&d.y<2027&&d.w&&d.c.length===2&&!d.t.includes(d.y)&&(d.ref?storyBy(d.ref):d.src))"))
    six = p.evaluate("""()=>{const real=DAY,all=D.play.pins,seen=[];const start=Math.floor(DAY()/6)*6;for(let d=start;d<start+6;d++)seen.push(...playMix(all,Math.floor(d/6)+11).slice(d%6*5,d%6*5+5).map(q=>q.ref));return [new Set(seen).size,pinDay().map(q=>q.ref).join()===pinDay().map(q=>q.ref).join()]}""")
    check("the day's five are the same for everyone, and six days use every clue once", six == [30, True], six)

    # the game room
    p.evaluate("setMode('quiz')")
    check("three games lead the room", p.locator(".play-cards .play-card").count() == 3 and p.locator(".play-usuals").count() == 0)
    check("nothing old is lost", p.evaluate("['trails','market','qnb','qstates','summit'].every(a=>panel.querySelectorAll(`[data-act=${a}]`).length===1)&&panel.querySelectorAll('[data-act=qloc]').length===2&&Object.keys(GAMES).every(g=>panel.querySelector(`[data-act=game][data-g=${g}]`))"))
    p.locator(".play-old > summary").tap(); p.locator(".play-old [data-g=flags][data-scope=World]").tap(); check("an old quiz still plays", p.locator(".round .opts button").count() == 4)
    p.evaluate("setMode('quiz')"); check("and comes back as one of your usuals", p.locator(".play-usuals .chip").all_inner_texts() == ["Flags · World"])
    p.locator(".play-usuals .chip").tap(); check("which opens it", p.locator(".round").count() == 1)
    p.evaluate("setMode('explore')"); p.fill("#q", "borehole"); check("search finds the games", p.locator("#results button", has_text="Game").count() >= 1); p.fill("#q", "")

    # drop the pin, by really tapping the globe
    p.evaluate("setMode('quiz')"); p.locator(".play-card.pin").tap(); check("Drop the pin opens at its own address", p.evaluate("location.hash") == "#play/pin" and p.locator("#pin-lock").is_disabled())
    box = p.locator("#map").bounding_box(); p.touchscreen.tap(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2); p.wait_for_timeout(150)
    check("tapping the globe drops a pin that can be locked in", p.locator("#pin-lock").is_enabled() and p.locator("#pin-lock").inner_text() == "Lock it in" and p.evaluate("G.pins.selectAll('circle').size()") == 1)
    in_view = p.evaluate("(()=>{const r=document.querySelector('#pin-lock').getBoundingClientRect(),n=document.querySelector('nav.primary').getBoundingClientRect();return r.bottom<=n.top+1&&r.top>0})()"); check("the button is in view on a phone", in_view)
    p.locator("#pin-clue").tap(); check("a second clue appears", p.locator("#pin-two").is_visible() and p.locator("#pin-clue").is_hidden())
    p.evaluate("pinTap=pinPoint(pinDay()[0]);S.quiz.onSea()"); p.locator("#pin-lock").tap(); check("a perfect pin with a clue is worth 80, and the story follows", "80 points" in p.inner_text("#panel") and p.locator(".story-row").count() == 1, p.inner_text("#panel")[:120])
    p.evaluate("S.quiz.onSea()"); check("a tap after locking changes nothing", "80 points" in p.inner_text("#panel"))
    p.locator("#pin-next").tap(); p.locator(".play-alt summary").tap(); p.select_option("#pin-list", "566"); check("a country can be chosen without the map", p.locator("#pin-lock").is_enabled()); p.locator("#pin-lock").tap()
    for i in range(2, 5): p.locator("#pin-next").tap(); p.evaluate(lock, p.evaluate(f"pinPoint(pinDay()[{i}])"))
    p.locator("#pin-next").tap(); score = p.evaluate("saved.pinDay.s"); check("five pins make a score, saved for today", len(score) == 5 and score[0] == 80 and score[2:] == [100] * 3 and f"{sum(score)} out of 500" in p.inner_text("#panel"), score)
    p.reload(); p.wait_for_selector("#loading", state="hidden"); check("today's five can't be replayed for a better score", f"{sum(score)} out of 500" in p.inner_text("#panel"))
    p.locator("#pin-more").tap(); check("but there is always another round", "Extra round" in p.inner_text("#panel") and p.locator("#pin-lock").is_disabled())
    check("anywhere inside a country counts when the answer is a country", p.evaluate("pinOff({ref:'spin/KAZ'},[52,48])===0&&pinOff({ref:'spin/KAZ'},[3.4,6.5])>4000"))
    check("scores fall with distance", p.evaluate("pinScore(0,false)===100&&pinScore(200,false)===100&&pinScore(1500,false)>pinScore(3000,false)&&pinScore(19000,true)===0"))

    # which came first
    p.evaluate("playStart('first')"); right = """()=>{const y=[...panel.querySelectorAll('.first-line .first-card b')].map(e=>+e.textContent),t=panel.querySelector('.first-now .play-clue').textContent,d=D.play.first.find(d=>d.t===t);let i=y.findIndex(v=>v>d.y);if(i<0)i=y.length;panel.querySelectorAll('[data-slot]')[i].click()}"""
    for _ in range(4): p.evaluate(right)
    years = p.evaluate("[...panel.querySelectorAll('.first-line .first-card b')].map(e=>+e.textContent)"); check("right answers join the line in order", len(years) == 5 and years == sorted(years) and "4 right" in p.inner_text(".play-top"), years)
    wrong = right.replace("panel.querySelectorAll('[data-slot]')[i].click()", "const s=panel.querySelectorAll('[data-slot]'),bad=y.map((v,j)=>j).concat(y.length).find(j=>!((j===0||y[j-1]<=d.y)&&(j===y.length||y[j]>=d.y)));s[bad].click()")
    p.evaluate(wrong); years = p.evaluate("[...panel.querySelectorAll('.first-line .first-card b')].map(e=>+e.textContent)"); check("a wrong answer costs a chance and still lands in the right place", years == sorted(years) and p.get_attribute(".first-lives", "aria-label") == "2 chances left")
    p.evaluate(wrong); p.evaluate(wrong); check("three mistakes end it", "4 in the right place" in p.inner_text("#panel") and p.evaluate("saved.best['play:first']") == 4)
    p.evaluate("playStart('first')"); n = p.evaluate("()=>{let n=0;const f=" + right + ";while(panel.querySelector('[data-slot]')&&n<99){f();n++}return n}"); check("a perfect run ends when the cards do", n == p.evaluate("D.play.first.length") - 1 and "in the right place" in p.inner_text("#panel"), n)

    # the borehole: rules
    sim = p.evaluate("""()=>{const run=(street,pol)=>{let stars=[0,0,0,0];for(let i=0;i<400;i++){const s=boreNew(BORE_NAMES,street);while(!s.over)boreDay(s,pol(s));stars[boreStars(s)]++}return stars.map(x=>x/400)};
      const over=s=>s.homes.findIndex(h=>!h.told&&h.seen[s.day-1]>=3),careful=s=>{if(s.day===1&&!s.noTally)boreFavour(s,'tally');else{const o=over(s);if(o>=0)boreFavour(s,'word',o);else if(s.water<20&&!(s.pact&&s.day<=s.pact.till))boreFavour(s,'meet',1)}return s.water<22?1:2};
      return [0,1,2].map(t=>({greedy:run(t,()=>4),blind:run(t,()=>2),careful:run(t,careful)}))}""")
    check("greed always empties the tank", all(s["greedy"][0] == 1 for s in sim))
    check("being good without looking usually fails", all(s["blind"][0] > .6 for s in sim), [s["blind"] for s in sim])
    check("working people out usually wins", all(s["careful"][3] > m for s, m in zip(sim, (.95, .9, .6))), [s["careful"] for s in sim])
    check("the water never goes below nothing or above the brim", p.evaluate("(()=>{for(let i=0;i<300;i++){const s=boreNew(BORE_NAMES,i%3);while(!s.over){if(i%2)boreFavour(s,['tally','meet','word'][i%3],i%2+1);boreDay(s,1+Math.floor(Math.random()*4))}if(s.levels.some(n=>n<0||n>s.cap)||s.favours<0||new Set(s.homes.map(h=>h.kind)).size!==4||!s.homes.some(h=>h.kind==='quiet'))return false}return true})()"))
    # the borehole: play
    p.evaluate("setMode('quiz')"); p.locator(".play-card.borehole").tap(); check("only the first street is open", p.locator(".bore-street:enabled").count() == 1)
    p.locator(".bore-street").first.tap(); check("the street has a tank, four neighbours and four choices", p.locator(".bore-tank").count() == 1 and p.locator(".bore-home").count() == 4 and p.locator(".bore-take button").count() == 4 and p.locator("nav.primary").is_hidden())
    p.locator(".bore-take button").nth(1).tap(); check("a day passes, and you glimpse one neighbour", "Day 2 of 8" in p.inner_text("#panel") and "You saw" in p.inner_text(".bore-news"))
    p.locator("[data-act=boreTally]").tap(); check("one favour a day", p.locator(".bore-favours").count() == 0 and "already called in a favour" in p.inner_text("#panel"))
    p.locator(".bore-take button").nth(1).tap(); check("the list shows everybody", p.locator(".bore-home i", has_text="day 2").count() == 4)
    p.get_by_role("button", name="Have a quiet word").tap(); p.locator("button.bore-home").first.tap(); check("a quiet word gets an answer", "“" in p.inner_text(".bore-news"))
    p.locator(".bore-take button").nth(1).tap(); p.get_by_role("button", name="Call a meeting").tap(); p.get_by_role("button", name="2 each").tap(); check("a meeting makes a promise", "Everyone has promised 2" in p.inner_text("#panel"))
    p.evaluate("()=>{while(!bore.over)ACT.boreTake({dataset:{n:bore.water<22?1:2}})}"); text = p.inner_text("#panel")
    check("the ending says who they were and what it helps explain", "So that’s who they were" in text and "Ostrom" in text and p.locator(".bore-who li").count() == 4 and p.locator(".story-row").count() == 3)
    check("winning opens the next street", p.evaluate("bore.over==='wet'?saved.best['play:bore']>=1:true") and p.evaluate("(boreHome(),panel.querySelectorAll('.bore-street:enabled').length)") >= 1)
    p.locator(".play-top .back").tap(); check("leaving brings the atlas back", p.locator("nav.primary").is_visible() and p.locator(".play-cards").count() == 1)

    p.evaluate("storyGo('today/commons')"); p.evaluate("()=>{const b=panel.querySelector('.opts button, .today-opts button');b&&b.click()}"); check("the shared-field question leads to the borehole", p.locator(".story-on [data-p=borehole]").count() == 1)
    p.evaluate("storyGo('time/1945/cairo')"); check("a story in time leads to the timeline game", p.locator(".story-on [data-p=first]").count() == 1)
    check("game records survive export and reject nonsense", p.evaluate("(()=>{cleanExplorerData(JSON.parse(JSON.stringify(saved)));for(const bad of [{plays:{a:-1}},{plays:[]},{pinDay:{d:1,s:[1]}},{pinDay:{d:1,s:[1,2,3,4,'x']}}]){try{cleanExplorerData({...saved,...bad});return false}catch(e){}}return true})()"))
    check("no script errors", not errors, errors); ctx.close()

    for width, height, dark in ((320, 640, False), (390, 844, True), (1280, 800, False)):
        ctx, p, errors = app(b, width, height, dark=dark)
        bad = p.evaluate("""()=>{const bad=[],look=(n,go)=>{go();panel.querySelectorAll('details').forEach(d=>d.open=true);const small=[...panel.querySelectorAll('.play-page button, .play-page select, .play-card, .play-usuals button')].filter(e=>e.offsetParent&&(r=>r.height<43.5||r.left<-1||r.right>innerWidth+1)(e.getBoundingClientRect())).map(e=>e.textContent.slice(0,20));if(panel.scrollWidth>panel.clientWidth+1||small.length)bad.push([n,small,panel.scrollWidth-panel.clientWidth])};
          look('room',()=>{saved.plays={'game:flags:World':3,'act:qloc:Africa':1};setMode('quiz')});look('pin',()=>playStart('pin'));look('locked',()=>{pinTap=[10,10];S.quiz.onSea();document.querySelector('#pin-lock').click()});look('first',()=>playStart('first'));look('streets',()=>playStart('borehole'));look('street',()=>ACT.bore({dataset:{s:1}}));look('word',()=>ACT.boreAsk({dataset:{w:'word'}}));look('end',()=>{boreDraw();while(!bore.over)ACT.boreTake({dataset:{n:4}})});return bad}""")
        check(f"{width}px{' dark' if dark else ''}: everything fits and is big enough to tap", not bad and not errors, (bad, errors)); ctx.close()

    ctx = b.new_context(offline=True, reduced_motion="reduce"); p = ctx.new_page(); errors = []; p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto("file://" + os.path.join(A, "out", "standalone", "Mental-Map-Atlas.html") + "#play/borehole"); p.wait_for_selector("#loading", state="hidden")
    check("a shared game link works from the single file with no connection", p.locator(".bore-street").count() == 3 and not errors, errors); ctx.close(); b.close()

bad = [n for n, ok in results if not ok]
print(f"\n{len(results) - len(bad)}/{len(results)} passed")
raise SystemExit(1 if bad else 0)
