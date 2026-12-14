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
  1. Jigsaw: cut every level below on the 4:3 board (`python3 -I tools/shapes.py` writes data/shapes.json).
  2. Sliders: centred 1:1 crop (adjustable), grids 3x3 / 5x5 / 7x7 (+ 9x9 Superstar), one missing tile.
- **Art.** Draw Things images are 4:3 (1536x1152). Keep the main subject near the
  centre so the 1:1 slider crop still reads well.
- **UI.** Pack screen has the Jigsaw / Sliders toggle at the top (0.1.9). Sliders shows
  a "Coming soon" card until slider gameplay is built. The choice is saved as `st.game`.

## Jigsaw levels (0.1.15, Ross 12-13)

| Level | Pieces | Grid | Opens | Helpers (Hard Mode Fades Helpers on) |
|---|---|---|---|---|
| Easy | 12 | 4x3 | always | stay |
| Medium | 20 | 5x4 | Easy solved | stay |
| Hard | 24 | 6x4 | Easy solved | outlines fade 6-12 placed, then guide picture 10-16, then off |
| Superstar | 35 | 7x5 | secret: Hard solved | outlines fade 4-11 placed, then guide picture 7-16, then off; no turning |
| SuperNova | 48 | 8x6 | hidden, not offered yet | turning pieces (only level with turning); rules later |

SuperNova plan: super-secret, opens only once Superstar is reached in both Jigsaw and Sliders. UI and rules later.
Hard keeps the old Medium cut and SuperNova the old Hard cut (same seeds), so those shapes did not change.

Saved progress from before 0.1.15 moves once on launch (or on restoring an old backup):
- Solved: Easy stays; old Medium (24) or old Hard (48) -> Medium + Hard solved (Superstar opens);
  old Superstar (48 with turning) -> Superstar + SuperNova solved.
- Boards in progress: Easy stays; old Medium -> Hard (same pieces); old Superstar -> SuperNova; old Hard (48) boards dropped.
- Picked level: Medium or Hard -> Hard.

## Status

- Jigsaw: live.
- Sliders: toggle + Coming soon card only (0.1.9). Gameplay not built yet.
- My Puzzles (0.1.14): Settings > My Puzzles > + Add a Puzzle: picture from Photos or Files, 4:3 crop (drag, pinch, Zoom), name. Saved on the iPad (IndexedDB pic:<id> 1520x1140 + src:<id> for Edit) and in backups, never uploaded. Each borrows a built-in piece cut (round robin). Home tile opens them; they wear Crayon; their solves don't open packs. Slider from the same picture comes with Sliders.
