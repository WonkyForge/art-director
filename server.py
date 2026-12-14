"""Art Director: a tiny local server for the editor page. Only listens on this Mac (127.0.0.1).

Run:  python3 server.py      then open http://localhost:4851
Designs live in designs/<name>/design.json, with their pictures in designs/<name>/assets/.
Claude and the editor both change design.json. Every save checks the file's version ("rev"),
so neither one can save over a newer change by the other.
"""
import json, os, re, shutil, subprocess, sys, threading, time, datetime, pathlib
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs, unquote

ROOT = pathlib.Path(__file__).resolve().parent
EDITOR = ROOT / "editor"
DESIGNS = ROOT / "designs"
BRAND = ROOT / "brand"
LIBRARY = ROOT / "library"
PORT = int(os.environ.get("DM_PORT", "4851"))
PLAYWRIGHT_PY = pathlib.Path.home() / ".venvs" / "playwright" / "bin" / "python"
TYPES = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
         ".json": "application/json", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
         ".gif": "image/gif", ".svg": "image/svg+xml", ".pdf": "application/pdf", ".ttf": "font/ttf", ".woff2": "font/woff2"}
IMAGE_EXT = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"}
lock = threading.Lock()


def safe_name(n):
    n = re.sub(r"[^a-z0-9-]+", "-", (n or "").lower()).strip("-")
    return n[:60]


def design_dir(name):
    n = safe_name(name)
    if not n:
        raise ValueError("no design name")
    return DESIGNS / n


def rev_of(path):
    try:
        return str(path.stat().st_mtime_ns)
    except OSError:
        return "0"


def read_design(name):
    f = design_dir(name) / "design.json"
    return json.loads(f.read_text()), rev_of(f)


def write_design(name, design):
    d = design_dir(name)
    f = d / "design.json"
    hist = d / ".history"
    hist.mkdir(parents=True, exist_ok=True)
    if f.exists():  # keep the last 60 saves, in case something goes wrong
        shutil.copy2(f, hist / (datetime.datetime.now().strftime("%Y%m%d-%H%M%S-%f") + ".json"))
        old = sorted(hist.glob("*.json"))
        for o in old[:-60]:
            o.unlink(missing_ok=True)
    tmp = f.with_suffix(".tmp")
    tmp.write_text(json.dumps(design, ensure_ascii=False, indent=1))
    os.replace(tmp, f)
    return rev_of(f)


def list_designs():
    out = []
    for f in sorted(DESIGNS.glob("*/design.json")):
        try:
            d = json.loads(f.read_text())
        except ValueError:
            continue
        out.append({"name": f.parent.name, "title": d.get("title") or f.parent.name, "updated": f.stat().st_mtime,
                    "pages": len(d.get("pages", [])), "width": d.get("width"), "height": d.get("height")})
    out.sort(key=lambda x: -x["updated"])
    return out


def list_images(folder, url_prefix):
    if not folder.exists():
        return []
    files = [p for p in folder.rglob("*") if p.suffix.lower() in IMAGE_EXT and not p.name.startswith(".")]
    files.sort(key=lambda p: -p.stat().st_mtime)
    return [{"src": url_prefix + str(p.relative_to(folder)).replace(os.sep, "/"), "name": p.stem} for p in files]


def new_design(title, w, h, pages=None):
    base = safe_name(title) or "new-design"
    name, i = base, 2
    while (DESIGNS / name).exists():
        name, i = f"{base}-{i}", i + 1
    d = DESIGNS / name
    (d / "assets").mkdir(parents=True)
    design = {"v": 1, "title": title or "New design", "width": w, "height": h, "unit": "px",
              "pages": pages or [{"id": "p1", "name": "Page 1", "bg": "#ffffff", "elements": []}]}
    write_design(name, design)
    return name


def read_library():
    """The inspiration library: recipes (why designs work) and the templates built from them."""
    f = LIBRARY / "recipes.json"
    rec = json.loads(f.read_text()) if f.exists() else {"recipes": []}
    temps = []
    for t in sorted((LIBRARY / "templates").glob("*.json")):
        try:
            temps.append(json.loads(t.read_text()))
        except ValueError:
            pass
    tf = LIBRARY / "taste.json"
    taste = json.loads(tf.read_text()) if tf.exists() else {}
    return {"recipes": rec.get("recipes", []), "sources": rec.get("sources", []), "templates": temps, "taste": taste}


