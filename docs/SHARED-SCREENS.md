# Shared screens change log

Super Solver copies these Peck & Say screens exactly: PIN pad, rotate prompt, Settings (layout, rows, Backup page), Check for Updates button, version footer, About layout.
Every Super Solver change to them is listed here, newest first, so Peck & Say can follow (or say why not). Peck & Say keeps its own log in its docs/SHARED-SCREENS.md; read it before every Super Solver release.

## 0.6.50 (01-Jan-2027)
- No change to the shared screens. Settings › Packs lists the Classic packs by itself (Super Solver only).
- Peck & Say 0.3.14: no push since the last check, nothing new to copy.

## 0.6.1 (31-Dec-2026)
- Graykit 0.1.11: the dark tint behind windows comes from Graykit now. Same color, no visible change. No wording change: the shared screens already followed the new rule.
- Peck & Say 0.3.13: read; the update button, Grown-Ups Only note, "Hold Time" and the Guided Access line now match word for word.
- Peck & Say 0.3.14: read; its keyboard fix handles several fields in one window. Not copied: the only text field here is Puzzle Name in Add a Puzzle. Take its js/keyboard.js when a window gets a second field.

## 0.6.0 (31-Dec-2026)
- No change to the shared screens. Settings › Packs lists the new pack by itself (Super Solver only).
- Peck & Say 0.3.12: read; its PIN pad, rotate prompt, update button, footer and About did not change, nothing new to copy.

## 0.5.56 (29-Dec-2026)
- Settings › Unlocks is now Settings › Packs (Ross 12-29, Super Solver only): one row per pack with an on/off switch; the row opens to the Jigsaw and Sliders lines. Quick Solve and Offer Play Again sit below, under "Levels and Testing".
- Settings on wide screens: its own color fills the sides, so Home no longer shows beside it.
- Peck & Say 0.3.11: no push since the last check, nothing new to copy.

## 0.5.55 (29-Dec-2026)
- Wording (Ross 12-29): no "tap", "click" or "touch" in app text. "Update Ready · Tap to Install" is now "Install Update"; the Grown-Ups Only note says "Hold the lock for 2 seconds. Letting go early does nothing"; "Press-and-Hold Time" is "Hold Time"; Guided Access says "press the top button three times". Peck & Say still has the old wording.
- Peck & Say 0.3.11: no push since the last check, nothing new to copy.

## 0.5.53 (29-Dec-2026)
- Settings: setting cards go from 20px to 18.7px corners (Graykit 0.1.10 nested corner rule). The sheet (28px), side buttons, text fields and pills are unchanged.
- Peck & Say 0.3.11: no push since the last check, nothing new to copy.

## 0.5.52 (29-Dec-2026)
- No shared screen changed. Peck & Say 0.3.11: no push since the last check, nothing new to copy.

## 0.5.51 (29-Dec-2026)
- No shared screen changed. Peck & Say 0.3.11: no push since the last check, nothing new to copy.

## 0.5.50 (28-Dec-2026)
- Rotate prompt wording, copied from Peck & Say 0.3.11 (Graykit 0.1.8 rule): heading "Rotate Your iPhone" / "Rotate Your iPad" / "Rotate Your Device"; note "Super Solver only works in landscape orientation." Never "sideways". Wording only; layout, drawing, colors and device check unchanged.
- The wide layout (Super Solver only) leaves every shared screen at its size: Settings, PIN pad, Grown-Ups Only, About.

## 0.5.2 (28-Dec-2026)
- Settings › Sound: new Shuffle Tracks switch, a third track (LoFi 1 by R89, the default) and its credit in the line below the tracks and in About. Super Solver only.
- Peck & Say 0.3.10: no push since the last check, nothing new to copy.

## 0.5.0
- Peck & Say 0.3.10 checked again: nothing new to copy. PIN, Grown-Ups Only, rotate prompt and Settings are unchanged.
- About and the progress table open with a small pop and shrink away on close (`.wpop` in css/app.css, `closing()` in js/moves.js). Layout unchanged. Peck & Say: optional for its About.
- Reduce Motion: the light/dark switch changes at once, without the crossfade.

