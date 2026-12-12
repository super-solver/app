// Colors come in three layers. Each layer only lists the colors it changes.
//  1. Base: the Peck & Say look, light and dark (TV in Main.js, from the design Prototype).
//  2. Super Solver: the app's own kid-friendly look, light and dark. Empty for now, so the base shows.
//  3. Pack: an optional look for one pack (farm, sea...). One version only, used in light and dark.
//     A pack without its own look uses layers 1 and 2.
// Settings and the grown-up screens always use layer 1, to match Peck & Say.

export const SUPER_SOLVER = { light: {}, dark: {} };

// Example, when a pack gets its own look:
//   farm: { scheme: 'light', bg: '#E9F3D8', page: '#FBF7EC', tray: '#E2EBCF' }
export const PACKS = {};

// A pack look builds on the base of its own scheme (light unless it says 'dark'),
// so dark mode never leaves dark cards under a light pack look.
export function themeFor(TV, dark, pack) {
  const p = pack && PACKS[pack];
  const k = p ? (p.scheme === 'dark' ? 'dark' : 'light') : (dark ? 'dark' : 'light');
  return Object.assign({}, TV[k], SUPER_SOLVER[k], p || {});
}
export function baseTheme(TV, dark) { return dark ? TV.dark : TV.light; }
