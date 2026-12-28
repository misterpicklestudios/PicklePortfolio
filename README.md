# Mister Pickle Studios

The studio's website: every project with a playable sample, photos and links. English by default, Dutch by choice. Plain HTML, CSS and JavaScript in `site/`, no build step. Every push to `main` puts it online.

- Add or change a project: `site/projects.js`, photos in `site/img/`
- The playable samples: `site/toys.js`
- Mister Pickle, the jar and the logos (SVG and PNG): `site/brand/`, drawn by `tools/brand.py`
- The second tab, the game Out of the Jar: rules and prices in `site/gamecore.js`, drawings and screens in `site/game.js`, all texts in `site/gametext.js`
- `python3 test.py` opens the site and plays every sample
- `site/pcdisplay/`: the PC Display website. Its download buttons switch on by themselves once `misterpicklestudios/pcdisplay` has a release with `PCDisplay-Windows.zip`