## 0.4.7 (27-Dec-2026)
- iPhone: a text field opens wide just above the keyboard while typing (`placeBar` in js/keyboard.js, `.kb-bar` in css/app.css). In a home screen app on Ross's iPhone the keyboard is not reported to the page, so a field in the lower half stays hidden. Peck & Say: use the same wherever it has a text field.
- Settings › My Puzzles: the temporary line of numbers is gone.

## 0.4.6 (26-Dec-2026)
- Page: `#stage` sits in a new `#view` (absolute, inset 0, overflow clip), and `#bg` no longer reaches past the right and bottom edges (a shadow paints there). `overflow:hidden` on html and body hides overflow but iOS can still scroll it: it did, to center a text field, and left the page there. Peck & Say has the same #stage and #bg, so check it wherever it has a text field.
- Settings › My Puzzles: temporary line of numbers beside + Add a Puzzle. Super Solver only.

## 0.4.5 (24-Dec-2026)
- Keyboard: iPadOS can keep reporting the smaller `visualViewport.height`, or leave the page scrolled, after the keyboard has closed. `fit()` now keeps its size until the full height is back (`keepSize` in js/keyboard.js) and the page scroll goes back to 0. Peck & Say: its `fit()` reads the same height, so check it wherever it has a text field.

## 0.4.4 (23-Dec-2026)
- Peck & Say 0.3.10 checked: nothing new to copy.
- Settings › Unlocks: Relock Packs says which packs it locks and which stay open, and has no button when nothing would lock. New Test Solves row with Undo Test Solves. Super Solver only.
- Keyboard: the stage no longer shrinks when the on-screen keyboard opens (iPadOS shrinks the visual viewport, which `fit()` in js/app.js follows). `fit()` skips it while a text field is in use, and js/keyboard.js moves the field and its buttons above the keyboard. Peck & Say uses the same `fit()`, so any text field there has the same problem and can take the same fix.
- Wording (Ross 12-23): "Grown-Up(s)" in titles, buttons and labels, "grown-up(s)" inside sentences. Fixed here: the gear's label "Grown-Up Settings, press and hold", the hold window's label "Grown-Ups Only", the My Puzzles add card "Grown-Ups". Peck & Say: its visible text already follows this; the screen reader labels "Settings for grown-ups", "Edit cards for grown-ups" and "Add a card, grown-ups only" are its own, and only the last differs from its window title "Grown-Ups Only".
- Quick Solve: a small choice window after the PIN, in the look of the confirm window. Super Solver only.

## 0.4.3 (23-Dec-2026)
- Settings › Sliders: new "Limit Hints" switch. Super Solver only.
- Grown-Ups Only: also opened by More Hints on a slider, with its own sentence, then the PIN. Same look. Peck & Say: nothing to do.
- Peck & Say 0.3.10 checked: nothing new to copy.

## 0.4.2 (23-Dec-2026)
- Dark mode only: the tint behind every window (PIN, Grown-Ups Only, Add a Puzzle, About, Start This Puzzle Over?, progress table) is navy `rgba(16,22,36,.45)`, the "Please wait" navy, in place of Graykit's brown `rgba(40,34,28,.45)`. One rule in css/app.css; the Graykit files are unchanged. Light is unchanged.
- Dark mode only: the sheet and lock button shadows on those windows are black, not brown `rgba(40,30,20,…)`.
- Settings › Sliders: "Slider Spin" is now "Slider Start Flip" (Ross 12-23). Super Solver only.
- Peck & Say 0.3.10 checked: nothing new to copy. It should follow the dark tint and shadows. Best place for the tint is a dark `.gk-scrim` in Graykit; Super Solver then drops its own rule.

## 0.4.1 (22-Dec-2026)
- `#stage` is `position: absolute` again, the same as Peck & Say. It was `fixed`, and iPadOS 26 colors the top bar from a fixed element that touches the top edge and keeps that color until relaunch. Peck & Say: nothing to do; keep the stage `absolute`.
- Peck & Say 0.3.9 and 0.3.10 checked: strip changes only, nothing to copy.
- New progress table (Super Solver only) uses the About window (`.gk-scrim` / `.gk-about` / `.gk-close`).
- Seen, not changed: the `.gk-scrim` tint behind every window is a warm brown (`rgba(40,34,28,.45)`), also in dark. A neutral tint for dark belongs in Graykit, so both apps get it.

## 0.4.0 (21-Dec-2026)
- No shared-screen changes. Peck & Say 0.3.5 to 0.3.8 checked: its changes are the sentence strip and Board settings (Peck & Say only) and gender-neutral wording Super Solver already has, so nothing to copy.

