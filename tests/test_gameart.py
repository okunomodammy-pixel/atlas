"""The older games: every question has a picture, none gives the answer away, and nothing is cut off."""
import os, sys

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "harness.py")).read())
fails = []


def check(name, ok, extra=""):
    print(("  ok " if ok else "FAIL ") + name + (f" · {extra}" if extra and not ok else ""), flush=True)
    if not ok: fails.append(name)


FIT = """() => { const w = innerWidth, out = [];
  if (document.documentElement.scrollWidth > w + 1 || panel.scrollWidth > panel.clientWidth + 1) out.push('scrolls sideways');
  for (const e of panel.querySelectorAll('.round-sheet,.q,.opts button,#round-hint,.round-exit,.btn,.chip,.back,.stamp,.score')) { const r = e.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > w + 1)) out.push(e.className || e.id); }
  const a = document.querySelector('.round-art'), s = document.querySelector('.round-sheet'); if (a && s && w < 861) { const last = [...a.children].at(-1).getBoundingClientRect(); if (last.height && last.bottom > s.getBoundingClientRect().top + 1) out.push('the card covers the picture'); }
  return out; }"""
with sync_playwright() as pw:
    b = pw.chromium.launch(); errors = []
    def opened(w=390, h=760, scheme="light"):
        c = b.new_context(viewport={"width": w, "height": h}, has_touch=w < 800, reduced_motion="reduce", color_scheme=scheme, service_workers="block"); p = c.new_page(); p.route("**/*", route)
        p.on("pageerror", lambda e: errors.append(str(e))); p.add_init_script("localStorage.setItem('mma.v1','{\"welcomed\":1}')")
        p.goto("http://127.0.0.1:8765/_t.html#quiz"); p.wait_for_selector("#loading", state="hidden"); p.evaluate("closeOverlay()"); return p

    p = opened(); games = p.evaluate("Object.keys(GAMES)")
    check("every old game has an icon", p.evaluate("[...Object.keys(GAMES),'trails','qloc','qnb'].every(k=>FIND_ART[GAME_ART[k]])"))
    check("each one shows it in the list", p.evaluate("panel.querySelectorAll('.play-old .play-fav').length >= 7 && [...panel.querySelectorAll('.play-fav')].every(e=>e.querySelectorAll('.find-icon').length === 1)"))
    bare, told = [], []
    for g in games:
        for _ in range(8):
            p.evaluate("g=>mcGame(g,'World')", g)
            if not p.evaluate("!!document.querySelector('.round-art svg, .round-art .bigflag, .round-art .clues')"): bare.append(g)
            # Words the picture adds, in text or in its description, must not single out one option.
            seen = p.evaluate("""() => { const a = document.querySelector('.round-art').cloneNode(true); a.querySelector('#round-hint')?.remove();
              const t = a.textContent + ' ' + [...a.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join(' '), q = document.querySelector('.q').textContent;
              const has = (s, x) => new RegExp('(?<!\\\\p{L})' + x.replace(/[^\\p{L}\\p{N} ]/gu, '.') + '(?!\\\\p{L})', 'u').test(s), o = [...document.querySelectorAll('.opts button')].map(x => x.lastChild.textContent.trim()), hit = o.filter(x => has(t, x) && !has(q, x)); return hit.length && hit.length < o.length ? hit : null; }""")
            if seen and g != "clues": told.append((g, seen))
    check("no question opens on an empty screen", not bare, bare); check("no picture names the answer", not told, told)
    fam = p.evaluate("""() => { const sizes = []; for (let i = 0; i < 12; i++) { mcGame('bigger','World'); const b = [...document.querySelectorAll('.scene path')].map(x => { const r = x.getBBox(); return Math.max(r.width, r.height); }); sizes.push(Math.max(...b) / Math.min(...b)); } return Math.max(...sizes); }""")
    check("Bigger or smaller draws both the same size before you answer", fam < 1.03, fam)
    true = p.evaluate("""() => { for (let i = 0; i < 12; i++) { mcGame('bigger','World'); document.querySelector('.opts button').click(); const [a, c] = document.querySelectorAll('.scene path'), box = x => { const r = x.getBBox(); return r.width * r.height; };
      const right = document.querySelector('#why h3').textContent, gold = [...document.querySelectorAll('.scene path')].findIndex(x => x.getAttribute('fill') === '#ffd081'), lab = document.querySelector('.scene').getAttribute('aria-label').replace(', drawn to the same scale','').split(' and '); if (!lab[gold]?.includes(right) && lab.length === 2) return [right, lab, gold]; } return true; }""")
    check("then to the same scale, with the bigger one in gold", true is True, true)

    p.evaluate("mcGame('ruled','Africa')")
    for i in range(10): p.click(".opts button"); p.click("#next")
    check("a round ends with a stamp and its score", p.locator(".round-result .stamp").count() == 1 and "/ 10" in p.inner_text(".score"))
    missed = p.locator(".round-missed li").count()
    check("missed questions are listed with their answers, and can be retried", missed == 10 - int(p.inner_text(".score").split("/")[0]) and (not missed or p.is_visible("#retry-round")))
    p.evaluate("mcGame('concepts','World')"); p.click(".opts button"); check("the idea games keep a picture after answering", p.locator(".round-art .scene").count() == 1)

    p.evaluate("setMode('quiz'); ACT.qstates()"); name = p.inner_text(".q b")
    p.evaluate("n=>S.quiz.onState(G.states.selectAll('path').data().map(d=>d.properties.name).find(s=>stName(s)!==n))", name)
    check("a wrong state is explained in the panel and marked in the row", name in p.inner_text(".drill-say") and p.locator(".drill-track .far").count() == 1)
    p.evaluate("setMode('quiz')"); check("leaving the states game puts the rest of the world back", p.evaluate("G.countries.selectAll('path.dim').size()") == 0)
    p.evaluate("ACT.drillState({dataset:{k:'Nassarawa'}})"); check("a missed state opens its own page", "Nasarawa" in p.inner_text("#panel h2"))
    p.evaluate("ACT.qnb()"); check("the neighbour check waits for a tap", p.is_disabled("[data-act=qnbcheck]"))
    p.evaluate("S.quiz.onClick([...featByKey.keys()].find(k=>byKey.get(k)&&!panel.querySelector('.q b').textContent.includes(nameOf(k))))"); check("then says how many you picked", "1" in p.inner_text("[data-act=qnbcheck]") and p.is_enabled("[data-act=qnbcheck]"))
    foods = p.evaluate("baskets.map(b=>foodArt(b[0]))"); check("each food at the market has its own picture", len(set(foods)) == 4 and len(foods) == 4)
    p.evaluate("ACT.market()"); p.click("#market-choices button"); check("the market gives a receipt with the gap", p.locator(".receipt div").count() == 3 and "Gap" in p.inner_text(".receipt"))
    p.evaluate("ACT.trails()"); check("trails show both flags", p.locator(".trail-list .trail-flags").count() == 8)
    p.evaluate("ACT.summit()"); check("each negotiation has its picture", p.locator(".talk-row .talk-art").count() == 3)
    for go in ("trails", "market", "summit", "qstates", "qnb"): p.evaluate(f"ACT.{go}()"); check(f"{go}: the way back says Games", "← Games" in p.inner_text("#panel .back"))

    wide = []
    for w, h, scheme in ((320, 568, "dark"), (390, 760, "light"), (1280, 800, "light")):
        q = opened(w, h, scheme)
        for g in games:
            for step in ("", "document.querySelector('.opts button').click()"):
                q.evaluate("([g,s])=>{ if (!s) mcGame(g,'Africa'); else document.querySelector('.opts button').click(); }", [g, step]); bad = q.evaluate(FIT)
                if bad: wide.append((w, g, bool(step), bad))
        for go in ("ACT.trails()", "ACT.market()", "ACT.summit()", "ACT.qstates()", "ACT.qnb()", "ACT.qloc({dataset:{scope:'Africa'}})", "ACT.deal({dataset:{id:0}})"):
            q.evaluate("()=>{setMode('quiz');" + go + "}"); bad = q.evaluate(FIT)
            if bad: wide.append((w, go, bad))
        q.context.close()
    check("nothing is cut off or covered at 320, 390 or 1280, before or after answering", not wide, wide)
    check("no errors", not errors, errors); b.close()
print("FAILED: " + "; ".join(fails) if fails else "All older games checks passed"); sys.exit(bool(fails))
