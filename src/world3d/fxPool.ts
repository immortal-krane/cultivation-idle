import * as THREE from 'three';

/** The glowing, unlit look of a fight's effects (CombatFx.tsx): added light, in one colour. */
export function glow(color: string, opacity = 0.9): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    // Added light: the order its back and front are drawn in changes nothing, so one pass, not
    // three.js's two for a see-through double-sided surface (each of which looks its shader up anew).
    forceSinglePass: true,
  });
}

/**
 * The effects' materials, kept between effects rather than thrown away with each. A material
 * thrown away takes its compiled shader with it once no other uses it, and between two blows there
 * is often nothing on screen: every cut, spark and art compiled its shader again, a stall of 100 to
 * 400 ms on the first blows of each fight (Blackwind Marsh, 2026-12-04). Kept, the shader is
 * compiled once a walk, and CombatFx compiles it as the walk opens, before the first blow.
 */
export class GlowPool {
  private free: THREE.MeshBasicMaterial[] = [];
  private all: THREE.MeshBasicMaterial[] = [];
  take(color: string, opacity = 0.9): THREE.MeshBasicMaterial {
    let m = this.free.pop();
    if (!m) {
      m = glow(color, opacity);
      this.all.push(m);
    }
    m.color.set(color);
    m.opacity = opacity;
    m.userData.base = opacity;
    return m;
  }
  give(mats: THREE.MeshBasicMaterial[]) {
    this.free.push(...mats);
  }
  /** One of the pool's materials, left in it, for the renderer to compile before the first blow. */
  sample(): THREE.MeshBasicMaterial {
    const m = this.take('#ffffff');
    this.give([m]);
    return m;
  }
  dispose() {
    for (const m of this.all) m.dispose();
    this.all = [];
    this.free = [];
  }
}
