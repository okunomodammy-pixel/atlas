"""Exercise the shipped offline page, including responsive panels and print."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width":390,"height":844}, color_scheme="dark",offline=True)
    errors = []
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.set_default_timeout(4000)
    page.goto((Path(__file__).resolve().parents[1]/"out/standalone/Mental-Map-Atlas.html").as_uri())
    page.wait_for_selector("#loading",state="hidden")
    page.evaluate("closeOverlay()")
    click=page.click
    assert page.input_value("#proj")=="globe" and page.is_visible(".orb .sphere")
    assert page.locator('link[rel="apple-touch-icon"]').count()==1
    click("#layersbtn")
    click('[data-style="city"]')
    assert page.is_checked("#L-cities") and not page.is_checked("#L-lines")
    click('[data-style="grid"]')
    page.select_option("#proj","equal")
    click("#layerDone")
    click("#map-return")
    click("#quickbtn")
    click('[data-jump="0"]')
    assert page.input_value("#proj")=="globe"
    click("#jump")
    click('[data-jump="10"]')
    click('[data-city="Accra"]')
    assert "Lagos → Accra" in page.inner_text("#flightout")
    click("#mapbtn")
    page.wait_for_timeout(350)
    click("#map-return")
    click("#splitbtn")
    assert page.get_attribute("#splitbtn","aria-pressed")=="true"
    click('[data-nav="explore"]')
    click("#map-return")
    click(".lab-cover")
    assert page.locator("[data-act=caseFile]").count()==5,errors
    for i in range(5):
        click(f'[data-act=caseFile][data-i="{i}"]')
        click('[data-pick="0"]')
        click("[data-act=field]")
    click("[data-act=trade]")
    assert "5% of all exports" in page.inner_text("#lab-out"),errors
    click('[data-side="1"]')
    assert "13% of all imports" in page.inner_text("#lab-out")
    click('[data-tab="1"]')
    assert "Gross government debt" in page.inner_text("#panel")
    click('[data-tab="2"]')
    assert "Refugees hosted here" in page.inner_text("#panel")
    page.select_option("#lab-place","GHA")
    click("[data-act=field]")
    click("[data-act=postcards]")
    assert page.locator("[data-place]").count()==37
    click('[data-place="Kaduna"]')
    assert page.locator(".lab-dots .filled").count()==22
    click("[data-act=stamp]")
    assert page.evaluate("saved.stamps.Kaduna")
    assert page.evaluate("Object.keys(dispatches).every(k=>stateStamp(k).includes('<path'))")
    assert page.evaluate("panel.scrollWidth <= panel.clientWidth"), "Postcard overflows on mobile"
    assert page.evaluate("Object.keys(MPIS().states).every(k=>stateDispatch(k).includes('lab-dots'))")
    page.evaluate("ACT.field()")
    click("[data-act=sheets]")
    page.evaluate("window.print=()=>{}")
    for lesson in page.evaluate("COURSE_IDS"):
        page.select_option("#lab-lesson",lesson)
        assert page.locator("#lab-preview li").count()>=3,lesson
    page.check("#lab-key")
    click("[data-act=makeSheet]")
    assert page.locator(".lab-paper article").count()==2
    assert len(page.pdf(format="A4"))>5000
    click("[data-act=reviewRound]")
    click(".opts button")
    assert page.evaluate("Object.keys(saved.srs).length===1"),errors
    assert not errors,errors
    print("Field trips passed")
    browser.close()
