
import { MANUALS } from '../../data/manuals';
import { PATHS, TECHNIQUE_LIST } from '../../data/combat';
import type { MartialPathId } from '../../data/types';
import { REALMS } from '../../data/realms';
import { BASE_ELEMENTS, PHYSIQUE_CHANCE, PHYSIQUES, ROOT_GRADES } from '../../data/roots';
import type { Element, RootGrade } from '../../data/types';
import { chance, randInt, weightedPick, type RngState } from '../rng';
import type { GameState, SpiritRoot } from '../state';
import type { Gender } from '../../data/pronouns';
import { STARTING_AGE } from '../../data/time';
import { addItem } from './inventory';
import { birthPerks } from './legacy';

const GRADE_ELEMENT_COUNT: Record<Exclude<RootGrade, 'variant'>, number> = {
  heavenly: 1,
  earth: 2,
  human: 3,
  mixed: 4,
  pseudo: 5,
};

export function rollSpiritRoot(rng: RngState, purityBonus = 0): SpiritRoot {
  const grades = Object.keys(ROOT_GRADES) as RootGrade[];
  const grade = weightedPick(rng, grades, (g) => ROOT_GRADES[g].weight);

  let elements: Element[];
  if (grade === 'variant') {
    const variants: Element[] = ['lightning', 'ice', 'wind'];
    elements = [variants[randInt(rng, 0, variants.length - 1)]];
  } else {
    const pool = [...BASE_ELEMENTS];
    elements = [];
    for (let i = 0; i < GRADE_ELEMENT_COUNT[grade]; i++) {
      elements.push(pool.splice(randInt(rng, 0, pool.length - 1), 1)[0]);
    }
  }

  // Fewer roots → higher purity on average.
  const purityFloor = grade === 'heavenly' || grade === 'variant' ? 55 : grade === 'earth' ? 35 : 15;
  return {
    grade,
    elements: elements.map((element) => ({ element, purity: Math.min(100, randInt(rng, purityFloor, 100) + purityBonus) })),
  };
}

export function rollPhysique(rng: RngState, chanceBonus = 0): string | null {
  if (!chance(rng, PHYSIQUE_CHANCE + chanceBonus)) return null;
  return weightedPick(rng, PHYSIQUES, (p) => p.weight).id;
}

export function averagePurity(root: SpiritRoot): number {
  if (!root.elements.length) return 50;
  return root.elements.reduce((s, e) => s + e.purity, 0) / root.elements.length;
}

export function rootMultiplier(root: SpiritRoot): number {
  return ROOT_GRADES[root.grade].mult * (0.5 + averagePurity(root) / 100);
}

export const ROOT_REROLLS = 3;

export interface CharacterOptions {
  name: string;
  gender?: Gender | null;
  root: SpiritRoot;
  physique: string | null;
  luck: number;
  manual: string;
  /**
   * The martial path, which is also the weapon style. Chosen once at creation and fixed for the
   * life: a cultivator does not put down the sword at Nascent Soul and take up a spear.
   */
  path: MartialPathId;
}

export function createCharacter(
  state: GameState,
  opts: CharacterOptions,
): void {
  const p = state.player;
  p.name = opts.name.trim() || 'Nameless Cultivator';
  p.gender = opts.gender ?? null;
  p.root = opts.root;
  p.physique = opts.physique;
  p.luck = Math.max(1, Math.min(100, Math.round(opts.luck)));
  if (MANUALS[opts.manual]) {
    p.manual = opts.manual;
    if (!p.learnedManuals.includes(opts.manual)) p.learnedManuals.push(opts.manual);
  }
  // Remembered Arts carries techniques over from a past life.
  p.activePath = opts.path;
  // The starter technique is the one your own path opens with, so every cultivator begins able to
  // do something, and what they can do differs by the choice they just made.
  const opener = TECHNIQUE_LIST.filter((t) => t.path === opts.path).sort((a, b) => a.pathLevel - b.pathLevel)[0];
  // Only your own path's opener. Learning a sword form and a fist form regardless of what you
  // chose made the choice mean less than it should.
  p.learnedTechniques = [...new Set([...p.learnedTechniques, ...(opener ? [opener.id] : [])])];
  p.loadout = [opener?.id ?? null, null, null, null];
  p.loadouts[opts.path] = [...p.loadout];
  p.hp = REALMS[0].stats.hp;
  p.bornWorldSec = state.time.worldSec;
  p.ageYears = STARTING_AGE;

  state.bank = {};

  addItem(state, 'minor_healing_pill', 5);
  addItem(state, 'qi_gathering_pill', 2);
  // The weapon your path actually uses. Handing everyone a sword left six of the seven paths
  // starting at MISMATCH_POTENCY with their own techniques refusing to fire.
  const weapon = PATHS[opts.path].starterWeapon ?? 'wooden_sword';
  state.equipment = { weapon, robe: 'hemp_robe', treasure: null };
  for (const id of [weapon, 'hemp_robe']) state.codex.items[id] = (state.codex.items[id] ?? 0) + 1;
  state.autoHeal = { itemId: 'minor_healing_pill', thresholdPct: 40 };
  state.spiritStones = 20 + birthPerks(state).stones;
  state.created = true;
}
