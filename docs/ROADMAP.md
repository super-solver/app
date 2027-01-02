# Super Solver roadmap

Updated 29-Dec-2026. Ross sets the order; one step at a time, each one shown with screenshots before it ships.

## Shipped (live up to 0.5.1)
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
- 0.4.0: 24 puzzles in every pack (96 in all, 72 new Draw Things pictures, approved by Ross 12-20); the 6 originals spread through each pack and saved progress, boards and slider games move with their pictures; Match Medium 5 × 4 and Big 6 × 6 open, cards scaled to fit; Supernova cuts only for the 24 originals (hidden level, keeps the cut file small).
- 0.4.1: level labels are the same star circles as the Home cards (star + Easy / Medium / Hard; stars only once Superstar opens; a glowing violet star for Supernova); tapping a card's circles on Home opens a progress table with every puzzle and level; Supernova opens on every puzzle of a pack once all of them are solved on Superstar, counted separately for Jigsaw and Sliders; the Match tab appears in a pack after 4 different puzzles are solved there (Jigsaw and Sliders both count); no more brown in dark mode (Farm card, Farm pills and fence, Sea sand); the Farm moon is one real crescent; the iPad top bar should follow a light / dark switch (stage no longer position: fixed, as in Peck & Say).
- 0.4.2: no brown left in dark mode: navy tint behind every window, black shadows; tools/tests/dark-colors.js measures every dark screen; "Slider Spin" setting renamed "Slider Start Flip" (Ross 12-23).
- 0.4.3: Slider Hint on every level except Easy: plays 5 to 7 moves with the other tiles dimmed, 2 per mix-up, each adds 2 to the move count; More Hints needs the hold and the PIN; Settings switch Limit Hints. Hint length: HINT in js/slidehint.js. Tests: tools/tests/slider-hint.js.
- 0.4.4: a quick tap anywhere on a Home card opens the pack, circles included; a 2-second hold anywhere on an open pack's card opens its progress table (Ross 12-23: his son opened the table by accident). A 5-second hold on a locked pack's card, then the PIN, unlocks it for the mode on the Home tab. The My Puzzles card shows at most 4 pictures, in a random order each time Home opens; with more than 4 puzzles one picture fades to another every 6 seconds and every puzzle gets a turn (js/minethumbs.js). Slider Hint plays until a block is done, 2 × 2 on Medium and 3 × 2 on Hard, Superstar and Supernova (HINT_BLOCK in js/Main.js); 1 hint per puzzle, +1 move, More Hints adds 1. Quick Solve offers Solve This Level or Solve Whole Pack (up to Superstar, one mode), with Undo Test Solves in Settings › Unlocks. Add a Puzzle keeps its size when the keyboard opens, with the name field and the buttons above it (js/keyboard.js); Make & Go Home and Make & Add Another replace Make Puzzle; an empty name becomes the date it was added, "December 23", "December 23 (2)". Relock Packs names what it locks and what stays open, and is not offered when it would lock nothing. Tests: tools/tests/progress-hold.js, mine-thumbs.js, slider-hint.js, test-solves.js, keyboard.js.
- 0.4.5: Add a Puzzle goes back to its place when the keyboard closes, however it is closed (Ross 12-23, on his iPad the layout stayed moved). The screens keep their size until the full height is back, and the page scroll is always reset (js/keyboard.js). Test: tools/tests/keyboard-close.js.
- 0.4.6: the page has nowhere to scroll any more (Ross 12-24, iPhone and iPad: after typing a puzzle name everything stayed shifted until the device was turned). iOS scrolled the page sideways to center the name field, and the windows' tint reaching past the edges made that a valid place to stay. The stage is now clipped (#view in css/app.css). Test: tools/tests/no-page-scroll.js.
- 0.4.7: on iPhone the Puzzle Name field opens wide, just above the keyboard, with the sheet dimmed behind it (Ross 12-26: it was hidden behind the iOS bar). One line per device in js/keyboard.js (`BAR`) turns it on elsewhere; it needs that device's keyboard height from a screenshot. The temporary line of numbers is gone: the sideways shift is confirmed fixed. Test: tools/tests/name-bar.js.
- 0.5.0: polish pass (Ross 12-27, canvas P21 to P25).
  - New Best Record!: Sliders keep the lowest moves for every puzzle at every level, Match the fewest turns for every pack and board size (js/best.js, saved as `best`). The first solve only saves, a tie is no new best, Quick Solve never counts.
  - Screen transitions (js/moves.js): a pack opens in a circle out of its card, the picture grows into the board, hops to its place when solved, Next Puzzle turns like a page, Match cards are dealt, tabs slide, About / progress table / Quick Solve pop open and shut. Going back lands on the card you came from. PIN, Grown-Ups Only and Settings are unchanged, as in Peck & Say.
  - Superstar medal: a soft band of light that leaves the medal completely, then rests.
  - Reduce Motion: a win shows a glowing border and still confetti (js/calmwin.js); no slider flip, no crossfades.
  - Surprises in the scenery (js/surprises.js, drawings in js/surpriseart.js), around the edges only: birds, balloon, tractor, barn window (Farm), ball and puppy (Dogs), tail and butterfly (Pets), bubbles, fish, jellyfish (Sea), a doodle on Home, the Curious Bird anywhere and by default for packs with none. None in the first minute, at most one every 5 minutes; a shooting star at night at most once per session. Never while a piece is dragged, with a window open, in the Plain look or with Reduce Motion.
  - Match (Ross 12-27): card backs wear the look of the screen, a color per pack in light and dark, neutral in Plain (js/cardback.js; `mb` in js/skins.js, else the tab color). A tap while a missed pair is showing turns the pair back at once and opens the tapped card; a tap on one of the two keeps it as the next first pick.
  - Tests: tools/tests/v050.js, tools/tests/match-fast.js.
