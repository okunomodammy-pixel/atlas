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
        p.click("[data-act=startBorder]")
        assert p.is_visible("[data-act=offer]") and p.is_visible("#mapwrap")
        p.click("[data-nav=explore]")
        p.evaluate("selectCountry('566',false)")
        p.click("#focus-read")
        assert not p.is_visible("#mapwrap")
        p.click("#focus-read")
        assert p.is_visible("#mapwrap") and p.evaluate("S.sel==='566'")
        assert not errors, errors
        p.close()
    browser.close()
print("Atlas edition, library and reading checks passed")