# Setting up Art Director (for Claude)

Someone asked you to set up Art Director on their Mac. Most people doing this are new to Claude Code and not coders. Talk in short, plain, friendly sentences, explain any tech word the first time, and tell them what's happening while you wait. Don't show them commands unless they ask.

## What it needs
A Mac and about 500 MB free. Art Director is small: a page that runs in its own window, plus a tiny local program (`server.py`) that only listens on this Mac.
- **Python 3** and **Apple's command line tools** (for python3, git and building the app). A new Mac asks to install the command line tools the first time python3 or git runs.
- **Playwright** with its Chromium browser (about 300 MB), which draws the design for the **Export** button (print PDF and PNG). It goes in `~/.venvs/playwright`.
- **Claude Code** (powers the **Ask Claude** bar in the editor). If the `claude` command isn't there, install it with Anthropic's official installer: `curl -fsSL https://claude.ai/install.sh | bash`.
- The first time the editor starts, it sets up by itself: a starter brand (`brand/`) and two practice designs made from free Pexels photos (see `tools/starter.py`).

## Steps
1. **Get the folder.** If you don't have it yet, put it at `~/Art Director` unless they want it somewhere else: `git clone https://github.com/wonkyforge/art-director.git ~/Art\ Director` (or download https://github.com/wonkyforge/art-director/archive/refs/heads/main.zip and unzip it there). Work from inside that folder from here on.
2. **Tell them what's about to happen** in two or three sentences: a free drawing helper downloads (about 300 MB, a few minutes), they can keep using the Mac, and you'll tell them when it's done.
3. **Command line tools.** Run `xcode-select -p`. If it fails, run `xcode-select --install`, tell them to click **Install** in the window that pops up, and wait until they say it's done (5 to 10 minutes).
4. **Playwright**, in the background (skip any line that's already done):
   `/usr/bin/python3 -m venv ~/.venvs/playwright && ~/.venvs/playwright/bin/pip install -q playwright && ~/.venvs/playwright/bin/python -m playwright install chromium`
5. **Claude Code.** Check `claude --version`. If it's missing, install it (above). Then check it's signed in: `claude -p "say hi"`. If it isn't, this is the one step only they can do: ask them to open the Terminal app (press Command and Space, type Terminal, press Return), type `claude`, press Return, and sign in in the browser with the same Claude account they use now.
6. **Their name.** Ask what they'd like Claude to call them, and write it to `settings.json` in the folder: `{"your_name": "Sam"}`. This file stays on their Mac.
7. **The app.** Run `app/make-app.sh`. It builds **Art Director** in `~/Applications` with its own window and Dock icon. If it fails, the command line tools aren't ready yet (step 3); until then, double-clicking **Open Art Director.command** in the folder works too.
8. **Open it.** `open -a "Art Director"`. A short tour starts by itself. Suggest they drag the app to their Dock.
9. **Show them how to start**, in a few sentences:
   - Open **Party card (sample)** or **Square posts (sample)** in the Designs panel and try anything: drag, resize, double-click words to retype them.
   - **Ideas** (the light bulb) has ready-made templates. Pick one and fill it in.
   - Click a piece, then tell Claude what you want in the **Ask Claude** bar at the bottom.
   - Their own colors, fonts and logos go in **Brand**: you can set them up for them (`brand/brand.json` and `brand/logos/`).
   - **Export** makes a print PDF or pictures.

## Updating
When they ask to update Art Director, run `git pull` in its folder. Their designs, brand and settings are never part of git, so an update never touches them. Then stop the old editor (`lsof -ti tcp:4851 | xargs kill`) and reopen the app. If `app/ArtDirector.swift` changed, run `app/make-app.sh` again.

## Checking later
- The editor runs at http://localhost:4851. If the app window is blank, run `python3 server.py` in the folder and read what it says.
- Export not working: check `~/.venvs/playwright/bin/python -c "import playwright"`.
