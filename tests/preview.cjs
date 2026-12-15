const { createCanvas, Path2D } = require('@napi-rs/canvas');
const fs = require('node:fs');
globalThis.Path2D = Path2D;
require('../dist/terrain.js');
const sheet = createCanvas(1440,480);
const ctx = sheet.getContext('2d');
const tile = createCanvas(480,480);
for (let i=0;i<3;i++) {
  const preset = Terrain.presets[[0,1,2][i]];
  Terrain.render(tile.getContext('2d'),{...preset,width:2.75},0,230);
  ctx.drawImage(tile,480*i,0);
}
fs.writeFileSync('docs/preview.png',sheet.toBuffer('image/png'));
