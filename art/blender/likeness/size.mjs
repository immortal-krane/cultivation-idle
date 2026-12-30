// node size.mjs : height, joints and arm slope of the light players at rest, read from the raw web file (the skin's own rest matrices)
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
const G = process.env.STAGE || 'mortal'
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
for (const s of ['male', 'female']) { const d = await io.read(`../out/likeness/players/${s}/${G}/${s}-raw.glb`), r = d.getRoot(), W = Object.fromEntries(r.listNodes().map(n => [n.getName(), n.getWorldTranslation()]))
  for (const m of r.listMeshes()) for (const p of m.listPrimitives()) { const a = p.getAttribute('POSITION'); console.log(s, m.getName(), 'min', a.getMin([]).map(v => +v.toFixed(3)), 'max', a.getMax([]).map(v => +v.toFixed(3))) }
  const f = v => v.map(x => +x.toFixed(3)); for (const k of ['Hips', 'Head', 'HeadTop_End', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftFoot']) console.log('  ', k, f(W[k])); const u = W.LeftArm, v = W.LeftHand; console.log('  arm below level', Math.round(Math.atan2(u[1] - v[1], Math.abs(v[0] - u[0])) * 57.3), 'degrees') }
