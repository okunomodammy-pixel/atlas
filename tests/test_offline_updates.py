"""Real service-worker installation, offline navigation, waiting updates and failure recovery."""
import hashlib
import http.server
import os
import re
import threading
import time
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from build.site_version import make_worker
BASE=(ROOT/'out/site/index.html').read_bytes()
HISTORY=(ROOT/'out/site/history.json').read_bytes()
WORKER=(ROOT/'sw.js').read_text()
versions={1:BASE,2:BASE.replace(b'"title":"Meet Nigeria again"',b'"title":"Meet Nigeria again - edition two"',1),3:BASE.replace(b'"title":"Meet Nigeria again"',b'"title":"Meet Nigeria again - edition three"',1)}
versions[4]=versions[3]
versions[0]=BASE.replace(b'offlineState.applying=true;location.reload();',b'') # as before: it could not reload itself
assert versions[0]!=BASE
assert len({versions[1],versions[2],versions[3]})==3,'the test editions must differ from the real bundle'
results=[]
def check(name,ok,detail=''):
    results.append((name,bool(ok)));print(('PASS ' if ok else 'FAIL ')+name+('  '+str(detail) if detail else ''),flush=True)
class Site(http.server.BaseHTTPRequestHandler):
    version=1
    fail_asset=False
    def log_message(self,*args):pass
    def do_GET(self):
        path=self.path.split('?')[0]
        if path in ['/atlas/','/atlas/index.html']:
            body=versions[Site.version];kind='text/html; charset=utf-8'
        elif path=='/atlas/sw.js':
            source=WORKER+('\n// worker-only update\n' if Site.version==4 else '')
            body=make_worker(versions[Site.version],source,{**{n:(ROOT/n).read_bytes() for n in ['manifest.webmanifest','icon-192.png','icon-512.png','og.png']},'history.json':HISTORY})['worker'].encode();kind='application/javascript'
        elif path=='/atlas/history.json':body=HISTORY;kind='application/json'
        elif path.startswith('/atlas/') and path.rsplit('/',1)[-1] in ['manifest.webmanifest','icon-192.png','icon-512.png']:
            if Site.fail_asset and path.endswith('icon-512.png'):
                self.send_response(503);self.end_headers();return
            name=path.rsplit('/',1)[-1];body=(ROOT/name).read_bytes();kind='image/png' if name.endswith('.png') else 'application/manifest+json'
        else:self.send_response(404);self.send_header('Content-Type','text/plain');self.end_headers();self.wfile.write(b'Not found');return
        self.send_response(200);self.send_header('Content-Type',kind);self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
