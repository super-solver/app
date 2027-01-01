// Extra packs that can be earned and downloaded (docs/EXTRA-PACKS.md). Nothing in the app shows them until they are earned. When the list is empty, Settings doesn't mention them.
// { k: 'key', name: 'Pack Name', n: 12, mb: 3 }   The files are in packs/<key>/: pack.json, face.jpg and 0.jpg, 1.jpg...
// of: 'farm' = a Classic pack, the earlier pictures of that core pack (tools/remake_pack.py). Classic packs come together, as soon as Sea Creatures opens through play.
export const EXTRAS = [{ k: 'dino', name: 'Dinosaurs', n: 12, mb: 3 }, { k: 'ldragon', name: 'Little Dragon', n: 12, mb: 3 },
  { k: 'farmc', name: 'Farm (Classic)', n: 24, mb: 5, of: 'farm' }, { k: 'dogsc', name: 'Dogs (Classic)', n: 24, mb: 5, of: 'dogs' },
  { k: 'petsc', name: 'Pets (Classic)', n: 24, mb: 5, of: 'pets' }, { k: 'seac', name: 'Sea (Classic)', n: 24, mb: 5, of: 'sea' }];
