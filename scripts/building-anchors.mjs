// Writes src/world3d/buildingAnchors.json: where each building's door, step foot, sign, keeper and
// prompt are, read from its Blender recipe (art/blender/<name>.py, ANCHORS), with the size of the
// model as shipped (art/models/buildings/<name>.glb), so the walk can stand them without loading it.
//
//   npm run anchors            (needs Blender; set BLENDER to its program if it is not found)
//
// Coordinates come out in the model's own frame as the game reads it: x across, y up, z towards
// the front, in metres.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function findBlender() {
  if (process.env.BLENDER) return process.env.BLENDER;
  const base = 'C:/Program Files/Blender Foundation';
  if (existsSync(base)) {
    const versions = readdirSync(base).filter((d) => existsSync(join(base, d, 'blender.exe'))).sort();
    if (versions.length) return join(base, versions[versions.length - 1], 'blender.exe');
  }
  return 'blender';
}

/** The box round a model, in metres, from the file itself. */
export function glbBox(file) {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString());
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const node of json.nodes ?? []) {
    if (node.mesh === undefined) continue;
    const s = node.scale ?? [1, 1, 1];
    const t = node.translation ?? [0, 0, 0];
    if (node.rotation && node.rotation.some((v, i) => Math.abs(v - (i === 3 ? 1 : 0)) > 1e-6)) throw new Error(`${file}: a turned node, which this does not read`);
    for (const prim of json.meshes[node.mesh].primitives) {
      const a = json.accessors[prim.attributes.POSITION];
      // A packed model keeps whole numbers and says how they scale.
      const k = a.normalized ? 1 / 32767 : 1;
      for (let i = 0; i < 3; i++) {
        min[i] = Math.min(min[i], a.min[i] * k * s[i] + t[i]);
        max[i] = Math.max(max[i], a.max[i] * k * s[i] + t[i]);
      }
    }
  }
  return { min: min.map((v) => Math.round(v * 1000) / 1000), max: max.map((v) => Math.round(v * 1000) / 1000) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const printed = execFileSync(findBlender(), ['-b', '--python', join(root, 'art/blender/anchors.py')], { encoding: 'utf8' });
  const line = printed.split(/\r?\n/).find((l) => l.startsWith('ANCHORS_JSON '));
  if (!line) throw new Error('Blender printed no anchors:\n' + printed.slice(-800));
  const recipes = JSON.parse(line.slice('ANCHORS_JSON '.length));
  const out = {};
  for (const [name, anchors] of Object.entries(recipes)) {
    const glb = join(root, 'art/models/buildings', `${name}.glb`);
    if (!existsSync(glb)) throw new Error(`${name} has anchors but no model at ${glb}`);
    // Blender's (x, y back, z up) is the game's (x, y up, z front): (x, z, -y).
    out[name] = { box: glbBox(glb), anchors: Object.fromEntries(Object.entries(anchors).map(([k, [x, y, z]]) => [k, [x, z, -y]])) };
  }
  const file = join(root, 'src/world3d/buildingAnchors.json');
  writeFileSync(file, `${JSON.stringify(out, null, 1)}\n`);
  console.log('anchors for', Object.keys(out).join(', '), '->', file);
}
