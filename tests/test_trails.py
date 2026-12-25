"""Offline first visit, all shortest paths, return trips and explorer isolation."""
from pathlib import Path
from playwright.sync_api import sync_playwright

site = Path(__file__).resolve().parents[1] / "out/standalone/Mental-Map-Atlas.html"
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width, height, scheme in [(360, 640, "light"), (1280, 800, "dark")]:
        context = browser.new_context(viewport={"width": width, "height": height},
                                      offline=True, color_scheme=scheme, reduced_motion="reduce")
        p = context.new_page()
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.set_default_timeout(5000)
        p.goto(site.as_uri())
        p.wait_for_selector('#loading', state='hidden')
        p.evaluate("closeOverlay();setMode('quiz')")
        p.click(".play-old > summary")
        p.click('.play-old [data-act="trails"]')
        assert p.locator(".trail-list button").count() == 8
        p.click('[data-id="0"]')
        p.evaluate("onCountryClick('288')")
        assert 'neighbour' in p.inner_text(".trail-status")
        p.click('[data-act="trailHint"]')
        assert 'Benin' in p.inner_text(".trail-status")
        p.click('[data-key="562"]')
        p.evaluate("onCountryClick('566')")
        for i, length in enumerate([3, 2, 3, 2, 5, 2, 3, 4]):
            route = p.evaluate("""id => {
              const {start,goal,distance,edges} = trailGraph(id);
              let k=start, steps=[start];
              while(k!==goal && steps.length<10) {
                k=edges.get(k).find(n=>distance.get(n)===distance.get(k)-1);
                steps.push(k);
              }
              return steps;
            }""", i)
            assert len(route) == length + 1
            if i == 0:
                route = ["566", "562"] + route
            for key in route[3 if i == 0 else 1:]:
                p.click(f'.trail-options [data-key="{key}"]')
            assert p.evaluate("i=>saved.best[trailGraph(i).key]", i) == len(route)-1
            p.click('[data-act="trailRecall"]')
            assert p.evaluate("G.countrylabels.attr('display')==='none'")
            p.evaluate("onCountryClick('000')")
            assert "Think back" in p.inner_text(".trail-status")
            for key in reversed(route[:-1]):
                p.click(f'.trail-options [data-key="{key}"]')
            assert "Back in" in p.inner_text("#panel h2")
            assert p.evaluate("!G.countrylabels.attr('display') && document.documentElement.scrollWidth<=innerWidth")
            p.click('[data-act="trailStart"]')
        p.reload()
        p.wait_for_selector('#loading', state='hidden')
        assert p.evaluate("saved.best['trail:NGA-GHA']===5")
        assert p.evaluate("""() => {
          const book=structuredClone(explorerBook);
          book.profiles.push({...activeExplorer(),id:'second',name:'Second',data:{welcomed:1}});
          return switchExplorer('second',book) && !saved.best['trail:NGA-GHA'];
        }""")
        assert not errors, errors
        context.close()
        print(f"{width}px {scheme}: all eight trails passed")
    browser.close()
