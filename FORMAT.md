# How a Art Director design file works (for Claude)

Each design is `designs/<name>/design.json`. Pictures sit in `designs/<name>/assets/`.
Brand logos are in `brand/logos/` (use them as `/brand/logos/<file>`). Brand colors and fonts: `brand/brand.json`.

```json
{ "v": 1, "title": "...", "width": 576, "height": 384, "unit": "px", "exportTo": "optional folder",
  "pages": [ { "id": "front", "name": "Front", "bg": "#FFFFFF", "elements": [ ... ] } ] }
```

- Sizes are in px at 96 px per inch (6 x 4 in = 576 x 384). Keep words and logos 40 px in from the edges.
- `elements` are drawn in order: the last one is on top.
- Every element: `id` (unique), `type`, `name` (plain words the person sees in Layers), `x`, `y`, `w`, `h`,
  optional `rotation` (degrees), `opacity` (0 to 1), `hidden`, `locked`, `flipX`.

Types:
- `text`: `text` (use \n for a new line), `font` (one of: Inter, Sora, Poppins, Montserrat, Space Grotesk, DM Sans,
  Archivo Black, Bebas Neue, Playfair Display, DM Serif Display, Caveat, Permanent Marker), `size` (px), `weight` (400 to 800),
  `color`, `align` (left, center, right), `lineHeight` (like 1.2), `letterSpacing` (em, like -0.01), `italic`, `underline`, `upper`,
  `bg` (a box color behind the words), `padX`, `padY`, `radius`, `fit: "hug"` (box shrinks to the words, good for tags).
  The height grows to fit the words, so `h` is only a minimum.
- `image`: `src` (`assets/file.jpg` or `/brand/logos/file.png`), `fit` (`cover` fills and crops, `contain` shows all),
  `pos` (focus point, like `center top`), `zoom` (1 to 3), `radius`, `pad`, `bg`, `border: {"w": 2, "color": "#141414"}`, `shadow: true`.
  A phone mockup is an image with `bg: "#111111"`, `pad: 5`, `radius: 22`.
- `rect`, `ellipse`: `fill`, `radius` (rect only), `border`, `shadow`.
- `line`: `fill` (color); `h` is the thickness.

To try a new look without losing the old one, add a new page (copy the page, give it a new `id` and `name`) instead of changing the old page.

Templates for the Ideas panel live in `library/` (see `library/README.md`). To make new ones, follow that file.
