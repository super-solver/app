# Extra packs

An extra pack is not part of the app's own files. It is a surprise: nothing in the app shows it until it is earned.

- **Earned:** every puzzle in the packs that are on is solved on Easy, in Jigsaw or in Sliders. A pack downloaded earlier counts too, so the next one waits until that one is solved.
- **Offered:** only when the device is online. "Not Now" leaves a present on Home.
- **Downloaded:** into a cache of its own on the device (`ss-pack-<key>`), so it works offline and app updates leave it alone. A download that breaks off goes on where it stopped.
- **Settings › Packs:** turn any pack on or off, remove a download (progress stays), show locked packs on Home, or unlock the next one early.

## Adding one

1. Make `packs/<key>/` with `pack.json`, `face.jpg` (square) and one `0.jpg`, `1.jpg`... per picture (4:3, like `art/`).
2. `pack.json`: `{"items": ["Name", ...], "tints": ["#BFEDE6", ...], "face": [[x, y, width], ...], "card": ["light", "light edge", "dark", "dark edge"]}`. `face` is the close-up per picture for Match and Next Puzzle, as in `js/packs.js`.
3. Add it to `js/extras-list.js`: `{ k, name, n, mb }`.
4. Run `tools/stamp.py`. Only `face.jpg` joins the offline file list.

Pieces borrow the cuts of the core packs, so there is nothing to cut. A pack can bring its own look: `"skin": {"light": {...}, "dark": {...}}` in `pack.json`, with the same keys as in `js/skins.js`. It loads and leaves with the pack. `deco` is the scenery and `decoWide` the scenery for wide screens; what sits in `<g class="once">` is not mirrored past the edges. `sz` lists its background surprises, for example `{"own": ["puff"], "puff": [x, y], "puffWide": [x, y], "smoke": [color, shade, face]}` for smoke at that spot (`js/surprises.js`). A pack can also bring a scene of its own: `"own": ["cast"]` with `"cast": {"ms", "gap", "gapWide", "art", "artWide", "moves"}`, a drawing over the scenery with moving parts (`data-l` names) and the header room it needs, [from x, to x]. Without a skin the pack wears Crayon. Match needs 6 pictures for Small, 10 for Medium and 18 for Big; sizes a pack can't fill are left out. `"match": [1, 2, 5, ...]` (picture numbers from 0) says which pictures Match deals: Small the first 6, Medium the first 10. Without it Match deals the pictures in pack order.

Test: `tools/tests/extra-packs.js` (makes its own pack and server). The look of the first real pack: `tools/tests/pack-look.js`.
