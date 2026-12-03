import type { ItemDef, SkillActionDef, SkillId, ToolKind } from './types';

// Gathering tools (Enchanting's second release, from XjoeCZOP's idea): an axe for woodcutting, a
// pickaxe for mining, a sickle for herb gathering. Forged at the anvil and set up in the tool rack as
// a wok or a brush is, each quickens its own work and finds a little more. They take tool glyphs too
// (data/enchanting.ts, Swift Swing and Bountiful), which help that tool's work alone.

export type GatherToolKind = 'axe' | 'pickaxe' | 'sickle' | 'leash' | 'board' | 'hoe' | 'stylus' | 'rod';
export const GATHER_TOOL_KINDS: GatherToolKind[] = ['axe', 'pickaxe', 'sickle', 'leash', 'board', 'hoe', 'stylus', 'rod'];

/** Which tool each craft takes, beside the graded crafts' own furnace, hammer and the rest. */
export const GATHER_TOOLS: Partial<Record<SkillId, GatherToolKind>> = {
  woodcutting: 'axe',
  mining: 'pickaxe',
  herbGathering: 'sickle',
  // The leash (roadmap stage 56): its "speed" is more Beast Taming, its "haul" more growth from food.
  beastTaming: 'leash',
  // Roadmap stage 58 (Adorian): the three crafts that had nothing to hold. The divining board reads the
  // stars as an axe cuts wood; the spirit hoe's "speed" is how fast fields grow and its "haul" how much
  // they bear; the stylus quickens a glyph and now and then inscribes two (systems/skills.ts).
  divination: 'board',
  farming: 'hoe',
  enchanting: 'stylus',
  // The fishing rod (hentaiko, Adorian): Fishing came without a tool. Speed is quicker casts, haul a double catch.
  fishing: 'rod',
};
export const isGatherTool = (kind: ToolKind): kind is GatherToolKind => (GATHER_TOOL_KINDS as string[]).includes(kind);

const NAMES: Record<GatherToolKind, { noun: string; skill: string; icon: string }> = {
  axe: { noun: 'Axe', skill: 'woodcutting', icon: '🪓' },
  pickaxe: { noun: 'Pickaxe', skill: 'mining', icon: '⛏️' },
  sickle: { noun: 'Sickle', skill: 'herb gathering', icon: '🌙' },
  leash: { noun: 'Leash', skill: 'beast taming', icon: '🪢' },
  board: { noun: 'Divining Board', skill: 'divination', icon: '🔮' },
  hoe: { noun: 'Spirit Hoe', skill: 'spirit farming', icon: '🌱' },
  stylus: { noun: 'Engraving Stylus', skill: 'enchanting', icon: '🖋️' },
  rod: { noun: 'Fishing Rod', skill: 'fishing', icon: '🎣' },
};

/** The page a tool is set up on, in a sentence. */
const PAGE: Record<GatherToolKind, string> = {
  axe: 'woodcutting',
  pickaxe: 'mining',
  sickle: 'herb gathering',
  leash: 'beast taming',
  board: 'divination',
  hoe: 'spirit farming',
  stylus: 'enchanting',
  rod: 'fishing',
};

/** What a tool's two numbers mean at its work. */
export function toolBonusWords(kind: GatherToolKind, speedPct: number, yieldPct: number): string {
  const r = (v: number) => Math.round(v * 10) / 10;
  if (kind === 'leash') return `+${r(speedPct)}% Beast Taming, +${r(yieldPct)}% growth from food`;
  if (kind === 'hoe') return `+${r(speedPct)}% growth, +${r(yieldPct)}% harvest`;
  if (kind === 'stylus') return `+${r(speedPct)}% speed, +${r(yieldPct)}% chance of two glyphs`;
  return `+${r(speedPct)}% speed, +${r(yieldPct)}% double haul`;
}

/** The two numbers' names alone, for a glyph set in the tool: [speed, haul]. */
export function toolBonusNames(kind: GatherToolKind): [string, string] {
  if (kind === 'leash') return ['Beast Taming', 'growth from food'];
  if (kind === 'hoe') return ['growth', 'harvest'];
  if (kind === 'stylus') return ['speed', 'chance of two glyphs'];
  return ['speed', 'chance of a double haul'];
}

/** The page a tool is set up on, lower case for a sentence. */
export const toolPage = (kind: GatherToolKind) => PAGE[kind];

/**
 * Each grade's forging level, realm, materials and what it gives. Four to level 99, four past it with
 * the immortal world's ore and wood, at the levels every craft's work past 99 opens (data/pastNinetyNine.ts).
 */
