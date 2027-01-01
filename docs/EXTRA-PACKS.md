# Extra packs

An extra pack is not part of the app's own files. It is a surprise: nothing in the app shows it until it is earned.

- **Earned:** any pack solved on Easy, all of it in Jigsaw or all of it in Sliders, earns the next one in the list. Core, Classic and extra packs count alike, each pack once (`exFrom` in the saved data keeps which). One surprise at a time: the next is offered after the present is opened.
- **Classic packs** (`of` in the list): they come together, as one present, when Sea Creatures opens through play (9 Easy solves, in Jigsaw or in Sliders). A grown-up opening it by hand doesn't bring them.
- **Offered:** only when the device is online. "Not Now" leaves a present on Home.
- **Downloaded:** into a cache of its own on the device (`ss-pack-<key>`), so it works offline and app updates leave it alone. A download that breaks off goes on where it stopped.
- **Settings › Packs:** turn any pack on or off, remove a download (progress stays), show locked packs on Home, or unlock the next one early.

## Adding one

1. Make `packs/<key>/` with `pack.json`, `face.jpg` (square, the face from the first picture: the first puzzle is always the one on Home, Ross 12-31) and one `0.jpg`, `1.jpg`... per picture (4:3, like `art/`).
2. `pack.json`: `{"items": ["Name", ...], "tints": ["#BFEDE6", ...], "face": [[x, y, width], ...], "card": ["light", "light edge", "dark", "dark edge"]}`. `face` is the close-up per picture for Match and Next Puzzle, as in `js/packs.js`.
3. Add it to `js/extras-list.js`: `{ k, name, n, mb }`. Classic packs stay last.
4. Run `tools/stamp.py`. Only `face.jpg` joins the offline file list.

Pieces borrow the cuts of the core packs, so there is nothing to cut. A pack can bring its own look: `"skin": {"light": {...}, "dark": {...}}` in `pack.json`, with the same keys as in `js/skins.js`. It loads and leaves with the pack. `deco` is the scenery and `decoWide` the scenery for wide screens; what sits in `<g class="once">` is not mirrored past the edges. `sz` lists its background surprises, for example `{"own": ["puff"], "puff": [x, y], "puffWide": [x, y], "smoke": [color, shade, face]}` for smoke at that spot (`js/surprises.js`). A pack can also bring a scene of its own: `"own": ["cast"]` with `"cast": {"ms", "gap", "gapWide", "art", "artWide", "moves"}`, a drawing over the scenery with moving parts (`data-l` names) and the header room it needs, [from x, to x]. Without a skin the pack wears Crayon. Match needs 6 pictures for Small, 10 for Medium and 18 for Big; sizes a pack can't fill are left out. `"match": [1, 2, 5, ...]` (picture numbers from 0) says which pictures Match deals: Small the first 6, Medium the first 10. Without it Match deals the pictures in pack order.

## New pictures for a core pack

`tools/remake_pack.py` swaps a core pack's pictures and turns the current ones into `packs/<pack>c/`, the Classic pack. Then add `{ k: 'dogsc', name: 'Dogs (Classic)', n: 24, mb, of: 'dogs' }` to the list. With `of`:

- it wears the look of its core pack and keeps its jigsaw cuts and order;
- on the first start, what a device earned with the old pictures moves to it (`migrateClassic` in `js/Main.js`, marker `cl`), and the core pack starts fresh. Those solves still count toward opening packs, so an open pack stays open.

Test: `tools/tests/classic-packs.js`.

## Tests

`tools/tests/extra-packs.js` (makes its own pack and server). The look of the first real pack: `tools/tests/pack-look.js`.