_fonts = None
def system_fonts():
    """Every font family installed on this Mac (asked once, then remembered)."""
    global _fonts
    if _fonts is None:
        try:
            r = subprocess.run(["osascript", "-l", "JavaScript", "-e",
                                'ObjC.import("AppKit"); ObjC.deepUnwrap($.NSFontManager.sharedFontManager.availableFontFamilies).join("\\n")'],
                               capture_output=True, text=True, timeout=20)
            _fonts = sorted({f.strip() for f in r.stdout.splitlines() if f.strip() and not f.startswith(".")}, key=str.lower)
        except Exception:  # noqa
            _fonts = []
    return _fonts


# ---------- Export (PDF and PNG), drawn by the same code the editor uses ----------
def export(name, fmt):
    design, _ = read_design(name)
    out = design_dir(name) / "exports"
    out.mkdir(exist_ok=True)
    stem = re.sub(r'[\\/:*?"<>|]+', "-", design.get("title") or name).strip()
    script = ROOT / "tools" / "export.py"
    r = subprocess.run([str(PLAYWRIGHT_PY), "-I", str(script), f"http://127.0.0.1:{PORT}/editor/render.html?name={name}",
                        str(out), stem, fmt, str(design["width"]), str(design["height"]), str(len(design["pages"]))],
                       capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        raise RuntimeError((r.stderr or r.stdout or "export failed").strip()[-600:])
    files = [l for l in r.stdout.splitlines() if l.strip()]
    copied = []
    dest = design.get("exportTo")
    if dest:
        dp = pathlib.Path(os.path.expanduser(dest))
        if dp.is_dir():
            for f in files:
                shutil.copy2(f, dp / pathlib.Path(f).name)
                copied.append(str(dp / pathlib.Path(f).name))
    return {"files": files, "copied": copied, "folder": str(out)}


# ---------- Ask Claude from inside the editor ----------
def your_name():
    """The name Claude calls the person, from settings.json (kept private, not in git)."""
    try:
        return json.loads((ROOT / "settings.json").read_text()).get("your_name", "").strip()
    except Exception:  # noqa
        return ""


def claude_bin():
    return shutil.which("claude") or str(pathlib.Path.home() / ".local" / "bin" / "claude")


SYSTEM = """You are Claude, co-designing with {who} inside Art Director, a picture editor on their Mac. They edit by hand in the editor; you edit by changing the design file. You both see the same design, and the editor reloads when you save.
The design they have open: {dfile}. Its pictures: {dassets}. Brand logos: {brand}.
How the file works: read {fmt} before your first change.
Rules:
- Always Read the design file right before you change it, and change only what they asked. They may have changed things by hand a moment ago; keep their changes.
- The top of each message says which page they are looking at and what they have selected. Change ONLY that page, unless their message clearly names a different page (like "on the back" or "page 2"). Words like "the background", "the picture", "this" or "the logo" mean the ones on the page they are looking at. Never keep working on a page just because you changed it earlier in this chat; they may have switched pages since. Find pages by their id, not their position.
- Pages are counted from 1 for them.
- Use the Edit tool for small changes. Keep the JSON valid.
- Print rules: 96 px = 1 inch. Keep words and logos at least 40 px from the page edges.
- Answer briefly in plain words (they are not a coder): say what you changed. When you list several things, use a short bulleted list ("- "), one item per line. Use **bold** sparingly. No em dashes."""


def ask_claude(name, message, selection):
    d = design_dir(name)
    sess_f = d / ".claude-session"
    system = SYSTEM.format(who=your_name() or "the person", dfile=d / "design.json", dassets=d / "assets", brand=BRAND, fmt=ROOT / "FORMAT.md")
    shown = message
    sel = selection or {}
    if sel.get("page"):  # put where they are right on top of their words, so Claude can't miss it
        picked = ", ".join(f'"{x.get("name") or x.get("type")}" (id {x.get("id")})' for x in sel.get("selected") or []) or "nothing"
        message = (f'[{your_name() or "The person"} is looking at page {sel["page"]} of {sel.get("pages", "?")}: "{sel.get("pageName", "")}" (page id "{sel.get("pageId", "")}"). '
                   f'Selected: {picked}. Change only this page unless their message clearly names another one.]\n\n{message}')
    opts = ["--output-format", "json", "--permission-mode", "acceptEdits", "--append-system-prompt", system,
            "--add-dir", str(ROOT), "--allowedTools", "Read", "Edit", "Write", "Glob", "Grep",
            "--strict-mcp-config", "--mcp-config", '{"mcpServers":{}}', "--setting-sources", "project,local"]
    env = {**os.environ, "CLAUDE_CODE_PLUGIN_DIRS": ""}

    def go(extra):
        try:
            r = subprocess.run([claude_bin(), "-p", message] + opts + extra, cwd=ROOT, capture_output=True, text=True,
                               timeout=600, env=env)
            return json.loads(r.stdout or "{}")
        except Exception as e:  # noqa
            return {"is_error": True, "result": str(e)}

    sess = sess_f.read_text().strip() if sess_f.exists() else ""
    res = go(["--resume", sess] if sess else [])
    if res.get("is_error") and sess:
        res = go([])
    reply = res.get("result") or "Something went wrong. Try again."
    ok = not res.get("is_error")
    if not ok and ("auth" in reply.lower() or "login" in reply.lower()):
        reply = "I'm signed out on this Mac. Open Terminal, type claude, press Return, then type /login. Then try again."
    if ok and res.get("session_id"):
        sess_f.write_text(res["session_id"])
    log_f = d / ".chat.json"
    log = json.loads(log_f.read_text()) if log_f.exists() else []
    log = (log + [{"who": "you", "text": shown}, {"who": "claude", "text": reply, "ok": ok}])[-100:]
    log_f.write_text(json.dumps(log, ensure_ascii=False, indent=1))
    return {"ok": ok, "reply": reply}


class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send_json(self, obj, code=200):
        b = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(b)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(b)

    def send_file(self, p):
        if not p.is_file():
            return self.send_json({"error": "not found"}, 404)
        b = p.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", TYPES.get(p.suffix.lower(), "application/octet-stream"))
        self.send_header("Content-Length", str(len(b)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(b)

    def body(self):
        n = int(self.headers.get("Content-Length") or 0)
        return self.rfile.read(n) if n else b""

    def inside(self, base, rel):
        p = (base / unquote(rel)).resolve()
        if base.resolve() not in p.parents and p != base.resolve():
            return None
        return p

    def do_GET(self):
        u = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        try:
            if u.path in ("/", "/index.html"):
                return self.send_file(EDITOR / "index.html")
            if u.path.startswith("/editor/"):
                p = self.inside(EDITOR, u.path[len("/editor/"):])
                return self.send_file(p) if p else self.send_json({"error": "no"}, 403)
            if u.path.startswith("/d/"):  # a design's own files: /d/<name>/assets/x.png
                p = self.inside(DESIGNS, u.path[len("/d/"):])
                return self.send_file(p) if p else self.send_json({"error": "no"}, 403)
            if u.path.startswith("/library/"):
                p = self.inside(LIBRARY, u.path[len("/library/"):])
                return self.send_file(p) if p else self.send_json({"error": "no"}, 403)
            if u.path == "/api/fonts":
                return self.send_json(system_fonts())
            if u.path == "/api/library":
                return self.send_json(read_library())
            if u.path.startswith("/brand/"):
                p = self.inside(BRAND, u.path[len("/brand/"):])
                return self.send_file(p) if p else self.send_json({"error": "no"}, 403)
            if u.path == "/api/designs":
                return self.send_json(list_designs())
            if u.path == "/api/design":
                d, r = read_design(q["name"])
                return self.send_json({"design": d, "rev": r})
            if u.path == "/api/rev":
                return self.send_json({"rev": rev_of(design_dir(q["name"]) / "design.json")})
            if u.path == "/api/photos":
                n = safe_name(q["name"])
                return self.send_json({"design": list_images(DESIGNS / n / "assets", f"assets/"),
                                       "brand": list_images(BRAND / "logos", "/brand/logos/")})
            if u.path == "/api/brand":
                f = BRAND / "brand.json"
                return self.send_json(json.loads(f.read_text()) if f.exists() else {})
            if u.path == "/api/chat":
                f = design_dir(q["name"]) / ".chat.json"
                return self.send_json(json.loads(f.read_text()) if f.exists() else [])
            if u.path == "/api/exported":
                p = self.inside(DESIGNS, q["path"])
                return self.send_file(p) if p else self.send_json({"error": "no"}, 403)
            return self.send_json({"error": "not found"}, 404)
        except (KeyError, ValueError, OSError) as e:
            return self.send_json({"error": str(e)}, 400)

    def do_PUT(self):
        u = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        if u.path != "/api/design":
            return self.send_json({"error": "not found"}, 404)
        try:
            data = json.loads(self.body())
            f = design_dir(q["name"]) / "design.json"
            with lock:
                if data.get("rev") != rev_of(f):  # someone (usually Claude) saved a newer version first
                    d, r = read_design(q["name"])
                    return self.send_json({"conflict": True, "design": d, "rev": r}, 409)
                r = write_design(q["name"], data["design"])
            return self.send_json({"ok": True, "rev": r})
        except (KeyError, ValueError, OSError) as e:
            return self.send_json({"error": str(e)}, 400)

    def do_POST(self):
        u = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        try:
            if u.path == "/api/upload":  # raw picture bytes
                d = design_dir(q["name"]) / "assets"
                d.mkdir(parents=True, exist_ok=True)
                fn = pathlib.Path(unquote(q.get("filename", "picture.png"))).name
                stem, ext = re.sub(r"[^A-Za-z0-9._-]+", "-", pathlib.Path(fn).stem)[:50] or "picture", pathlib.Path(fn).suffix.lower()
                if ext not in IMAGE_EXT:
                    return self.send_json({"error": "Only pictures (jpg, png, webp, gif, svg) for now."}, 400)
                p, i = d / f"{stem}{ext}", 2
                while p.exists():
                    p, i = d / f"{stem}-{i}{ext}", i + 1
                p.write_bytes(self.body())
                return self.send_json({"src": f"assets/{p.name}"})
            data = json.loads(self.body() or b"{}")
            if u.path == "/api/selection":  # what the person has selected, so Claude anywhere knows what "this" is
                (design_dir(data["name"]) / "selection.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))
                return self.send_json({"ok": True})
            if u.path == "/api/new":
                return self.send_json({"name": new_design(data.get("title", "New design"), int(data.get("width", 576)), int(data.get("height", 384)), data.get("pages"))})
            if u.path == "/api/taste":  # thumbs up or down on a template, so Claude learns their taste
                tf = LIBRARY / "taste.json"
                taste = json.loads(tf.read_text()) if tf.exists() else {}
                if data.get("vote") in ("up", "down"):
                    taste[data["template"]] = {"vote": data["vote"], "when": datetime.date.today().isoformat()}
                else:
                    taste.pop(data["template"], None)
                tf.write_text(json.dumps(taste, indent=1))
                return self.send_json({"ok": True})
            if u.path == "/api/export":
                return self.send_json(export(data["name"], data.get("format", "pdf")))
            if u.path == "/api/ask":
                return self.send_json(ask_claude(data["name"], data.get("message", ""), data.get("selection")))
            if u.path == "/api/reveal":
                subprocess.run(["open", "-R", data["path"]])
                return self.send_json({"ok": True})
            return self.send_json({"error": "not found"}, 404)
        except (KeyError, ValueError, OSError, RuntimeError, subprocess.TimeoutExpired) as e:
            return self.send_json({"error": str(e)}, 400)


if __name__ == "__main__":
    DESIGNS.mkdir(exist_ok=True)
    sys.path.insert(0, str(ROOT / "tools"))
    try:
        import starter  # brand, practice designs and free photos, the first time (tools/starter.py)
        starter.ensure(DESIGNS)
    except Exception as e:  # noqa  (never stop the editor from starting)
        print(f"Starter pack skipped: {e}")
    print(f"Art Director: http://localhost:{PORT}")
    ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
