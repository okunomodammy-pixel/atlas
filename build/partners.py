"""Rebuild offline trade shares from the CIA World Factbook archive.
python build/partners.py /path/to/factbook.json (144d6977b2b01ac1cbd220de754c0a005616760b)
"""
import json, re, sys
from pathlib import Path

book = Path(sys.argv[1])
data = Path(__file__).resolve().parents[1] / 'src' / 'data'
codes = {f['n'].lower(): f['c3'] for f in json.loads((data/'facts.json').read_text()).values()}
special = dict(bf='BHS',bm='MMR',cg='COD',cf='COG',iv='CIV',ez='CZE',ga='GMB',
               mk='MKD',tp='STP',wz='SWZ',tu='TUR',vt='VAT')
aliases = {'antigua &amp; barbuda':'ATG','bosnia &amp; herzegovina':'BIH',"cote d'ivoire":'CIV','drc':'COD','nz':'NZL','republic of the':'COG','s. korea':'KOR','st. kitts &amp; nevis':'KNA','st. lucia':'LCA','st. vincent &amp; the grenadines':'VCT','trinidad &amp; tobago':'TTO','turkey':'TUR','usa':'USA','uk':'GBR','uae':'ARE'}
countries = re.findall(r'^`(\w+)` (.+)$',(book/'SUMMARY.md').read_text(),re.M)[:195]
out = {}
for slug, name in countries:
    c = special.get(slug) or codes.get(name.lower())
    assert c and c not in out, (slug,name)
    economy = json.loads(next(book.glob('*/'+slug+'.json')).read_text())['Economy']
    flows = []
    for direction in ('Exports','Imports'):
        line = economy.get(direction+' - partners',{}).get('text','')
        line = line.replace('Bahamas, The','Bahamas').replace('Gambia, The','Gambia').replace('Congo, Republic of the','Republic of the')
        year = re.search(r'\((\d{4})',line)
        pairs = []
        for label, share in re.findall(r'([^,]+?) ([\d.]+)%',line):
            k = label.strip().lower()
            other = aliases.get(k) or codes.get(k)
            assert other, line
            if other and other!=c: pairs.append([other,float(share)])
        flows.append([int(year[1]),pairs] if pairs and year else None)
    out[c] = flows
print(len(out),sum(bool(f) for fs in out.values() for f in fs))
(data/'partners.json').write_text(json.dumps(out,separators=(',',':')))
