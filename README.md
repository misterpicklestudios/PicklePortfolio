# Mister Pickle Studios

The studio's website: every project with a playable sample, photos and links. English by default, Dutch by choice. Plain HTML, CSS and JavaScript in `site/`, no build step. Every push to `main` puts it online.

- Add or change a project: `site/projects.js`, photos in `site/img/`
- The progress board: `site/progress.json` (what is being worked on, every project's list, finished tasks). Open pages look for changes every minute
- News on the shelf and in the hero, and the Discord and mail buttons in the footer: `site/news.js` (newest first; an empty address hides a button)
- How each project was made, and the text about the studio: `site/stories.js`
- Counting visits: `site/visits.js`, dashboard at misterpickle.goatcounter.com
- Clips: `site/clips/`, an mp4 plus its first picture as webp, listed in `site/projects.js` with `clip: true`
- The playable samples: `site/toys.js`
- Mister Pickle, the jar and the logos (SVG and PNG): `site/brand/`, drawn by `tools/brand.py`
- The second tab, the game Out of the Jar: rules and prices in `site/gamecore.js`, drawings and screens in `site/game.js`, moving backdrops, bits and sounds in `site/gamefx.js`, all texts in `site/gametext.js`
- Earth Is Hungry: page in `site/earth/`, game in `site/earth/play/` (`core.js` rules, `world.js` planet, `ui.js` panels, `audio.js` sound). Steam texts and images in `steam/`, images drawn by `tools/earth_art.py`. On itch.io: https://misterpickle.itch.io/earth-is-hungry, upload made by `tools/itch.py`. Windows version: `cd steam/desktop && npm install && npm run windows`
- The living backdrops: `site/scenes.js` (add `?hour=22` to the address to see the night). Dilly and the golden gherkin hunt: `site/dilly.js`
- Rip Room, the shared shop: `site/rip/shop.js` (what a change means; the same file as `rip/server/src/shop.js` in ChaseList), `site/rip/sync.js` (keeps a running game equal to the server), `site/rip/crew.js` (the page of the crew). `node tools/rip/shop.mjs` plays it at random with three people
- `python3 test.py` opens the site and plays every sample
- `site/pcdisplay/`: the PC Display website. Its download buttons switch on by themselves once `misterpicklestudios/pcdisplay` has a release with `PCDisplay-Windows.zip`
- Rip Room 3D, the version to download: game in the private repo `rip-room-3d` (`src/world.js` rules, `src/house.js` the room, `src/main.js` walking and doing, `src/net.js` friends), page in `site/rip3d/`. It takes its products and prices from `site/rip/data`; the promos and their sets are in `rip3d/promos.json`, made by `tools/packs/promos.mjs`; `src/rules/core.js`, `odds.js`, `riptext.js` and `src/stage.js` are copies of Rip Room's own files. Every push to `main` that touches `rip3d/` plays it with real photos and puts a new Windows installer in the release `rip3d`. Raise the version in `rip3d/package.json` for every change: friends need the same one
