# Super Solver

A jigsaw puzzle home-screen web app for kids (iPad, landscape). No build step: static files served by GitHub Pages from `main` / root.

## Layout
- `index.html` → `js/app.js` → `js/Main.js` (screens), `js/dc.js` (helpers), `js/theme.js` (theme layers)
- `data/shapes.json` piece shapes, `art/*.jpg` puzzle boards, `css/` styles, `fonts/`, `icons/`, `sw.js` offline cache
- `tools/` build scripts: `shapes.py` (writes data/shapes.json, all levels), `jigsaw_geom.py` (piece geometry + LEVELS), `jigsaw.py` (cut piece PNGs), `port_proto.py` (one-time port of the design prototype; since step 5, edit js/Main.js directly), `stamp.py` (version + sw.js), `icons.js`

## Release
`python3 -I tools/stamp.py <version>` then commit and push to `main`.

## Credits
- Preact and htm (MIT), vendored in `js/vendor/`
- Jost, Nunito and Fredoka fonts (SIL Open Font License), `fonts/OFL*.txt`
- Puzzle art made with Draw Things (FLUX.1 [dev])
