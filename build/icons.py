"""Render app icons from Atlas land geometry. Run after npm ci with Playwright installed."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(offline=True)
    page.add_script_tag(path=root/"node_modules/d3/dist/d3.min.js")
    page.add_script_tag(path=root/"node_modules/topojson-client/dist/topojson-client.min.js")
    page.evaluate("""world=>{
      const p=d3.geoOrthographic().rotate([-11,-10]).translate([256,256]).scale(177);
      const land=topojson.merge(world,world.objects.countries.geometries);
      const path=d3.geoPath(p);
      document.body.style.margin=0;
      document.body.innerHTML=`<svg viewBox="0 0 512 512" width="100%" style="display:block">
      <defs>
        <linearGradient id="night" x2=".55" y2="1"><stop stop-color="#16556b"/><stop offset="1" stop-color="#091b37"/></linearGradient>
        <radialGradient id="ocean" cx=".3" cy=".22" r=".8"><stop stop-color="#49d2c3"/><stop offset="1" stop-color="#11677e"/></radialGradient>
        <radialGradient id="shadow"><stop offset=".68" stop-color="#032238" stop-opacity="0"/><stop offset="1" stop-color="#032238" stop-opacity=".38"/></radialGradient>
      </defs>
      <rect width="512" height="512" fill="url(#night)"/>
      <circle cx="256" cy="256" r="177" fill="url(#ocean)"/>
      <path d="${path(d3.geoGraticule().step([30,30])())}" fill="none" stroke="#ccffef" opacity=".37" stroke-width="3"/>
      <path d="${path(land)}" fill="#ffdb89" stroke="#ffdb89" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="256" cy="256" r="177" fill="url(#shadow)" stroke="#9ee6d5" stroke-width="6"/>
      <path d="M80 235C-36 402 292 313 420 188Q526 81 376 124" fill="none" stroke="#09283c" stroke-width="26" opacity=".18"/>
      <path d="M79 229C-36 396 292 307 420 182Q526 75 376 118" fill="none" stroke="#fff7da" stroke-width="14" stroke-linecap="round"/>
      <path d="M388 61Q395 105 437 110Q395 117 388 159Q381 117 339 110Q381 105 388 61" fill="#ffad4c" stroke="#15394c" stroke-width="6" stroke-linejoin="round"/>
      <circle cx="238" cy="268" r="25" fill="#f45d36" stroke="#fff8dd" stroke-width="9"/>
      </svg>`;
    }""",json.loads((root/"src/data/world.json").read_text()))
    for size in (512,192):
        page.set_viewport_size({"width":size,"height":size})
        page.screenshot(path=root/f"icon-{size}.png")
    browser.close()
