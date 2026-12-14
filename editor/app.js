// Art Director editor. Claude makes the design; the person tweaks it here.
// One design file (design.json) is shared by this page and Claude. Every save checks the file's
// version, and the page checks for Claude's changes every second and a half.
(function () {
  "use strict";
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const round = v => Math.round(v * 10) / 10;
  const uid = p => (p || "e") + "-" + Math.random().toString(36).slice(2, 8);

  // ---------- Icons ----------
  const P = {
    text: '<path d="M5 6V4.5h14V6M9.5 19.5h5M12 4.5v15"/>',
    photo: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    brand: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.5-2.2-.6-1.4.3-2.8 1.8-2.8H17a4 4 0 0 0 4-4c0-5-4-9-9-9z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
    shapes: '<rect x="3" y="3" width="9" height="9" rx="1.5"/><circle cx="16.5" cy="16.5" r="4.5"/>',
    ideas: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.6.6.8 1.3.8 2.4h6c0-1.1.2-1.8.8-2.4A6 6 0 0 0 12 3z"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/>',
    ask: '<path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>',
    designs: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.6-1.7"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><path d="M3 3l18 18"/>',
    fwd: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 14V6a2 2 0 0 1 2-2h8"/>',
    back: '<rect x="4" y="4" width="12" height="12" rx="2"/><path d="M20 10v8a2 2 0 0 1-2 2h-8"/>',
    send: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    replace: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    flip: '<path d="M12 3v18M8 7 3 12l5 5V7zM16 7l5 5-5 5V7z"/>',
    fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    safe: '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="10" height="10" rx="1" stroke-dasharray="2 2.2"/>',
    aL: '<path d="M4 3v18"/><rect x="7" y="6" width="12" height="4" rx="1"/><rect x="7" y="14" width="8" height="4" rx="1"/>',
    aC: '<path d="M12 3v18"/><rect x="5" y="6" width="14" height="4" rx="1"/><rect x="7" y="14" width="10" height="4" rx="1"/>',
    aR: '<path d="M20 3v18"/><rect x="5" y="6" width="12" height="4" rx="1"/><rect x="9" y="14" width="8" height="4" rx="1"/>',
    aT: '<path d="M3 4h18"/><rect x="6" y="7" width="4" height="12" rx="1"/><rect x="14" y="7" width="4" height="8" rx="1"/>',
    aM: '<path d="M3 12h18"/><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="7" width="4" height="10" rx="1"/>',
    aB: '<path d="M3 20h18"/><rect x="6" y="5" width="4" height="12" rx="1"/><rect x="14" y="9" width="4" height="8" rx="1"/>',
    dH: '<path d="M4 3v18M20 3v18"/><rect x="9" y="7" width="6" height="10" rx="1"/>',
    dV: '<path d="M3 4h18M3 20h18"/><rect x="7" y="9" width="10" height="6" rx="1"/>',
    tL: '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>',
    tC: '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>',
    tR: '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  };
  const ic = n => `<svg class="i" viewBox="0 0 24 24">${P[n] || ""}</svg>`;

  // ---------- State ----------
  const S = {
    name: new URLSearchParams(location.search).get("name") || localStorage.dmLast || "",
    design: null, rev: null, page: 0, sel: [], hover: null, zoom: 1, zoomMode: "fit",
    undo: [], redo: [], saveTimer: null, saving: false, pendingSave: false,
    editing: null, drag: null, clip: null, asking: false, panel: null, fieldSnap: null,
    full: localStorage.dmFull === "1", safe: localStorage.dmSafe !== "0", brand: { colors: [] }, guides: [],
  };
  const page = () => S.design.pages[S.page];
  const els = () => page().elements;
  const byId = id => els().find(e => e.id === id);
  const selEls = () => S.sel.map(byId).filter(Boolean);
  const one = () => (S.sel.length === 1 ? byId(S.sel[0]) : null);

  // ---------- Server ----------
  const api = (path, opts) => fetch(path, Object.assign({ cache: "no-store" }, opts)).then(async r => {
    const j = await r.json().catch(() => ({}));
    if (!r.ok && r.status !== 409) throw new Error(j.error || "Something went wrong");
    return Object.assign(j, { _status: r.status });
  });
  const clean = d => JSON.parse(JSON.stringify(d, (k, v) => (k.startsWith("__") ? undefined : v)));

  async function load(name, keepView) {
    const r = await api("/api/design?name=" + encodeURIComponent(name));
    S.name = name; localStorage.dmLast = name;
    if (new URLSearchParams(location.search).get("name") !== name) history.replaceState(null, "", "?name=" + encodeURIComponent(name));
    S.design = r.design; S.design.__name = name; S.rev = r.rev;
    if (!keepView) { S.page = 0; S.sel = []; S.undo = []; S.redo = []; }
    S.page = clamp(S.page, 0, S.design.pages.length - 1);
    S.sel = S.sel.filter(id => byId(id));
    $("#title").value = S.design.title || name;
    document.title = (S.design.title || name) + " - Art Director";
    fitZoom(); render(); loadChat();
  }

  function scheduleSave() {
    S.pendingSave = true; setSaveState("Saving...");
    clearTimeout(S.saveTimer);
    S.saveTimer = setTimeout(save, 350);
  }
  async function save() {
    if (S.saving) { S.saveTimer = setTimeout(save, 200); return; }
    clearTimeout(S.saveTimer);
    if (!S.pendingSave) return;
    S.saving = true; S.pendingSave = false;
    try {
      const r = await api("/api/design?name=" + encodeURIComponent(S.name), { method: "PUT", body: JSON.stringify({ rev: S.rev, design: clean(S.design) }) });
      if (r._status === 409) {  // Claude saved a newer version a moment ago
        S.design = r.design; S.design.__name = S.name; S.rev = r.rev; render();
        toast("Claude changed the design at the same moment, so your last change was not kept. Try it again.");
      } else { S.rev = r.rev; }
      setSaveState("Saved");
    } catch (e) { S.pendingSave = true; setSaveState("Not saved"); toast("Could not save: " + e.message); }
    S.saving = false;
  }
  async function flush() { if (S.pendingSave || S.saving) { await save(); while (S.saving) await new Promise(r => setTimeout(r, 60)); } }
  function setSaveState(t) { $("#saveState").textContent = t; }

  // Watch for changes Claude (or anything else) makes to the design file.
  setInterval(async () => {
    if (!S.name || !S.design || S.saving || S.pendingSave || S.drag || S.editing || document.hidden) return;
    try {
      const r = await api("/api/rev?name=" + encodeURIComponent(S.name));
      if (r.rev && r.rev !== S.rev && !S.saving && !S.pendingSave && !S.drag && !S.editing) {
        pushUndo(); await load(S.name, true);
        toast(S.asking ? "Claude is changing the design..." : "The design was updated (by Claude). Undo brings back the old one.");
      }
    } catch (e) { /* server restarting; try again soon */ }
  }, 1500);

  // ---------- Undo ----------
  function snap() { return JSON.stringify(clean(S.design)); }
  function pushUndo(s) { S.undo.push(s || snap()); if (S.undo.length > 150) S.undo.shift(); S.redo = []; }
  function restore(s) { const d = JSON.parse(s); d.__name = S.name; S.design = d; S.page = clamp(S.page, 0, d.pages.length - 1); S.sel = S.sel.filter(id => byId(id)); changed(); }
  function undo() { if (!S.undo.length) return; finishEditing(); S.redo.push(snap()); restore(S.undo.pop()); }
  function redo() { if (!S.redo.length) return; S.undo.push(snap()); restore(S.redo.pop()); }
  // Make a change that can be undone.
  function change(fn) { pushUndo(); fn(); changed(); }
  function changed() { render(); scheduleSave(); }

  // ---------- Zoom ----------
  function fitZoom() {
    if (!S.design) return;
    const vp = $("#viewport").getBoundingClientRect();
    if (S.zoomMode === "fit") S.zoom = Math.max(0.05, Math.min((vp.width - 96) / S.design.width, (vp.height - 72) / S.design.height));
    applyZoom();
  }
  function applyZoom() {
    const d = S.design, z = S.zoom;
    const sz = $("#sizer"); sz.style.width = d.width * z + "px"; sz.style.height = d.height * z + "px";
    const pw = $("#pagewrap"); pw.style.width = d.width + "px"; pw.style.height = d.height + "px"; pw.style.transform = `scale(${z})`;
    $("#overlay").style.setProperty("--inv", 1 / z);
    drawZoombar(); drawOverlay(); placeToolbar();
  }
  function setZoom(z) { S.zoomMode = "manual"; S.zoom = clamp(z, 0.1, 8); applyZoom(); }
  window.addEventListener("resize", () => { fitZoom(); });

  // ---------- Drawing ----------
  function render() {
    if (!S.design) return;
    const host = $("#pagehost");
    if (S.editing) return;  // don't redraw under the person's typing
    host.innerHTML = "";
    host.appendChild(DMRender.drawPage(page(), S.design));
    measureText();
    applyZoom();
    drawToolbar(); drawLayers(); drawProps(); drawPages(); drawUndo(); drawRail();
  }
  function measureText() {
    for (const n of $("#pagehost").querySelectorAll(".dm-text")) {
      const box = n.parentElement, el = byId(box.dataset.id);
      if (!el) continue;
      el.h = Math.round(box.offsetHeight);
      if (el.fit === "hug") el.w = Math.round(box.offsetWidth);
    }
  }
  function nodeOf(id) { return $("#pagehost").querySelector(`.dm-el[data-id="${CSS.escape(id)}"]`); }

  function bbox(list) {
    if (!list.length) return null;
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    for (const e of list) {
      const c = corners(e);
      for (const [x, y] of c) { x1 = Math.min(x1, x); y1 = Math.min(y1, y); x2 = Math.max(x2, x); y2 = Math.max(y2, y); }
    }
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }
  function corners(e) {
    const a = (e.rotation || 0) * Math.PI / 180, cx = e.x + e.w / 2, cy = e.y + e.h / 2, c = Math.cos(a), s = Math.sin(a);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => {
      const dx = sx * e.w / 2, dy = sy * e.h / 2;
      return [cx + dx * c - dy * s, cy + dx * s + dy * c];
    });
  }

  function drawOverlay() {
    const o = $("#overlay"); if (!S.design) return;
    let h = "";
    if (S.safe && S.full || (S.drag && S.drag.kind !== "marquee")) h += '<div class="safe"></div>';
    if (S.hover && !S.sel.includes(S.hover) && !S.drag) { const e = byId(S.hover); if (e && !e.hidden) h += boxHtml(e, "hoverbox"); }
    const list = selEls();
    for (const e of list) {
      h += boxHtml(e, "selbox" + (list.length > 1 ? " multi" : ""), list.length === 1 && !S.editing && !e.locked ? handlesHtml(e) : (e.locked ? '<div class="lockbadge" title="Locked"></div>' : ""));
    }
    if (list.length > 1) {
      const b = bbox(list), canSize = !S.drag && list.every(e => !e.locked);
      const hs = canSize ? ["nw", "ne", "se", "sw"].map(k => `<div class="h" data-h="g-${k}" style="left:${k.includes("w") ? 0 : 100}%;top:${k.includes("n") ? 0 : 100}%;cursor:${k === "nw" || k === "se" ? "nwse" : "nesw"}-resize" title="Drag to make all of them bigger or smaller"></div>`).join("") : "";
      h += `<div class="groupbox" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px">${hs}</div>`;
    }
    for (const g of S.guides) h += g.v ? `<div class="guide v" style="left:${g.v}px"></div>` : `<div class="guide hz" style="top:${g.h}px"></div>`;
    if (S.drag && S.drag.kind === "marquee" && S.drag.box) { const b = S.drag.box; h += `<div class="marquee" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px"></div>`; }
    if (S.drag && S.drag.tag) h += `<div class="sizetag" style="left:${S.drag.tag.x}px;top:${S.drag.tag.y}px">${esc(S.drag.tag.t)}</div>`;
    o.innerHTML = h;
  }
  function boxHtml(e, cls, inner) {
    return `<div class="${cls}" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;transform:rotate(${e.rotation || 0}deg)">${inner || ""}</div>`;
  }
  function handlesHtml(e) {
    const hs = e.type === "text" ? ["nw", "ne", "se", "sw", "e", "w"] : ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
    const pos = { nw: [0, 0], n: [50, 0], ne: [100, 0], e: [100, 50], se: [100, 100], s: [50, 100], sw: [0, 100], w: [0, 50] };
    let h = hs.map(k => `<div class="h ${k.length === 1 ? (k === "e" || k === "w" ? "side-ew" : "side-ns") : ""}" data-h="${k}" style="left:${pos[k][0]}%;top:${pos[k][1]}%;cursor:${cursorFor(k, e.rotation)}"></div>`).join("");
    h += `<div class="h rot" data-h="rot" style="left:50%;top:calc(100% + 26px * var(--inv))" title="Turn"></div>`;
    return h;
  }
  function cursorFor(k, rot) {
    const order = ["n", "ne", "e", "se", "s", "sw", "w", "nw"], cur = ["ns", "nesw", "ew", "nwse"];
    const i = (order.indexOf(k) + Math.round(((rot || 0) % 360 + 360) % 360 / 45)) % 8;
    return cur[i % 4] + "-resize";
  }

  // ---------- Pointer: select, move, resize, turn ----------
  function toPage(ev) {
    const r = $("#sizer").getBoundingClientRect();
    return { x: (ev.clientX - r.left) / S.zoom, y: (ev.clientY - r.top) / S.zoom };
  }
  const stage = $("#stage");
  stage.addEventListener("pointerdown", ev => {
    if (ev.button !== 0) return;
    if (ev.target.closest("#ftb,#bottom,#zoombar,.pop")) return;
    closePop();
    const handle = ev.target.closest(".h");
    if (handle) return startHandle(ev, handle.dataset.h);
    if (S.editing) { if (ev.target.closest(".dm-text[contenteditable]")) return; finishEditing(); }
    const node = ev.target.closest("#pagehost .dm-el");
    if (node) {
      const id = node.dataset.id;
      if (ev.shiftKey || ev.metaKey) { S.sel = S.sel.includes(id) ? S.sel.filter(x => x !== id) : S.sel.concat(id); selChanged(); return; }
      const el = byId(id);
      if (el && el.locked && !S.sel.includes(id)) { S.sel = []; selChanged(); return startMarquee(ev, id); }
      if (!S.sel.includes(id)) { S.sel = [id]; selChanged(); }
      return startMove(ev, id);
    }
    // empty space: start a drag box to select several things
    if (!ev.shiftKey) { S.sel = []; selChanged(); }
    startMarquee(ev);
  });
  stage.addEventListener("pointermove", ev => {
    if (S.drag) return;
    const node = ev.target.closest && ev.target.closest("#pagehost .dm-el");
    const id = node ? node.dataset.id : null;
    if (id !== S.hover) { S.hover = id; drawOverlay(); }
  });
  stage.addEventListener("pointerleave", () => { if (S.hover) { S.hover = null; drawOverlay(); } });
  stage.addEventListener("dblclick", ev => {
    const hit = document.elementFromPoint(ev.clientX, ev.clientY);
    const node = hit && hit.closest("#pagehost .dm-el");
    if (!node) return;
    const e = byId(node.dataset.id);
    if (e && e.type === "text" && !e.locked) startEditing(e.id);
    else if (e && e.type === "image") pickFile(src => change(() => { e.src = src; }));
  });

  function dragLoop(ev, onMove, onEnd) {
    const move = e => { e.preventDefault(); onMove(e); };
    const up = e => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); onEnd(e); };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
  }

  function startMove(ev, clickId) {
    const list = selEls().filter(e => !e.locked);
    if (!list.length) return;
    const p0 = toPage(ev), before = snap();
    const orig = list.map(e => ({ e, x: e.x, y: e.y }));
    const b0 = bbox(list);
    S.drag = { kind: "move", moved: false };
    $("#ftb").hidden = true;
    dragLoop(ev, e => {
      const p = toPage(e); let dx = p.x - p0.x, dy = p.y - p0.y;
      if (!S.drag.moved && Math.hypot(dx * S.zoom, dy * S.zoom) < 3) return;
      S.drag.moved = true;
      if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
      const sn = snapBox({ x: b0.x + dx, y: b0.y + dy, w: b0.w, h: b0.h }, list.map(x => x.id), e.altKey);
      dx += sn.dx; dy += sn.dy; S.guides = sn.guides;
      for (const o of orig) { o.e.x = Math.round(o.x + dx); o.e.y = Math.round(o.y + dy); }
      quickDraw(list);
    }, () => {
      const moved = S.drag.moved; S.drag = null; S.guides = [];
      if (moved) { pushUndo(before); changed(); }
      else if (clickId && S.sel.length > 1) { S.sel = [clickId]; selChanged(); }  // a click inside a group picks just that piece
      else { drawOverlay(); drawToolbar(); }
    });
  }

  // Redraw only the pieces being dragged (fast), plus the outlines.
  function quickDraw(list) {
    for (const e of list) { const n = nodeOf(e.id); if (n) n.replaceWith(DMRender.drawElement(e, S.design)); }
    measureText(); drawOverlay();
  }

  function snapBox(b, skip, off) {
    if (off) return { dx: 0, dy: 0, guides: [] };
    const W = S.design.width, H = S.design.height, t = 6 / S.zoom;
    const xs = [0, W / 2, W, 40, W - 40], ys = [0, H / 2, H, 40, H - 40];
    for (const e of els()) {
      if (skip.includes(e.id) || e.hidden) continue;
      const q = bbox([e]); xs.push(q.x, q.x + q.w / 2, q.x + q.w); ys.push(q.y, q.y + q.h / 2, q.y + q.h);
    }
    const best = (vals, edges) => {
      let m = null;
      for (const v of vals) for (const ed of edges) { const d = v - ed; if (Math.abs(d) <= t && (!m || Math.abs(d) < Math.abs(m.d))) m = { d, v }; }
      return m;
    };
    const bx = best(xs, [b.x, b.x + b.w / 2, b.x + b.w]), by = best(ys, [b.y, b.y + b.h / 2, b.y + b.h]);
    const guides = [];
    if (bx) guides.push({ v: bx.v }); if (by) guides.push({ h: by.v });
    return { dx: bx ? bx.d : 0, dy: by ? by.d : 0, guides };
  }

  // Resize several pieces at once from a corner of the group box. Everything grows together, words too.
  function startGroupResize(ev, h) {
    const list = selEls(); if (list.length < 2) return;
    ev.stopPropagation();
    const before = snap(), b0 = bbox(list), orig = list.map(e => ({ e, o: JSON.parse(JSON.stringify(e)) }));
    const ax = h.includes("w") ? b0.x + b0.w : b0.x, ay = h.includes("n") ? b0.y + b0.h : b0.y;  // the corner that stays put
    S.drag = { kind: "resize", moved: false }; $("#ftb").hidden = true;
    dragLoop(ev, ev2 => {
      const p = toPage(ev2); S.drag.moved = true;
      const f = Math.max(0.05, Math.max(Math.abs(p.x - ax) / b0.w, Math.abs(p.y - ay) / b0.h));
      for (const { e, o } of orig) {
        const cx = ax + (o.x + o.w / 2 - ax) * f, cy = ay + (o.y + o.h / 2 - ay) * f;
        e.w = Math.max(4, Math.round(o.w * f)); e.h = Math.max(1, Math.round(o.h * f));
        e.x = Math.round(cx - e.w / 2); e.y = Math.round(cy - e.h / 2);
        for (const k of ["size", "padX", "padY", "radius", "pad"]) if (o[k]) e[k] = round(o[k] * f);
        if (o.border && o.border.w) e.border = Object.assign({}, o.border, { w: round(o.border.w * f) });
      }
      const b = bbox(list); S.drag.tag = { x: b.x + b.w / 2, y: b.y + b.h + 34 / S.zoom, t: Math.round(f * 100) + "%" };
      quickDraw(list);
    }, () => {
      const moved = S.drag.moved; S.drag = null;
      if (moved) { pushUndo(before); changed(); } else drawOverlay();
    });
  }

  function startHandle(ev, h) {
    if (h.startsWith("g-")) return startGroupResize(ev, h.slice(2));
    const e = one(); if (!e) return;
    ev.stopPropagation();
    const before = snap(), o = JSON.parse(JSON.stringify(e)), p0 = toPage(ev);
    const a = (o.rotation || 0) * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
    const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    S.drag = { kind: h === "rot" ? "rotate" : "resize", moved: false };
    $("#ftb").hidden = true;
    dragLoop(ev, ev2 => {
      const p = toPage(ev2); S.drag.moved = true;
      if (h === "rot") {
        let deg = Math.atan2(p.y - cy, p.x - cx) * 180 / Math.PI - 90;
        deg = ((deg % 360) + 540) % 360 - 180;
        if (ev2.shiftKey) deg = Math.round(deg / 15) * 15;
        else for (const s of [-180, -90, 0, 90, 180]) if (Math.abs(deg - s) < 3) deg = s;
        e.rotation = Math.round(deg * 10) / 10; if (e.rotation === -180) e.rotation = 180;
        S.drag.tag = { x: cx, y: cy - o.h / 2 - 40 / S.zoom, t: Math.round(e.rotation) + "°" };
        quickDraw([e]); return;
      }
      const dx = p.x - p0.x, dy = p.y - p0.y;
      const lx = dx * cos + dy * sin, ly = -dx * sin + dy * cos;  // the drag, in the piece's own (turned) direction
      const hx = h.includes("e") ? 1 : h.includes("w") ? -1 : 0, hy = h.includes("s") ? 1 : h.includes("n") ? -1 : 0;
      let w = o.w + hx * lx, hh = o.h + hy * ly;
      const corner = hx && hy;
      if (e.type === "text") {
        if (corner) {  // corners make the words bigger or smaller
          const f = Math.max(0.1, w / o.w);
          w = o.w * f; e.size = round((o.size || 16) * f);
          if (o.padX) e.padX = round(o.padX * f); if (o.padY) e.padY = round(o.padY * f);
          if (o.radius) e.radius = round(o.radius * f);
          hh = o.h * f;
        } else hh = o.h;
        if (e.fit === "hug") delete e.fit;
      } else if (corner && !ev2.shiftKey) {  // corners keep the shape
        const f = Math.max(Math.abs(w / o.w), Math.abs(hh / o.h));
        w = o.w * f; hh = o.h * f;
      }
      w = Math.max(8, w); hh = Math.max(e.type === "line" ? 1 : 8, hh);
      const dw = w - o.w, dh = hh - o.h;
      const mx = hx * dw / 2, my = hy * dh / 2;
      const ncx = cx + mx * cos - my * sin, ncy = cy + mx * sin + my * cos;
      e.w = Math.round(w); e.h = Math.round(hh); e.x = Math.round(ncx - w / 2); e.y = Math.round(ncy - hh / 2);
      S.drag.tag = { x: e.x + e.w / 2, y: e.y + e.h + 34 / S.zoom, t: e.type === "text" && corner ? `${e.size} pt` : `${e.w} x ${e.h}` };
      quickDraw([e]);
    }, () => {
      const moved = S.drag.moved; S.drag = null;
      if (moved) { pushUndo(before); changed(); } else render();
    });
  }

  function startMarquee(ev, clickId) {
    const p0 = toPage(ev), base = ev.shiftKey ? S.sel.slice() : [];
    S.drag = { kind: "marquee", moved: false };
    dragLoop(ev, e => {
      const p = toPage(e);
      const b = { x: Math.min(p.x, p0.x), y: Math.min(p.y, p0.y), w: Math.abs(p.x - p0.x), h: Math.abs(p.y - p0.y) };
      if (b.w * S.zoom < 4 && b.h * S.zoom < 4) return;
      S.drag.moved = true; S.drag.box = b;
      const hit = els().filter(x => !x.hidden && !x.locked).filter(x => { const q = bbox([x]); return q.x < b.x + b.w && q.x + q.w > b.x && q.y < b.y + b.h && q.y + q.h > b.y; }).map(x => x.id);
      S.sel = [...new Set(base.concat(hit))];
      drawOverlay();
    }, () => {
      const moved = S.drag.moved; S.drag = null;
      if (!moved && clickId) S.sel = [clickId];  // a plain click on a locked piece still selects it
      selChanged();
    });
  }

  function selChanged() {
    S.editing && finishEditing();
    drawOverlay(); drawToolbar(); drawLayers(); drawProps(true); updateAskHint();
    clearTimeout(selChanged.t);
    selChanged.t = setTimeout(() => {
      api("/api/selection", { method: "POST", body: JSON.stringify({ name: S.name, page: S.page + 1, pageName: page().name, selected: selEls().map(e => ({ id: e.id, name: e.name, type: e.type })) }) }).catch(() => {});
    }, 300);
  }

  // ---------- Typing into a text box ----------
  function startEditing(id) {
    const n = nodeOf(id); if (!n) return;
    S.sel = [id]; S.editing = { id, before: snap() };
    const t = n.querySelector(".dm-text");
    t.contentEditable = "plaintext-only";
    t.focus();
    const r = document.createRange(); r.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    drawOverlay(); drawToolbar();
    t.addEventListener("input", () => { const e = byId(id); if (e) { e.text = t.innerText; e.h = Math.round(n.offsetHeight); drawOverlay(); placeToolbar(); } });
    t.addEventListener("keydown", k => { if (k.key === "Escape") { k.preventDefault(); finishEditing(); } });
  }
  function finishEditing() {
    if (!S.editing) return;
    const { id, before } = S.editing; S.editing = null;
    const e = byId(id), n = nodeOf(id);
    if (e && n) e.text = n.querySelector(".dm-text").innerText.replace(/\n$/, "");
    getSelection().removeAllRanges();
    if (snap() !== before) { pushUndo(before); changed(); } else render();
  }

  // ---------- Floating toolbar (the quick tools above the selected piece) ----------
  function drawToolbar() {
    const t = $("#ftb"), list = selEls();
    if (!list.length || S.drag) { t.hidden = true; return; }
    const e = one();
    let h = "";
    if (e && e.type === "text") {
      h += `<button class="fontbtn" data-act="font" title="Font" style="font-family:'${esc(e.font || "Inter")}'">${esc(e.font || "Inter")}</button>`;
      h += `<div class="sizebox"><button data-act="size-">-</button><input data-k="size" value="${e.size || 16}" title="Size"><button data-act="size+">+</button></div>`;
      h += `<button class="swatchbtn text" data-color="color" title="Text color"><i style="background:${e.color || "#141414"}"></i></button>`;
      h += `<button class="txtbtn ${(e.weight || 400) >= 600 ? "on" : ""}" data-act="bold" title="Bold (Cmd+B)">B</button>`;
      h += `<button class="txtbtn ${e.italic ? "on" : ""}" data-act="italic" title="Italic" style="font-style:italic;font-family:serif">I</button>`;
      h += `<button class="iconbtn" data-act="align" title="Line up the words">${ic({ left: "tL", center: "tC", right: "tR" }[e.align || "left"])}</button>`;
      h += `<button class="txtbtn ${e.upper ? "on" : ""}" data-act="upper" title="ALL CAPS" style="font-size:12px">aA</button>`;
      h += `<button class="swatchbtn" data-color="bg" title="Box color behind the words"><i style="background:${e.bg || "transparent"}" class="${e.bg ? "" : "none"}"></i></button>`;
    } else if (e && e.type === "image") {
      h += `<button class="txtbtn" data-act="replace" title="Swap the picture">${ic("replace")}</button>`;
      h += `<button class="txtbtn" data-act="fit" title="Fill the box, or show the whole picture">${(e.fit || "cover") === "cover" ? "Fill" : "Fit"}</button>`;
      h += `<button class="iconbtn" data-act="flip" title="Flip">${ic("flip")}</button>`;
      h += `<button class="txtbtn" data-act="round" title="Corner rounding">${e.radius ? "Rounded" : "Square"}</button>`;
    } else if (e && (e.type === "rect" || e.type === "ellipse" || e.type === "line")) {
      h += `<button class="swatchbtn" data-color="fill" title="Color"><i style="background:${e.fill || "#d9d9d9"}"></i></button>`;
      if (e.type === "rect") h += `<button class="txtbtn" data-act="round" title="Corner rounding">${e.radius ? "Rounded" : "Square"}</button>`;
    } else {
      h += `<span class="muted" style="padding:0 8px">${list.length} selected</span>`;
      h += `<button class="iconbtn" data-act="aL" title="Line up left edges">${ic("aL")}</button><button class="iconbtn" data-act="aC" title="Line up centers">${ic("aC")}</button><button class="iconbtn" data-act="aT" title="Line up tops">${ic("aT")}</button>`;
    }
    h += `<div class="div"></div>`;
    h += `<button class="iconbtn" data-act="opacity" title="See-through">${ic("eye")}</button>`;
    h += `<button class="iconbtn" data-act="fwd" title="Bring forward (Cmd+])">${ic("fwd")}</button>`;
    h += `<button class="iconbtn" data-act="back" title="Send back (Cmd+[)">${ic("back")}</button>`;
    h += `<button class="iconbtn" data-act="dup" title="Duplicate (Cmd+D)">${ic("copy")}</button>`;
    h += `<button class="iconbtn ${list.every(x => x.locked) ? "on" : ""}" data-act="lock" title="Lock in place">${ic(list.every(x => x.locked) ? "lock" : "unlock")}</button>`;
    h += `<button class="iconbtn" data-act="del" title="Delete">${ic("trash")}</button>`;
    t.innerHTML = h; t.hidden = false;
    placeToolbar();
  }
  function placeToolbar() {
    const t = $("#ftb"); if (t.hidden || !S.design) return;
    const b = bbox(selEls()); if (!b) return;
    const sr = stage.getBoundingClientRect(), r = $("#sizer").getBoundingClientRect();
    const tw = t.offsetWidth, th = t.offsetHeight;
    let x = r.left - sr.left + (b.x + b.w / 2) * S.zoom - tw / 2;
    let y = r.top - sr.top + b.y * S.zoom - th - 14;
    if (y < 8) y = r.top - sr.top + (b.y + b.h) * S.zoom + 40;
    x = clamp(x, 8, sr.width - tw - 8); y = clamp(y, 8, sr.height - th - 160);
    t.style.left = x + "px"; t.style.top = y + "px";
  }
  $("#ftb").addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.color) return colorPop(b, one()[b.dataset.color], c => setProp(b.dataset.color, c), b.dataset.color === "bg");
    act(b.dataset.act, b);
  });
  $("#ftb").addEventListener("change", ev => {
    const k = ev.target.dataset.k; if (!k) return;
    setProp(k, k === "size" ? clamp(parseFloat(ev.target.value) || 16, 4, 400) : ev.target.value);
  });

  function setProp(k, v) {
    const list = selEls(); if (!list.length) return;
    if (S.editing) finishEditing();
    change(() => { for (const e of list) { if (v === null || v === undefined || v === "") delete e[k]; else e[k] = v; } });
  }

  function act(a, anchor) {
    const list = selEls(), e = one();
    if (S.editing && a !== "bold") finishEditing();
    switch (a) {
      case "size-": case "size+": return setProp("size", clamp(Math.round((e.size || 16) + (a === "size+" ? 1 : -1) * ((e.size || 16) >= 40 ? 4 : 1)), 4, 400));
      case "bold": return setProp("weight", (e.weight || 400) >= 600 ? 400 : 700);
      case "italic": return setProp("italic", e.italic ? null : true);
      case "upper": return setProp("upper", e.upper ? null : true);
      case "align": return setProp("align", { left: "center", center: "right", right: "left" }[e.align || "left"]);
      case "fit": return setProp("fit", (e.fit || "cover") === "cover" ? "contain" : "cover");
      case "flip": return setProp("flipX", e.flipX ? null : true);
      case "round": return setProp("radius", e.radius ? null : Math.round(Math.min(e.w, e.h) * 0.12));
      case "replace": return pickFile(src => change(() => { e.src = src; }));
      case "opacity": return opacityPop(anchor);
      case "font": return fontPop(anchor, (e && e.font) || "Inter", f => setProp("font", f));
      case "dup": return duplicate();
      case "del": return del();
      case "lock": { const on = !list.every(x => x.locked); return change(() => list.forEach(x => (on ? (x.locked = true) : delete x.locked))); }
      case "fwd": return order(1); case "back": return order(-1);
      case "front": return order(99); case "bottom": return order(-99);
      case "aL": case "aC": case "aR": case "aT": case "aM": case "aB": return align(a);
      case "dH": case "dV": return distribute(a);
    }
  }
  function duplicate() {
    const list = selEls(); if (!list.length) return;
    change(() => {
      const ids = [];
      for (const e of list) {
        const c = JSON.parse(JSON.stringify(e)); c.id = uid(e.type[0]); c.x += 16; c.y += 16; c.name = (e.name || e.type);
        els().splice(els().indexOf(e) + 1, 0, c); ids.push(c.id);
      }
      S.sel = ids;
    });
  }
  function del() {
    const list = selEls(); if (!list.length) return;
    change(() => { page().elements = els().filter(e => !S.sel.includes(e.id)); S.sel = []; });
  }
  function order(dir) {
    const list = selEls(); if (!list.length) return;
    change(() => {
      const arr = els();
      const ids = new Set(S.sel);
      if (Math.abs(dir) === 99) {
        const keep = arr.filter(e => !ids.has(e.id)), moving = arr.filter(e => ids.has(e.id));
        page().elements = dir > 0 ? keep.concat(moving) : moving.concat(keep);
        return;
      }
      const idx = list.map(e => arr.indexOf(e)).sort((a, b) => (dir > 0 ? b - a : a - b));
      for (const i of idx) { const j = i + dir; if (j < 0 || j >= arr.length || ids.has(arr[j].id)) continue; [arr[i], arr[j]] = [arr[j], arr[i]]; }
    });
  }
  function align(a) {
    const list = selEls().filter(e => !e.locked); if (!list.length) return;
    const ref = list.length > 1 ? bbox(list) : { x: 0, y: 0, w: S.design.width, h: S.design.height };
    change(() => {
      for (const e of list) {
        const b = bbox([e]), ox = e.x - b.x, oy = e.y - b.y;
        if (a === "aL") e.x = Math.round(ref.x + ox); if (a === "aR") e.x = Math.round(ref.x + ref.w - b.w + ox); if (a === "aC") e.x = Math.round(ref.x + (ref.w - b.w) / 2 + ox);
        if (a === "aT") e.y = Math.round(ref.y + oy); if (a === "aB") e.y = Math.round(ref.y + ref.h - b.h + oy); if (a === "aM") e.y = Math.round(ref.y + (ref.h - b.h) / 2 + oy);
      }
    });
  }
  function distribute(a) {
    const list = selEls().filter(e => !e.locked); if (list.length < 3) return toast("Pick three or more things to space them out evenly.");
    const H = a === "dH", key = H ? "x" : "y", size = H ? "w" : "h";
    const sorted = list.slice().sort((p, q) => bbox([p])[key] - bbox([q])[key]);
    const bs = sorted.map(e => bbox([e])), total = bs.reduce((s, b) => s + b[size], 0);
    const start = bs[0][key], end = bs[bs.length - 1][key] + bs[bs.length - 1][size];
    const gap = (end - start - total) / (sorted.length - 1);
    change(() => { let pos = start; sorted.forEach((e, i) => { e[key] = Math.round(e[key] + pos - bs[i][key]); pos += bs[i][size] + gap; }); });
  }

  // ---------- Popovers: colors, see-through ----------
  let popEl = null;
  function closePop() { if (popEl) { popEl.remove(); popEl = null; } }
  function openPop(anchor, html, below) {
    closePop();
    const p = document.createElement("div"); p.className = "pop"; p.innerHTML = html; document.body.appendChild(p);
    const r = anchor.getBoundingClientRect();
    let x = r.left, y = r.bottom + 8;
    if (x + p.offsetWidth > innerWidth - 8) x = innerWidth - p.offsetWidth - 8;
    if (y + p.offsetHeight > innerHeight - 8) y = r.top - p.offsetHeight - 8;
    p.style.left = x + "px"; p.style.top = y + "px";
    popEl = p;
    setTimeout(() => document.addEventListener("pointerdown", function off(ev) { if (popEl && !popEl.contains(ev.target) && !ev.target.closest(".micfloat")) { closePop(); document.removeEventListener("pointerdown", off); } }), 0);
    return p;
  }
  function docColors() {
    const set = new Set();
    for (const pg of S.design.pages) { if (pg.bg) set.add(pg.bg.toUpperCase()); for (const e of pg.elements) for (const k of ["color", "bg", "fill"]) if (e[k] && /^#/.test(e[k])) set.add(e[k].toUpperCase()); }
    return [...set].slice(0, 18);
  }
  function colorPop(anchor, current, onPick, allowNone) {
    const cur = (current || "").toUpperCase();
    const sw = list => list.map(c => `<button data-c="${c}" title="${c}" class="${c.toUpperCase() === cur ? "on" : ""}" style="background:${c}"></button>`).join("");
    const p = openPop(anchor, `<h5>Brand colors</h5><div class="swatches">${sw((S.brand.colors || []).map(c => c.hex))}</div>
      <h5>In this design</h5><div class="swatches">${sw(docColors())}</div>
      <div class="row"><label class="ghost morecolors"><input type="color" value="${/^#[0-9a-f]{6}$/i.test(cur) ? cur : "#000000"}"><span class="rainbow"></span> More colors...</label>
      ${"EyeDropper" in window ? `<button class="ghost" data-eye title="Pick a color from anywhere on screen">Eyedropper</button>` : ""}</div>
      <div class="row"><label class="fld"><span>#</span><input class="hexin" maxlength="9" value="${esc(cur.replace("#", ""))}" placeholder="FFD000"></label>${allowNone ? '<button class="ghost" data-c="">None</button>' : ""}</div>`);
    const hex = p.querySelector(".hexin");
    hex.addEventListener("keydown", k => { if (k.key === "Enter") { const v = hex.value.trim().replace(/^#/, ""); if (/^([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v)) { onPick("#" + v.toUpperCase()); closePop(); } else toast("Type a color code like FFD000."); } });
    const eye = p.querySelector("[data-eye]");
    if (eye) eye.addEventListener("click", async () => { try { const r = await new EyeDropper().open(); onPick(r.sRGBHex.toUpperCase()); } catch (e) { /* cancelled */ } closePop(); });
    p.addEventListener("click", ev => { const b = ev.target.closest("[data-c]"); if (b) { onPick(b.dataset.c || null); closePop(); } });
    const inp = p.querySelector("input[type=color]");
    inp.addEventListener("change", () => { onPick(inp.value.toUpperCase()); closePop(); });
  }
  // Fonts: brand fonts, the web fonts that always work, then every font on this Mac. Type to search.
  let macFonts = null;
  async function fontPop(anchor, current, onPick) {
    if (!macFonts) macFonts = await api("/api/fonts").then(r => (Array.isArray(r) ? r : [])).catch(() => []);
    const brand = [S.brand.fonts?.headline, S.brand.fonts?.body].filter(Boolean);
    const p = openPop(anchor, `<input class="fontsearch" placeholder="Search ${macFonts.length + DMRender.FONTS.length} fonts..."><div class="fontlist"></div>`);
    p.classList.add("fontpop");
    const list = p.querySelector(".fontlist"), q = p.querySelector("input");
    const row = f => `<button data-f="${esc(f)}" class="${f === current ? "on" : ""}" style="font-family:'${esc(f)}'">${esc(f)}</button>`;
    const draw = () => {
      const t = q.value.trim().toLowerCase(), m = f => !t || f.toLowerCase().includes(t);
      const mac = macFonts.filter(f => !DMRender.FONTS.includes(f) && m(f));
      list.innerHTML = (brand.filter(m).length ? `<h5>Brand</h5>${brand.filter(m).map(row).join("")}` : "")
        + (DMRender.FONTS.filter(m).length ? `<h5>Web fonts</h5>${DMRender.FONTS.filter(m).map(row).join("")}` : "")
        + (mac.length ? `<h5>On your Mac</h5>${mac.slice(0, 400).map(row).join("")}` : "")
        || '<div class="muted">No font by that name.</div>';
    };
    draw(); q.focus();
    q.addEventListener("input", draw);
    q.addEventListener("keydown", k => { if (k.key === "Enter") { const b = list.querySelector("[data-f]"); if (b) { onPick(b.dataset.f); closePop(); } } });
    list.addEventListener("click", ev => { const b = ev.target.closest("[data-f]"); if (b) { onPick(b.dataset.f); closePop(); } });
  }

  function opacityPop(anchor) {
    const e = selEls()[0]; const v = Math.round((e.opacity ?? 1) * 100);
    const p = openPop(anchor, `<h5>See-through</h5><div class="row"><input type="range" min="0" max="100" value="${v}"><b style="width:40px;text-align:right">${v}%</b></div>`);
    const r = p.querySelector("input"), b = p.querySelector("b"); let pushed = false;
    r.addEventListener("input", () => {
      if (!pushed) { pushUndo(); pushed = true; }
      b.textContent = r.value + "%";
      for (const x of selEls()) { if (r.value == 100) delete x.opacity; else x.opacity = r.value / 100; }
      render(); scheduleSave();
    });
  }

  // ---------- Left icon rail and pop-out panels ----------
  const RAIL = [["designs", "Designs"], ["text", "Text"], ["photo", "Photos"], ["brand", "Brand"], ["shapes", "Shapes"], ["ideas", "Ideas"], ["ask", "Ask Claude"]];
  function drawRail() {
    $("#rail").innerHTML = RAIL.map(([k, l]) => `<button data-p="${k}" class="${(k === "ask" ? S.chat : S.panel === k) ? "on" : ""}">${ic(k)}${l}</button>`).join("")
      + `<div class="sep"></div><button data-p="layers-toggle" title="Full editor">${ic("layers")}${S.full ? "Simple" : "More tools"}</button>`;
  }
  $("#rail").addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.p === "layers-toggle") return setMode(!S.full);
    if (b.dataset.p === "ask") return setChat(!S.chat);
    openPanel(S.panel === b.dataset.p ? null : b.dataset.p);
  });
  function openPanel(k) {
    S.panel = k; drawRail();
    const f = $("#flyout");
    document.body.classList.toggle("panel-open", !!k);
    document.body.classList.toggle("panel-wide", k === "ideas");
    requestAnimationFrame(fitZoom);
    if (!k) { f.hidden = true; return; }
    f.hidden = false;
    f.classList.toggle("wide", k === "ideas");
    f.style.left = S.full ? (76 + 240 + 8) + "px" : "84px";
    const title = Object.fromEntries(RAIL)[k];
    f.innerHTML = `<header>${title}<button class="iconbtn" data-close>${ic("close")}</button></header><div class="body">${panelHtml(k)}</div>`;
    if (k === "photo" || k === "brand") loadPhotos();
    if (k === "ideas") loadIdeas();
    if (k === "designs") loadDesigns();
  }
  $("#flyout").addEventListener("click", ev => {
    if (ev.target.closest("[data-close]")) return openPanel(null);
    const b = ev.target.closest("[data-add]");
    if (b) return addFromPanel(b.dataset.add, b);
    const f = ev.target.closest("[data-ifilter]");
    if (f) { S.ideaFilter = f.dataset.ifilter; S.ideaOpen = null; return drawIdeas(); }
    const o = ev.target.closest("[data-idea]");
    if (o) { S.ideaOpen = o.dataset.idea; return drawIdeas(); }
    const a = ev.target.closest("[data-iact]");
    if (a) return ideaAction(a.dataset.iact);
  });

  function panelHtml(k) {
    if (k === "text") return `
      <button class="addtext" data-add="heading" style="font:700 26px/1.1 Sora">Add a heading</button>
      <button class="addtext" data-add="subheading" style="font:600 18px Sora">Add a subheading</button>
      <button class="addtext" data-add="body" style="font:15px Inter">Add a little body text</button>
      <h4>Ready-made</h4>
      <button class="addtext" data-add="tag"><span style="background:#FFD000;font:600 13px Inter;padding:3px 10px">Yellow tag</span></button>
      <button class="addtext" data-add="kicker" style="font:700 12px Inter;letter-spacing:.12em">SMALL CAPS LABEL</button>
      <button class="addtext" data-add="big" style="font:800 40px/1 Sora">76</button>
      <button class="addtext" data-add="url" style="font:600 15px Inter;text-decoration:underline">website.com</button>`;
    if (k === "photo") return `<button class="primary" data-add="upload" style="width:100%">Upload pictures</button>
      <div class="drop">Or drag pictures from Finder onto the page. You can also paste one (Cmd+V).</div>
      <div class="note" id="photoHint" ${one() && one().type === "image" ? "" : "hidden"}>A picture is selected, so clicking one below swaps it in.</div>
      <h4>In this design</h4><div class="grid3" id="photoGrid"><span class="muted">Loading...</span></div>`;
    if (k === "brand") {
      const cols = (S.brand.colors || []).map(c => `<button data-add="color:${c.hex}" title="${esc(c.name)} ${c.hex}" style="width:100%;aspect-ratio:1;border-radius:10px;background:${c.hex};border:1px solid rgba(0,0,0,.12)"></button>`).join("");
      return `<div class="muted" style="font-size:13px">Click a color to use it on what's selected (or the page, if nothing is).</div>
        <h4>Colors</h4><div class="grid3" style="grid-template-columns:repeat(4,1fr)">${cols}</div>
        <h4>Fonts</h4>
        <button class="addtext" data-add="font:${S.brand.fonts?.headline || "Sora"}" style="font:700 18px ${S.brand.fonts?.headline || "Sora"}">${S.brand.fonts?.headline || "Sora"} <span class="muted" style="font:12px Inter">headlines</span></button>
        <button class="addtext" data-add="font:${S.brand.fonts?.body || "Inter"}" style="font:16px ${S.brand.fonts?.body || "Inter"}">${S.brand.fonts?.body || "Inter"} <span class="muted" style="font:12px Inter">body</span></button>
        <h4>Logos</h4><div class="grid2" id="logoGrid"><span class="muted">Loading...</span></div>`;
    }
    if (k === "shapes") return `<div class="grid3">
      <button class="shape" data-add="rect"><i style="width:36px;height:28px"></i></button>
      <button class="shape" data-add="rounded"><i style="width:36px;height:28px;border-radius:8px"></i></button>
      <button class="shape" data-add="ellipse"><i style="width:32px;height:32px;border-radius:50%"></i></button>
      <button class="shape" data-add="line"><i style="width:40px;height:3px"></i></button>
      <button class="shape" data-add="band"><i style="width:44px;height:8px;background:#F08020"></i></button>
      <button class="shape" data-add="pill"><i style="width:44px;height:20px;border-radius:99px;background:#FFD000"></i></button></div>`;
    if (k === "ideas") return `<div id="ideas"><span class="muted">Loading...</span></div>`;
    if (k === "designs") return `<div class="grid2" style="margin-bottom:6px">
      <button class="ghost" data-add="new:576x384:6 x 4 card">+ 6 x 4 card</button><button class="ghost" data-add="new:384x576:4 x 6 card">+ 4 x 6 card</button>
      <button class="ghost" data-add="new:1080x1080:Square post">+ Square post</button><button class="ghost" data-add="new:1080x1920:Story">+ Story</button>
      <button class="ghost" data-add="new:816x1056:Letter page">+ Letter page</button><button class="ghost" data-add="new:1056x1632:11 x 17 poster">+ 11 x 17 poster</button>
      <button class="ghost" data-add="new:1920x1080:Slide">+ Slide</button><button class="ghost" data-add="new:480x192:Business card">+ Biz card 5x2</button></div>
      <h4>Your designs</h4><div id="designList"><span class="muted">Loading...</span></div>
      <p style="margin-top:18px"><button class="ghost" data-add="credits">Credits</button></p>`;
    return "";
  }

  async function loadPhotos() {
    const r = await api("/api/photos?name=" + encodeURIComponent(S.name));
    const g = $("#photoGrid");
    if (g) g.innerHTML = r.design.map(p => `<button class="tile" data-add="img:${esc(p.src)}" title="${esc(p.name)}" style="background-image:url('${esc(DMRender.srcUrl(p.src, S.name))}')"></button>`).join("") || '<span class="muted">No pictures yet.</span>';
    const lg = $("#logoGrid");
    if (lg) lg.innerHTML = r.brand.map(p => `<button class="tile logo" data-add="img:${esc(p.src)}" title="${esc(p.name)}" style="background-image:url('${esc(p.src)}');${/white/.test(p.name) ? "background-color:#3f3f46" : ""}"></button>`).join("");
  }
  async function loadDesigns() {
    const list = await api("/api/designs");
    const d = $("#designList");
    if (d) d.innerHTML = list.map(x => `<button class="designrow ${x.name === S.name ? "on" : ""}" data-add="open:${esc(x.name)}"><span>${ic("designs")}</span><span><b>${esc(x.title)}</b><small>${x.pages} page${x.pages === 1 ? "" : "s"}, ${x.width} x ${x.height}</small></span></button>`).join("");
  }
  // ---------- Chat with Claude: a panel on the right, so replies never cover the picture ----------
  function setChat(on) {
    S.chat = on; localStorage.dmChat = on ? "1" : "0";
    $("#chat").hidden = !on; document.body.classList.toggle("chat-open", on);
    drawRail(); requestAnimationFrame(() => { fitZoom(); placeToolbar(); });
    if (on) loadChat();
  }
  async function loadChat() {
    const c = $("#chatlog"); if (!c || !S.name) return;
    const log = await api("/api/chat?name=" + encodeURIComponent(S.name)).catch(() => []);
    const arr = Array.isArray(log) ? log : [];
    c.innerHTML = arr.length ? arr.map(m => msgHtml(m.who, m.text, m.ok === false)).join("") : '<div class="chatempty">Ask Claude to change anything, using the bar under the picture. Click a piece first and Claude knows which one you mean.<br><br>Try "make the headline bigger" or "add a new page with a bolder version."</div>';
    if (S.asking) c.insertAdjacentHTML("beforeend", workingHtml(S.asking));
    c.scrollTop = c.scrollHeight;
  }
  function msgHtml(who, text, err) {
    return `<div class="msg ${who} ${err ? "err" : ""}">${who === "claude" ? md(text) : esc(text)}</div>`;
  }
  const workingHtml = () => `<div class="msg claude working"><span class="spin dark"></span> Working on it...</div>`;
  // Turn Claude's plain-text formatting (lists, bold, headings) into tidy, readable pieces.
  function md(src) {
    const inline = t => esc(t)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
      .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<i>$2</i>")
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    const out = []; let list = null, para = [];
    const flushPara = () => { if (para.length) { out.push(`<p>${para.map(inline).join("<br>")}</p>`); para = []; } };
    const closeList = () => { if (list) { out.push(`</${list}>`); list = null; } };
    for (const raw of String(src || "").split("\n")) {
      const line = raw.trimEnd();
      let m;
      if (!line.trim()) { flushPara(); closeList(); continue; }
      if ((m = line.match(/^\s*#{1,6}\s+(.*)$/))) { flushPara(); closeList(); out.push(`<h6>${inline(m[1])}</h6>`); continue; }
      if ((m = line.match(/^\s*[-*\u2022]\s+(.*)$/))) { flushPara(); if (list !== "ul") { closeList(); out.push("<ul>"); list = "ul"; } out.push(`<li>${inline(m[1])}</li>`); continue; }
      if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) { flushPara(); if (list !== "ol") { closeList(); out.push("<ol>"); list = "ol"; } out.push(`<li>${inline(m[1])}</li>`); continue; }
      if (list && /^\s{2,}\S/.test(raw)) { out[out.length - 1] = out[out.length - 1].replace(/<\/li>$/, "<br>" + inline(line.trim()) + "</li>"); continue; }
      closeList(); para.push(line);
    }
    flushPara(); closeList();
    return out.join("");
  }

  // ---------- Ideas: the inspiration library ----------
  const SIZE_FILTERS = [["all", "All"], ["this", "This size"], ["6 x 4 card", "Cards"], ["Square post", "Posts"], ["Story", "Stories"], ["Letter flyer", "Flyers"]];
  async function loadIdeas() {
    try { S.lib = await api("/api/library"); } catch (e) { S.lib = { templates: [], recipes: [] }; }
    drawIdeas();
  }
  const recipeOf = t => (S.lib.recipes || []).find(r => r.id === t.recipe) || {};
  const sameSize = t => t.width === S.design.width && t.height === S.design.height;
  function preview(t, bw, bh) {
    const sc = Math.min(bw / t.width, bh / t.height), w = Math.round(t.width * sc), h = Math.round(t.height * sc);
    const box = document.createElement("div"); box.className = "ipv"; box.style.cssText = `width:${bw}px;height:${bh}px`;
    const fr = document.createElement("div"); fr.className = "ipframe"; fr.style.cssText = `width:${w}px;height:${h}px`;
    const pg = DMRender.drawPage(t.pages[0], { width: t.width, height: t.height, __name: S.name });
    pg.style.transform = `scale(${sc})`; pg.style.transformOrigin = "0 0"; pg.style.pointerEvents = "none";
    fr.appendChild(pg); box.appendChild(fr); return box;
  }
  function drawIdeas() {
    const root = $("#ideas"); if (!root || !S.lib) return;
    const taste = S.lib.taste || {};
    const t = S.ideaOpen && S.lib.templates.find(x => x.id === S.ideaOpen);
    if (t) {
      const r = recipeOf(t), v = (taste[t.id] || {}).vote;
      root.innerHTML = `<button class="ghost" data-ifilter="${S.ideaFilter || "all"}" style="margin-bottom:10px">&larr; All ideas</button>
        <div id="ibig"></div>
        <h3 style="margin:12px 0 2px">${esc(t.title)}</h3><div class="muted" style="font-size:12px">${esc(t.sizeLabel)}, ${t.width} x ${t.height} px. Recipe: ${esc(r.name || t.recipe)}</div>
        <div class="row" style="margin-top:12px;flex-wrap:wrap">
          <button class="primary" data-iact="page" ${sameSize(t) ? "" : "disabled style='opacity:.4;cursor:default'"}>Add as a new page</button>
          <button class="ghost" data-iact="new">Start a new design</button></div>
        ${sameSize(t) ? "" : `<div class="muted" style="font-size:12px">This is a different size from your design, so it can only start a new design.</div>`}
        <div class="row" style="margin-top:6px"><span class="muted" style="font-size:12px">Do you like this look?</span>
          <button class="iconbtn ${v === "up" ? "on" : ""}" data-iact="up" title="More like this">&#128077;</button><button class="iconbtn ${v === "down" ? "on" : ""}" data-iact="down" title="Less like this">&#128078;</button></div>
        <h4>Why it works</h4><div style="font-size:13px">${esc(r.why || "")}</div>
        <h4>The recipe</h4><div style="font-size:13px;display:grid;gap:6px">
          <div><b>Layout:</b> ${esc(r.layout || "")}</div><div><b>Type:</b> ${esc(r.type || "")}</div><div><b>Color:</b> ${esc(r.color || "")}</div><div><b>Mood:</b> ${esc(r.mood || "")}</div></div>
        <div class="note" style="margin-top:14px">After you add it, click any words to change them, or ask Claude: "fill this with the details for our fall kickoff."</div>`;
      $("#ibig").appendChild(preview(t, 368, 300));
      return;
    }
    const f = S.ideaFilter || "all";
    const list = S.lib.templates.filter(x => f === "all" || (f === "this" ? sameSize(x) : x.sizeLabel === f));
    root.innerHTML = `<div class="muted" style="font-size:13px;margin-bottom:10px">Original templates Claude built from design patterns that are working right now. Pick one to see why it works.</div>
      <div class="chips">${SIZE_FILTERS.map(([k, l]) => `<button data-ifilter="${k}" class="${f === k ? "on" : ""}">${l}</button>`).join("")}</div>
      <div class="igrid"></div>${list.length ? "" : '<div class="muted">Nothing in this size yet. Ask Claude to make some.</div>'}`;
    const g = root.querySelector(".igrid");
    for (const x of list) {
      const b = document.createElement("button"); b.className = "itile"; b.dataset.idea = x.id;
      b.appendChild(preview(x, 172, 150));
      const v = (taste[x.id] || {}).vote;
      b.insertAdjacentHTML("beforeend", `<b>${esc(x.title)}${v === "up" ? " &#128077;" : v === "down" ? " &#128078;" : ""}</b><small>${esc(x.sizeLabel)}</small>`);
      g.appendChild(b);
    }
  }
  function templatePages(t) {
    return JSON.parse(JSON.stringify(t.pages)).map(p => { p.id = uid("p"); p.name = t.title; p.elements.forEach(e => (e.id = uid(e.type[0]))); return p; });
  }
  async function ideaAction(a) {
    const t = S.lib.templates.find(x => x.id === S.ideaOpen); if (!t) return;
    if (a === "up" || a === "down") {
      const cur = ((S.lib.taste || {})[t.id] || {}).vote, vote = cur === a ? null : a;
      await api("/api/taste", { method: "POST", body: JSON.stringify({ template: t.id, vote }) });
      S.lib.taste = S.lib.taste || {}; if (vote) S.lib.taste[t.id] = { vote }; else delete S.lib.taste[t.id];
      return drawIdeas();
    }
    if (a === "page") {
      if (!sameSize(t)) return;
      change(() => { S.design.pages.push(...templatePages(t)); S.page = S.design.pages.length - 1; S.sel = []; });
      return toast(`Added as page ${S.page + 1}. Click any words to change them, or ask Claude to fill it in.`, 6000);
    }
    if (a === "new") {
      const name = prompt("Name for the new design:", t.title); if (!name) return;
      await flush();
      const r = await api("/api/new", { method: "POST", body: JSON.stringify({ title: name, width: t.width, height: t.height, pages: templatePages(t) }) });
      openPanel(null); await load(r.name);
      toast("New design started from the template. Everything saves by itself.");
    }
  }

  function placeNew(el) {
    el.id = el.id || uid(el.type[0]);
    if (el.x == null) el.x = Math.round((S.design.width - el.w) / 2);
    if (el.y == null) el.y = Math.round((S.design.height - el.h) / 2);
    change(() => { els().push(el); S.sel = [el.id]; });
  }
  async function addFromPanel(what) {
    const W = S.design.width, H = S.design.height, k = Math.max(W, H) / 576;  // grow sizes for big pages
    const t = (name, text, o) => placeNew(Object.assign({ type: "text", name, text, w: Math.round(Math.min(W - 80, 320 * k)), h: 30 }, o));
    if (what === "heading") return t("Heading", "Add a heading", { font: S.brand.fonts?.headline || "Sora", size: Math.round(30 * k), weight: 700, lineHeight: 1.1 });
    if (what === "subheading") return t("Subheading", "Add a subheading", { font: S.brand.fonts?.headline || "Sora", size: Math.round(18 * k), weight: 600, lineHeight: 1.2 });
    if (what === "body") return t("Body", "Add a little body text", { size: Math.round(15 * k), lineHeight: 1.45 });
    if (what === "tag") return t("Tag", "Yellow tag", { size: Math.round(13 * k), weight: 600, bg: "#FFD000", padX: 10, padY: 3, fit: "hug", w: 100 });
    if (what === "kicker") return t("Label", "SMALL CAPS LABEL", { size: Math.round(12 * k), weight: 700, letterSpacing: 0.12 });
    if (what === "big") return t("Big number", "76", { font: "Sora", size: Math.round(64 * k), weight: 800, lineHeight: 1, w: Math.round(160 * k) });
    if (what === "url") return t("Web address", "website.com", { size: Math.round(15 * k), weight: 600, underline: true });
    const s = Math.round(120 * k);
    if (what === "rect") return placeNew({ type: "rect", name: "Box", w: s, h: Math.round(s * 0.75), fill: "#D9D9D9" });
    if (what === "rounded") return placeNew({ type: "rect", name: "Rounded box", w: s, h: Math.round(s * 0.75), fill: "#D9D9D9", radius: Math.round(16 * k) });
    if (what === "ellipse") return placeNew({ type: "ellipse", name: "Circle", w: s, h: s, fill: "#D9D9D9" });
    if (what === "line") return placeNew({ type: "line", name: "Line", w: Math.round(200 * k), h: Math.max(2, Math.round(2 * k)), fill: "#141414" });
    if (what === "band") return placeNew({ type: "rect", name: "Color band", x: 0, y: H - Math.round(10 * k), w: W, h: Math.round(10 * k), fill: "#F08020" });
    if (what === "pill") return placeNew({ type: "rect", name: "Pill", w: Math.round(140 * k), h: Math.round(36 * k), fill: "#FFD000", radius: 999 });
    if (what === "upload") return pickFile(src => addImage(src));
    if (what.startsWith("img:")) {
      const src = what.slice(4), e = one();
      if (e && e.type === "image" && S.panel === "photo") return change(() => { e.src = src; });
      return addImage(src);
    }
    if (what.startsWith("color:")) {
      const c = what.slice(6), list = selEls();
      if (!list.length) return change(() => { page().bg = c; });
      return change(() => { for (const e of list) { if (e.type === "text") e.color = c; else if (e.type === "image") e.bg = c; else e.fill = c; } });
    }
    if (what.startsWith("font:")) { const list = selEls().filter(e => e.type === "text"); if (!list.length) return toast("Select some words first."); return change(() => list.forEach(e => (e.font = what.slice(5)))); }
    if (what === "credits") return showCredits();
    if (what.startsWith("open:")) { await flush(); return load(what.slice(5)); }
    if (what.startsWith("new:")) {
      const [, size, title] = what.split(":"); const [w, h] = size.split("x").map(Number);
      const name = prompt("Name for the new design:", title); if (!name) return;
      await flush();
      const r = await api("/api/new", { method: "POST", body: JSON.stringify({ title: name, width: w, height: h }) });
      openPanel(null); return load(r.name);
    }
  }

  function addImage(src, at) {
    const img = new Image();
    img.onload = () => {
      const W = S.design.width, H = S.design.height, ar = img.naturalWidth / img.naturalHeight || 1;
      let w = W * 0.4, h = w / ar; if (h > H * 0.6) { h = H * 0.6; w = h * ar; }
      const el = { type: "image", name: (src.split("/").pop() || "Picture").replace(/\.[a-z]+$/i, ""), src, w: Math.round(w), h: Math.round(h), fit: "cover" };
      if (at) { el.x = Math.round(at.x - w / 2); el.y = Math.round(at.y - h / 2); }
      placeNew(el);
    };
    img.onerror = () => toast("That picture did not load.");
    img.src = DMRender.srcUrl(src, S.name);
  }
  async function upload(file) {
    const r = await fetch(`/api/upload?name=${encodeURIComponent(S.name)}&filename=${encodeURIComponent(file.name || "pasted.png")}`, { method: "POST", body: file });
    const j = await r.json(); if (!r.ok) throw new Error(j.error);
    return j.src;
  }
  let pickCb = null;
  function pickFile(cb) { pickCb = cb; $("#fileInput").value = ""; $("#fileInput").click(); }
  $("#fileInput").addEventListener("change", async ev => {
    const files = [...ev.target.files]; if (!files.length || !pickCb) return;
    const cb = pickCb; pickCb = null;
    try { for (const f of files) cb(await upload(f)); if (S.panel === "photo") loadPhotos(); } catch (e) { toast("Upload failed: " + e.message); }
  });
  // Drag pictures from Finder onto the page
  let dragDepth = 0;
  stage.addEventListener("dragenter", ev => { if ([...ev.dataTransfer.types].includes("Files")) { dragDepth++; $("#drophint").hidden = false; } });
  stage.addEventListener("dragleave", () => { if (--dragDepth <= 0) { dragDepth = 0; $("#drophint").hidden = true; } });
  stage.addEventListener("dragover", ev => ev.preventDefault());
  stage.addEventListener("drop", async ev => {
    ev.preventDefault(); dragDepth = 0; $("#drophint").hidden = true;
    const files = [...ev.dataTransfer.files].filter(f => f.type.startsWith("image/")); if (!files.length) return;
    const at = toPage(ev);
    const hitNode = ev.target.closest && ev.target.closest("#pagehost .dm-image");
    try {
      for (const f of files) {
        const src = await upload(f);
        if (hitNode && files.length === 1) { const e = byId(hitNode.dataset.id); change(() => { e.src = src; }); toast("Picture swapped. Undo (Cmd+Z) to put the old one back."); }
        else addImage(src, at);
      }
      if (S.panel === "photo") loadPhotos();
    } catch (e) { toast("Upload failed: " + e.message); }
  });
  document.addEventListener("paste", async ev => {
    if (isTyping(ev.target)) return;
    const f = [...(ev.clipboardData?.files || [])].find(x => x.type.startsWith("image/"));
    if (f) { ev.preventDefault(); try { addImage(await upload(f)); } catch (e) { toast("Paste failed: " + e.message); } return; }
    if (S.clip) { ev.preventDefault(); pasteClip(); }
  });
  function pasteClip() {
    change(() => {
      const ids = [];
      for (const c0 of S.clip) { const c = JSON.parse(JSON.stringify(c0)); c.id = uid(c.type[0]); c.x += 16; c.y += 16; els().push(c); ids.push(c.id); }
      S.clip = S.clip.map(c => Object.assign({}, c, { x: c.x + 16, y: c.y + 16 }));
      S.sel = ids;
    });
  }

  // ---------- Pages strip ----------
  function drawPages() {
    const bar = $("#pagesbar"); const d = S.design;
    const th = 64, tw = Math.round(th * d.width / d.height), scale = th / d.height;
    bar.innerHTML = "";
    d.pages.forEach((pg, i) => {
      const t = document.createElement("div"); t.className = "thumb" + (i === S.page ? " on" : "");
      t.innerHTML = `<div class="tframe" style="width:${tw}px;height:${th}px"></div><div class="tools"><button data-pa="dup" title="Duplicate page">${ic("copy")}</button>${d.pages.length > 1 ? `<button data-pa="del" title="Delete page">${ic("trash")}</button>` : ""}</div><span class="pname" title="Double-click to rename">${i + 1}. ${esc(pg.name || "Page")}</span>`;
      const pv = DMRender.drawPage(pg, d); pv.style.transform = `scale(${scale})`; pv.style.transformOrigin = "0 0"; pv.style.pointerEvents = "none";
      t.querySelector(".tframe").appendChild(pv);
      t.addEventListener("click", ev => {
        const pa = ev.target.closest("[data-pa]");
        if (pa && pa.dataset.pa === "dup") return change(() => { const c = JSON.parse(JSON.stringify(pg)); c.id = uid("p"); c.name = (pg.name || "Page") + " copy"; c.elements.forEach(e => (e.id = uid(e.type[0]))); d.pages.splice(i + 1, 0, c); S.page = i + 1; S.sel = []; });
        if (pa && pa.dataset.pa === "del") { if (!confirm(`Delete page ${i + 1} (${pg.name})? Undo can bring it back.`)) return; return change(() => { d.pages.splice(i, 1); S.page = clamp(S.page, 0, d.pages.length - 1); S.sel = []; }); }
        if (S.page !== i) { finishEditing(); S.page = i; S.sel = []; render(); selChanged(); }
      });
      t.querySelector(".pname").addEventListener("dblclick", () => { const n = prompt("Page name:", pg.name || ""); if (n) change(() => { pg.name = n; }); });
      bar.appendChild(t);
    });
    const add = document.createElement("button"); add.className = "addpage"; add.title = "Add a blank page"; add.innerHTML = ic("plus");
    add.onclick = () => change(() => { d.pages.push({ id: uid("p"), name: "Page " + (d.pages.length + 1), bg: "#FFFFFF", elements: [] }); S.page = d.pages.length - 1; S.sel = []; });
    bar.appendChild(add);
  }

  // ---------- Full editor: layers ----------
  const TYPE_TAG = { text: "T", image: "Img", rect: "Box", ellipse: "O", line: "-" };
  function drawLayers() {
    const L = $("#layers"); if (!S.full || !S.design) return;
    const items = els().slice().reverse();
    L.innerHTML = `<div class="ptitle">Layers <span class="muted" style="font-weight:400;font-size:12px">top to bottom</span></div><div class="layerlist">${items.map(e => `
      <div class="layer ${S.sel.includes(e.id) ? "on" : ""} ${e.hidden ? "hid" : ""}" data-id="${esc(e.id)}">
        <span class="t">${TYPE_TAG[e.type] || "?"}</span><span class="nm">${esc(e.name || (e.type === "text" ? e.text : e.type))}</span>
        <button class="lb ${e.locked ? "keep" : ""}" data-la="lock" title="Lock">${ic(e.locked ? "lock" : "unlock")}</button>
        <button class="lb ${e.hidden ? "keep" : ""}" data-la="hide" title="Hide">${ic(e.hidden ? "eyeoff" : "eye")}</button>
      </div>`).join("")}</div>`;
  }
  $("#layers").addEventListener("click", ev => {
    const row = ev.target.closest(".layer"); if (!row) return;
    const e = byId(row.dataset.id); const la = ev.target.closest("[data-la]");
    if (la) return change(() => { if (la.dataset.la === "lock") e.locked ? delete e.locked : (e.locked = true); else e.hidden ? delete e.hidden : (e.hidden = true); });
    if (ev.shiftKey || ev.metaKey) S.sel = S.sel.includes(e.id) ? S.sel.filter(x => x !== e.id) : S.sel.concat(e.id); else S.sel = [e.id];
    selChanged();
  });
  $("#layers").addEventListener("dblclick", ev => {
    const nm = ev.target.closest(".nm"); if (!nm) return;
    const e = byId(nm.parentElement.dataset.id);
    nm.innerHTML = `<input value="${esc(e.name || "")}">`; const i = nm.querySelector("input"); i.focus(); i.select();
    const done = () => { if (i.value && i.value !== e.name) change(() => { e.name = i.value; }); else drawLayers(); };
    i.addEventListener("blur", done); i.addEventListener("keydown", k => { if (k.key === "Enter") i.blur(); if (k.key === "Escape") { i.value = e.name; i.blur(); } });
  });
  // drag layers to change order
  let layerDrag = null;
  $("#layers").addEventListener("pointerdown", ev => { const row = ev.target.closest(".layer"); if (row && !ev.target.closest("button,input")) layerDrag = { id: row.dataset.id, y: ev.clientY }; });
  window.addEventListener("pointerup", ev => {
    if (!layerDrag) return; const d = layerDrag; layerDrag = null;
    if (Math.abs(ev.clientY - d.y) < 8) return;
    const over = document.elementFromPoint(ev.clientX, ev.clientY)?.closest(".layer"); if (!over || over.dataset.id === d.id) return;
    change(() => { const arr = els(), a = arr.findIndex(e => e.id === d.id), item = arr.splice(a, 1)[0]; const b = arr.findIndex(e => e.id === over.dataset.id); arr.splice(ev.clientY > d.y ? b : b + 1, 0, item); });
  });

  // ---------- Full editor: exact settings ----------
  let propsKey = "";
  function drawProps(force) {
    const P = $("#props"); if (!S.full || !S.design) return;
    const key = S.page + "|" + S.sel.join(",");
    if (!force && key === propsKey && P.contains(document.activeElement)) return;
    propsKey = key;
    const list = selEls(), e = one();
    const num = (k, label, v, step) => `<label class="fld" title="${label}"><span>${label}</span><input data-p="${k}" type="number" step="${step || 1}" value="${v ?? ""}"></label>`;
    const color = (k, label, v, none) => `<div class="row"><span class="lbl">${label}</span><div class="colorfld" data-pc="${k}" data-none="${none ? 1 : ""}"><i style="background:${v || "transparent"}" class="${v ? "" : "none"}"></i>${esc(v || "None")}</div></div>`;
    const alignBtns = `<div class="psec"><h6>Line up ${list.length > 1 ? "with each other" : "on the page"}</h6><div class="btnrow">${["aL", "aC", "aR", "aT", "aM", "aB"].map(a => `<button data-a="${a}" title="${a}">${ic(a)}</button>`).join("")}${list.length > 2 ? `<button data-a="dH" title="Space evenly across">${ic("dH")}</button><button data-a="dV" title="Space evenly down">${ic("dV")}</button>` : ""}</div></div>`;
    let h = "";
    if (!list.length) {
      const pg = page();
      h += `<div class="ptitle">Page</div><div class="psec">${color("page.bg", "Background", pg.bg)}
        <div class="row"><span class="lbl">Name</span><label class="fld"><input data-p="page.name" value="${esc(pg.name || "")}"></label></div>
        <div class="muted" style="font-size:12px">Size: ${S.design.width} x ${S.design.height} px (${round(S.design.width / 96)} x ${round(S.design.height / 96)} in). The dashed line is the safe area: keep words 40 px in from the edge.</div></div>
        <div class="psec"><h6>Exports also copy to</h6><label class="fld"><input data-p="design.exportTo" value="${esc(S.design.exportTo || "")}" placeholder="A folder on this Mac (optional)"></label></div>`;
    } else if (!e) {
      h += `<div class="ptitle">${list.length} selected</div>${alignBtns}`;
      h += `<div class="psec"><h6>Opacity</h6><input type="range" data-p="opacity%" min="0" max="100" value="${Math.round((list[0].opacity ?? 1) * 100)}"></div>`;
    } else {
      h += `<div class="ptitle"><span>${esc(e.name || e.type)}</span><span class="muted" style="font-size:12px;font-weight:500">${e.type}</span></div>`;
      h += alignBtns;
      h += `<div class="psec"><h6>Position and size</h6><div class="row">${num("x", "X", e.x)}${num("y", "Y", e.y)}</div><div class="row">${num("w", "W", e.w)}${e.type === "text" ? `<label class="fld" title="Height grows with the words"><span>H</span><input disabled value="${e.h}"></label>` : num("h", "H", e.h)}</div>
        <div class="row">${num("rotation", "°", e.rotation || 0)}<label class="fld" title="See-through"><span>%</span><input data-p="opacity%" type="number" min="0" max="100" value="${Math.round((e.opacity ?? 1) * 100)}"></label></div></div>`;
      if (e.type === "text") {
        h += `<div class="psec"><h6>Words</h6><textarea class="big" data-p="text">${esc(e.text)}</textarea>
          <div class="row" style="margin-top:8px"><button class="fontbtn wide" data-a="font" style="font-family:'${esc(e.font || "Inter")}'">${esc(e.font || "Inter")}</button></div>
          <div class="row">${num("size", "pt", e.size || 16)}<label class="fld"><select data-p="weight">${[300, 400, 500, 600, 700, 800].map(w => `<option value="${w}" ${w == (e.weight || 400) ? "selected" : ""}>${{ 300: "Light", 400: "Regular", 500: "Medium", 600: "Semibold", 700: "Bold", 800: "Extra bold" }[w]}</option>`).join("")}</select></label></div>
          <div class="row">${num("lineHeight", "↕", e.lineHeight || 1.2, 0.05)}${num("letterSpacing", "↔", e.letterSpacing || 0, 0.01)}</div>
          <div class="row"><div class="btnrow" style="flex:1">${["left", "center", "right"].map(a => `<button data-set="align:${a}" class="${(e.align || "left") === a ? "on" : ""}">${ic({ left: "tL", center: "tC", right: "tR" }[a])}</button>`).join("")}</div>
          <div class="btnrow"><button data-set="italic:toggle" class="${e.italic ? "on" : ""}" style="font-style:italic;font-family:serif;font-weight:700;width:30px">I</button><button data-set="underline:toggle" class="${e.underline ? "on" : ""}" style="text-decoration:underline;width:30px">U</button><button data-set="upper:toggle" class="${e.upper ? "on" : ""}" style="font-size:11px;width:30px">AA</button></div></div>
          ${color("color", "Color", e.color || "#141414")}</div>
          <div class="psec"><h6>Box behind the words</h6>${color("bg", "Fill", e.bg, true)}<div class="row">${num("padX", "↔", e.padX || 0)}${num("padY", "↕", e.padY || 0)}${num("radius", "◜", e.radius || 0)}</div>
          <div class="row"><label style="display:flex;gap:8px;align-items:center;font-size:13px"><input type="checkbox" data-p="hug" ${e.fit === "hug" ? "checked" : ""}> Box hugs the words</label></div></div>`;
      } else if (e.type === "image") {
        h += `<div class="psec"><h6>Picture</h6><div class="row"><button class="ghost" data-a="replace" style="flex:1">Replace picture</button></div>
          <div class="row"><span class="lbl">Fit</span><div class="btnrow" style="flex:1"><button data-set="fit:cover" class="${(e.fit || "cover") === "cover" ? "on" : ""}">Fill</button><button data-set="fit:contain" class="${e.fit === "contain" ? "on" : ""}">Whole</button></div></div>
          <div class="row"><span class="lbl">Focus</span><label class="fld"><select data-p="pos">${["center", "center top", "center bottom", "left center", "right center", "left top", "right top"].map(p => `<option ${p === (e.pos || "center") ? "selected" : ""}>${p}</option>`).join("")}</select></label></div>
          <div class="row"><span class="lbl">Zoom in</span><input type="range" data-p="zoom" min="1" max="3" step="0.05" value="${e.zoom || 1}"></div></div>
          <div class="psec"><h6>Frame</h6><div class="row">${num("radius", "◜", e.radius || 0)}${num("pad", "▢", e.pad || 0)}</div>${color("bg", "Fill", e.bg, true)}
          <div class="row">${num("border.w", "B", e.border?.w || 0)}<div class="colorfld" data-pc="border.color"><i style="background:${e.border?.color || "#141414"}"></i>Border</div></div>
          <div class="row"><label style="display:flex;gap:8px;align-items:center;font-size:13px"><input type="checkbox" data-p="shadow" ${e.shadow ? "checked" : ""}> Drop shadow</label></div></div>`;
      } else {
        h += `<div class="psec"><h6>Shape</h6>${color("fill", "Fill", e.fill)}<div class="row">${e.type !== "ellipse" ? num("radius", "◜", e.radius || 0) : ""}${num("border.w", "B", e.border?.w || 0)}</div>
          <div class="row"><div class="colorfld" data-pc="border.color"><i style="background:${e.border?.color || "#141414"}"></i>Border color</div></div>
          <div class="row"><label style="display:flex;gap:8px;align-items:center;font-size:13px"><input type="checkbox" data-p="shadow" ${e.shadow ? "checked" : ""}> Drop shadow</label></div></div>`;
      }
      h += `<div class="psec"><h6>Name (for you and Claude)</h6><label class="fld"><input data-p="name" value="${esc(e.name || "")}"></label></div>`;
    }
    P.innerHTML = h;
  }
  function setPath(obj, path, v) {
    const ks = path.split("."); let o = obj;
    while (ks.length > 1) { const k = ks.shift(); o[k] = o[k] || {}; o = o[k]; }
    if (v === null || v === "" || v === undefined) delete o[ks[0]]; else o[ks[0]] = v;
  }
  function applyField(inp) {
    const k = inp.dataset.p; if (!k) return;
    if (S.fieldSnap) { pushUndo(S.fieldSnap); S.fieldSnap = null; }
    let v = inp.type === "checkbox" ? inp.checked : inp.value;
    if (k.startsWith("page.")) { setPath(page(), k.slice(5), v); }
    else if (k.startsWith("design.")) { setPath(S.design, k.slice(7), v); }
    else for (const e of selEls()) {
      if (k === "opacity%") { const n = clamp(parseFloat(v), 0, 100); if (isNaN(n)) continue; n >= 100 ? delete e.opacity : (e.opacity = n / 100); continue; }
      if (k === "hug") { v ? (e.fit = "hug") : delete e.fit; continue; }
      if (k === "shadow") { v ? (e.shadow = true) : delete e.shadow; continue; }
      if (inp.type === "number" || inp.type === "range" || k === "weight") { v = parseFloat(v); if (isNaN(v)) continue; }
      setPath(e, k, v);
    }
    render(); scheduleSave();
  }
  $("#props").addEventListener("focusin", ev => { if (ev.target.dataset.p) S.fieldSnap = snap(); });
  $("#props").addEventListener("input", ev => { if (ev.target.type !== "checkbox" && ev.target.tagName !== "SELECT") applyField(ev.target); });
  $("#props").addEventListener("change", ev => { if (ev.target.type === "checkbox" || ev.target.tagName === "SELECT") { S.fieldSnap = S.fieldSnap || snap(); applyField(ev.target); drawProps(true); } });
  $("#props").addEventListener("focusout", () => { S.fieldSnap = null; });
  $("#props").addEventListener("click", ev => {
    const a = ev.target.closest("[data-a]"); if (a) return act(a.dataset.a, a);
    const s = ev.target.closest("[data-set]");
    if (s) { const [k, v] = s.dataset.set.split(":"); const e = one(); return setProp(k, v === "toggle" ? (e[k] ? null : true) : v); }
    const c = ev.target.closest("[data-pc]");
    if (c) {
      const k = c.dataset.pc;
      const cur = k === "page.bg" ? page().bg : k.split(".").reduce((o, x) => o && o[x], one() || {});
      colorPop(c, cur, v => change(() => { if (k === "page.bg") page().bg = v || "#FFFFFF"; else for (const e of selEls()) setPath(e, k, v); }), !!c.dataset.none);
    }
  });

  // ---------- Zoom bar (full editor) ----------
  function drawZoombar() {
    const z = $("#zoombar"); if (!S.full) return;
    z.innerHTML = `<button class="iconbtn ${S.safe ? "on" : ""}" data-z="safe" title="Show the safe area">${ic("safe")}</button><button class="iconbtn" data-z="out" title="Zoom out (Cmd -)">${ic("minus")}</button><span class="z">${Math.round(S.zoom * 100)}%</span><button class="iconbtn" data-z="in" title="Zoom in (Cmd +)">${ic("plus")}</button><button class="iconbtn" data-z="fit" title="Fit (Cmd 0)">${ic("fit")}</button>`;
  }
  $("#zoombar").addEventListener("click", ev => {
    const b = ev.target.closest("[data-z]"); if (!b) return;
    const k = b.dataset.z;
    if (k === "safe") { S.safe = !S.safe; localStorage.dmSafe = S.safe ? "1" : "0"; return applyZoom(); }
    if (k === "fit") { S.zoomMode = "fit"; return fitZoom(); }
    setZoom(S.zoom * (k === "in" ? 1.25 : 0.8));
  });
  $("#viewport").addEventListener("wheel", ev => {
    if (!ev.ctrlKey && !ev.metaKey) return;  // pinch on the trackpad zooms
    ev.preventDefault(); setZoom(S.zoom * Math.exp(-ev.deltaY * 0.01));
  }, { passive: false });

  // ---------- Simple / full ----------
  function setMode(full) {
    S.full = full; localStorage.dmFull = full ? "1" : "0";
    document.body.classList.toggle("full", full);
    for (const b of document.querySelectorAll("#modeSeg button")) b.classList.toggle("on", (b.dataset.mode === "full") === full);
    if (S.panel) openPanel(S.panel);
    requestAnimationFrame(() => { fitZoom(); render(); drawProps(true); });
  }
  $("#modeSeg").addEventListener("click", ev => { const b = ev.target.closest("button"); if (b) setMode(b.dataset.mode === "full"); });

  // ---------- Ask Claude ----------
  function updateAskHint() {
    const list = selEls();
    $("#askInput").placeholder = (list.length === 1 ? `Ask Claude about "${list[0].name || list[0].type}"` : list.length > 1 ? `Ask Claude about these ${list.length} things` : "Ask Claude to change something") + (SR ? ", or tap the mic and talk" : "") + "...";
  }
  // ---------- Talk instead of typing (the browser turns speech into words) ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  function stopListening() { if (rec) { const r = rec; rec = null; try { r.stop(); } catch (e) { /* already stopped */ } } }
  // Listen until the person stops talking for a few seconds (or taps the mic again).
  function listen(btn, { onInterim, onFinal, onEnd }) {
    if (rec) { stopListening(); return; }
    const r = new SR(); rec = r;
    r.lang = navigator.language || "en-US"; r.interimResults = true; r.continuous = true;
    let quiet = null;
    const hush = () => { clearTimeout(quiet); quiet = setTimeout(() => { if (rec === r) stopListening(); }, 3500); };
    r.onresult = e => {
      let fin = "", mid = "";
      for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) fin += t; else mid += t; }
      if (fin) onFinal(fin.trim());
      onInterim(mid.trim()); hush();
    };
    r.onerror = e => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") toast("The browser needs permission to use your microphone. Click the mic again and choose Allow (or turn it on in the browser's site settings).", 9000);
      else if (e.error === "no-speech") toast("I didn't hear anything. Tap the mic and try again.");
      else if (e.error !== "aborted") toast("The microphone stopped: " + e.error);
    };
    r.onend = () => { clearTimeout(quiet); if (rec === r) rec = null; btn.classList.remove("live"); onEnd && onEnd(); };
    btn.classList.add("live"); hush();
    try { r.start(); } catch (e) { rec = null; btn.classList.remove("live"); }
  }
  let askDictation = null;
  const joinWords = (a, b) => (a && b ? a.replace(/\s+$/, "") + " " + b : a + b);

  // The big mic in the Ask Claude bar: the words show up live as you talk.
  if (SR) {
    $("#askMic").innerHTML = ic("mic");
    $("#askMic").addEventListener("click", () => {
      const inp = $("#askInput"); let base = inp.value;
      const d = askDictation = { sent: false };  // once the message is sent, late words from the mic are thrown away
      listen($("#askMic"), {
        onInterim: t => { if (!d.sent) inp.value = joinWords(base, t); },
        onFinal: t => { if (!d.sent) { base = joinWords(base, t); inp.value = base; } },
        onEnd: () => { if (!d.sent) { inp.value = base; inp.focus(); } },
      });
    });
  } else $("#askMic").hidden = true;

  // A small mic inside every other box you can type in, including words on the page while you edit them.
  const micF = document.createElement("button"); micF.type = "button"; micF.className = "micbtn micfloat"; micF.title = "Talk instead of typing"; micF.hidden = true;
  micF.innerHTML = ic("mic"); document.body.appendChild(micF);
  let micTarget = null;
  const typeable = t => t && t.id !== "askInput" && !t.closest(".micfloat") && (t.isContentEditable || t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && /^(text|search|)$/.test(t.type || "") && !t.classList.contains("hexin")));
  function placeMic() {
    if (!micTarget || !document.contains(micTarget)) { micF.hidden = !rec; return; }
    const r = micTarget.getBoundingClientRect();
    micF.hidden = false;
    micF.style.left = Math.min(innerWidth - 34, r.right + 4) + "px";
    micF.style.top = Math.max(4, r.top + Math.min(r.height, 40) / 2 - 14) + "px";
  }
  document.addEventListener("focusin", ev => { if (SR && typeable(ev.target)) { micTarget = ev.target; placeMic(); } });
  document.addEventListener("focusout", () => setTimeout(() => { if (rec) return; if (!typeable(document.activeElement)) { micTarget = null; micF.hidden = true; } }, 150));
  window.addEventListener("resize", placeMic); document.addEventListener("scroll", placeMic, true);
  micF.addEventListener("pointerdown", ev => ev.preventDefault());  // keep the cursor in the box
  micF.addEventListener("click", () => {
    const t = micTarget; if (!t) return;
    t.focus();
    listen(micF, {
      onInterim: () => {},
      onFinal: words => {
        if (t.isContentEditable) { document.execCommand("insertText", false, (t.innerText.trim() ? " " : "") + words); return; }
        const s = t.selectionStart ?? t.value.length, before = t.value.slice(0, s);
        const add = (before && !/\s$/.test(before) ? " " : "") + words;
        t.setRangeText(add, s, t.selectionEnd ?? s, "end");
        t.dispatchEvent(new Event("input", { bubbles: true }));
      },
      onEnd: () => { t.dispatchEvent(new Event("change", { bubbles: true })); placeMic(); },
    });
  });

  $("#askbar").addEventListener("submit", async ev => {
    ev.preventDefault();
    if (askDictation) askDictation.sent = true;
    stopListening();
    const msg = $("#askInput").value.trim(); if (!msg || S.asking) return;
    finishEditing(); await flush();
    S.asking = true; $("#askbar").classList.add("busy"); $("#askInput").value = ""; $("#askInput").placeholder = "Claude is working on it...";
    if (!S.chat) setChat(true);
    { const c = $("#chatlog"); c.querySelector(".chatempty")?.remove(); c.insertAdjacentHTML("beforeend", msgHtml("you", msg) + workingHtml()); c.scrollTop = c.scrollHeight; }
    try {
      const beforePages = new Map(S.design.pages.map(p => [p.id, JSON.stringify(clean(p))])), lookingAt = page().id;
      const r = await api("/api/ask", { method: "POST", body: JSON.stringify({ name: S.name, message: msg, selection: { page: S.page + 1, pages: S.design.pages.length, pageId: page().id, pageName: page().name, selected: selEls().map(e => ({ id: e.id, name: e.name, type: e.type })) } }) });
      const rv = await api("/api/rev?name=" + encodeURIComponent(S.name));
      if (rv.rev !== S.rev) { pushUndo(); await load(S.name, true); }
      const changedIdx = S.design.pages.map((p, i) => (beforePages.get(p.id) !== JSON.stringify(clean(p)) ? i : -1)).filter(i => i >= 0);
      const lookIdx = S.design.pages.findIndex(p => p.id === lookingAt);
      if (changedIdx.length && !changedIdx.includes(lookIdx)) {  // Claude changed a different page: show it, so it's never a hidden surprise
        const i = changedIdx[0]; S.page = i; S.sel = []; render(); selChanged();
        toast(`Heads up: Claude changed page ${i + 1} ("${esc(S.design.pages[i].name)}"), not the page you were on. Press Cmd+Z to undo it if that was wrong.`, 10000);
      }
    } catch (e) { toast("Could not reach Claude: " + esc(e.message), 8000); }
    S.asking = false; $("#askbar").classList.remove("busy"); updateAskHint(); loadChat();
  });
  $("#chatClose").innerHTML = ic("close"); $("#chatClose").onclick = () => setChat(false);
  $("#chat .chattitle").innerHTML = ic("ask") + " Claude";

  // ---------- Export ----------
  $("#exportBtn").addEventListener("click", ev => {
    const p = openPop(ev.currentTarget, `<div class="menu"><button data-f="pdf">${ic("download")} PDF for printing<span class="hint">all pages</span></button><button data-f="png">${ic("photo")} Pictures (PNG)<span class="hint">one per page</span></button></div>`);
    p.style.left = Math.min(parseFloat(p.style.left), innerWidth - p.offsetWidth - 8) + "px";
    p.addEventListener("click", async e2 => {
      const b = e2.target.closest("[data-f]"); if (!b) return; closePop();
      finishEditing(); await flush();
      const t = toast(`<span class="spin"></span> Making your ${b.dataset.f.toUpperCase()}...`, 0);
      try {
        const r = await api("/api/export", { method: "POST", body: JSON.stringify({ name: S.name, format: b.dataset.f }) });
        t.remove();
        const where = r.copied.length ? " Also copied to your Google Drive folder." : "";
        const tt = toast(`Done: ${r.files.length} file${r.files.length > 1 ? "s" : ""}.${where} <button>Show in Finder</button>`, 9000);
        tt.querySelector("button").onclick = () => api("/api/reveal", { method: "POST", body: JSON.stringify({ path: r.copied[0] || r.files[0] }) });
      } catch (e) { t.remove(); toast("Export failed: " + esc(e.message), 9000); }
    });
  });

  // ---------- Toasts ----------
  function toast(html, ms) {
    const t = document.createElement("div"); t.className = "toast"; t.innerHTML = html; $("#toasts").appendChild(t);
    if (ms !== 0) setTimeout(() => t.remove(), ms || 4000);
    return t;
  }

  // ---------- Keyboard ----------
  function isTyping(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  document.addEventListener("keydown", ev => {
    const cmd = ev.metaKey || ev.ctrlKey, k = ev.key;
    if (cmd && k.toLowerCase() === "z") { if (isTyping(ev.target) && !S.editing) return; ev.preventDefault(); finishEditing(); return ev.shiftKey ? redo() : undo(); }
    if (cmd && (k === "=" || k === "+")) { ev.preventDefault(); return setZoom(S.zoom * 1.25); }
    if (cmd && k === "-") { ev.preventDefault(); return setZoom(S.zoom * 0.8); }
    if (cmd && k === "0") { ev.preventDefault(); S.zoomMode = "fit"; return fitZoom(); }
    if (cmd && k.toLowerCase() === "s") { ev.preventDefault(); save(); return toast("Saved. (It saves by itself too.)"); }
    if (isTyping(ev.target)) return;
    if (k === "Escape") { closePop(); if (S.sel.length) { S.sel = []; selChanged(); } else if (S.panel) openPanel(null); return; }
    if (cmd && k.toLowerCase() === "a") { ev.preventDefault(); S.sel = els().filter(e => !e.hidden && !e.locked).map(e => e.id); return selChanged(); }
    if (!S.sel.length) return;
    if (k === "Backspace" || k === "Delete") { ev.preventDefault(); return del(); }
    if (cmd && k.toLowerCase() === "d") { ev.preventDefault(); return duplicate(); }
    if (cmd && k.toLowerCase() === "c") { S.clip = JSON.parse(JSON.stringify(selEls())); return; }
    if (cmd && k.toLowerCase() === "x") { S.clip = JSON.parse(JSON.stringify(selEls())); return del(); }
    if (cmd && k.toLowerCase() === "b") { ev.preventDefault(); if (one()?.type === "text") act("bold"); return; }
    if (cmd && k === "]") { ev.preventDefault(); return order(ev.altKey ? 99 : 1); }
    if (cmd && k === "[") { ev.preventDefault(); return order(ev.altKey ? -99 : -1); }
    if (k === "Enter" && one()?.type === "text") { ev.preventDefault(); return startEditing(one().id); }
    const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (arrows[k]) {
      ev.preventDefault(); const n = ev.shiftKey ? 10 : 1;
      const now = Date.now(); if (!S.lastNudge || now - S.lastNudge > 800) pushUndo(); S.lastNudge = now;
      for (const e of selEls()) if (!e.locked) { e.x += arrows[k][0] * n; e.y += arrows[k][1] * n; }
      changed();
    }
  });

  // ---------- Top bar ----------
  $("#undoBtn").innerHTML = ic("undo"); $("#redoBtn").innerHTML = ic("redo");
  $("#askSend").innerHTML = ic("send"); $("#askbar .spark").innerHTML = ic("ask");
  $("#undoBtn").onclick = undo; $("#redoBtn").onclick = redo;
  function drawUndo() { $("#undoBtn").disabled = !S.undo.length; $("#redoBtn").disabled = !S.redo.length; }
  $("#homeBtn").onclick = () => openPanel(S.panel === "designs" ? null : "designs");
  $("#title").addEventListener("change", () => { const v = $("#title").value.trim(); if (v) change(() => { S.design.title = v; }); });
  $("#title").addEventListener("keydown", ev => { if (ev.key === "Enter") ev.target.blur(); });

  // ---------- Credits: who made the free photos and fonts (editor/credits.html), in a small window ----------
  async function showCredits() {
    let d = $("#creditsBox");
    if (!d) {
      d = document.createElement("dialog"); d.id = "creditsBox"; document.body.appendChild(d);
      d.addEventListener("click", ev => { if (ev.target === d || ev.target.closest("[data-close]")) d.close(); });
    }
    const html = await fetch("/editor/credits.html", { cache: "no-store" }).then(r => r.text()).catch(() => "<p>The credits could not be loaded.</p>");
    d.innerHTML = `<button class="iconbtn x" data-close title="Close">${ic("close")}</button>` + html;
    d.showModal();
  }

  // ---------- First-time tour: points at each part, one step at a time ----------
  // Made like Director's tour. It walks Simple view, then has them click Full editor and walks that,
  // then goes back to Simple. Each step: [part, title, note, view ("simple" or "full"), click to go on].
  const TOUR = [
    ["#modeSeg", "Simple or full", "You're in Simple: just the basics. We'll look at the Full editor at the end of this tour.", "simple"],
    ["#rail", "Your tools", "Designs, Text, Photos, Brand colors and logos, Shapes, and Ideas (ready-made templates). Click one and its panel pops out.", "simple"],
    ["#pagewrap", "Your design", "Click a piece to pick it, and a small toolbar pops up above it. Drag to move, pull a corner to resize. Double-click words to retype them, or a picture to swap it. You can drag pictures from Finder right onto the page.", "simple"],
    ["#pagesbar", "Pages", "Front, back and more. Click a page to work on it, or + to add one.", "simple"],
    ["#askbar", "Ask Claude", "Click a piece first, then tell Claude what you want, like \"make this bigger.\" Type here, or tap the mic and talk. The design changes by itself.", "simple"],
    ["#undoBtn", "Undo", "Changed your mind? Undo takes back the last change (Cmd+Z). Everything saves by itself.", "simple"],
    ["#exportBtn", "Export", "When you like it, click here for a print PDF or pictures (PNG). A copy goes to the design's Drive folder too.", "simple"],
    ['#modeSeg [data-mode="full"]', "Now the Full editor", "Click Full editor to see every tool. (Next works too.)", "simple", true],
    ["#layers", "Layers", "Every piece on the page, top to bottom. Click one to pick it, even if it's hidden behind others. The eye hides it, the lock keeps it from moving, and double-click renames it.", "full"],
    ["#props", "Exact settings", "Click a piece and its settings show here: position, size, turn, see-through, font, colors, border, rounded corners and shadow. Pick several to line them up.", "full"],
    ["#zoombar", "Zoom and safe area", "Zoom in and out, or fit the page to the window. The dashed box shows where words and logos are safe for printing.", "full"],
    ["#modeSeg", "Back to Simple", "Switch between Simple and the Full editor here any time. When you click Next, we'll go back to Simple.", "full"],
    ["#tourBtn", "That's it", "Click ? any time to see this again.", "simple"],
  ];
  let tourAt = -1;
  function startTour() {
    finishEditing(); closePop(); if (S.panel) openPanel(null);
    if (S.sel.length) { S.sel = []; selChanged(); }
    tourAt = 0; $("#tour").hidden = false; showTourStep();
  }
  function endTour() { $("#tour").hidden = true; tourAt = -1; localStorage.adTourDone = "1"; if (S.full) setMode(false); }
  function showTourStep() {
    const want = TOUR[tourAt][3] === "full";
    if (S.full !== want) { setMode(want); return setTimeout(showTourStep, 120); }  // switch views, then measure once it's laid out
    const [q, title, text] = TOUR[tourAt], el = $(q), r = el && el.getBoundingClientRect();
    if (!r || !r.width || !r.height) return tourAt < TOUR.length - 1 ? (tourAt++, showTourStep()) : endTour();  // part not on screen: skip it
    const pad = 6, hole = $("#tourHole"), bub = $("#tourBubble");
    Object.assign(hole.style, { left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px" });
    $("#tour").classList.toggle("clickme", !!TOUR[tourAt][4]);
    $("#tourT").textContent = title; $("#tourP").textContent = text;
    $("#tourN").textContent = `${tourAt + 1} of ${TOUR.length}`;
    $("#tourBack").hidden = tourAt === 0;
    $("#tourNext").textContent = tourAt === TOUR.length - 1 ? "Done" : "Next";
    const bw = 300, bh = bub.offsetHeight || 160;
    let top = r.bottom + 14, left = r.left + r.width / 2 - bw / 2;            // below it if there's room...
    if (top + bh > innerHeight - 10) top = r.top - bh - 14;                   // ...otherwise above
    if (top < 10) {                                                            // big parts: beside it
      top = clamp(r.top + r.height / 2 - bh / 2, 10, innerHeight - bh - 10);
      left = r.right + 14 > innerWidth - bw - 10 ? r.left - bw - 14 : r.right + 14;
      if (left < 10) left = r.left + r.width / 2 - bw / 2;                    // no room beside: on top of it
    }
    bub.style.left = clamp(left, 10, innerWidth - bw - 10) + "px"; bub.style.top = top + "px";
  }
  // a "click it" step: clicking the lit-up part goes on, like Next
  $("#tour").addEventListener("click", ev => {
    if (tourAt < 0 || !TOUR[tourAt][4] || ev.target.closest("#tourBubble")) return;
    const h = $("#tourHole").getBoundingClientRect();
    if (ev.clientX >= h.left && ev.clientX <= h.right && ev.clientY >= h.top && ev.clientY <= h.bottom) $("#tourNext").click();
  });
  $("#tourNext").onclick = () => { if (tourAt >= TOUR.length - 1) return endTour(); tourAt++; showTourStep(); };
  $("#tourBack").onclick = () => { if (tourAt > 0) { tourAt--; showTourStep(); } };
  $("#tourSkip").onclick = endTour;
  $("#tourBtn").onclick = startTour;
  addEventListener("resize", () => { if (tourAt >= 0) showTourStep(); });
  addEventListener("keydown", ev => {
    if (tourAt < 0) return;
    if (ev.key === "Escape") endTour(); else if (ev.key === "ArrowRight" || ev.key === "Enter") $("#tourNext").click(); else if (ev.key === "ArrowLeft") $("#tourBack").click();
    ev.preventDefault(); ev.stopImmediatePropagation();  // no editing shortcuts while the tour is showing
  }, true);

  // ---------- Start ----------
  (async function start() {
    const link = document.createElement("link"); link.rel = "stylesheet"; link.href = DMRender.FONT_URL; document.head.appendChild(link);
    document.fonts.addEventListener("loadingdone", () => render());
    S.brand = await api("/api/brand").catch(() => ({ colors: [] }));
    setMode(S.full);
    if (localStorage.dmChat === "1") setChat(true);
    setTimeout(updateAskHint, 0);
    if (!S.name) { const list = await api("/api/designs"); if (list.length) S.name = list[0].name; }
    if (!S.name) { openPanel("designs"); return; }
    try { await load(S.name); } catch (e) { const list = await api("/api/designs"); if (list.length) await load(list[0].name); else openPanel("designs"); }
    setSaveState("Saved");
    if (!localStorage.adTourDone) return setTimeout(startTour, 600);  // first time: the tour (the tip below waits for next time)
    if (!localStorage.dmTipGroup) { localStorage.dmTipGroup = "1"; toast("Tip: to grab several things, Shift-click each one, or drag a box starting on the gray area (or on the page's empty space). Then pull a corner to resize them all.", 9000); }
  })();
})();
