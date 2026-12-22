// Contact sheets with names: node art/blender/steamkit/look.mjs <out.jpg> <cell px> <cols> <picture>...
import path from 'node:path';
import sharp from 'sharp';

const [out, cellArg, colsArg, ...files] = process.argv.slice(2);
const cell = Number(cellArg), cols = Number(colsArg), tall = cell + 18;
const pieces = [];
for (const [i, f] of files.entries()) {
  const left = (i % cols) * cell, top = Math.floor(i / cols) * tall;
  const name = path.basename(f, '.png');
  pieces.push({ input: await sharp(f).resize(cell, cell).toBuffer(), left, top });
  pieces.push({ input: Buffer.from(`<svg width="${cell}" height="18"><rect width="100%" height="100%" fill="#222"/><text x="4" y="13" font-family="Arial" font-size="12" fill="#fff">${name}</text></svg>`), left, top: top + cell });
}
await sharp({ create: { width: cell * cols, height: tall * Math.ceil(files.length / cols), channels: 3, background: '#808080' } }).composite(pieces).jpeg({ quality: 84 }).toFile(out);
console.log('sheet', out, files.length);
