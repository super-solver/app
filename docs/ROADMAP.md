# Super Solver roadmap

Updated 16-Dec-2026. Ross sets the order; one step at a time, each one shown with screenshots before it ships.

## Shipped (live up to 0.3.11)
- 0.1.0 to 0.1.10: jigsaw app on GitHub Pages: 4 packs × 6 puzzles, Easy/Medium/Hard, snap, guide, music, light/dark, grown-up PIN and Settings copied from Peck & Say, Jigsaw/Sliders toggle (Sliders "Coming soon").
- 0.1.11 to 0.1.13: Graykit base colours; playful skins (Crayon + Farm/Pets/Sea/Dogs, light and dark), Playful/Plain look.
- 0.1.14: My Puzzles (own photos, on the device only).
- 0.1.15 to 0.1.17: levels 12/20/24, secret Superstar 35, hidden Supernova 48; helpers fade; About screen.
- 0.1.18 to 0.1.19: Graykit 0.1.2 and 0.1.4 (shared About parts, icon-bg); Light / Dark / Follow System.
- 0.1.20: Graykit 0.1.6 stage backdrop; Crayon rainbow logotype + Curious bird (tap = balloon + chirp, hold 2 s = About); deep gold sticker app icon.
- 0.1.21: iPhone fit fix (stage measured against the real screen height); larger Home logotype and bird.
- 0.2.0: version milestone (same app as 0.1.21).
- 0.2.1: My Puzzles Edit remembers each puzzle's crop (zoom and position).
- 0.2.2: app icon redrawn Peck & Say style: Curious bird peeking in from the bottom left, big star behind (option B).
- 0.2.3: single beak on the Curious bird everywhere (icon, Start, Home, About), like Peck & Say.
- 0.2.4: audio: Wow clip plays through the same sound channel as music and effects; sound wakes on every touch; audio mixes with other apps (ambient, Ross 12-14).
- 0.2.5: Crayon doodles scattered at random with random turns (no doubles at the screen edges).
- 0.2.6: My Puzzles ghost "+" card (PIN, then Add a Puzzle over the ribbon; the Home tile opens even with no puzzles); Farm dark skin in night blue (Ross 12-14).
- 0.2.7: grown-up text names the device it runs on ("this iPad", "this iPhone", "this device"), like the rotate prompt; Peck & Say note in notes/pns-device-wording.md.
- 0.2.8: Settings › Unlocks "Reset Pack…" (asks inline; clears that pack's checkmarks and boards in progress; its Easy solves stay counted so open packs stay open); Settings › My Puzzles up/down re-order; Home bird balloon hangs below the bird (above it was cut off by the top edge).
- 0.2.9: Crayon dark in a neutral grey-blue instead of green, so the doodles stand out (Ross 15-Dec).
- 0.2.50: Sliders for Farm Animals and My Puzzles (Ross 15-Dec, after testing the canvas prototype P10): Easy 3×3, Medium 4×4, Hard 5×5, secret Superstar 6×6 (Supernova 7×7 defined, not offered). Solved picture shows, the corner tile pops away, a half turn mixes it up (Random / Side to Side / Top to Bottom in Settings). Nudge hint (a tile, or a whole row, half-slides toward the gap; again after 7 s idle; Settings switch). Ghosted numbers (12 button), tap-to-peek picture, Undo, Start Over (same mix-up), tap a tile further along the row to slide the whole row (Settings switch, ON while testing). Boards in progress are saved. Solve: the picture closes up and shines, then the jigsaw finish screen (stars, unlock prompts, confetti, Superstar unlocked, medal). Slider progress is kept apart from jigsaw; Easy slider solves open packs on the same tiers as jigsaw (either count opens a pack).
- 0.2.51: iPad status bar uses the standard style with a solid top strip (no frosted band; re-add the icon), picker moves up one level after a solve, Grown-Ups Only hold gate before Add a Puzzle, slider numbers solid white with glow, solid Undo when off, Superstar line says 35 pieces.
- 0.3.0: sliders in every pack; pack order Farm, Dogs, Pets, Sea (Start screen too); pack reset asks Jigsaw / Sliders / Both; Slide a Whole Row off by default; the app ships its own Wow (Pixabay, ejah_music), Settings can replace it.
- 0.3.1: status bar, second try: the saved theme colour is painted before anything else loads, and the manifest no longer sets a fixed light theme colour (re-add the icon).
- 0.3.2: slider spin on iPad: tiles hide when turned away, so the picture no longer shows reversed (Ross 12-15).
- 0.3.3: slider flip shows only the facing side (back = the mix-up); Settings › Play › Drag Tiles (off by default).
- 0.3.4: status bar copied exactly from Peck & Say 0.3.4 (black-translucent, theme-color and manifest #1F2A42, page colour switched live, no top strip). Re-add the icon.
- 0.3.5: easier slider ladder (Ross 12-15): Easy 3×3, Medium 4×3, Hard 4×4, Superstar 5×4, Supernova 5×5 (hidden). 4:3 levels use the whole picture; saved boards above Easy restart once, stars and unlocks kept.
- 0.3.6: Settings split into Jigsaw, Sliders and Sound sections (Ross 12-16); Slide a Whole Row and Drag Tiles on by default; README for parents, shared-screens log, release commit wording.
- 0.3.7: My Puzzles slider square: Add a Puzzle sheet has a Jigsaw / Slider Square switch; the square slides left or right inside the jigsaw box and the square sliders (3 × 3, 4 × 4, 5 × 5) use it (Ross 12-16); "Keep Them in the App" (gender-neutral) and "Slider Nudge" (was Slider Hints).
- 0.3.8: bird balloon hides fully after it fades (iPhone left a piece of it beside the bird); grown-up hold is 2 seconds by default like Peck & Say (old 1 second default moved once); level names spelled Superstar and Supernova; real background music: MintoDog's Cozy and Magic puzzle loops (CC0) replace the placeholder tracks, music on by default.
- 0.3.9: Match, a memory game in every pack (not My Puzzles): a third Match tab on the pack screen. Small 4 × 3 (6 pairs) plays now; Medium 5 × 4 and Big 6 × 6 wait for more pictures. Cards show face up for a few seconds, then flip to the grey Curious Bird; pairs found and turns in the side panel; confetti and fanfare at the end. No unlocks, nothing saved. Also an "All rights reserved" LICENSE.
- 0.3.10: packs open per mode (jigsaw Easy solves open jigsaw packs, slider solves slider packs; Match follows jigsaw; packs open before stay open in both); Home Jigsaw / Sliders tab and a 5 × 5 circle grid per pack in level colours; lock card on the pack screen for a mode not open yet; Settings › Unlocks with a Jigsaw and a Sliders line per pack (Unlock, Reset … Progress, Open), Unlock All Packs / Jigsaw / Slider Packs, Relock Packs, Offer Play Again (off: only Next Puzzle); Next goes to the next puzzle still needing Easy, then the lowest level still needed, with the puzzle's face in a circle; Solved chip in the highest level's colour; placed-piece pop-in plays on the right piece.
- 0.3.11: ribbon no longer flashes when pulled past the last card; Settings always shows the hold time in use (empty = 2 Seconds); Quick Solve (hold the puzzle name 5 s, then the PIN; Settings › Unlocks switch, on while testing); holding Back 3 s asks "Start This Puzzle Over?"; In Progress chip moves right under the Superstar medal; Match card backs: square, stripes to the edge, huge Curious Bird inside the border (P17 D); Match flip has no blank frame; Match finish uses the jigsaw confetti burst.

## Next, in order
1. **Expansion art in 0.3.x** (Ross 12-16): partial drops (Farm and Dogs first, 18 new each) ship as 0.3.x releases; **0.4.0** waits until all four packs have their new puzzles. Farm/Dogs renders reviewed 12-16: 5 re-roll, 2 inpaint (screens/expansion-review/). Art expansion (Ross 12-16, starting 17-Dec): more puzzles per pack with much more variety in the backgrounds (same locked Draw Things style; new prompt set).
2. Long-term goal: 24 puzzles per pack (Ross 12-16). With it, explore with mockups a more compact progress marker: today each pack shows one ring per puzzle (6); at 24 that needs a denser marked display, not a plain "4 of 24" count (Ross 12-16). Do it just before the 24-per-pack expansion. Ideas from Ross: (a) numbers 1 to 4, each a batch of 6 markers; tapping 1 shows the first 6, 2 the next 6, and each number lights up or dims when its whole batch is done; (b) rethink the whole puzzle card, since it gets busy with levels, secret levels and bonus puzzles.
3. Bonus puzzle per pack (Ross 12-16): once everything in a pack is unlocked, a bonus puzzle opens that shows all of the pack's subjects together in one picture.

## Ideas to mock (Ross 12-16)
- Supernova (Ross 12-16, replaces "Superstar in both modes"): opens on every puzzle of a pack once Superstar is solved on all of that pack's puzzles, counted separately for Jigsaw and Sliders.
- Quick Solve BUILT in 0.3.11 (hold the puzzle name 5 s, PIN; Settings › Unlocks switch). It is ON for testing: switch the default to OFF before the public release (Ross 16-Dec). Back 3 s hold now asks "Start This Puzzle Over?" first.
- Progress table when the Home circles are tapped (canvas P14, option A, face close-ups).
- Slider Hint button: plays 5 to 7 solver moves for the child (the next tile or row into place), on every level except Easy (Medium included). At most two hints per puzzle, so it can't replace solving; to explore in the mock: a press-and-hold Grown-Ups Only gate that gives more hints for a frustrated child. Mock first; not started.

## Match, later (Ross 16-Dec)
- Match opens in a pack after 4 puzzles in that pack are solved (jigsaw and slider solves both count). Not a hard lock: "the more you play, the more delightful surprises start happening."
- Medium 5 × 4 and Big 6 × 6 once the new pictures are in.

## Polish pass (parked by Ross 15-Dec, build later)
- Idle shimmer: pack tiles and puzzle thumbnails now and then shimmer with a wipe (like the Superstar medal) to invite a tap. Long interval, only one shimmer on screen at a time.
- Falling-star easter egg in Farm dark (mocked 12-14, canvas P3).
- Other small easter eggs.
- Smoother transitions everywhere, better fades on the slider win (Ross 16-Dec).
- Superstar medal shimmer: the wipe should travel fully off the medal (today it stops at the right edge, then vanishes abruptly) (Ross 15-Dec).
- "New Best Record!": a cheerful notice when the player beats their best (fewest moves for each slider puzzle and level, fewest turns for each Match size and pack); the best is saved (Ross 16-Dec).
- Home with more than 4 packs needs the swipeable Home first (Home is a fixed 4-tile grid today).

## Notes for later
- Choose or add background music loops, possibly tied to each pack's background pictures (Ross 14-Dec).
- Music (Ross 16-Dec): Cozy and Magic In-Game 1 loops shipped in 0.3.8 (CC0, M4A, gapless buffer loop). The set has more loops (Title, In-Game 2 and 3, Stage Select) if more tracks are wanted later.
- Peck & Say uses the same stage fit code that cut off on iPhone in 0.1.20; it may need the 0.1.21 fix.

## Parked
- Mocked 12-14, not approved for build: Supernova picker on the puzzle card (E M H, star, Supernova coin; subtle orbit when solved). Falling star moved to Polish pass.
- Supernova: rules, unlock and screens (it unlocks only once Superstar is reached in both Jigsaw and Sliders).
- Secret 7th puzzle (now the bonus puzzle in Next, item 4).
- Pack "New Game+" reset.
- Swipeable Home for more packs.
- Graykit suggestions (notes/graykit-suggestions.md): the Light / Dark / Follow System wording and the iPad status-bar strip (#topfill). The stage backdrop and scaled-stage guidance landed in Graykit 0.1.6.
