import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { fitShadow, markShadows, setUpShadow, shadowRole, SHADOW_REACH } from './sunShadows';

const box = new THREE.BoxGeometry();

describe('the sun’s shadows', () => {
  it('fall from solid, lit shapes only', () => {
    expect(shadowRole(new THREE.Mesh(box, new THREE.MeshToonMaterial()))).toEqual({ cast: true, receive: true });
    expect(shadowRole(new THREE.Mesh(box, new THREE.MeshLambertMaterial()))).toEqual({ cast: true, receive: true });
    // Painted flat on purpose (sky, glow, cards), see-through, or an ink outline drawn inside out.
    expect(shadowRole(new THREE.Mesh(box, new THREE.MeshBasicMaterial()))).toEqual({ cast: false, receive: false });
    expect(shadowRole(new THREE.Mesh(box, new THREE.MeshToonMaterial({ transparent: true })))).toEqual({ cast: false, receive: false });
    expect(shadowRole(new THREE.Mesh(box, new THREE.MeshToonMaterial({ side: THREE.BackSide })))).toEqual({ cast: false, receive: false });
  });

  it('are not cast by a field of grass, which still takes them', () => {
    const grass = new THREE.InstancedMesh(box, new THREE.MeshToonMaterial(), 5000);
    expect(shadowRole(grass)).toEqual({ cast: false, receive: true });
  });

  it('leave lights alone when marking a scene', () => {
    const scene = new THREE.Scene();
    const sun = new THREE.DirectionalLight();
    sun.castShadow = true;
    scene.add(sun, new THREE.Mesh(box, new THREE.MeshToonMaterial()));
    markShadows(scene);
    expect(sun.castShadow).toBe(true);
    expect(scene.children[1].castShadow).toBe(true);
  });

  it('follow the player, with the sun back along its direction', () => {
    const sun = new THREE.DirectionalLight();
    setUpShadow(sun, 2048);
    const dir = new THREE.Vector3(0.5, 0.8, 0.3).normalize();
    fitShadow(sun, new THREE.Vector3(30, 2, -12), dir);
    const texel = (SHADOW_REACH * 2) / 2048;
    // Within a texel of the player, so the shadows' edges hold still as you walk.
    expect(sun.target.position.distanceTo(new THREE.Vector3(30, 2, -12))).toBeLessThan(texel * 1.5);
    const back = sun.position.clone().sub(sun.target.position).normalize();
    expect(back.dot(dir)).toBeCloseTo(1, 5);
  });
});
