"""Build the atlas from src/ into out/.

  out/dist/index.html                  data embedded, libraries from CDN (used for the Claude artifact copy and tests)
  out/standalone/Mental-Map-Atlas.html libraries and every map inlined too: one file that works anywhere
  out/site/                            what is published: index.html, history.json (maps loaded on demand), sw.js, icons
  out/standalone/mental-map-atlas-site.zip  the same published files, zipped

Run from anywhere:  python3 build/dist.py
Needs:              npm ci  (d3 and topojson-client, pinned by package-lock.json)
"""
import json, os, zipfile, hashlib, re, shutil
from site_version import make_worker
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # repo root
NM=os.path.join(R,"node_modules")
O=os.path.join(R,"out")
s=open(f"{R}/src/index.html").read()
s=s.replace("/* __JOURNEYS_CSS__ */", open(f"{R}/src/journeys.css").read())
s=s.replace("/* __JOURNEYS_JS__ */", open(f"{R}/src/journeys.js").read())
s=s.replace("/* __TODAY_CSS__ */", open(f"{R}/src/today.css").read())
def pictures(folder):
    """The family and the explorers' pictures."""
    import base64, glob, os
    return ", ".join(f'"{os.path.basename(f)[:-5]}": "data:image/webp;base64,{base64.b64encode(open(f,"rb").read()).decode()}"' for f in sorted(glob.glob(f"{R}/src/{folder}/*.webp")))
def stickers():
    """Only the stickers a pack or a story uses travel with the page."""
    import base64, json
    packs=[t for t in json.load(open(f"{R}/src/data/threads.json"))["threads"] if t.get("pack")]
    names=sorted({n for t in packs for st in [t["pack"]["face"], t["pack"]["last"], *(x["sticker"] for x in t["stops"])] for n in st if n[0]!="#"})
    stories=json.load(open(f"{R}/src/data/finds.json"))["wonders"]+[p for y in json.load(open(f"{R}/src/data/time.json"))["years"].values() for p in y["places"]]
    stories+=json.load(open(f"{R}/src/data/finds.json"))["race"]["places"]+json.load(open(f"{R}/src/data/sea.json"))["gates"]
    names=sorted({*names, *(p["art"][3:] for p in stories if p["art"].startswith("st-"))})
    return ", ".join(f'"{n}": "data:image/webp;base64,{base64.b64encode(open(f"{R}/src/stickers/{n}.webp","rb").read()).decode()}"' for n in names)
