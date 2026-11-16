import { REGION_KINDS, type WorldKind, type WorldStage } from '../../data/worldGrowth';
import { seeded, type WorldEntry } from './catalogue';
import { REGION_COLOUR } from './view';

/**
 * How a world looks up close (roadmap stage 42, release 3): one of twenty kinds, chosen by the words
 * in its Dao's name or else by its region, given colours and a shape from its own seed, and grown
 * fuller at each step from seed to sanctuary. Pure numbers, drawn by WorldPlanet.tsx.
 */

export interface PlanetLook {
  kind: WorldKind;
  seed: number;
  /** Deep, low, high and accent colours, as hex. */
  colours: [string, string, string, string];
  /** The glow of veins, lava or light, as hex. */
  glowColour: string;
  atmosphere: string;
  /** Size against a grown world. */
  scale: number;
  /** How far the ground rises (0 smooth to 0.25 craggy), and how sharp its ridges (0 to 1). */
  relief: number;
  ridge: number;
  noiseScale: number;
  /** Sea level, 0 none to 1 all sea. */
  sea: number;
  /** Bands across it, 0 to 1. */
  bands: number;
  /** Glowing veins or lava, 0 to 1. */
  glow: number;
  clouds: number;
  /** How see-through the body is, 1 solid. */
  solid: number;
  /** Lights on the night side, 0 to 1. */
  cities: number;
  /** Glitter of starlight on it, 0 to 1. */
  glitter: number;
  ring: 'none' | 'whole' | 'broken' | 'double';
  /** Pieces drifting round it: void fragments, broken land, drifting islands. */
  shards: number;
  moons: number;
  /** A sanctuary's golden halo. */
  halo: boolean;
}

/** Words in a Dao's name that say what kind of world it is, the first that matches winning. */
const NAME_KINDS: [RegExp, WorldKind][] = [
  [/void|abyss|nothing|empt|null|rift/i, 'voidFragments'],
  [/dream|illusion|mirage|reverie|phantasm/i, 'dreamIslands'],
  [/sword|blade|edge|saber|spear|steel/i, 'bladeMountains'],
  [/time|clock|cycle|season|eternit|moment|hour/i, 'clockwork'],
  [/fate|karma|thread|destin/i, 'brokenRings'],
  [/ice|frost|snow|winter|glacier|cold/i, 'glacier'],
  [/flame|fire|ember|inferno|magma|lava|blaze|ash|cinder|pyre|scorch/i, 'volcanic'],
  [/thunder|lightning|storm|tempest|bolt|tribulation/i, 'storm'],
  [/ocean|sea|tide|water|rain|river|wave|deep/i, 'ocean'],
  [/blood|crimson|scarlet|flesh/i, 'crimson'],
  [/poison|venom|rot|miasma|toxic|plague|corrupt|mire/i, 'mire'],
  [/ghost|soul|spirit|wraith|phantom/i, 'spirit'],
  [/star|cosmos|constellation|galax|astral|meteor/i, 'starlit'],
  [/sun|light|radian|dawn|glory|gleam/i, 'radiant'],
  [/heaven|cloud|palace|celestial|immortal/i, 'cloudPalace'],
  [/crystal|jade|gem|diamond|mirror|glass/i, 'crystal'],
  [/forest|tree|wood|vine|bloom|flower|root|leaf|life|heal/i, 'jungle'],
  [/shadow|dark|night|death|underworld|grave/i, 'shadowVeins'],
  [/wind|sky|gale|breeze|gas/i, 'banded'],
  [/mountain|stone|earth|rock|metal|iron|gold|bone/i, 'stone'],
  [/craft|forg|puppet|formation|order|law|balance/i, 'clockwork'],
];

interface KindLook {
  colours: [string, string, string];
  glowColour: string;
  atmosphere: string;
  relief: number;
  ridge: number;
  noiseScale: number;
  sea: number;
  bands: number;
  glow: number;
  clouds: number;
  solid?: number;
  cities: number;
  glitter?: number;
  ring?: PlanetLook['ring'];
  shards?: number;
  moons: number;
}

