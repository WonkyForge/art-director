"""The starter pack: what Art Director sets up the first time it starts, so a new person can try it right away.

- brand/: copied from brand-starter/ (colors, fonts, an empty logos folder). Each person changes it to their own.
- Two practice designs in designs/ (from samples/), "Party card (sample)" and "Square posts (sample)".
- Free photos from Pexels for those designs and for the Ideas templates (library/assets/).
  Pexels' license doesn't allow handing out unchanged copies, so each Mac downloads them from Pexels itself
  (the same way Director's starter pack does). Who made what: editor/credits.html.
Nothing here overwrites a file that's already there.
"""
import json, pathlib, shutil, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
_P = "https://images.pexels.com/photos/{0}/pexels-photo-{0}.jpeg?auto=compress&cs=tinysrgb&w=1600"
# file name -> Pexels photo id
PHOTOS = {"birthday-cake.jpg": 7330772, "golden-retriever.jpg": 11106504, "family-park.jpg": 6300857}
LIBRARY_PHOTOS = {"sample-group.jpg": 6300857}  # the photo the Ideas templates use


def _get(fid, dest):
    if dest.exists() and dest.stat().st_size > 10_000:
        return True
    try:
        req = urllib.request.Request(_P.format(fid), headers={"User-Agent": "ArtDirector/1.0"})
        data = urllib.request.urlopen(req, timeout=20).read()
        if len(data) < 10_000:
            return False
        dest.parent.mkdir(parents=True, exist_ok=True)
        tmp = dest.with_suffix(".part"); tmp.write_bytes(data); tmp.replace(dest)
        return True
    except Exception as e:  # noqa  (no internet: try again next time)
        print(f"Starter pack: couldn't download {dest.name} ({e}). Will try again next time.")
        return False


def ensure(designs):
    brand = ROOT / "brand"
    if not (brand / "brand.json").exists():
        shutil.copytree(ROOT / "brand-starter", brand, dirs_exist_ok=True)
    marker = designs / ".samples-made"
    if not marker.exists():
        for s in sorted((ROOT / "samples").glob("*/design.json")):
            dest = designs / s.parent.name
            if not dest.exists():
                shutil.copytree(s.parent, dest)
        marker.write_text("The practice designs were added once. Delete them any time; they won't come back.\n")
    for name, fid in LIBRARY_PHOTOS.items():
        _get(fid, ROOT / "library" / "assets" / name)
    for s in (ROOT / "samples").glob("*/design.json"):  # pictures for practice designs that are still there
        d = designs / s.parent.name
        if not (d / "design.json").exists():
            continue
        used = json.dumps(json.loads((d / "design.json").read_text()))
        for name, fid in PHOTOS.items():
            if f"assets/{name}" in used:
                _get(fid, d / "assets" / name)