- 0.5.1: fixes to 0.5.0 (Ross 12-27)
  - No layout hitch when leaving a screen. Cause: the zoom used to open a pack stayed switched on, so the next Back or theme change showed the old screen 6 % too big for a moment. The still copy of the old screen also lost its button colors, and the picture was seen twice. Test: tools/tests/exits.js.
  - No Material Design motion: no pack opening out of its card, no picture flying between screens, no sideways pages or tabs, no sliding pill. Everything hops, pops or is dealt, and Back is a short fade (js/moves.js).
  - Match card backs are a tone of each look's own background (`mb` in js/skins.js), Plain included.
  - The arrows in the piece tray show again right after a puzzle opens.
- 0.5.2: third music track, LoFi 1 by R89 (Ross 12-28), a seamless 20-bar loop, and the default track (a saved Cozy moves to it once). Settings › Sound › Shuffle Tracks plays all tracks in random order: each for whole loops, 3 to 5 minutes, then a fade (off by default). Tests: tools/tests/lofi.js, tools/tests/shuffle.js.
- 0.5.50 (live 12-28), Ross 12-28:
  - Wide layout for iPhones, most Android phones and PC windows (screens at least 1.7 times as wide as tall): the kid screens fill the screen, in the iPad's arrangement. Round buttons are at least 44 pixels, and content stays clear of the camera. iPads, Settings, the PIN pad and all windows are unchanged. js/wide.js measures, css/wide.css holds the sizes. Test: tools/tests/wide.js.
  - Superstar medal: the ribbons run off the top of the screen, and the medal drops in and swings to rest. js/medalswing.js works out the motion and sets every frame. With Reduce Motion it hangs still.
  - Graykit 0.1.8, new rotate prompt wording: "Rotate Your iPhone / iPad / Device" and "Super Solver only works in landscape orientation." (Ross 12-28).
- 0.5.51 (live 12-29), Ross 12-28: the Superstar medal hung still on his iPhone. The swing is now set frame by frame (js/medalswing.js) instead of by CSS animations. The rays behind it turn without restarting every 20 seconds.
  - Rounded puzzle corners (Ross 12-28 and 12-29): the board, guide picture, outlines and the four corner pieces share one corner (CORNER in js/Main.js); the frame around it is rounder by the gap between them, so the curves run side by side. Sliders use the same frame.
- 0.5.52 (live 12-29), Ross 12-29: rounder slider corners. The slider board has the same corner as the jigsaw (36), and the tile corner that lies in a corner of the board follows it. The rounding belongs to the place, so it changes as a tile slides or is dragged in or out. Test: tools/tests/corners.js.
- 0.5.53 (live 12-29), Ross 12-29: Graykit 0.1.10 and its nested corner rule (inner radius = the larger of outer minus gap and two thirds of outer). Setting cards 18.7. Pictures inside cards: Start tiles 18.7, pack pictures 18.7 (iPhone 15, as before), solved picture 21.3 (iPhone 16), Add a Puzzle picture 21.3, Match card backs 16. The jigsaw, slider and goal picture corners stay as they are. Test: tools/tests/nested-cards.js.