import base64
s=s.replace("__LOGO__", "data:image/webp;base64,"+base64.b64encode(open(f"{R}/src/logo.webp","rb").read()).decode())
s=s.replace("/* __TODAY_JS__ */", open(f"{R}/src/today.js").read())
s=s.replace("/* __FINDS_CSS__ */", open(f"{R}/src/finds.css").read())
s=s.replace("/* __FINDS_JS__ */", open(f"{R}/src/finds.js").read().replace("/* __STICKERS__ */", stickers()))
s=s.replace("/* __TIME_CSS__ */", open(f"{R}/src/time.css").read())
s=s.replace("/* __TIME_JS__ */", open(f"{R}/src/time.js").read())
s=s.replace("/* __THREADS_CSS__ */", open(f"{R}/src/threads.css").read()+open(f"{R}/src/packs.css").read())
s=s.replace("/* __THREADS_JS__ */", open(f"{R}/src/threads.js").read()+open(f"{R}/src/packscenes.js").read()+open(f"{R}/src/packs.js").read())
s=s.replace("/* __AWAKE_CSS__ */", open(f"{R}/src/awake.css").read())
s=s.replace("/* __AWAKE_JS__ */", open(f"{R}/src/awake.js").read())
s=s.replace("/* __SEA_CSS__ */", open(f"{R}/src/sea.css").read())
s=s.replace("/* __SEA_JS__ */", open(f"{R}/src/sea.js").read())
s=s.replace("/* __LINKS_CSS__ */", open(f"{R}/src/links.css").read())
s=s.replace("/* __LINKS_JS__ */", open(f"{R}/src/links.js").read())
s=s.replace("/* __PLAY_CSS__ */", open(f"{R}/src/play.css").read()+open(f"{R}/src/forward.css").read()+open(f"{R}/src/chats.css").read()+open(f"{R}/src/gameart.css").read())
s=s.replace("/* __PLAY_JS__ */", open(f"{R}/src/play.js").read()+open(f"{R}/src/forward.js").read().replace("/* __PHOTOS__ */", pictures("photos"))+open(f"{R}/src/chats.js").read()+open(f"{R}/src/gameart.js").read())
s=s.replace("/* __FAMILY_CSS__ */", open(f"{R}/src/family.css").read())
s=s.replace("/* __EXPLORERS_JS__ */", open(f"{R}/src/explorers.js").read().replace("/* __PORTRAITS__ */", pictures("portraits")))
s=s.replace("/* __OFFLINE_JS__ */", open(f"{R}/src/offline.js").read())
s=s.replace("/* __CONTENT_JS__ */", open(f"{R}/src/content.js").read())
s=s.replace("/* __TRAILS_JS__ */", open(f"{R}/src/trails.js").read())
s=s.replace("/* __ROUNDS_JS__ */", open(f"{R}/src/rounds.js").read())
s=s.replace("/* __ROUNDS_CSS__ */", open(f"{R}/src/rounds.css").read())
s=s.replace("/* __FILM_JS__ */", open(f"{R}/src/film.js").read()+"\n"+open(f"{R}/src/kin.js").read())
s=s.replace("/* __FILM_CSS__ */", open(f"{R}/src/film.css").read()+"\n"+open(f"{R}/src/kin.css").read())
s=s.replace("/* __LAB_JS__ */", open(f"{R}/src/lab.js").read())
s=s.replace("/* __LAB_CSS__ */", open(f"{R}/src/lab.css").read())
s=s.replace("/* __POCKET_JS__ */", open(f"{R}/src/pocket.js").read())
s=s.replace("/* __SUMMIT_JS__ */", open(f"{R}/src/summit.js").read())
s=s.replace("/* __POCKET_CSS__ */", open(f"{R}/src/pocket.css").read())
s=s.replace("/* __STATE_DATA__ */", open(f"{R}/src/data/state-series.json").read())
s=s.replace("/* __SUMMIT_CSS__ */", open(f"{R}/src/summit.css").read())
s=s.replace("/* __EDITION_CSS__ */", open(f"{R}/src/edition.css").read())
s=s.replace("/* __EDITION_JS__ */", open(f"{R}/src/edition.js").read())
# data is embedded without the spaces that make the source files readable
def coarser(topo,by=3):
    """Round a quantised TopoJSON grid to every third step (about 1 km), far finer than the small-scale maps it draws."""
    for a in topo["arcs"]:
        x=y=px=py=0; out=[]
        for i,(dx,dy) in enumerate(a):
            x+=dx; y+=dy; qx,qy=round(x/by),round(y/by)
            if i==0 or len(a)<9 or (qx,qy)!=(px,py) or i==len(a)-1: out.append([qx-px,qy-py])
            px,py=qx,qy
        a[:]=out
    topo["transform"]["scale"]=[v*by for v in topo["transform"]["scale"]]
def load(p):
    d=json.load(open(p))
    if p.endswith("/hist.json"): [coarser(t) for t in d.values()]
    return d
pack=lambda p: json.dumps(load(p),ensure_ascii=False,separators=(",",":")).replace("</","<\\/")
blocks="".join(f'<script type="application/json" id="d-{n}">'+pack(f"{R}/src/data/{n}.json")+'</script>\n' for n in ["world","facts","physical","cities","nigeria","hist","wpp","econ","now","journeys","phone","today","finds","time","threads","sea","play","chats","awake","partners"])
# figures from the automatic pipeline (pipeline/run.py); optional: the app falls back without it
PL=os.path.join(R,"data","atlas","pipeline.json")
if os.path.exists(PL) and "--no-pipeline" not in __import__("sys").argv:
    blocks+='<script type="application/json" id="d-pipeline">'+open(PL).read().replace("</","<\\/")+'</script>\n'