## 0.3.11 (16-Dec-2026)
- Settings › Grown-Up Lock: the hold time row always lights the time in use. The 0.3.8 move to 2 s could leave the value empty (no button lit, 1 s used); empty or unknown now means 2 Seconds. Peck & Say: check its own default move for the same gap.
- Settings › Unlocks (Super Solver only): new Quick Solve switch (testing aid; on for now, off before public release).
- New confirm dialog (Super Solver): holding Back 3 s on a puzzle asks "Start This Puzzle Over?" with Cancel / Yes, Start Over, in the PIN/gate dialog style. Ross 12-16: every secret clear or reset gets a confirm. Peck & Say should follow for its secret resets.

## 0.3.10 (16-Dec-2026)
- Settings › Unlocks (Super Solver only): one Jigsaw and one Sliders line per pack, each with one button (Unlock Jigsaw / Unlock Sliders, Reset Jigsaw Progress… / Reset Sliders Progress… with the inline Start Fresh confirm, or Open ✓); Unlock All Packs / Unlock All Jigsaw Packs / Unlock All Slider Packs; a Relock Packs row (was Back to Normal Unlocks); Offer Play Again switch. Row look unchanged. Peck & Say: nothing to do.
- Settings never names secret levels (Ross 12-16): the Hard Mode Fades Helpers hint no longer mentions Superstar. Peck & Say should follow if it ever adds secret content.

## 0.3.8 (16-Dec-2026)
- Settings › Grown-Up Lock: the hold time defaults to 2 seconds (was 1), the same as Peck & Say. Saved settings still on the old 1 second default move to 2 once. Peck & Say: no change needed.
- House style (Ross 12-16): level names are the real words "Superstar" and "Supernova" (never SuperStar, Super Star, SuperNova or Super Nova). Applies to app text, docs and mocks in both apps. Peck & Say should follow wherever it names levels.

## 0.3.7 (16-Dec-2026)
- Settings › Grown-Up Lock: the row title reads "Keep Them in the App" (was "Keep Him in the App"). Ross 12-16: app wording stays gender-neutral. Peck & Say should follow.
- Settings › Sliders: "Slider Hints" is now "Slider Nudge" (it nudges how to move, it doesn't help solve). Super Solver only.

## 0.3.6 (16-Dec-2026)
- Settings nav: Play is split into three sections (Ross 12-16): **Jigsaw** (Snap Sensitivity, Pick Up Pieces, guide, outlines, Hard Mode Fades Helpers), **Sliders** (Slider Spin, Slider Nudge, Slide a Whole Row, Drag Tiles) and **Sound** (Background Music and Sound Effects switches, Music Track, Music Volume, “Wow” Sound). Nav order: Jigsaw, Sliders, Sound, Appearance, Unlocks, My Puzzles, Grown-Up Lock, Backup. Row look unchanged. Super Solver only: Peck & Say has no jigsaw or sliders; a separate Sound section may still suit it.
- The track picker's label reads "Music Track" (it repeated "Background Music", the switch above it).

## 0.3.4 (15-Dec-2026)
- Status bar setup copied exactly from Peck & Say 0.3.4: black-translucent, theme-color and manifest #1F2A42, page colour set live, no top strip. Peck & Say: nothing to do.

## 0.3.0 (15-Dec-2026)
- About credits: new line "Wow sound: “Anime WOW - Sound Effect” by ejah_music, Pixabay (Pixabay Content License)". Peck & Say followed in its 0.3.3.
- Settings, “Wow” Sound row: the app ships its own Wow (sounds/wow.mp3); a "Use App’s Wow" button replaces a chosen file with it again.

## 0.2.51 (15-Dec-2026)
- Grown-Ups Only hold gate (Peck & Say's add-card gate) before Add a Puzzle from the My Puzzles ghost card. Copied from Peck & Say; nothing to do there.

## 0.2.7 (15-Dec-2026)
- Device-aware wording ("this iPad" / "this iPhone" / "this device") in all grown-up text, same test as the rotate prompt. Peck & Say followed in its 0.3.2 (notes/pns-device-wording.md).

Earlier changes (0.1.x to 0.2.6) were copies from Peck & Say, logged in Peck & Say's own SHARED-SCREENS.md.