const KINDS: Record<WorldKind, KindLook> = {
  volcanic: { colours: ['#1a0d0a', '#3b1d14', '#6e3a24'], glowColour: '#ff6a1f', atmosphere: '#ff8a4d', relief: 0.12, ridge: 0.5, noiseScale: 2.2, sea: 0, bands: 0, glow: 0.9, clouds: 0.15, cities: 0.2, moons: 1 },
  ocean: { colours: ['#0b2a52', '#2f6b4f', '#c8c09a'], glowColour: '#7fd8ff', atmosphere: '#7ec8ff', relief: 0.05, ridge: 0.1, noiseScale: 1.6, sea: 0.72, bands: 0, glow: 0, clouds: 0.55, cities: 0.6, moons: 1 },
  bladeMountains: { colours: ['#162030', '#7a879c', '#f6f9ff'], glowColour: '#a8d4ff', atmosphere: '#bcd6ff', relief: 0.26, ridge: 1, noiseScale: 3, sea: 0.2, bands: 0, glow: 0.3, clouds: 0.25, cities: 0.4, moons: 1 },
  brokenRings: { colours: ['#2a2230', '#6a5a52', '#d8c7a0'], glowColour: '#ffd37a', atmosphere: '#ffe0a6', relief: 0.1, ridge: 0.6, noiseScale: 2.4, sea: 0, bands: 0.2, glow: 0.35, clouds: 0.1, cities: 0.3, ring: 'broken', shards: 7, moons: 0 },
  dreamIslands: { colours: ['#2b2a5c', '#7b6bc6', '#f2d6ff'], glowColour: '#ffb8f0', atmosphere: '#e2b6ff', relief: 0.08, ridge: 0.2, noiseScale: 1.8, sea: 0.55, bands: 0, glow: 0.25, clouds: 0.7, cities: 0.4, shards: 6, moons: 2 },
  voidFragments: { colours: ['#07060c', '#1c1830', '#4a3f78'], glowColour: '#a07bff', atmosphere: '#6c4cff', relief: 0.16, ridge: 0.8, noiseScale: 2.8, sea: 0, bands: 0, glow: 0.7, clouds: 0, solid: 0.9, cities: 0, shards: 10, moons: 0 },
  glacier: { colours: ['#3a5a78', '#a9d2ea', '#ffffff'], glowColour: '#bfefff', atmosphere: '#d6f2ff', relief: 0.07, ridge: 0.5, noiseScale: 2.4, sea: 0.25, bands: 0, glow: 0.1, clouds: 0.35, cities: 0.25, glitter: 0.3, moons: 1 },
  storm: { colours: ['#1d2140', '#4a4f8a', '#b8b8ee'], glowColour: '#d8d0ff', atmosphere: '#a99cff', relief: 0.03, ridge: 0.2, noiseScale: 1.4, sea: 0, bands: 0.65, glow: 0.45, clouds: 0.85, cities: 0.1, moons: 2 },
  jungle: { colours: ['#0e3a2c', '#2f7a3a', '#a7c86a'], glowColour: '#c8ff9a', atmosphere: '#9fffc4', relief: 0.08, ridge: 0.3, noiseScale: 2, sea: 0.4, bands: 0, glow: 0, clouds: 0.5, cities: 0.5, moons: 1 },
  stone: { colours: ['#2a2420', '#6b5a48', '#c7b08c'], glowColour: '#ffcf8a', atmosphere: '#e8cfa6', relief: 0.14, ridge: 0.55, noiseScale: 2.6, sea: 0.08, bands: 0, glow: 0.05, clouds: 0.15, cities: 0.45, moons: 1 },
  crystal: { colours: ['#1a2a3a', '#4fb0c8', '#e9fbff'], glowColour: '#9ff7ff', atmosphere: '#b6f7ff', relief: 0.15, ridge: 0.9, noiseScale: 3, sea: 0, bands: 0, glow: 0.5, clouds: 0.05, cities: 0.3, glitter: 0.6, moons: 0 },
  banded: { colours: ['#6a4a2a', '#c99a62', '#f2e2c0'], glowColour: '#ffe8b0', atmosphere: '#ffe2b0', relief: 0, ridge: 0, noiseScale: 1.2, sea: 0, bands: 1, glow: 0, clouds: 0.2, cities: 0, ring: 'whole', moons: 3 },
  shadowVeins: { colours: ['#08070c', '#1e1a26', '#3d3348'], glowColour: '#b07bff', atmosphere: '#7a5cff', relief: 0.1, ridge: 0.6, noiseScale: 2.4, sea: 0, bands: 0, glow: 0.8, clouds: 0.1, cities: 0.2, moons: 1 },
  radiant: { colours: ['#c98a2a', '#ffd36b', '#fff6d0'], glowColour: '#fff2a8', atmosphere: '#fff0b0', relief: 0.02, ridge: 0.1, noiseScale: 1.6, sea: 0, bands: 0.25, glow: 1, clouds: 0.1, cities: 0, moons: 2 },
  crimson: { colours: ['#2a0608', '#7a1a20', '#d8645a'], glowColour: '#ff4a4a', atmosphere: '#ff6a6a', relief: 0.09, ridge: 0.4, noiseScale: 2, sea: 0.35, bands: 0, glow: 0.4, clouds: 0.25, cities: 0.4, moons: 1 },
  mire: { colours: ['#16200a', '#3f5a1a', '#9fb84a'], glowColour: '#c8ff4a', atmosphere: '#b6ff6a', relief: 0.05, ridge: 0.2, noiseScale: 2.2, sea: 0.5, bands: 0, glow: 0.35, clouds: 0.45, cities: 0.3, moons: 1 },
  spirit: { colours: ['#1a2440', '#6a86c8', '#e6eeff'], glowColour: '#cfe0ff', atmosphere: '#bcd0ff', relief: 0.05, ridge: 0.3, noiseScale: 1.8, sea: 0, bands: 0.2, glow: 0.6, clouds: 0.4, solid: 0.55, cities: 0.2, moons: 0 },
  clockwork: { colours: ['#3a2a14', '#a87a3a', '#f0d9a0'], glowColour: '#ffd98a', atmosphere: '#ffe6b0', relief: 0.04, ridge: 0.7, noiseScale: 2, sea: 0, bands: 0.8, glow: 0.4, clouds: 0, cities: 0.5, ring: 'double', moons: 1 },
  starlit: { colours: ['#060a18', '#1a2a5a', '#6a86d8'], glowColour: '#eaf2ff', atmosphere: '#9fb8ff', relief: 0.04, ridge: 0.2, noiseScale: 1.8, sea: 0, bands: 0.1, glow: 0.2, clouds: 0.15, cities: 0.3, glitter: 1, moons: 2 },
  cloudPalace: { colours: ['#8a6a3a', '#e8d2a0', '#ffffff'], glowColour: '#ffe9a8', atmosphere: '#fff4d0', relief: 0.03, ridge: 0.2, noiseScale: 1.4, sea: 0, bands: 0.3, glow: 0.3, clouds: 0.95, cities: 0.6, moons: 1 },
};

