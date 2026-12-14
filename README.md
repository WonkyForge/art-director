# Art Director

**Claude designs. You tweak.**

Art Director is a picture editor you and Claude use together, for cards, posts, flyers and slides. Claude makes the first draft. You make the small changes by hand (drag, resize, retype, recolor, swap a photo) instead of trying to explain them in words. You both see and change the same design.

It's part of **The Studio**, with its sister app [Director](https://github.com/wonkyforge/director-mode) for video.

## Get it
The easy way: go to [wonkyforge.com/art-director](https://wonkyforge.com/art-director/), click **Get it free**, and drop the file it downloads into the Claude app's **Code** tab. Or do it by hand:

1. Open the [Claude desktop app](https://claude.ai/download) and click the **Code** tab.
2. Start a new session in your home folder (the one with your name).
3. Paste this and send it:

   > Set up Art Director from https://github.com/wonkyforge/art-director. Put it in a folder called "Art Director" in my home folder, then follow its SETUP.md.

Claude downloads Art Director and the free drawing helper it needs (about 300 MB) and tells you how it's going. It asks before each step on your Mac; click **Allow**. When it's done you'll have an **Art Director** app in your Applications folder.

## What you need
- A Mac.
- A paid Claude account (Pro or higher) and the [Claude desktop app](https://claude.ai/download), so Claude Code works. The **Ask Claude** bar uses it.

## How to open it
Open the **Art Director** app. Or double-click **Open Art Director.command** in this folder. A small Terminal window opens (leave it open) and the editor opens in your web browser at [localhost:4851](http://localhost:4851). Close the Terminal window to stop it. Or run `app/make-app.sh` once to get an **Art Director** app in your Applications folder, with its own window and icon.

The first time it starts, Art Director adds two practice designs, "Party card (sample)" and "Square posts (sample)", made with free photos from Pexels. Try anything on them.

## How to use it
- **First-time tour:** it starts by itself the first time. Click **?** at the top right to see it again.
- **Simple view:** click a piece to get its quick tools. Double-click words to retype them, double-click a picture to swap it. Drag pictures from Finder onto the page. Pages are at the bottom.
- **Full editor:** the button at the top right. Adds Layers (left), exact settings (right) and zoom.
- **Ask Claude:** the bar at the bottom. Click a piece first, then say "make this bigger." Claude changes the design and the editor updates by itself.
- **Ideas:** the light bulb on the left. Browse templates, see why each one works, then "Add as a new page" or "Start a new design." Thumbs up or down teaches Claude your taste.
- **Brand:** your colors, fonts and logos. Change them in `brand/brand.json` and put logos in `brand/logos/` (see `brand-starter/README.md`).
- **Export:** the yellow button. Makes a print PDF or PNGs. Export needs Playwright (a tool that draws the page): ask your Claude to set up Playwright in `~/.venvs/playwright` with Chromium.
- **Several at once:** Shift-click each piece, or drag a box starting on empty space or the gray area.
- **Talk instead of typing:** the mic in the Ask Claude bar, and a small mic beside any box you click into.
- Undo is Cmd+Z. Everything saves by itself.

## How it works (for Claude)
- `server.py`: the small local program (port 4851). Designs live in `designs/<name>/design.json`, pictures in `designs/<name>/assets/`. The file format is in `FORMAT.md`.
- `editor/`: the editor page. `render.js` draws a design and is shared with `render.html`, which the export uses, so the PDF matches the screen.
- `tools/starter.py`: the starter pack (brand, practice designs, free photos) set up the first time the server starts.
- `library/`: the inspiration library (recipes, templates, taste votes). How to grow it: `library/README.md`.
- To change a design from a regular Claude Code chat: read `designs/<name>/design.json` first, edit it, and the open editor picks it up within two seconds. `designs/<name>/selection.json` says what the person has clicked.
- Every save keeps the last 60 versions in `designs/<name>/.history/`.
- `settings.json` (optional, not in git): `{"your_name": "Sam"}` is what Claude calls you.

Your designs, brand and settings stay on your Mac. They're never in git.

## Credits and license
Free photos from [Pexels](https://www.pexels.com/license/) and fonts from [Google Fonts](https://fonts.google.com/). The full list is in the editor (Designs panel > Credits) and in `editor/credits.html`. Art Director itself is under the MIT License (see LICENSE).
