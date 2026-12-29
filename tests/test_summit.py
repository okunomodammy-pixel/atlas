"""Regression checks against the offline build at phone width."""
from pathlib import Path
from playwright.sync_api import sync_playwright

url = Path("out/standalone/Mental-Map-Atlas.html").resolve().as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    p = browser.new_page(viewport={"width": 390, "height": 844}, offline=True,
                         reduced_motion="reduce")
    p.set_default_timeout(5000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(url + "#s/Anambra")
    p.wait_for_selector(".lens", state="attached")
    p.evaluate("closeOverlay()")
    for selector in ["#mapbtn", "#readingbtn"]:
        if selector == "#readingbtn": p.click("#map-return")
        p.click(selector)
        p.wait_for_timeout(450)
        assert p.evaluate("""() => {
          const s=document.querySelector('path.state.on').getBoundingClientRect();
          const r=document.querySelector('#mapwrap').getBoundingClientRect();
          return S.proj==='globe' && S.state==='Anambra' && S.k>30 &&
            Math.abs(s.left+s.width/2-r.width/2)<40 && s.top>r.top &&
            s.bottom<r.bottom && document.querySelector('#legend').hidden;
        }""")
    p.click(".lens>summary")
    p.select_option("#state-peer", "Borno")
    assert "No figure" in p.inner_text("#lens-body")
    assert "3,079.17" in p.inner_text("#lens-body")
    p.click("[data-act=peerVisit]")
    assert p.evaluate("S.state==='Borno'")
    p.click("[data-nav=quiz]")
    p.click("[data-act=market]")
    for i in range(4):
        p.click("#market-choices button")
        assert "₦" in p.inner_text("#receipt")
        p.click("#next-food")
    p.click('#panel [data-mode-go="quiz"]')
    p.click("[data-act=summit]")
    assert p.evaluate("location.hash==='#summit'")
    for i in range(3):
        p.click(f'[data-act=deal][data-id="{i}"]')
        assert p.evaluate("panel.scrollWidth<=panel.clientWidth")
        for move in [0, 0, 2]:
            p.click(f'[data-offer="{move}"]')
        assert p.locator(".deal li").count() == 3
        p.click("[data-act=summit]")
    # Exercise all 36 paths and ensure no mission is unwinnable or automatic.
    assert p.evaluate("""summits.every((m,id)=>{
      let wins=0;
      for(let a=0;a<2;a++) for(let b=0;b<2;b++) for(let c=0;c<3;c++){
        displayDeal(id,[a,b,c]);
        if(panel.innerText.includes('Two signatures. Deal!')) wins++;
      }
      return wins>0 && wins<12 && saved.summits[id];
    })""")
    p.reload()
    p.wait_for_selector("[data-act=deal]")
    assert p.evaluate("Object.keys(saved.summits).length===3")
    assert not errors, errors
    browser.close()
print("State focus, comparison, market, 36 negotiations and saved progress passed")
