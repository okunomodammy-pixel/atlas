"""Offline story, family replies, maps, profile links and saved edits."""
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / "out/standalone/Mental-Map-Atlas.html").as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width,height,scheme in [(390,844,"dark"),(360,640,"light"),(1280,800,"light")]:
        ctx=browser.new_context(viewport=dict(width=width,height=height),offline=True,
                                color_scheme=scheme,reduced_motion="reduce")
        page=ctx.new_page()
        page.set_default_timeout(4500)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url)
        page.click('[data-dlg=family]')
        for i in range(9):
            assert page.evaluate("i=>document.querySelector('#film-heading').innerText===filmScenes[i].title",i)
            assert page.evaluate("document.querySelector('.family-film').scrollWidth<=innerWidth")
            if i==1:
                assert page.locator('.film-map circle').count()==2
            if i==6:
                assert page.locator('.film-seats i').count()==100
            page.click('[data-film=reply0]')
            line=page.inner_text(".film-line")
            page.click(f'[data-film="{i}"]')
            page.click('[data-film=reply1]')
            assert line!=page.inner_text(".film-line")
            assert page.evaluate("filmCount()")==i+1
            if i==6:
                assert page.locator('.film-seats .empty').count()==11
            if i==1:
                page.click('[data-film=place]')
                assert page.inner_text('#panel h2')=='Kaduna'
                page.click('.film-jump')
                assert page.evaluate("panel.scrollTop>0")
                page.reload()
                page.wait_for_selector('.film-invite[data-place=Kaduna]')
                assert page.evaluate('filmCount()===2')
                page.click('.film-invite')
                page.click('[data-film=reply1]')
            page.click('.family-film .primary')
        assert "Mummy" in page.inner_text('.family-film')
        assert page.locator(".film-cut p").count()==9
        page.keyboard.press("Escape")
        page.evaluate("setMode('explore');selectCountry(byC3.get('CHN'),false)")
        page.click('.film-invite')
        assert page.locator('.film-seats i').count()==100
        page.click('[data-film=close]')
        page.evaluate("selectCountry(byC3.get('JPN'),false)")
        page.click('.settle summary')
        page.click('[data-right=false]')
        assert page.is_visible('.settle-result')
        assert page.evaluate("""() => {
          const book=structuredClone(explorerBook), original=book.active;
          book.profiles.push({...activeExplorer(),id:'other',name:'Other',data:{welcomed:1}});
          return switchExplorer('other',book) && filmCount()===0 && switchExplorer(original) && filmCount()===9;
        }""")
        assert not errors,errors
        print(width, "passed")
        ctx.close()
    browser.close()
