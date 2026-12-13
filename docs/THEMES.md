# Theme layers (Super Solver and Peck & Say)

Ross's direction, 13-Dec-2026. Both apps follow the same layering.

1. **Core (shared).** A mostly grayscale base: page, card, sheet, ink, muted, line, soft, track, toggle.
   It has light and dark variants. It is the same for Peck & Say and Super Solver.
   Grown-up screens (Settings, PIN, backup) always use the core, unchanged.
2. **App shade shift.** Each app nudges the core shades a little (for example a warmer or cooler
   gray), and nothing more. No pack, category or brand colours at this level.
3. **Expanded theme (optional).** A playful layer on top of the kid screens: colour, pattern, art.
   It is switched on per app, never on the grown-up screens.
4. **Pack theme (Super Solver, optional).** One variant per pack (farm, sea...), no light/dark split.
   A pack without one falls back to the layer below.

## Rules

- Dark mode uses the neutral core. Coloured tints (gold, red, purple) in dark are not allowed
  until a layer 3 or 4 theme adds them on purpose.
- Peck & Say is the reference for the core. Copy its tokens; do not invent new ones.
- Status/feedback colours (solved green, error red) are part of the core, not of a theme.

## Where it lives now (Super Solver 0.1.10)

- `TV.light` / `TV.dark` in `js/Main.js` = core + Super Solver shade shift (kid screens).
- `PST` in `js/Main.js` = Peck & Say settings tokens (grown-up screens), copied exactly.
- Pack tile colours (`farm`, `pets`, `sea`, `dogs`, `mine` and their `e` edges) are neutral in dark
  (`#34425F` / `#4A5A7A`, Peck & Say's dark card and line). In light they are still pastel tints;
  they move to the pack-theme layer when it is built.

## Synced with Peck & Say

- 0.1.10: light theme moved from oat to neutral, same values as Peck & Say ff88595 (bg #EDEAE5,
  page/sheet #F8F6F3, soft #EEEBE6, tab-off #E3DED6, line #D9D4CC, ink #2D2A27, muted #615C56 / #67625C,
  faint #8B867F, track #F3F1ED, shadows rgba(40,30,20,x)). Dark theme unchanged.
- Rotate prompt, PIN, Settings, update button, footer: copied from Peck & Say. Its
  docs/SHARED-SCREENS.md lists every change to these screens; check it before each release.