i=s.index('<script src="https://cdnjs')
art=s[:i]+blocks+s[i:]
os.makedirs(f"{O}/dist",exist_ok=True); open(f"{O}/dist/index.html","w").write(art)
# standalone: full document, libraries inlined, works offline in any browser
d3=open(f"{NM}/d3/dist/d3.min.js").read(); tj=open(f"{NM}/topojson-client/dist/topojson-client.min.js").read()
st=art.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js"></script>','<script>'+d3.replace("</script","<\\/script")+'</script>')
st=st.replace('<script src="https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js"></script>','<script>'+tj+'</script>')
assert "cdnjs" not in st and "jsdelivr" not in st
head='<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="description" content="An interactive world atlas and geography course: explore every country, learn how the map was made, and test yourself with games."><meta name="theme-color" content="#0D6070"><meta property="og:title" content="Mental Map Atlas"><meta property="og:description" content="Meet Nigeria again in five stops, explore the world, and build your mental map with stories and games."><meta property="og:type" content="website"><meta property="og:image" content="https://okunomodammy-pixel.github.io/atlas/og.png"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Ccircle cx=%2216%22 cy=%2216%22 r=%2215%22 fill=%22%230D6070%22/%3E%3Cpath d=%22M3 16h26M16 3c4 4 5.5 8.5 5.5 13S20 25 16 29M16 3c-4 4-5.5 8.5-5.5 13S12 25 16 29%22 fill=%22none%22 stroke=%22white%22 stroke-width=%221.8%22/%3E%3Ccircle cx=%2221%22 cy=%2212%22 r=%223%22 fill=%22%23F0A43A%22/%3E%3C/svg%3E"><style>:root{color-scheme:light;}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>\n'
st=head+'<meta name="atlas-installable" content="1"><link rel="apple-touch-icon" sizes="192x192" href="icon-192.png?v=globe">'+st.replace("<title>","<title>",1)
# move everything up to first <div class="app"> into head
j=st.index('<div class="app"'); st=st[:j]+"</head><body>\n"+st[j:]+"\n</body></html>\n"
os.makedirs(f"{O}/standalone",exist_ok=True)
open(f"{O}/standalone/Mental-Map-Atlas.html","w").write(st)
# the published page: the same document, with the history maps moved to a file that loads when they are first opened
hist=pack(f"{R}/src/data/hist.json"); block='<script type="application/json" id="d-hist">'+hist+'</script>\n'
assert st.count(block)==1
page=st.replace(block,""); hist=hist.replace("<\\/","</")
os.makedirs(f"{O}/site",exist_ok=True); open(f"{O}/site/index.html","w").write(page); open(f"{O}/site/history.json","w").write(hist)
assets=["manifest.webmanifest","icon-192.png","icon-512.png","og.png"]
worker=make_worker(page.encode("utf-8"),open(f"{R}/sw.js").read(),{**{name:open(f"{R}/{name}","rb").read() for name in assets},"history.json":hist.encode("utf-8")})["worker"]
open(f"{O}/site/sw.js","w").write(worker)
for name in assets: shutil.copy(f"{R}/{name}",f"{O}/site/{name}")
with zipfile.ZipFile(f"{O}/standalone/mental-map-atlas-site.zip","w",zipfile.ZIP_DEFLATED) as z:
    z.writestr("index.html", page);z.writestr("history.json",hist);z.writestr("sw.js",worker)
    for name in assets:z.write(f"{R}/{name}",name)
print(len(art.encode("utf-8")), len(st.encode("utf-8")), len(page.encode("utf-8")), os.path.getsize(f"{O}/standalone/mental-map-atlas-site.zip"))
