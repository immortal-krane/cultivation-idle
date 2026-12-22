import { HIGH_TIERS } from './highCrafting';
import { realmTitle } from './realms';
import type { ItemDef, PathId, SkillActionDef, SkillId } from './types';

/**
 * What a path's arts spend besides qi (roadmap stage 41, from Adorian's idea of paths that fight with
 * what they make): the bow's arrows, the puppeteer's spare parts.
 *
 * The owner's choice (2026-11-15): basic attacks are free, and these paths' arts spend what the path
 * makes as they spend qi; with too little, those arts wait. Each is made at an existing profession,
 * twenty to a craft, from the materials of its realm, and later from the forged tiers' (highCrafting.ts),
 * so it keeps pace with the path.
 *
 * Made near your own realm it bites harder (`AMMO_MIGHT`): the best you hold is spent first.
 */

export interface AmmoTier {
  id: string;
  name: string;
  icon: string;
  /** The realm it is made for. */
  realm: number;
  /** The profession level its recipe asks for. */
  level: number;
  secs: number;
  inputs: [string, number][];
  sellPrice: number;
}

export interface AmmoDef {
  /** What one is called, and many, in a sentence: "arrow", "arrows". */
  one: string;
  many: string;
  /** Where it is made. */
  skill: SkillId;
  skillName: string;
  /** Its recipe ids begin with this. */
  recipe: string;
  icon: string;
  tiers: AmmoTier[];
}

/** How many one craft makes. */
export const AMMO_PER_CRAFT = 20;
/** The most it adds to an art's damage, when made for your realm or above. */
export const AMMO_MIGHT = 0.2;
/** How many realms behind yours it can be made for before it adds nothing. */
export const AMMO_FADE_REALMS = 6;

/** A forged tier's own, from its rare material and its core, after the hand-made early ones. */
const forged = (suffix: string, noun: string, icon: string): AmmoTier[] =>
  HIGH_TIERS.map((t) => ({
    id: `hg_${t.realm}_${suffix}`,
    name: `${t.epithet} ${noun}`,
    icon,
    realm: t.realm,
    level: t.level,
    secs: Math.round(t.secs * 0.75),
    inputs: [
      [t.rare, 1],
      [t.core, 1],
    ],
    // A twentieth of a craft's worth of its tier's gear, on the same curve upward.
    sellPrice: Math.max(40, Math.round(100 * Math.pow(3.1, t.realm - 9))),
  }));

