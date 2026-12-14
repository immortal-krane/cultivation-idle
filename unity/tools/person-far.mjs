// A townsperson for the Steam crowd: the master as it is, with only the motions a street needs, and a second
// mesh of about a sixth of the triangles on the same bones for when they are further off (FoothillsPeople.cs
// puts the two in one LOD group). The master is never changed.
import { simplifyPrimitive, weldPrimitive } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import { addMeditate } from './person-poses.mjs';

const CLIPS = new Set(['Stand', 'Walk', 'Stroll', 'Run', 'Wait', 'Talk', 'Use', 'Sit', 'SitTalk', 'Crouch', 'Lift']);
// The sect's disciples drill, spar and stand guard with the jian.
const SWORD = new Set(['SwordReady', 'SwordCut1', 'SwordCut2', 'SwordCut3', 'SwordCut4', 'SwordRecover1', 'SwordRecover2', 'SwordRecover3', 'SwordRecover4', 'SwordThrust', 'SwordParry']);
await MeshoptSimplifier.ready;

const triangles = (p) => (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3;

export function preparePerson(doc, name) {
  const drills = name.includes('/disciple');
  for (const a of doc.getRoot().listAnimations()) if (!CLIPS.has(a.getName()) && !(drills && SWORD.has(a.getName()))) a.dispose();
  addMeditate(doc);
  let near = 0, far = 0;
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh || !node.getSkin()) continue;
    const light = doc.createMesh(`${mesh.getName()}_far`);
    for (const p of mesh.listPrimitives()) {
      const q = p.clone();
      weldPrimitive(q);
      simplifyPrimitive(q, { simplifier: MeshoptSimplifier, ratio: 0.16, error: 0.03 });
      near += triangles(p); far += triangles(q);
      light.addPrimitive(q);
    }
    const twin = doc.createNode(`${node.getName()}_far`).setMesh(light).setSkin(node.getSkin());
    (node.getParentNode() ?? doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0]).addChild(twin);
  }
  console.log(`  ${name}: ${near} triangles near, ${Math.round(far)} far`);
}
