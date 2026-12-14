"""Turns a design into a PDF (all pages) or PNGs (one per page). Called by server.py.
Args: url out_folder file_stem format width height page_count"""
import sys, pathlib
from playwright.sync_api import sync_playwright

url, out, stem, fmt, w, h, n = sys.argv[1], pathlib.Path(sys.argv[2]), sys.argv[3], sys.argv[4], int(sys.argv[5]), int(sys.argv[6]), int(sys.argv[7])
with sync_playwright() as p:
    b = p.chromium.launch(args=["--mute-audio"])
    pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=4 if fmt == "png" else 1)
    pg.goto(url)
    pg.wait_for_selector("body[data-ready='1']", timeout=60000)
    if fmt == "png":
        for i, el in enumerate(pg.query_selector_all(".dm-page")):
            f = out / (f"{stem}.png" if n == 1 else f"{stem} - page {i + 1}.png")
            el.screenshot(path=str(f))
            print(f)
    else:
        f = out / f"{stem}.pdf"
        pg.pdf(path=str(f), width=f"{w / 96}in", height=f"{h / 96}in", print_background=True, margin={"top": "0", "right": "0", "bottom": "0", "left": "0"})
        print(f)
    b.close()
