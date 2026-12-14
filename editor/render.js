// Draws one page of a design. The editor and the PDF export both use this file,
// so what the person sees is exactly what prints.
(function () {
  const FONTS = ["Inter", "Sora", "Poppins", "Montserrat", "Space Grotesk", "DM Sans", "Archivo Black",
    "Bebas Neue", "Playfair Display", "DM Serif Display", "Caveat", "Permanent Marker"];
  const FONT_URL = "https://fonts.googleapis.com/css2?" + FONTS.map(f =>
    "family=" + f.replace(/ /g, "+") + (["Archivo Black", "Bebas Neue", "DM Serif Display", "Permanent Marker"].includes(f) ? "" : ":wght@400;500;600;700;800")
  ).join("&") + "&display=swap";

  function srcUrl(src, name) {
    if (!src) return "";
    if (/^(https?:|data:|blob:|\/)/.test(src)) return src;
    return "/d/" + name + "/" + src;
  }

  function px(v) { return (v || 0) + "px"; }

  function borderCss(b) {
    return b && b.w ? `${b.w}px ${b.style || "solid"} ${b.color || "#141414"}` : "none";
  }

  function shadowCss(s) {
    if (!s) return "none";
    if (s === true) return "0 8px 10px -4px rgba(0,0,0,0.28)";
    return s;
  }

  function drawElement(el, design) {
    const d = document.createElement("div");
    d.className = "dm-el dm-" + el.type;
    d.dataset.id = el.id;
    const s = d.style;
    s.position = "absolute";
    s.left = px(el.x); s.top = px(el.y); s.width = px(el.w);
    s.boxSizing = "border-box";
    if (el.rotation) s.transform = `rotate(${el.rotation}deg)`;
    if (el.opacity != null && el.opacity !== 1) s.opacity = el.opacity;
    if (el.hidden) s.display = "none";
    if (el.flipX) s.transform = (s.transform || "") + " scaleX(-1)";

    if (el.type === "text") {
      // A text box keeps its width; its height grows to fit the words.
      s.minHeight = px(el.h);
      s.fontFamily = `'${el.font || "Inter"}', sans-serif`;
      s.fontSize = px(el.size || 16);
      s.fontWeight = el.weight || 400;
      s.fontStyle = el.italic ? "italic" : "normal";
      s.textDecoration = el.underline ? "underline" : "none";
      s.textTransform = el.upper ? "uppercase" : "none";
      s.color = el.color || "#141414";
      s.textAlign = el.align || "left";
      s.lineHeight = el.lineHeight || 1.2;
      s.letterSpacing = (el.letterSpacing || 0) + "em";
      s.whiteSpace = "pre-wrap";
      s.overflowWrap = "break-word";
      if (el.bg) s.background = el.bg;
      if (el.padX || el.padY) s.padding = `${el.padY || 0}px ${el.padX || 0}px`;
      if (el.radius) s.borderRadius = px(el.radius);
      if (el.fit === "hug") { s.width = "auto"; s.whiteSpace = "pre"; }
      const inner = document.createElement("div");
      inner.className = "dm-text";
      inner.textContent = el.text || "";
      d.appendChild(inner);
    } else if (el.type === "image") {
      s.height = px(el.h);
      s.background = el.bg || "transparent";
      s.border = borderCss(el.border);
      s.borderRadius = px(el.radius);
      s.padding = px(el.pad);
      s.boxShadow = shadowCss(el.shadow);
      const box = document.createElement("div");
      box.style.cssText = "width:100%;height:100%;overflow:hidden;position:relative";
      box.style.borderRadius = px(Math.max(0, (el.radius || 0) - (el.pad || 0)));
      const img = document.createElement("img");
      img.src = srcUrl(el.src, design.__name);
      img.draggable = false;
      img.alt = el.name || "";
      img.style.cssText = "display:block;width:100%;height:100%";
      img.style.objectFit = el.fit || "cover";
      img.style.objectPosition = el.pos || "center";
      if (el.zoom && el.zoom !== 1) img.style.transform = `scale(${el.zoom})`, img.style.transformOrigin = el.pos || "center";
      box.appendChild(img);
      d.appendChild(box);
    } else if (el.type === "rect" || el.type === "ellipse") {
      s.height = px(el.h);
      s.background = el.fill || "#d9d9d9";
      s.border = borderCss(el.border);
      s.borderRadius = el.type === "ellipse" ? "50%" : px(el.radius);
      s.boxShadow = shadowCss(el.shadow);
    } else if (el.type === "line") {
      s.height = px(Math.max(1, el.h || 2));
      s.background = el.fill || "#141414";
      s.borderRadius = px(el.radius);
    }
    return d;
  }

  function drawPage(page, design) {
    const p = document.createElement("div");
    p.className = "dm-page";
    p.style.cssText = `position:relative;overflow:hidden;width:${design.width}px;height:${design.height}px;`;
    p.style.background = page.bg || "#ffffff";
    for (const el of page.elements || []) p.appendChild(drawElement(el, design));
    return p;
  }

  window.DMRender = { drawPage, drawElement, srcUrl, FONTS, FONT_URL };
})();
