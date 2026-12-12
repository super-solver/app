// node tools/icons.js  (needs @resvg/resvg-js)  -> icons/*.png from tools/icon.svg
const { Resvg } = require('@resvg/resvg-js'); const fs = require('fs');
const svg = fs.readFileSync('tools/icon.svg', 'utf8');
for (const [name, w, pad] of [['icon-180', 180, 0], ['icon-192', 192, 0], ['icon-512', 512, 0], ['icon-512-maskable', 512, 1]]) {
  const s = pad ? svg.replace('scale(1.95)', 'scale(1.55)') : svg;
  fs.writeFileSync('icons/' + name + '.png', new Resvg(s, { fitTo: { mode: 'width', value: w } }).render().asPng());
}
