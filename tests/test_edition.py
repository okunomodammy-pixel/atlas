"""Check the five destinations, bookmarks and article view offline."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width, height, theme in [(360, 640, "light"), (390, 844, "dark"), (1280, 800, "light")]:
        p = browser.new_page(viewport={"width":width, "height":height}, offline=True,
                             reduced_motion="reduce", color_scheme=theme)
        p.set_default_timeout(6500)
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.goto(Path("out/standalone/Mental-Map-Atlas.html").resolve().as_uri())
        p.wait_for_selector("#loading", state="hidden")
        p.evaluate("closeOverlay()")
        assert p.evaluate("S.proj==='globe'")
        assert p.locator("nav.primary button span").all_inner_texts()==["Explore","Discover","Learn","Play","Passport"]
        for mode in ["course","quiz","discover","passport"]:
            p.evaluate("m=>setMode(m)",mode)
            assert p.evaluate("panel.scrollWidth<=panel.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth+1"),mode
            assert not p.is_visible("#mapwrap")
        p.click("[data-nav=discover]")
        for cat in range(7):
            p.click(f'.subjects [data-cat="{cat}"]')
            assert p.locator(".library-list li").count()
        p.click('.subjects [data-cat="2"]')
        book=p.locator(".library-list .bookmark").first
        ref=book.get_attribute("data-ref")
        book.click()
        p.click("[data-nav=passport]")
        p.reload()
        p.wait_for_selector(".passport-cover")
        assert p.locator(".library-list .bookmark").first.get_attribute("data-ref")==ref
        p.click(".library-list .bookmark")
        assert not p.locator(".library-list .bookmark").count()
        p.click("[data-nav=discover]")
        assert p.evaluate("getComputedStyle(document.querySelector('.edition-lead h3')).color===getComputedStyle(document.querySelector('.edition-hub')).color")
        p.click("[data-act=startBorder]")
        assert p.is_visible("[data-act=offer]") and p.is_visible("#mapwrap")
        p.click("[data-nav=explore]")
        assert p.is_visible("#map-return") and not p.is_visible("#panel")
        assert p.evaluate("document.querySelector('#map-dock').getBoundingClientRect().bottom<=document.querySelector('nav.primary').getBoundingClientRect().top+1 || innerWidth>860")
        p.click("#map-art")
        assert p.locator(".find").count()>0
        p.click("#map-art")
        assert not p.locator(".find").count()
        for hub in ("discover","quiz","passport"):
            p.evaluate("m=>setMode(m)",hub); assert p.evaluate("(()=>{const m=document.querySelector('.brand .mark'),r=m.getBoundingClientRect();return !r.width||document.elementFromPoint(r.left+r.width/2,r.bottom-1)===m})()"),"the page covers the logo on "+hub
        p.evaluate("selectCountry('566',false)")
        pos=p.evaluate("panel.scrollTop=380; panel.scrollTop")
        p.click("#mapbtn")
        assert pos>0 and p.is_visible("#map-return") and not p.is_visible("#panel")
        p.click("#map-return")
        assert abs(p.evaluate("panel.scrollTop")-pos)<2
        p.click("#focus-read")
        assert not p.is_visible("#mapwrap")
        p.click("#mapbtn")
        assert p.is_visible("#mapwrap")
        p.click("#map-return")
        assert not p.is_visible("#mapwrap")
        p.click("#focus-read")
        assert p.is_visible("#mapwrap") and p.evaluate("S.sel==='566'")
        # The family: a question on every country, answered on the globe, and an errand to follow.
        p.evaluate("selectCountry(byC3.get('RWA'),false)")
        assert "chairs" not in p.inner_text("#panel")
        p.click(".kin-card")
        assert p.is_visible("#mapwrap") and p.evaluate("location.hash.startsWith('#guide/RWA/')")
        assert p.is_visible(".kin-say h2")
        p.click(".guide-start")
        assert p.evaluate("location.hash==='#trip/RWA'")
        p.click("[data-pick=central]")
        assert "One border" in p.inner_text(".guide-result")
        p.evaluate("onCountryClick(byC3.get('UGA'))")
        assert "Two borders" in p.inner_text(".guide-result")
        assert p.evaluate("G.routes.selectAll('path').data()[0].geo.coordinates.length===3")
        p.click(".guide .back")
        p.click("[data-act=guideCompare]")
        assert p.is_visible(".dialog.vs")
        p.evaluate("closeOverlay()")
        p.click(".guide .back")
        assert p.evaluate("!S.quiz && S.sel===byC3.get('RWA') && !document.querySelector('.route') && !document.querySelector('.ghostshape')")
        p.evaluate("openGuide('NGA')")
        p.locator(".guide-picks button").first.click()
        assert p.is_visible(".guide-result") and p.evaluate("panel.scrollWidth<=panel.clientWidth+1")
        p.click("[data-act=startBorder]")
        assert p.is_visible("[data-act=offer]")
        p.click("[data-nav=discover]")
        p.click(".film-invite")
        assert "editor" in p.inner_text(".film-script")
        p.click(".film-script [data-film='3']")
        p.click(".film-hint summary")
        assert "Lagos" in p.inner_text(".film-hint")
        p.click("[data-film=reply1]")
        assert "Edo State" in p.inner_text(".film-cut")
        p.click("[data-film=place]")
        assert p.evaluate("S.state==='Edo'")
        p.click(".film-invite")
        assert p.is_visible(".film-cut")
        p.click("[data-film=close]")
        p.click("[data-nav=passport]")
        p.click(".film-invite")
        for j in [0,1,2,4,5,6,7,8]:
            assert p.evaluate("document.querySelector('.film-script').scrollWidth<=innerWidth")
            p.click("[data-film=reply0]")
            p.click(".film-script .primary")
        assert p.evaluate("filmCount()===9") and "One last message" in p.inner_text("#film-heading")
        p.click("[data-film=radio]")
        assert p.locator("[data-act=caseFile]").count()==5
        assert not errors, errors
        p.close()
    browser.close()
print("Atlas edition, library and reading checks passed")