export const AMMO: Partial<Record<PathId, AmmoDef>> = {
  // The bow: arrows, made at Artifact Forging (release 1).
  gong: {
    one: 'arrow',
    many: 'arrows',
    skill: 'forging',
    skillName: 'Artifact Forging',
    recipe: 'fletch',
    icon: '🏹',
    tiers: [
      { id: 'bamboo_arrow', name: 'Bamboo Arrow', icon: '🎋', realm: 0, level: 3, secs: 6, inputs: [['spirit_wood', 2], ['iron_ore', 1]], sellPrice: 1 },
      { id: 'ironwood_arrow', name: 'Ironwood Arrow', icon: '🏹', realm: 1, level: 20, secs: 9, inputs: [['ironwood', 2], ['iron_ore', 3]], sellPrice: 4 },
      { id: 'ember_arrow', name: 'Ember-Fletched Arrow', icon: '🔥', realm: 2, level: 38, secs: 12, inputs: [['ember_wood', 2], ['scorch_iron', 2]], sellPrice: 12 },
      { id: 'thunder_arrow', name: 'Thunder Eagle Arrow', icon: '⚡', realm: 3, level: 52, secs: 15, inputs: [['frost_pine', 2], ['black_iron', 2], ['thunder_eagle_feather', 1]], sellPrice: 40 },
      ...forged('arrow', 'Arrow', '🏹'),
    ],
  },
  // The puppeteer: spare parts for the puppets its arts drive hard, made at Puppetry (release 2).
  kuilei: {
    one: 'spare part',
    many: 'spare parts',
    skill: 'puppetry',
    skillName: 'Puppetry',
    recipe: 'parts',
    icon: '⚙️',
    tiers: [
      { id: 'wooden_parts', name: 'Wooden Spare Part', icon: '🪵', realm: 0, level: 3, secs: 6, inputs: [['spirit_wood', 2], ['copper_ore', 1]], sellPrice: 1 },
      { id: 'iron_parts', name: 'Iron Spare Part', icon: '⚙️', realm: 1, level: 20, secs: 9, inputs: [['iron_ore', 3], ['spirit_thread', 1]], sellPrice: 4 },
      { id: 'jade_parts', name: 'Jade-Core Spare Part', icon: '🟩', realm: 2, level: 38, secs: 12, inputs: [['spirit_jade', 2], ['scorch_iron', 2]], sellPrice: 12 },
      { id: 'star_parts', name: 'Star Iron Spare Part', icon: '🌠', realm: 3, level: 52, secs: 15, inputs: [['golden_essence_ore', 1], ['black_iron', 2], ['spirit_thread', 2]], sellPrice: 40 },
      ...forged('parts', 'Spare Part', '⚙️'),
    ],
  },
  // The painter: sheets of painting paper, made at Talisman Crafting from the papers it already makes (release 3).
  hua: {
    one: 'painting sheet',
    many: 'painting sheets',
    skill: 'talismans',
    skillName: 'Talisman Crafting',
    recipe: 'sheets',
    icon: '📜',
    tiers: [
      { id: 'xuan_sheet', name: 'Xuan Painting Sheet', icon: '📃', realm: 0, level: 3, secs: 6, inputs: [['talisman_paper', 2]], sellPrice: 1 },
      { id: 'cloud_silk_sheet', name: 'Cloud Silk Sheet', icon: '📜', realm: 1, level: 24, secs: 9, inputs: [['cloud_paper', 1], ['spirit_ink', 1]], sellPrice: 4 },
      { id: 'cinnabar_wash_sheet', name: 'Cinnabar-Washed Sheet', icon: '🧧', realm: 2, level: 38, secs: 12, inputs: [['cloud_paper', 1], ['cinnabar_ink', 1]], sellPrice: 12 },
      { id: 'parasol_painting_sheet', name: 'Parasol Painting Sheet', icon: '📑', realm: 3, level: 52, secs: 15, inputs: [['parasol_paper', 1], ['cinnabar_ink', 1]], sellPrice: 40 },
      ...forged('sheet', 'Painting Sheet', '📜'),
    ],
  },
  // The calligrapher: inksticks, ground at Talisman Crafting from the inks it already makes (release 4).
  shu: {
    one: 'inkstick',
    many: 'inksticks',
    skill: 'talismans',
    skillName: 'Talisman Crafting',
    recipe: 'inksticks',
    icon: '🖋️',
    tiers: [
      { id: 'pine_soot_inkstick', name: 'Pine-Soot Inkstick', icon: '⬛', realm: 0, level: 3, secs: 6, inputs: [['spirit_wood', 3]], sellPrice: 1 },
      { id: 'spirit_inkstick', name: 'Spirit Inkstick', icon: '🖋️', realm: 1, level: 22, secs: 9, inputs: [['spirit_ink', 2], ['ironwood', 1]], sellPrice: 4 },
      { id: 'cinnabar_inkstick', name: 'Cinnabar Inkstick', icon: '🟥', realm: 2, level: 38, secs: 12, inputs: [['cinnabar_ink', 2]], sellPrice: 12 },
      { id: 'thunder_inkstick', name: 'Thunder-Ground Inkstick', icon: '⚡', realm: 3, level: 52, secs: 15, inputs: [['cinnabar_ink', 2], ['thunder_crystal', 1]], sellPrice: 40 },
      ...forged('inkstick', 'Inkstick', '🖋️'),
    ],
  },
};

/** Every ammunition tier of every path, with the path it serves. */
export const AMMO_TIERS: (AmmoTier & { path: PathId })[] = Object.entries(AMMO).flatMap(([path, def]) => def!.tiers.map((t) => ({ ...t, path: path as PathId })));
export const AMMO_BY_ID: Record<string, AmmoTier & { path: PathId }> = Object.fromEntries(AMMO_TIERS.map((a) => [a.id, a]));

const SPENT_BY: Partial<Record<PathId, string>> = { gong: 'archer', kuilei: 'puppeteer', hua: 'painter', shu: 'calligrapher' };

export function ammoItems(): ItemDef[] {
  return AMMO_TIERS.map((a) => {
    const def = AMMO[a.path]!;
    return {
      id: a.id,
      name: a.name,
      category: 'material' as const,
      icon: a.icon,
      sellPrice: a.sellPrice,
      description: `${def.many[0].toUpperCase()}${def.many.slice(1)} made for ${realmTitle(a.realm)}, spent by the ${SPENT_BY[a.path]}’s arts. The nearer they are to your own realm, the harder those arts strike.`,
    };
  });
}

export function ammoRecipes(): SkillActionDef[] {
  return AMMO_TIERS.map((a) => {
    const def = AMMO[a.path]!;
    return {
      id: `${def.recipe}_${a.id}`,
      skill: def.skill,
      name: `${a.name}s (${AMMO_PER_CRAFT})`,
      icon: a.icon,
      level: a.level,
      intervalSec: a.secs,
      xp: Math.max(4, Math.round(a.secs * 2.5 * (1 + a.realm / 4))),
      realmReq: a.realm > 0 ? a.realm : undefined,
      inputs: a.inputs.map(([itemId, qty]) => ({ itemId, qty })),
      outputs: [{ itemId: a.id, qty: AMMO_PER_CRAFT }],
    };
  });
}

/** What ammunition made for `ammoRealm` adds to an art of a cultivator of `realm`, as a multiplier. */
export function ammoMight(ammoRealm: number, realm: number): number {
  const fresh = Math.max(0, Math.min(1, 1 - (realm - ammoRealm) / AMMO_FADE_REALMS));
  return 1 + AMMO_MIGHT * fresh;
}
