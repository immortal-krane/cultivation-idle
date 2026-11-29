// Lays preview pictures out on one sheet: node art/blender/sheet.mjs <out.jpg> <cell px> <cols> <picture>...
import sharp from 'sharp';

const [out, cellArg, colsArg, ...files] = process.argv.slice(2);
const cell = Number(cellArg);
const cols = Number(colsArg);
const rows = Math.ceil(files.length / cols);
const pieces = await Promise.all(files.map(async (f, i) => ({ input: await sharp(f).resize(cell, cell).toBuffer(), left: (i % cols) * cell, top: Math.floor(i / cols) * cell })));
await sharp({ create: { width: cell * cols, height: cell * rows, channels: 3, background: '#808080' } }).composite(pieces).jpeg({ quality: 88 }).toFile(out);
console.log('sheet', out, files.length);
