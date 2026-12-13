# Puzzle kinds: Jigsaw and Sliders

Rule (Ross, 12-13): every pack, and every My Puzzles image, will eventually produce
BOTH a jigsaw puzzle and a slider puzzle. Nothing is jigsaw-only by design.

## What this means for the build

- **One image, two games.** A puzzle entry is an image first. The jigsaw cut
  (pieces.json per level) and the slider crop/grid are two outputs from the same source.
- **Data model.** Progress, unlock counts and Superstar state are kept per game:
  `game: 'jigsaw' | 'sliders'` sits beside pack, puzzle and level. Pack unlocks count
  Easy solves separately for jigsaw and sliders (decided 12-11).
- **Pipeline.** Adding a pack or a My Puzzles image runs both steps:
  1. Jigsaw: cut Easy 4x3 / Medium 6x4 / Hard 8x6 (+ Superstar) on the 4:3 board.
  2. Sliders: centred 1:1 crop (adjustable), grids 3x3 / 5x5 / 7x7 (+ 9x9 Superstar), one missing tile.
- **Art.** Draw Things images are 4:3 (1536x1152). Keep the main subject near the
  centre so the 1:1 slider crop still reads well.
- **UI.** Pack screen has the Jigsaw / Sliders toggle at the top (0.1.9). Sliders shows
  a "Coming soon" card until slider gameplay is built. The choice is saved as `st.game`.

## Status

- Jigsaw: live.
- Sliders: toggle + Coming soon card only (0.1.9). Gameplay not built yet.
- My Puzzles (0.1.14): Settings > My Puzzles > + Add a Puzzle: picture from Photos or Files, 4:3 crop (drag, pinch, Zoom), name. Saved on the iPad (IndexedDB pic:<id> 1520x1140 + src:<id> for Edit) and in backups, never uploaded. Each borrows a built-in piece cut (round robin). Home tile opens them; they wear Crayon; their solves don't open packs. Slider from the same picture comes with Sliders.
