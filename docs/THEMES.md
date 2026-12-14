# Theme layers: Graykit Layered Theme

Super Solver is built on **Graykit Layered Theme 0.1.2** (github.com/peck-and-say/graykit, tag 0.1.2),
copied into `graykit/` (never linked to main). Peck & Say uses the same base.

| Layer | What | Where in Super Solver |
|---|---|---|
| Graykit base | Neutral colors (light + dark), radius steps, fonts, type, motion | `graykit/graykit.css` (loaded first), base values in `TV` / `PST` in `js/Main.js` |
| Accent | Content colors and the app's touch: pack tile colors, piece tray, confetti, medal gold, lifted-piece shadow | `TV` keys tray, farm/pets/sea/dogs/mine (+e edges), csh, grid, veil, boardBg |
| Skin (default) | Crayon (Start + Home, light + chalkboard dark) and the four pack skins (ribbon, puzzle, solved; light + night dark): colors, Play/Next button + toy edge, selected pill, top-bar button colors, rainbow title (Crayon), drawn scenery | `js/skins.js` (written by `tools/skins_from_canvas.py` from the canvas "Playful themes" boards), `js/theme.js`, `.sk` rules in `css/app.css` |

Accent and Skin never change sizes, spacing, type or motion. Grown-up screens (PIN, rotate prompt,
Settings, update button, footer) always stay plain base and follow Peck & Say's docs/SHARED-SCREENS.md.

## Rules

- Skins are the default. Settings > Appearance > Look: Playful (skins) or Plain (Graykit base + Accent only, nothing drawn behind the screens).
- A pack without its own skin (My Puzzles, later packs) wears Crayon.
- Skins keep the Lettering choice from Settings (a Skin never changes type).
- The scenery is simple drawn shapes from the canvas boards (placeholders until real backgrounds, e.g. from Draw Things).

- Base colors come from `graykit/tokens.json`. `node tools/tests/graykit-tokens.js` checks every base value in `TV` and `PST`.
- Kid screens use `faint-mark` for marks (off slashes, unearned stars); grown-up screens use `faint` for text.
- Dark mode has no shadows (Graykit): surfaces step up in tone instead.
- Corners use Graykit steps: `--radius-sm` 16, `--radius-md` 20, `--radius-lg` 24, `--radius-xl` 28, plus pills and circles.
- Dark stays neutral navy. Colored tints in dark only come from a Skin on purpose.
- Light/dark: Settings and the top-bar sun/moon. A Skin without both variants would disable the sun/moon (all current Skins have both).

## Updating Graykit

Copy the new tagged version's graykit.css, tokens.json, CHANGELOG.md, README.md, fonts/ and licenses/ into `graykit/`,
run `node tools/tests/graykit-tokens.js`, then adjust `TV` / `PST` to any new base values.

## History

- 0.1.20: Graykit 0.1.6. About, PIN, My Puzzles sheet and the Superstar medal use .gk-scrim.gk-scrim--stage inside the stage (bleeds 100vmax past the stage, so iPhone side bars dim; the card still scales). The app's own inset -300px scrims are gone. Nothing between the stage and body clips (html/body overflow hidden only clips at the screen edge, same as Peck & Say).
- 0.1.19: Graykit 0.1.4 (63f3cc0; 0.1.3 tag is stale). New icon-bg token (#E3DED6 / #3A4867) is what the icon buttons already used, so the dark icon-button deviation is gone: TV toggle = icon-bg, checked by graykit-tokens.js. Scrim still needs absolute inset -300px: 0.1.4 only adds a note to put .gk-scrim under body, which here would drop the stage scaling of the About card. #topfill kept (not in Graykit). Settings › Appearance theme options read Light / Dark / Follow System (Peck & Say 0.3.0; was Match iPad).
- 0.1.18: Graykit 0.1.2: graykit-components.css loaded; About uses .gk-scrim/.gk-about/.gk-close with data-theme on the scrim so it shows the plain base colours over any skin. Scrim keeps absolute inset -300px (Graykit has fixed inset 0, which stops at the scaled stage, so iPhone side bars were not covered).
- 0.1.13: iPad status bar strip: #topfill, a full-width fixed strip the height of the status bar in the page colour, re-shown on every colour change so iPadOS 26 samples it (otherwise it shows a frosted blur / the launch colour; WebKit colour extension, see github.com/rexdotsh/ios-pwa-top-blur). To-do dots hollow ink rings; dark top-bar buttons on the skin card; gear = skin toggle tone; trays 94% opaque; tray arrows in their own bands.
- 0.1.13: sun/moon works again on kid screens (Ross: every skin has light and dark); a change of skin (Home, pack, Plain) crossfades like the light/dark switch; scenery is mirrored past the screen edges so side bars and the status bar strip carry the scenery.
- 0.1.12: Skins built (Crayon + Farm/Pets/Sea/Dogs, light and dark), Look switch in Settings, top-bar sun/moon disabled while a Skin is on (light/dark is chosen in Settings). PIN sheet pinned to base colors.

- 0.1.11: moved onto Graykit 0.1.1. Kid: muted #615C56, faint-mark marks, softer light shadows, no dark shadows,
  dark track = tab #25314A (icon buttons stay soft #3A4867: tab was too faint on the dark bg), chip = go-soft/go-text, solved green = go-text, radii snapped
  (pack tiles 34 to 28, ribbon tiles 26 to 24, board/rows 18 to 20, panels 32 to 28, thumbnails 10/12 to 16).
  Backup page copied from Peck & Say 0.2.71 (progress screen js/busy.js, in-app Backup Ready / Restore This Backup? rows, file checked before anything changes).
  Shared screens synced to Peck & Say 0.2.70 (Graykit faint #6C6760 / #A0AABF, radius steps) and 0.2.69 (rotate prompt on base colors).
- 0.1.10: light theme moved from oat to neutral (Peck & Say ff88595).