- 0.5.54 (live 12-29): Home can hold more than 4 packs (Ross 12-29, canvas P37): one row that swipes, the next pack peeking in at the edge, and an arrow button. With 4 packs Home looks and works as before. One rainbow in the Crayon scenery on wide screens (it was mirrored into a second one). Test: tools/tests/home-swipe.js.
- 0.5.55 (live 12-29): app text and parent guide say "Play", "Use the X button", "Select" and "Hold" instead of tap, click and touch (Ross 12-29; tools/tests/words.js checks it).
- 0.5.56 (live 12-29): Settings › Packs replaces Unlocks (packs on or off, canvas P41); extra packs can be earned, offered as a present, downloaded and removed (canvas P40, docs/EXTRA-PACKS.md). iPhone: Home no longer shows beside Settings.
- 0.5.57: the first extra pack, Dinosaurs: 12 pictures and its own look, light and dark (Ross 12-31). Hidden until every puzzle in the packs that are on is solved on Easy, then offered as a download. A pack can bring its own look inside `pack.json`. Surprise: smoke that lines up into the Curious Bird for a second; after three of those, the whole bird waves once.
- 0.6.0: the second extra pack, Little Dragon: 12 pictures, one for each month, and a storybook castle look, light and dark (Ross 12-31). It is offered after Dinosaurs, once every puzzle in the packs that are on is solved on Easy. Surprise: a little dragon peeks over the tower and sneezes smoke. New for packs, inside `pack.json`: a scene of its own (`cast`) and which pictures Match deals (`match`). Little Dragon's Small board has six clearly different colors; Medium adds look-alikes. Test: tools/tests/pack-look.js. Also: on wide screens (iPhone, PC) the picked level on a puzzle card is spelled out beside its star (Ross 12-31); it was stars only since 0.5.50. Test: tools/tests/level-names.js.
- 0.6.1 (live 12-31): Graykit 0.1.11 (Ross 12-31). On iPhones, Android phones and small PC windows the line under the title is never under 13 real pixels.
- 0.6.50 (live 1-1): 96 new pictures, all of Farm, Dogs, Domestic Pets and Sea Creatures, in a new order without look-alikes side by side (Ross 12-31 and 1-1). A Sea Lion takes the Pelican's place. Home shows the first puzzle of every pack (Little Dragon: Fireworks). The original pictures are four free extra packs, Farm, Dogs, Pets and Sea (Classic): one present when Sea Creatures opens through play. What was earned with them moves there; the new pictures start fresh. Any pack solved on Easy now earns the next surprise pack, no longer all of them. Tool: tools/remake_pack.py. Test: tools/tests/classic-packs.js.
- 0.6.51: colors that were missing on iPadOS 15 (Safari before 16.2): the empty level ring, slider card, slider board and Add a Puzzle card no longer use color-mix() (Ross 1-2).

## Next, in order (Ross 12-29)
1. Done: swipeable Home (0.5.54) and the first extra packs (0.5.57, 0.6.0).
2. PC (Chrome) and Android support. Read from the code, not yet tried on a real device:
   - Android: press and hold must not open Chrome's own menu (the app blocks it only on iPhone and iPad). Holds pick up pieces and open Settings.
   - PC: type the PIN and move pieces with the keyboard, not only the mouse.
   - HEIC photos: Chrome usually can't open them in My Puzzles. JPEG and PNG work.
   - Keep Them in the App: add the steps for Android app pinning beside Apple's Guided Access.
3. Android, on a real device (the points above).

## Put off
- Bonus puzzle (put off by Ross 12-22, the pictures take long to make) per pack (Ross 12-16): once everything in a pack is unlocked, a bonus puzzle opens that shows all of the pack's subjects together in one picture (a panorama with the Curious Bird hidden in it, Ross 12-17). Super secret: never named in the app.

## Ideas to mock (Ross 12-16)
- Quick Solve BUILT in 0.3.11 (hold the puzzle name 5 s, PIN; Settings › Unlocks switch). It is ON for testing: switch the default to OFF before the public release (Ross 16-Dec). Back 3 s hold now asks "Start This Puzzle Over?" first.

## Match, later (Ross 16-Dec)
- Match appears in a pack after 4 solved puzzles: built in 0.4.1.
- Medium 5 × 4 and Big 6 × 6: open since 0.4.0.

## Polish pass: built in 0.5.0, still open
- Before 1.0: go through all animations and transitions once more. The idle shimmer is dropped (Ross 12-29).

## Notes for later
- Choose or add background music loops, possibly tied to each pack's background pictures (Ross 14-Dec). Themes may later bring their own music loops (Ross 28-Dec).
- Music (Ross 16-Dec): Cozy and Magic In-Game 1 loops shipped in 0.3.8 (CC0, M4A, gapless buffer loop). The set has more loops (Title, In-Game 2 and 3, Stage Select) if more tracks are wanted later.
- LoFi 1 (Ross 28-Dec): original song by R89, added as a third track in 0.5.2. A phone recording as a placeholder; Ross will polish the sound later. To swap it in: tools/music/loop.py.
- Peck & Say uses the same stage fit code that cut off on iPhone in 0.1.20; it may need the 0.1.21 fix.

## Parked
- Mocked 12-14, not approved for build: Supernova picker on the puzzle card (E M H, star, Supernova coin; subtle orbit when solved). Falling star moved to Polish pass.
- Supernova: rules, unlock and screens (it unlocks only once Superstar is reached in both Jigsaw and Sliders).
- Secret 7th puzzle (now the bonus puzzle in Next).
- Pack "New Game+" reset.
- Graykit suggestions (notes/graykit-suggestions.md): the Light / Dark / Follow System wording and the iPad status-bar strip (#topfill). The stage backdrop and scaled-stage guidance landed in Graykit 0.1.6.
