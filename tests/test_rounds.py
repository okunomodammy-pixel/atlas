"""Exercise the offline play screen with simulated phone insets and a fixed question."""
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / "out/standalone/Mental-Map-Atlas.html").as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width, height, theme in [(390,844,"dark"),(360,640,"light"),(1280,800,"dark")]:
        context = browser.new_context(viewport={"width":width,"height":height},
                                      color_scheme=theme,offline=True,reduced_motion="reduce")
        page = context.new_page()
        page.set_default_timeout(6000)
        errors = []
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url)
        page.evaluate("closeOverlay();setMode('quiz')")
        if width==390:
            page.add_style_tag(content=".playing #panel{padding-top:47px}.round-sheet{padding-bottom:60px}")
        page.evaluate("""() => {
          const gen=GAMES.capitals.gen;
          window.restore=()=>GAMES.capitals.gen=gen;
          GAMES.capitals.gen=()=>({q:'<b>Kigali</b> is the capital of…',
             opts:['Ethiopia','Burundi','Rwanda','Somalia'],a:2,show:'646',
             why:'Kigali is the capital of Rwanda.',wrong:['','Burundi’s capital is Gitega','','']});
          saved.best['capitals:Africa']=2;
          mcGame('capitals','Africa');
        }""")
        assert page.evaluate("""[...document.querySelectorAll('.round-head,.q,.opts button')].every(el=>{
          const r=el.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight && r.right<=innerWidth
        })""")
        assert not page.is_visible('#q')
        page.click("#round-hint")
        assert "Africa" in page.inner_text("#round-clue")
        page.click('[data-j="1"]')
        assert 'Gitega' in page.inner_text("#why")
        page.click("#round-scale")
        assert "neighbours" in page.inner_text("#round-scale")
        page.click("#next")
        if width==390:
            for _ in range(9):
                page.click('[data-j="2"]')
                page.click("#next")
            assert page.inner_text(".score")=="9 / 10"
            assert page.evaluate("saved.best['capitals:Africa']===2")
            page.click("#retry-round")
            page.locator(".opts button",has_text="Rwanda").click()
            page.click("#next")
            assert page.inner_text(".score")=="1 / 1"
            assert page.evaluate("saved.best['capitals:Africa']===2")
        page.click(".round-exit")
        assert page.evaluate("S.mode==='quiz'") and 'game room' in page.inner_text('#panel').lower()
        page.evaluate("restore()")
        for name in page.evaluate("Object.keys(GAMES)"):
            page.evaluate("id=>mcGame(id,GAMES[id].single?'World':'Africa')",name)
            assert page.evaluate("panel.scrollWidth<=panel.clientWidth+1"), name
            page.locator(".round .opts button").first.click()
            assert page.is_visible("#next")
            page.click(".round-exit")
        assert not errors,errors
        print(f"{width}px {theme} passed")
        context.close()
    browser.close()
