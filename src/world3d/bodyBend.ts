import type * as THREE from 'three';

/**
 * Beasts that move their bodies (Roadmap: the look of the world, step 4). A beast's model has no
 * bones (Meshy rigs only people), so until now the game moved it whole, like a carved figure on a
 * stick (beastMotion.ts). Here its shape is bent as it is drawn, by what kind of body it has:
 *
 * - `slither`: a wave runs down a serpent from head to tail, the tail swinging most.
 * - `wings`: whatever reaches out to the sides beats up and down.
 * - `legs`: the lowest part, front and back, left and right, swings in a trot, the diagonal pairs
 *   together, and lifts as it comes forward.
 * - `hem`: the lower part of a ghost or a flame ripples.
 *
 * Each model is long along z, its head at +z, upright along y (they are made that way). How much
 * it moves follows `uGait`: 0 standing, where a serpent still sways and wings still beat slowly, up
 * to 1 at a run. The bending is the same for the model and its ink, so the outline follows it.
 */

export type BodyPlan = 'slither' | 'wings' | 'legs' | 'hem';

export const BODY_PLAN: Record<string, BodyPlan> = {
  // The hunt's monsters.
  abyssalLeviathan: 'slither',
  blackwaterCrocKing: 'legs',
  blackwindPython: 'slither',
  corpseSpider: 'legs',
  emberScorpion: 'legs',
  flameWisp: 'hem',
  frostWolf: 'legs',
  frostWyrm: 'slither',
  ghostKing: 'hem',
  godbloodWraith: 'hem',
  greenSerpent: 'slither',
  greyWolf: 'legs',
  guCentipede: 'slither',
  iceWraith: 'hem',
  ironbackBoar: 'legs',
  marshToad: 'legs',
  moonshadowWolfKing: 'legs',
  salamanderKing: 'legs',
  soulMoth: 'wings',
  spiritRabbit: 'legs',
  thunderEagle: 'wings',
  tideSerpent: 'slither',
  venomFrog: 'legs',
  venomMother: 'legs',
  wailingGhost: 'hem',
  // The beasts you tame, walking with you.
  azureDragon: 'slither',
  cloudFox: 'legs',
  emberSalamander: 'legs',
  frostSerpent: 'slither',
  guWorm: 'slither',
  ironTortoise: 'legs',
  jadeRabbit: 'legs',
  kunPeng: 'wings',
  moonToad: 'legs',
  qilin: 'legs',
  thunderRoc: 'wings',
  vermilionPhoenix: 'wings',
  // The world below's beasts and the Taotie (models 2026-11-18).
  baize: 'legs',
  bloodJiao: 'slither',
  boneWyvern: 'wings',
  chaosTaotie: 'legs',
  lanternMoth: 'wings',
  netherHound: 'legs',
  yinYangKoi: 'slither',
  // The rest of the Mortal World's beasts (models 2026-12-07).
  ancientTusker: 'legs',
  canopyWeaver: 'legs',
  cliffApe: 'legs',
  cloudCrane: 'wings',
  coralCrab: 'legs',
  duneWurm: 'slither',
  dustJackal: 'legs',
  fenLight: 'hem',
  glassScorpion: 'legs',
  goldenCarpKing: 'slither',
  highlandVulture: 'wings',
  isleTurtle: 'legs',
  mirageFox: 'legs',
  mireLeech: 'slither',
  paddyCrab: 'legs',
  reefShark: 'slither',
  sandViper: 'slither',
  shadowTiger: 'legs',
  snowLeopard: 'legs',
  stonehornRam: 'legs',
  walkingElder: 'legs',
  waterBuffalo: 'legs',
  whiteStag: 'legs',
  willowGoose: 'legs',
};

/** The bend, in GLSL, on `transformed` (the model's own space): uLo is its box's corner, uSize its size. */
export function bendGlsl(plan: BodyPlan): string {
  const head = `
  vec3 bendAt = (transformed - uLo) / max(uSize, vec3(1e-4));
  float bendGait = clamp(uGait, 0.0, 1.0);`;
  switch (plan) {
    case 'slither':
      return `${head}
  // From the head (z 1) to the tail (z 0): the wave runs back, the tail swinging three times the head.
  float bendTail = 1.0 - bendAt.z;
  float bendSpeed = 2.0 + 5.0 * bendGait;
  transformed.x += sin(uBendTime * bendSpeed - bendAt.z * 7.5) * uSize.z * (0.025 + 0.035 * bendGait) * (0.35 + bendTail);`;
    case 'wings':
      return `${head}
  // Out past the body (the middle third across), rising and falling more the further out.
  float bendOut = max(0.0, abs(bendAt.x - 0.5) - 0.16) * uSize.x;
  float bendBeat = sin(uBendTime * (4.0 + 6.0 * bendGait));
  transformed.y += bendOut * bendBeat * 0.75;
  transformed.x -= sign(bendAt.x - 0.5) * bendOut * abs(bendBeat) * 0.18;`;
    case 'legs':
      return `${head}
  // The lowest third, and the less of it the higher up: the legs. Front-left with back-right.
  float bendLeg = clamp((0.34 - bendAt.y) / 0.34, 0.0, 1.0);
  float bendPair = sign(bendAt.x - 0.5) * sign(bendAt.z - 0.5);
  float bendStep = uBendTime * (5.0 + 6.0 * bendGait) + (bendPair > 0.0 ? 0.0 : 3.14159);
  transformed.z += sin(bendStep) * bendLeg * uSize.z * 0.09 * bendGait;
  transformed.y += max(0.0, cos(bendStep)) * bendLeg * uSize.y * 0.06 * bendGait;`;
    case 'hem':
      return `${head}
  // The lower half ripples, the hem most, slow when it hangs still and quicker as it drifts.
  float bendLow = clamp((0.5 - bendAt.y) / 0.5, 0.0, 1.0);
  float bendWave = uBendTime * (2.2 + 2.5 * bendGait) + bendAt.y * 9.0;
  transformed.x += sin(bendWave + bendAt.z * 6.0) * bendLow * uSize.x * 0.05;
  transformed.z += cos(bendWave * 0.8 + bendAt.x * 6.0) * bendLow * uSize.z * 0.05;`;
  }
}

export interface BendUniforms {
  uBendTime: { value: number };
  uGait: { value: number };
  uLo: { value: THREE.Vector3 };
  uSize: { value: THREE.Vector3 };
}

/**
 * Bends a material by the plan: adds the bend after the vertex is placed (and after whatever the
 * material already did to it: the ink's hull pushes it out first), before it is projected.
 */
export function bendMaterial(material: THREE.Material, plan: BodyPlan, uniforms: BendUniforms): void {
  const before = material.onBeforeCompile.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    before(shader, renderer);
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uBendTime;\nuniform float uGait;\nuniform vec3 uLo;\nuniform vec3 uSize;')
      .replace('#include <project_vertex>', `${bendGlsl(plan)}\n#include <project_vertex>`);
  };
  const key = material.customProgramCacheKey.bind(material);
  material.customProgramCacheKey = () => `${key()}|bend-${plan}`;
}
