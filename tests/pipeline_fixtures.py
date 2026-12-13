"""Replay recorded live API responses (tests/fixtures/pipeline, recorded 24 Oct 2026 from GitHub Actions)
so the pipeline can be tested without the network. `make_root` builds a throwaway copy of the
parts of the repo the pipeline reads, so tests never touch the real data/ folder."""
import json, os, shutil, tempfile

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FX = os.path.join(R, "tests", "fixtures", "pipeline")
ROUTES = [  # (url fragment, fixture) - first match wins
    ("datamapper/api/v1/indicators", "imf_dm_indicators"),
    ("datamapper/api/v1/NGDPDPC", "imf_dm_ngdpdpc_all"),
    ("datamapper/api/v1/NGDPD", "imf_dm_ngdpd_all"),
    ("datamapper/api/v1/NGDP_RPCH", "imf_dm_growth_nga"),
    ("datamapper/api/v1/PCPIPCH", "imf_dm_pcpipch_all"),
    ("datamapper/api/v1/BCA_NGDPD", "imf_dm_bca_all"),
    ("datamapper/api/v1/LUR", "imf_dm_lur_all"),
    ("v2/indicator/NY.GDP.PCAP.CD", "wb_indicator_meta"),
    ("v2/country/all/indicator/NY.GDP.PCAP.CD", "wb_all_gdppc_mrv"),
    ("v2/country?format=json", "wb_countries"),
    ("cbn.gov.ng/api/GetAllExchangeRates", "cbn_rates"),        # recorded 24 Oct 2026; last 400 days kept
    ("nigerianstat.gov.ng/", "nbs_home.html"),                  # recorded 24 Oct 2026
]


def body(name): return open(os.path.join(FX, name if "." in name else name + ".json"), "rb").read()


class Replay:
    """transport(url, timeout) -> (status, headers, body). `edit` maps fixture name -> function(json) -> json,
    `fail` maps url fragment -> list of outcomes to return first ('timeout', 503, 429, ...)."""
    def __init__(self, edit=None, fail=None):
        self.edit, self.fail, self.calls = edit or {}, {k: list(v) for k, v in (fail or {}).items()}, []

    def __call__(self, url, timeout):
        self.calls.append(url)
        for frag, outs in self.fail.items():
            if frag in url and outs:
                o = outs.pop(0)
                if o == "timeout": raise TimeoutError("timed out")
                if isinstance(o, tuple): return o
                return o, {"Retry-After": "7"} if o == 429 else {}, b"error"
        for frag, name in ROUTES:
            if frag in url:
                b = body(name)
                if name in self.edit:
                    b = self.edit[name](b.decode("utf-8", "replace")).encode() if name.endswith(".html") else json.dumps(self.edit[name](json.loads(b))).encode()
                return 200, {"Content-Type": "application/json"}, b
        return 404, {}, b"not recorded"


def make_root(field=False):
    t = tempfile.mkdtemp(prefix="atlas-pipeline-test-")
    shutil.copytree(os.path.join(R, "pipeline", "config"), os.path.join(t, "pipeline", "config"))
    os.makedirs(os.path.join(t, "src", "data")); shutil.copy(os.path.join(R, "src", "data", "facts.json"), os.path.join(t, "src", "data"))
    shutil.copytree(os.path.join(R, "data", "extracted"), os.path.join(t, "data", "extracted"))
    # Start with no prior approvals, independent of the live data release.
    for name,key in [("definitions","confirmed"),("approvals","approve")]:
        with open(os.path.join(t,"pipeline","config",name+".json"),"w") as f:
            json.dump({key:{}},f)
    # Replay only the feeds present in this historical recording.
    path = os.path.join(t, "pipeline", "config", "indicators.json")
    cfg = json.load(open(path))
    cfg["indicators"] = [i for i in cfg["indicators"] if (i["id"] in {"debt", "balance", "asylum", "origin", "jobs"}) == field]
    json.dump(cfg, open(path, "w"))
    return t

# Pinned December responses. Reuse archived gzip files instead of copying them.
def field_replay(url, timeout):
    import gzip
    files = {
        "datamapper/api/v1/indicators":"imf/0237c9006063522f",
        "datamapper/api/v1/GGXWDG_NGDP":"imf/bacd0d83be00b655",
        "country/all/indicator/SM.POP.RHCR.EA":"worldbank/96e58719059c1f40",
        "country/all/indicator/SM.POP.RHCR.EO":"worldbank/8cec585861326c23",
        "country/all/indicator/SL.UEM.TOTL.ZS":"worldbank/67cf0d0288691a33",
        "country/all/indicator/NE.RSB.GNFS.ZS":"worldbank/f8618c475f1f1e40",
        "indicator/SM.POP.RHCR.EA":"worldbank/674c3d61c9d9e449",
        "indicator/SM.POP.RHCR.EO":"worldbank/8b0f91e93b73ff60",
        "indicator/SL.UEM.TOTL.ZS":"worldbank/3ae370ed4bebba09",
        "indicator/NE.RSB.GNFS.ZS":"worldbank/9f27b4c4cd6676a4",
    }
    for match, name in files.items():
        if match in url:
            with gzip.open(os.path.join(R,"data","raw",name+".json.gz")) as f:
                return 200, {}, f.read()
    return Replay()(url,timeout)
