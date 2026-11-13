import * as THREE from 'three';
import { MONSTERS } from '../data/combat';
import { monsterArt } from '../ui/art/gameArt';

// Monsters drawn as their painted portraits standing in the world: the hunt's (HuntScene.tsx) and
// the beasts that walk with you (FollowersScene.tsx, as their icons), until each has a model.

const textures = new Map<string, THREE.Texture>();

/** An icon drawn on a transparent card, for whatever has no painting. */
function iconCanvas(icon: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  x.font = '180px serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(icon, 128, 140);
  return c;
}
function iconTexture(icon: string): THREE.Texture {
  return new THREE.CanvasTexture(iconCanvas(icon));
}

/** A tamed beast as its icon: beasts have no paintings of their own. */
export function beastIconTexture(species: string, icon: string): THREE.Texture {
  const key = `beast:${species}`;
  const hit = textures.get(key);
  if (hit) return hit;
  const t = iconTexture(icon);
  t.colorSpace = THREE.SRGBColorSpace;
  textures.set(key, t);
  return t;
}
/** A crop as its icon, standing over a ripe field in the cave abode's herb garden (RoomMode.tsx). */
export function cropIconTexture(cropId: string, icon: string): THREE.Texture {
  const key = `crop:${cropId}`;
  const hit = textures.get(key);
  if (hit) return hit;
  const t = iconTexture(icon);
  t.colorSpace = THREE.SRGBColorSpace;
  textures.set(key, t);
  return t;
}

/** A monster's portrait as a texture (its emoji on a card, if it has no portrait yet). */
export function portraitTexture(monsterId: string): THREE.Texture {
  const hit = textures.get(monsterId);
  if (hit) return hit;
  const src = monsterArt(monsterId);
  let t: THREE.Texture;
  const icon = MONSTERS[monsterId]?.icon ?? '?';
  if (src) {
    // A painting that fails to load (offline, a missing file) becomes the icon card in place, rather
    // than an empty texture standing in the world for the rest of the session.
    t = new THREE.TextureLoader().load(src, undefined, undefined, () => {
      console.warn(`Portrait for ${monsterId} failed to load; showing its icon instead.`);
      t.image = iconCanvas(icon);
      t.needsUpdate = true;
    });
  } else {
    t = iconTexture(icon);
  }
  t.colorSpace = THREE.SRGBColorSpace;
  textures.set(monsterId, t);
  return t;
}

