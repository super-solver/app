# Super Solver roadmap

Updated 15-Dec-2026. Ross sets the order; one step at a time, each one shown with screenshots before it ships.

## Shipped (live up to 0.2.9)
- 0.1.0 to 0.1.10: jigsaw app on GitHub Pages: 4 packs × 6 puzzles, Easy/Medium/Hard, snap, guide, music, light/dark, grown-up PIN and Settings copied from Peck & Say, Jigsaw/Sliders toggle (Sliders "Coming soon").
- 0.1.11 to 0.1.13: Graykit base colours; playful skins (Crayon + Farm/Pets/Sea/Dogs, light and dark), Playful/Plain look.
- 0.1.14: My Puzzles (own photos, on the device only).
- 0.1.15 to 0.1.17: levels 12/20/24, secret Superstar 35, hidden SuperNova 48; helpers fade; About screen.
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

## Next, in order
1. Crayon dark in a neutral grey-blue (mock first; Crayon light unchanged).
2. Sliders (pack reset then offers Jigsaw / Slider / Both): same pictures cropped square, gap bottom-right, solvable shuffle. Easy 3×3, Medium 5×5, Hard 7×7; Superstar 9×9 later.
3. Peck & Say process audit: report only.

## Polish pass (parked by Ross 15-Dec, build later)
- Idle shimmer: pack tiles and puzzle thumbnails now and then shimmer with a wipe (like the Superstar medal) to invite a tap. Long interval, only one shimmer on screen at a time.
- Falling-star easter egg in Farm dark (mocked 12-14, canvas P3).
- Other small easter eggs.
- Superstar medal shimmer: the wipe should travel fully off the medal (today it stops at the right edge, then vanishes abruptly) (Ross 15-Dec).
- Home with more than 4 packs needs the swipeable Home first (Home is a fixed 4-tile grid today).

## Notes for later
- Choose or add background music loops, possibly tied to each pack's background pictures (Ross 14-Dec).
- Sliders: show a square guide in the Add a Puzzle crop frame for the slider crop (Ross 14-Dec).
- Peck & Say uses the same stage fit code that cut off on iPhone in 0.1.20; it may need the 0.1.21 fix.

## Parked
- Mocked 12-14, not approved for build: SuperNova picker on the puzzle card (E M H, star, SuperNova coin; subtle orbit when solved). Falling star moved to Polish pass.
- SuperNova: rules, unlock and screens (it unlocks only once Superstar is reached in both Jigsaw and Sliders).
- Secret 7th puzzle.
- Pack "New Game+" reset.
- Swipeable Home for more packs.
- Graykit suggestions (notes/graykit-suggestions.md): the Light / Dark / Follow System wording and the iPad status-bar strip (#topfill). The stage backdrop and scaled-stage guidance landed in Graykit 0.1.6.