export const GATHER_TOOL_GRADES = [
  { id: 'iron', name: 'Cold Iron', level: 8, realm: 0, speedPct: 5, yieldPct: 2, xp: 30, secs: 8, price: 50, inputs: [['iron_ore', 5], ['spirit_wood', 2]] },
  { id: 'jade', name: 'Spirit Jade', level: 30, realm: 1, speedPct: 10, yieldPct: 4, xp: 150, secs: 16, price: 600, inputs: [['spirit_jade', 8], ['ironwood', 3]] },
  { id: 'scorch', name: 'Scorch Iron', level: 46, realm: 2, speedPct: 15, yieldPct: 6, xp: 360, secs: 20, price: 2_500, inputs: [['scorch_iron', 10], ['ember_wood', 3]] },
  { id: 'star', name: 'Star Iron', level: 62, realm: 3, speedPct: 20, yieldPct: 8, xp: 860, secs: 30, price: 11_000, inputs: [['golden_essence_ore', 8], ['frost_pine', 4], ['beast_core_3', 2]] },
  { id: 'cloud', name: 'Cloudsea Silver', level: 101, realm: 9, speedPct: 26, yieldPct: 10, xp: 1300, secs: 17, price: 30_000, inputs: [['cloud_silver', 6], ['cloudsea_pine_heart', 4]] },
  { id: 'starcore', name: 'Star-Core', level: 107, realm: 12, speedPct: 32, yieldPct: 12, xp: 1800, secs: 18, price: 70_000, inputs: [['star_core_ore', 6], ['wutong_heartwood', 4]] },
  { id: 'daopattern', name: 'Dao-Pattern', level: 113, realm: 15, speedPct: 38, yieldPct: 14, xp: 2400, secs: 19, price: 160_000, inputs: [['dao_pattern_ore', 6], ['immortal_bodhi_wood', 4]] },
  { id: 'chaos', name: 'Chaos Gold', level: 119, realm: 18, speedPct: 45, yieldPct: 16, xp: 3200, secs: 20, price: 340_000, inputs: [['chaos_gold', 6], ['primeval_jianmu_core', 4]] },
] as const;

export const gatherToolId = (kind: GatherToolKind, grade: (typeof GATHER_TOOL_GRADES)[number]) => `${grade.id}_${kind}`;

export const GATHER_TOOL_ITEMS: ItemDef[] = GATHER_TOOL_KINDS.flatMap((kind) =>
  GATHER_TOOL_GRADES.map((g, i) => ({
    id: gatherToolId(kind, g),
    name: `${g.name} ${NAMES[kind].noun}`,
    category: 'tool' as const,
    icon: NAMES[kind].icon,
    sellPrice: g.price,
    description:
      kind === 'leash'
        ? `Set it up on the beast taming page: +${g.speedPct}% Beast Taming experience and +${g.yieldPct}% growth for your beasts from what they are fed.`
        : kind === 'hoe'
          ? `Set it up on the spirit farming page: your fields grow ${g.speedPct}% faster and bear ${g.yieldPct}% more.`
          : kind === 'stylus'
            ? `Set it up on the enchanting page: +${g.speedPct}% enchanting speed and +${g.yieldPct}% chance of inscribing two glyphs at once.`
            : kind === 'rod'
              ? `Set it up on the fishing page: +${g.speedPct}% fishing speed and +${g.yieldPct}% chance of a double catch.`
              : `Set it up on the ${NAMES[kind].skill} page: +${g.speedPct}% ${NAMES[kind].skill} speed and +${g.yieldPct}% chance of a double haul.`,
    tool: { kind, quality: i + 1, gather: { speedPct: g.speedPct, yieldPct: g.yieldPct } },
  })),
);

export function gatherToolActions(): SkillActionDef[] {
  return GATHER_TOOL_KINDS.flatMap((kind) =>
    GATHER_TOOL_GRADES.map((g) => ({
      id: `forge_${gatherToolId(kind, g)}`,
      skill: 'forging' as const,
      name: `${g.name} ${NAMES[kind].noun}`,
      icon: NAMES[kind].icon,
      level: g.level,
      intervalSec: g.secs,
      xp: g.xp,
      realmReq: g.realm || undefined,
      inputs: g.inputs.map(([itemId, qty]) => ({ itemId, qty })),
      outputs: [{ itemId: gatherToolId(kind, g), qty: 1 }],
    })),
  );
}