server=http.server.ThreadingHTTPServer(('127.0.0.1',8774),Site);threading.Thread(target=server.serve_forever,daemon=True).start()
URL='http://127.0.0.1:8774/atlas/'
try:
 with sync_playwright() as pw:
    b=pw.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce');p=ctx.new_page();errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('**/fonts.g*/*',lambda r:r.abort())
    p.goto(URL);p.wait_for_selector('#loading',state='hidden');p.evaluate('closeOverlay()')
    p.wait_for_function('offlineState.ready',timeout=30000)
    check('published bundle reports confirmed offline readiness',p.evaluate('offlineState.ready'))
    keys=p.evaluate("async()=>{const n=(await caches.keys()).find(k=>k.startsWith('atlas:'));return (await (await caches.open(n)).keys()).map(r=>r.url)}")
    check('cache holds one canonical document, the history maps and three bounded assets',len(keys)==5 and any(u.endswith('history.json') for u in keys) and sum(u.endswith('index.html') for u in keys)==1 and not any(u.endswith('/atlas/') for u in keys),keys)
    p.evaluate("markSeen('566');journeyRecord().notes.lagos='Kept through the update';store.set(saved)")
    ctx.set_offline(True);started=time.monotonic();p.reload();p.wait_for_selector('#loading',state='hidden',timeout=10000)
    check('offline reopening uses the cache without waiting for a network timeout',time.monotonic()-started<8)
    p.click("#map-return")
    p.click('#panel [data-act=jresume]');check('offline journey and saved notes reopen',p.evaluate("journeyRecord().notes.lagos==='Kept through the update'"))
    p.evaluate("setMode('time')");p.wait_for_selector('.hpoly',state='attached',timeout=15000)
    check('the history maps open with the network off, though they are a separate file',p.evaluate("!document.getElementById('d-hist') && document.querySelectorAll('.hpoly').length>100"))
    p.goto(URL+'index.html?offline-route=1');p.wait_for_selector('#loading',state='hidden',timeout=10000)
    check('query-string navigation reuses the same document cache',p.evaluate("async()=>{const n=(await caches.keys()).find(k=>k.startsWith('atlas:'));return (await (await caches.open(n)).keys()).length===5}"))
    ctx.set_offline(False);p.wait_for_function('!!offlineState.registration');
    p.evaluate("async()=>{await (await caches.open('unrelated-app')).put('/other/data',new Response('keep'));await (await caches.open('mma-other')).put('/elsewhere/index.html',new Response('keep'));}")
    p.click('#map-return') if p.is_visible('#map-return') else p.mouse.click(5,5)
    Site.version=2;p.evaluate('offlineState.registration.update()');p.wait_for_function('offlineState.update',timeout=30000)
    check('a new version never interrupts somebody who has started',not p.evaluate("D.journeys.title.includes('edition two')"))
    check('and asks nothing of them',not p.locator('#update-bar,#offline-apply,.atlas-update').count())
    p.evaluate("(()=>{window.realSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===store.key)throw new DOMException('full','QuotaExceededError');return realSet.call(this,k,v)};})()")
    p.evaluate('atlasFresh(true)');check('failed progress saving prevents an update reload',p.evaluate('!offlineState.applying && offlineState.update'))
    p.evaluate('(()=>{Storage.prototype.setItem=realSet;})()');p.evaluate("document.querySelector('.app').classList.add('playing');atlasFresh(true)");check('a game is never cut short',p.evaluate('!offlineState.applying'))
    p.reload(wait_until='commit');p.wait_for_function("typeof D!=='undefined' && !!D.journeys && D.journeys.title.includes('edition two')",timeout=30000);p.wait_for_function("typeof offlineState!=='undefined' && offlineState.ready")
    check('one refresh shows the new version',True)
    check('the new version keeps notes and progress',p.evaluate("saved.seen.includes('566') && journeyRecord().notes.lagos==='Kept through the update'"))
    check('caches that belong to other things are left alone',p.evaluate("caches.keys().then(k=>k.includes('unrelated-app')&&k.includes('mma-other'))"))
    result=p.evaluate("async()=>{const r=await fetch('missing.png');return {status:r.status,type:r.headers.get('content-type'),text:await r.text()}}")
    check('a missing asset is not answered with cached HTML',result['status']==404 and '<html' not in result['text'].lower())
    Site.version=3;Site.fail_asset=True;p.evaluate('offlineState.registration.update()');p.wait_for_function('!!offlineState.error',timeout=30000)
    check('an incomplete new download keeps the previous app active',p.evaluate("async()=>D.journeys.title.includes('edition two') && !offlineState.update && (await (await fetch('index.html')).text()).includes('edition two')"))
    ctx.set_offline(True);p.reload();p.wait_for_selector('#loading',state='hidden',timeout=10000)
    check('the last good version still opens offline after a failed update',p.evaluate("D.journeys.title.includes('edition two') && journeyRecord().notes.lagos==='Kept through the update'"))
    ctx.set_offline(False);Site.fail_asset=False;p.wait_for_function('!!offlineState.registration');p.evaluate('void offlineState.registration.update()');p.wait_for_function("typeof D!=='undefined' && !!D.journeys && D.journeys.title.includes('edition three')",timeout=30000);p.wait_for_function("typeof offlineState!=='undefined' && offlineState.ready")
    check('a retry finishes the failed update, and an untouched atlas switches to it by itself',True)
    Site.version=4;Site.fail_asset=True;p.evaluate('offlineState.registration.update()');p.wait_for_function('!!offlineState.error',timeout=30000)
    ctx.set_offline(True);p.reload();p.wait_for_selector('#loading',state='hidden',timeout=10000)
    check('a failed worker-only update cannot delete the active document cache',p.evaluate("D.journeys.title.includes('edition three') && journeyRecord().notes.lagos==='Kept through the update'"))
    ctx.set_offline(False);Site.fail_asset=False;p.wait_for_function('!!offlineState.registration');old=p.evaluate("async()=>(await caches.keys()).find(k=>k.startsWith('atlas:'))");p.evaluate('void offlineState.registration.update()')
    p.wait_for_function("old=>caches.keys().then(k=>k.some(n=>n.startsWith('atlas:')&&n!==old))",arg=old,timeout=30000);p.wait_for_function("typeof offlineState!=='undefined' && offlineState.ready && !offlineState.applying")
    check('a worker-only update is taken up too, with the notes kept',p.evaluate("journeyRecord().notes.lagos==='Kept through the update'"))
    check('installed/offline/update flows have no script errors',not errors,errors)
    ctx.close();Site.version=0;Site.fail_asset=False;ctx=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce');p=ctx.new_page();p.route('**/fonts.g*/*',lambda r:r.abort())
    p.goto(URL);p.wait_for_selector('#loading',state='hidden');p.wait_for_function('offlineState.ready',timeout=30000);p.evaluate("closeOverlay();markSeen('566');store.set(saved)")
    Site.version=2;p.evaluate('void offlineState.registration.update()');p.wait_for_function('!!offlineState.registration.waiting',timeout=30000)
    p.reload(wait_until='commit');p.wait_for_function("typeof D!=='undefined' && !!D.journeys && D.journeys.title.includes('edition two')",timeout=15000)
    check('an atlas from before this change shows the new version after one refresh, with its progress',p.evaluate("saved.seen.includes('566')"))
    p.goto('about:blank');p.wait_for_timeout(1500);p.goto(URL,wait_until='commit');p.wait_for_function("typeof offlineState!=='undefined' && offlineState.ready",timeout=20000);p.wait_for_function("caches.keys().then(k=>k.filter(n=>n.startsWith('atlas:')).length===1)",timeout=20000)
    check('closing the atlas lets the new worker take over and clear the old copy',p.evaluate("D.journeys.title.includes('edition two') && !offlineState.registration.waiting"))
    ctx.close()
    # Left open, put away and picked up again: how most people come back to it on a phone.
    AWAY="""ms=>{const real=Date.now,show=v=>Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>v});show('hidden');document.dispatchEvent(new Event('visibilitychange'));Date.now=()=>real()+ms;show('visible');document.dispatchEvent(new Event('visibilitychange'));}"""
    def left_open(where,ms,late=False,tap=False):
        Site.version=1;ctx=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce');p=ctx.new_page();p.route('**/fonts.g*/*',lambda r:r.abort())
        p.goto(URL);p.wait_for_selector('#loading',state='hidden');p.evaluate('closeOverlay()');p.wait_for_function('offlineState.ready',timeout=30000);p.mouse.click(5,300);p.evaluate(where);Site.version=2
        if not late:p.evaluate('void offlineState.registration.update()');p.wait_for_function('offlineState.update',timeout=30000)
        p.evaluate(AWAY,ms)
        if tap:p.mouse.click(5,300)
        try:p.wait_for_function("typeof D!=='undefined' && !!D.journeys && D.journeys.title.includes('edition two')",timeout=15000 if not tap and ms>=3600000 or 'awake' in where and not tap else 4000);new=True
        except Exception:new=False
        at=p.evaluate('location.hash');ctx.close();return new,at
    new,at=left_open("setMode('awake')",120000);check('left on Who’s up, it comes back new, and still on Who’s up',new and at=='#awake',(new,at))
    check('a version found on the way back is taken up at once',left_open("setMode('awake')",120000,late=True)[0])
    check('but not once somebody has started again',not left_open("setMode('explore')",120000,late=True,tap=True)[0])
    check('a game put down for two minutes is still there',not left_open("playStart('forwarded')",120000)[0])
    check('a game put down for hours gives way to the new version',left_open("playStart('forwarded')",4*3600000)[0])
    b.close()
finally:server.shutdown()
failed=[n for n,ok in results if not ok];print(f'\n{len(results)-len(failed)}/{len(results)} offline-update checks passed',flush=True);raise SystemExit(1 if failed else 0)
