import { gradeForRealm } from './grades';
import { RINGS, type RingId } from './karmaRings';
import { REALMS } from './realms';
import type { ItemDef, TechniqueDef } from './types';

// The Six Paths arts (MMJ, 2026-12-06; the owner's pick "Six arts on rings"). The wheel every life
// turns on has six roads: three upper (Deva, Human, Animal, here kept by the Golden Ring of Merit) and
// three lower (Asura, Hungry Ghost, Hell, kept by the Crimson Ring of Sin). One art for each, which
// any martial path can belt beside its own, and which grows with the lit turns of its ring.
//
// Two ways to them: the Dao of Samsara, understood to SAMSARA_LEVEL, works out each one whose ring has
// turned far enough; or a wheel sutra from the Temple of the Six Paths (data/lateOpportunities.ts)
// teaches the next one of its ring that you can hold. Nothing here comes from the story outline.

/** The realm the six can first be held at. */
export const SIX_PATHS_REALM = 4;
/** The Dao of Samsara at Minor Comprehension works them out unasked. */
export const SAMSARA_LEVEL = 3;
/** Each lit turn of the art's ring: this much more of everything it does. Nine turns: a little over double. */
export const SIX_PATH_PER_TURN = 0.12;

const R = SIX_PATHS_REALM;
const HAND = 1.15;
const STRIKE = Math.round((1.6 + R * 0.26) * HAND * 100) / 100;
const QI = Math.round(REALMS[R].stats.maxQi * 0.12);
const pct = (m: number) => `${Math.round(m * 100)}%`;

interface Row {
  id: string;
  name: string;
  ring: RingId;
  /** Turns of its ring (lit or not) before it can be learned. */
  turn: number;
  /** The road of the wheel it is named for. */
  road: string;
  art: Partial<TechniqueDef> & { cooldownSec: number; text: string };
}

const ROWS: Row[] = [
  {
    id: 'sixpath_deva', name: 'Deva Realm Lotus Light', ring: 'merit', turn: 1, road: 'Deva',
    art: {
      cooldownSec: 30, healPctMaxHp: 18,
      buff: { id: 'sixpathDeva', name: 'Lotus Light', modifiers: [{ key: 'evasionPct', value: 15 }, { key: 'hpRegenPct', value: 3 }], durationSec: 12 },
      text: 'The light of the heavens’ road: 18% of your vitality restored, and for 12s 15% evasion and 3% more regeneration.',
    },
  },
  {
    id: 'sixpath_human', name: 'Human Realm Middle Way', ring: 'merit', turn: 3, road: 'Human',
    art: {
      cooldownSec: 12, damageMult: STRIKE, shred: { pct: 20, sec: 10 }, nature: 'karmic',
      text: `Neither too much nor too little: ${pct(STRIKE)} karmic damage, and the foe 20% easier to wound for 10s.`,
    },
  },
  {
    id: 'sixpath_animal', name: 'Animal Realm Hundred Forms', ring: 'merit', turn: 5, road: 'Animal',
    art: {
      cooldownSec: 10, damageMult: Math.round((STRIKE * 1.2 / 4) * 100) / 100, hits: 4,
      text: `Claw, fang, wing and coil: 4 strikes, ${pct(Math.round((STRIKE * 1.2 / 4) * 100) / 100)} each.`,
    },
  },
  {
    id: 'sixpath_asura', name: 'Asura Realm War Without End', ring: 'sin', turn: 1, road: 'Asura',
    art: {
      cooldownSec: 14, damageMult: Math.round(STRIKE * 1.6 * 100) / 100, hpCostPct: 6,
      text: `The road that never stops fighting: ${pct(Math.round(STRIKE * 1.6 * 100) / 100)} damage, for 6% of your own vitality.`,
    },
  },
  {
    id: 'sixpath_ghost', name: 'Hungry Ghost Realm Endless Hunger', ring: 'sin', turn: 3, road: 'Hungry Ghost',
    art: {
      cooldownSec: 16, damageMult: Math.round(STRIKE * 0.8 * 100) / 100, healPctMaxHp: 8,
      text: `A mouth that is never full: ${pct(Math.round(STRIKE * 0.8 * 100) / 100)} damage, and 8% of your vitality eaten back.`,
    },
  },
  {
    id: 'sixpath_hell', name: 'Hell Realm Avici Fire', ring: 'sin', turn: 5, road: 'Hell',
    art: {
      cooldownSec: 20, damageMult: Math.round(STRIKE * 0.6 * 100) / 100, dot: { mult: 0.45, sec: 8 }, suppress: { pct: 20, sec: 8 }, nature: 'death',
      text: `The fire of the last hell: ${pct(Math.round(STRIKE * 0.6 * 100) / 100)} damage, then 45% a second for 8s, and the foe strikes 20% weaker meanwhile.`,
    },
  },
];

/** The six arts. Their `path` is a placeholder: `sixPath` makes them belt on any martial path. */
export const SIX_PATH_ARTS: TechniqueDef[] = ROWS.map((r) => {
  const { text, ...art } = r.art;
  return {
    id: r.id,
    path: 'jian',
    name: r.name,
    grade: gradeForRealm(R),
    realm: R,
    pathLevel: 1,
    qiCost: QI,
    damageType: 'qi',
    ...art,
    sixPath: { ring: r.ring, turn: r.turn },
    description: `${text} Any martial path can belt it. ${Math.round(SIX_PATH_PER_TURN * 100)}% stronger for every lit turn of the ${RINGS[r.ring].name}.`,
  } as TechniqueDef;
});

/** The road of the wheel each art is named for. */
export const SIX_PATH_ROAD: Record<string, string> = Object.fromEntries(ROWS.map((r) => [r.id, r.road]));

/**
 * The two wheel sutras the temple gives: each teaches the next art of its ring you can hold. Their
 * `teaches` names the ring's first art only so the ring offers Comprehend; readManual picks the art.
 */
export const WHEEL_SUTRAS: Record<RingId, string> = { merit: 'sutra_upper_wheel', sin: 'sutra_lower_wheel' };

export const WHEEL_SUTRA_ITEMS: ItemDef[] = [
  {
    id: WHEEL_SUTRAS.merit, name: 'Sutra of the Upper Wheel', icon: '📿', category: 'manual', sellPrice: 0, teaches: { kind: 'technique', id: 'sixpath_deva' },
    description: 'Deva, Human, Animal: read, it teaches the next of the three upper roads’ arts your Golden Ring of Merit has turned far enough for.',
  },
  {
    id: WHEEL_SUTRAS.sin, name: 'Sutra of the Lower Wheel', icon: '📿', category: 'manual', sellPrice: 0, teaches: { kind: 'technique', id: 'sixpath_asura' },
    description: 'Asura, Hungry Ghost, Hell: read, it teaches the next of the three lower roads’ arts your Crimson Ring of Sin has turned far enough for.',
  },
] as ItemDef[];
