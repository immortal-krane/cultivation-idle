import * as THREE from 'three';
import { Kit } from './kit';
import type { Look } from './people';

/**
 * A person, built from simple shapes in their own colours (docs/SPEC.md (M19), M19.4): the same
 * figure as the stand-in you walk as, a robe to the ground, a sash, a head with its hair tied up,
 * for a woman a fall of hair down the back, and for a few a wide straw hat. Built with the Kit, so
 * a person is one mesh and an outline, and their arms are separate so they can swing.
 */

const SKIN = '#e6c4a0';
const STRAW = '#c9a86a';

export interface FigureParts {
  body: THREE.BufferGeometry;
  arm: THREE.BufferGeometry;
}

const cache = new Map<string, FigureParts>();

export function figureParts(look: Look): FigureParts {
  const key = JSON.stringify(look);
  const hit = cache.get(key);
  if (hit) return hit;
  const body = new Kit();
  body.cylinder(0.3, 0.52, 1.24, look.robe, 0, 0.62, 0, 12);
  body.cylinder(0.53, 0.53, 0.12, look.trim, 0, 0.06, 0, 12);
  body.cylinder(0.26, 0.3, 0.62, look.robe, 0, 1.5, 0, 12);
  body.cylinder(0.31, 0.31, 0.14, look.trim, 0, 1.22, 0, 12);
  body.box(0.1, 0.34, 0.05, look.trim, 0, 1.62, 0.2, 0, 0.3);
  body.add(new THREE.SphereGeometry(0.24, 14, 10), SKIN, Kit.at(0, 2.0, 0));
  // Hair tipped back over the crown and the back of the head, and a knot on top.
  body.add(new THREE.SphereGeometry(0.255, 14, 10, 0, Math.PI * 2, 0, Math.PI / 1.8).rotateX(-0.75), look.hair, Kit.at(0, 2.04, -0.04));
  body.add(new THREE.SphereGeometry(0.11, 8, 6), look.hair, Kit.at(0, 2.3, -0.04));
  if (look.gender === 'female') body.box(0.3, 0.7, 0.08, look.hair, 0, 1.66, -0.22, 0, 0.15);
  if (look.hat) body.add(new THREE.ConeGeometry(0.72, 0.34, 16), STRAW, Kit.at(0, 2.36, 0));

  const arm = new Kit();
  arm.add(new THREE.CylinderGeometry(0.1, 0.16, 0.68, 8), look.robe, Kit.at(0, -0.33, 0));
  arm.add(new THREE.SphereGeometry(0.07, 8, 6), SKIN, Kit.at(0, -0.72, 0));

  const parts = { body: body.build(), arm: arm.build() };
  cache.set(key, parts);
  return parts;
}