/** A world's kind: what its name says, or else one of its region's. */
export function worldKind(world: WorldEntry): WorldKind {
  for (const [re, kind] of NAME_KINDS) if (re.test(world.name.replace(/^Dao of (the )?/i, ''))) return kind;
  const kinds = REGION_KINDS[world.region] ?? ['stone'];
  return world.daoId ? kinds[0] : kinds[Math.floor(seeded(world.index * 131 + 7)() * kinds.length)];
}

/** Lighten or darken a colour toward black or white, and mix two. */
function mix(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t));
  return `#${c.map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

export function planetLook(world: WorldEntry, stage: WorldStage): PlanetLook {
  const kind = worldKind(world);
  const k = KINDS[kind];
  const rand = seeded(world.index * 2654435 + 97);
  const accent = REGION_COLOUR[world.region] ?? '#ffffff';
  // Each world's own: its colours leaning a little toward its region's, its shape a little its own.
  const lean = 0.08 + rand() * 0.14;
  const colours = k.colours.map((c) => mix(c, accent, lean)) as [string, string, string];
  // A seed is bare rock with a warm heart; it forms in fire; then it fills out to its kind.
  const young = stage === 0 ? 1 : stage === 1 ? 0.5 : 0;
  const rock = '#3a332e';
  return {
    kind,
    seed: rand() * 100,
    colours: [mix(colours[0], '#0d0b0a', young * 0.6), mix(colours[1], rock, young * 0.8), mix(colours[2], rock, young * 0.7), accent],
    glowColour: stage <= 1 ? mix(k.glowColour, '#ff7a2a', 0.6) : k.glowColour,
    atmosphere: k.atmosphere,
    scale: [0.55, 0.75, 1, 1, 1.04][stage],
    relief: k.relief * (stage === 0 ? 1.4 : 1),
    ridge: k.ridge,
    noiseScale: k.noiseScale * (0.85 + rand() * 0.3),
    sea: k.sea * [0, 0.5, 1, 1, 1][stage],
    bands: k.bands,
    glow: Math.min(1, k.glow + [0.35, 0.55, 0, 0, 0.1][stage]),
    clouds: k.clouds * [0, 0.4, 0.8, 1, 1][stage],
    solid: k.solid ?? 1,
    cities: stage >= 3 ? k.cities * (stage === 4 ? 1 : 0.7) : 0,
    glitter: k.glitter ?? 0,
    ring: stage >= 2 ? (k.ring ?? 'none') : 'none',
    shards: stage >= 1 ? Math.round((k.shards ?? 0) * (stage === 1 ? 0.5 : 1)) : 0,
    moons: stage >= 2 ? k.moons + (stage >= 3 ? 1 : 0) : 0,
    halo: stage === 4,
  };
}
