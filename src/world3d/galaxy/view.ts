/**
 * What the galaxy page and the galaxy scene share (roadmap stage 42), kept apart from the scene so the
 * page can ask these without loading three.js.
 */

export type GalaxyView = { level: 'galaxy' } | { level: 'region'; region: string } | { level: 'world'; index: number };

let drawable: boolean | null = null;

/**
 * Whether this browser can draw WebGL at all; without it the page shows the list alone. Asked once:
 * each ask makes a WebGL context, and a page asking on every render ran the browser out of them,
 * and the galaxy's own was the one it lost.
 */
export function canDrawGalaxy(): boolean {
  if (drawable !== null) return drawable;
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    drawable = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    drawable = false;
  }
  return drawable;
}

/** Each region's colour: warm for fire and metal, cold for water and ice, violet for the mind's. */
export const REGION_COLOUR: Record<string, string> = {
  'Flame & Combustion': '#ff8a3d',
  'Metal & Minerals': '#e8d39a',
  'Earth & Mountains': '#c9a46a',
  'Thunder & Lightning': '#b9a8ff',
  'Light & Radiance': '#fff1b8',
  'Sword & Martial Paths': '#d9e6ff',
  'Blood & Flesh': '#ff5a5f',
  'Life & Healing': '#7dffb0',
  'Crafting & Professions': '#ffc96b',
  'Beasts & Mythic Creatures': '#ffa86b',
  'Wood & Forests': '#6fe08a',
  'Emotion & Human Nature': '#ff8fc7',
  'Nature & Weather': '#9fe3d8',
  'Wind & Sky': '#a8f0ff',
  'Water & Oceans': '#4fa8ff',
  'Ice & Winter': '#bfeaff',
  'Shadow & Darkness': '#8a7bd1',
  'Poison & Corruption': '#a6e04f',
  'Soul & Spirit': '#9fb8ff',
  'Mind & Consciousness': '#c39bff',
  'Fate & Karma': '#ffd76b',
  'Death & Underworld': '#9aa3b8',
  'Dreams & Illusions': '#e0a8ff',
  'Balance & Opposites': '#e6e6e6',
  'Time & Cycles': '#ffe0a0',
  'Space & Dimensions': '#7a8cff',
  'Stars & Cosmos': '#cfe1ff',
  'Heaven & Natural Laws': '#fff6d6',
  'Creation & Destruction': '#ffb38a',
  'Forbidden & Transcendent': '#ff6b9a',
};
