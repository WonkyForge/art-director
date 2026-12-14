# Inspiration library (the Ideas panel)

How it grows (for Claude):
1. **Look.** Browse designs that are working: trend write-ups, template galleries, real posters, posts and app screens. Save the link in `recipes.json` > `sources`.
2. **Write a recipe.** In `recipes.json`, describe the pattern in our own words: `why` it works, `layout`, `type`, `color`, `mood`. A recipe is a pattern, never a copy.
3. **Build original templates** in `templates/<id>.json` from the recipe, in the brand colors and fonts (see `../brand/brand.json`), with friendly sample words. Same file format as a design (`../FORMAT.md`) plus `id`, `title`, `recipe`, `tags`, `sizeLabel` (one of: "6 x 4 card", "Square post", "Story", "Letter flyer"). Sample photos: `/library/assets/sample-group.jpg`, `sample-warm.svg`, `sample-cool.svg`. Logos: none in templates; use a "YOUR LOGO" text tag so it works for everyone.
4. **Check it.** Render it and look: no words wrapping by mistake, everything 40 px (6 x 4) or 80 px (posts, flyers) from the edges.
5. **Learn their taste.** `taste.json` holds their thumbs up and down. Make more like the ups, fewer like the downs.

Rule: learn patterns, never copy anyone's exact design, words, photos, logos or brand.
