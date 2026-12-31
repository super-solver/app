# Super Solver

*jigsaw and slider puzzles for little solvers*

A puzzle app for iPad, made for one five-year-old. Pick a pack, pick a picture, and solve it as a jigsaw or a slider. Solving on Easy opens the harder levels and, in time, new packs.

**Open it:** https://super-solver.github.io/app/ in Safari on the iPad, then Share › **Add to Home Screen**. Launch it from the home-screen icon so it runs full screen, in landscape, and works offline.

## What's in it

- Four packs (Farm Animals, Dogs, Domestic Pets, Sea Creatures) with six pictures each. Farm Animals is open at the start; the next pack opens after every three Easy solves, counted separately for jigsaws and sliders (Home has a Jigsaw / Sliders switch).
- Jigsaw: Easy 12, Medium 20 and Hard 24 pieces, plus a secret Superstar level (35 pieces) once Hard is solved. Dimmed guide picture and piece outlines help; on Hard and Superstar they fade as the puzzle fills in.
- Match: a memory game with the animals' faces in every pack. Turn over two cards to find a pair. Small (6 pairs) now, bigger boards when more pictures arrive.
- Sliders: the same pictures as sliding puzzles. Easy 3 × 3, Medium 4 × 3, Hard 4 × 4, secret Superstar 5 × 4. Number helper, a quick peek at the picture, Hint, Undo and Start Over.
- My Puzzles: a grown-up adds the family's own photos (Photos or Files), crops them, and the app cuts them into puzzles on the iPad.
- Light and dark themes, playful pack themes or a plain look, three lettering styles, music and sounds.
- Grown-up lock: hold the gear, then the PIN (it starts as 1234; change it in Settings). Settings has Jigsaw, Sliders, Sound, Appearance, Packs, My Puzzles, Grown-Up Lock and Backup.

## Privacy

Everything saves on the iPad only: progress, settings and My Puzzles photos. Nothing is sent anywhere and nothing personal is in this repository. Save a backup file from Settings › Backup now and then.

## Updates

A new version downloads quietly in the background. It is applied only when a grown-up uses **Install Update** (in Settings, or the update button when it shows), so a puzzle is never interrupted.

## Known issues

- iPhone and iPad: add the app to the Home Screen from **Safari**. Adding it from Firefox (and likely other non-Safari browsers on iOS) gives a generic letter icon instead of the app icon.
- After a change to the status-bar setup, the iPad shows it only once the icon is removed and added again (make a backup first).

## How it's built

Plain HTML, CSS and JavaScript with no build step, served by GitHub Pages from `main` / root. [Preact](https://preactjs.com) and [htm](https://github.com/developit/htm) are vendored in `js/vendor/`. A service worker keeps the app offline. Base colors and type come from the Graykit Layered Theme (`graykit/`).

- `index.html` → `js/app.js` → `js/Main.js` (screens), `js/dc.js` (helpers), `js/theme.js` and `js/skins.js` (theme layers)
- `data/shapes.json` piece shapes, `art/*.jpg` puzzle pictures, `css/` styles, `icons/`, `sounds/`, `sw.js` offline cache
- `tools/`: `shapes.py` and `jigsaw_geom.py` (piece shapes for every level), `stamp.py` (version, build hash and `sw.js`), `tests/` (Playwright checks), `comps/` (design canvas boards)
- `docs/ROADMAP.md` (what's next), `docs/SHARED-SCREENS.md` (changes to the screens shared with Peck & Say)

### Release

1. `python3 -I tools/stamp.py <version>`
2. Commit with a message that starts `Release 0.x.y:` and push to `main`.

## Credits

- Puzzle pictures: made with Draw Things (FLUX.1 [dev]; extra packs: Qwen-Image-2512).
- Fonts: Jost, Nunito and Fredoka, [SIL Open Font License 1.1](https://openfontlicense.org) (`graykit/licenses/`).
- Wow sound (`sounds/wow.mp3`, plays on Hard and Superstar solves): "Anime WOW - Sound Effect" by ejah_music, [Pixabay](https://pixabay.com), under the [Pixabay Content License](https://pixabay.com/service/license-summary/). It ships as part of the app; the license does not allow sharing the file on its own.
- Music: "Cozy Puzzle In-Game 1" and "Magic Puzzle In-Game 1" by MintoDog, OpenGameArt (CC0). "LoFi 1" is an original song by R89. See sounds/music.txt.
- Preact and htm: MIT License (see `js/vendor/`).
- Graykit Layered Theme: github.com/peck-and-say/graykit.

## License

Copyright (c) 2026 Ross A. Reyman. All rights reserved. See [LICENSE](LICENSE). Bundled third-party material keeps its own license (see Credits).
