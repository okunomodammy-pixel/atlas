"""Build the site, test it, and stage it for publishing. Nothing changes if a test fails.

    python3 -m pipeline.release [--no-tests]

1. builds out/ from src/ and data/ (build/dist.py)
2. runs browser, learning-foundation, pipeline integration and Nigeria checks against the build,
   a few side by side (unless --no-tests)
3. only if they pass: copies the build to index.html when it differs, and sets the offline cache
   name in sw.js to a hash of the page, so phones fetch the new version
4. assembles _site/ (the files GitHub Pages serves) and writes out/release.json

Exit code 1 means a test failed; index.html, sw.js and _site/ were not touched.
"""
import json, os, shutil, subprocess, sys, tempfile, threading
from concurrent.futures import ThreadPoolExecutor
from build.site_version import make_worker

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE_FILES = ["index.html", "history.json", "sw.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "og.png"]

# Slowest first, so that no long one is left running alone at the end.
TESTS = ["tests/smoke.py", "tests/test_journeys.py", "tests/test_chats.py", "tests/test_threads.py",
         "tests/test_sea.py", "tests/test_awake.py", "tests/test_links.py", "tests/test_today.py", "tests/test_kin.py",
         "tests/test_packs.py", "tests/test_finds.py", "tests/test_play.py", "tests/test_edition.py",
         "tests/test_site_version.py", "tests/test_learning_foundations.py", "tests/test_time.py", "tests/test_forward.py",
         "tests/test_gameart.py", "tests/test_explorers.py", "tests/test_offline_updates.py", "tests/test_atlas_pipeline.py",
         "tests/test_nigeria.py", "tests/test_field_trips.py", "tests/test_summit.py"]
SKIP = shutil.ignore_patterns(".git", "node_modules", "_site", "__pycache__")


def run_test(path, port):
    """One test file in its own copy of the repo and on its own port, so tests side by side cannot disturb each other."""
    with tempfile.TemporaryDirectory(prefix="atlas-test-") as tmp:
        d = os.path.join(tmp, "atlas"); shutil.copytree(R, d, ignore=SKIP)
        if os.path.exists(os.path.join(R, "node_modules")): os.symlink(os.path.realpath(os.path.join(R, "node_modules")), os.path.join(d, "node_modules"))
        for name in os.listdir(os.path.join(d, "tests")):
            if name.endswith(".py"):
                p = os.path.join(d, "tests", name); text = open(p, encoding="utf-8").read()
                if "8765" in text: open(p, "w", encoding="utf-8").write(text.replace("8765", str(port)))
        try: r = subprocess.run([sys.executable, "-u", path], cwd=d, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=900)
        except subprocess.TimeoutExpired as e: return 1, (e.stdout or b"").decode("utf-8", "replace") + "\nstopped after 15 minutes\n"
        return r.returncode, r.stdout.decode("utf-8", "replace")


def run_tests(tests, workers=None):
    """Every test always runs, whatever the others do. Returns the ones that failed."""
    workers = workers or max(1, min(3, (os.cpu_count() or 2) - 1)); failed, said = [], threading.Lock()
    def one(job):
        n, t = job
        try: code, text = run_test(t, 8800 + n)
        except Exception as e: code, text = 1, f"could not run: {e!r}\n"
        with said:
            print(f"$ {t}\n{text}", flush=True)
            if code: failed.append(t); print(f"::error::{t} failed", flush=True)
    with ThreadPoolExecutor(workers) as pool: list(pool.map(one, enumerate(tests)))
    return [t for t in tests if t in failed]


def run(*cmd):
    print("$", " ".join(cmd), flush=True)
    return subprocess.run([sys.executable, *cmd], cwd=R).returncode


def main(argv):
    report = {"tests": "skipped" if "--no-tests" in argv else None, "changed": False}
    if run("build/dist.py"): raise SystemExit("build failed")
    if "--no-tests" not in argv:
        failed = run_tests(TESTS)
        report["tests"] = "failed: " + ", ".join(failed) if failed else "passed"
        if failed:
            json.dump(report, open(os.path.join(R, "out", "release.json"), "w"), indent=1)
            print("::error::site tests failed; the live site was not changed: " + ", ".join(failed))
            raise SystemExit(1)
    built = open(os.path.join(R, "out", "site", "index.html"), "rb").read()
    for name in ("index.html", "history.json"):
        new, cur_p = open(os.path.join(R, "out", "site", name), "rb").read(), os.path.join(R, name)
        if not os.path.exists(cur_p) or open(cur_p, "rb").read() != new:
            open(cur_p + ".tmp", "wb").write(new); os.replace(cur_p + ".tmp", cur_p); report["changed"] = True
    sw_p = os.path.join(R, "sw.js"); sw = open(sw_p).read()
    bundle=make_worker(built,sw,{f:open(os.path.join(R,f),"rb").read() for f in SITE_FILES if f not in ("index.html","sw.js")})
    sw2 = bundle["worker"]
    if sw2 != sw: open(sw_p, "w").write(sw2); report["changed"] = True
    site = os.path.join(R, "_site"); shutil.rmtree(site, ignore_errors=True); os.makedirs(site)
    for f in SITE_FILES: shutil.copy(os.path.join(R, f), site)
    report.update(page_sha=bundle["page_sha"], cache=bundle["cache"], bytes=len(built), site_files=SITE_FILES)
    json.dump(report, open(os.path.join(R, "out", "release.json"), "w"), indent=1)
    print(json.dumps(report))


if __name__ == "__main__":
    main(sys.argv[1:])
