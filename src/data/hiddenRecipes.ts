import type { ItemDef, SkillActionDef, SkillId } from './types';

// Hidden recipes (roadmap stage 58, Release 3): three at Alchemy and three at Cuisine that no master
// teaches. Each is opened by one unusual ingredient, found by putting it in the cauldron or the wok
// ("Experiment", engine/systems/hiddenRecipes.ts). The recipe list keeps a blank line for each one not
// found; once your level reaches it, the blank says what kind of thing it wants. A recipe found is
// kept for every life (legacy.hiddenFound).

export interface HiddenRecipe {
  action: SkillActionDef;
  /** The unusual ingredient that opens it. */
  key: string;
  /** What the blank line says it wants, once you are close. */
  hint: string;
  item: ItemDef;
}

const recipe = (
  skill: SkillId,
  id: string,
  name: string,
  icon: string,
  level: number,
  realmReq: number | undefined,
  inputs: [string, number][],
  key: string,
  hint: string,
  item: Omit<ItemDef, 'id' | 'name' | 'icon'>,
): HiddenRecipe => ({
  action: {
    id: `hidden_${id}`,
    skill,
    name,
    icon,
    level,
    intervalSec: 6,
    xp: level * 3,
    ...(realmReq !== undefined ? { realmReq } : {}),
    inputs: inputs.map(([itemId, qty]) => ({ itemId, qty })),
    outputs: [{ itemId: id, qty: skill === 'alchemy' ? 1 : 2 }],
    hidden: true,
  },
  key,
  hint,
  item: { id, name, icon, ...item },
});

export const HIDDEN_RECIPES: HiddenRecipe[] = [
  recipe('alchemy', 'toad_breath_pill', 'Toad Breath Pill', '🐸', 14, undefined, [['toad_venom', 1], ['spirit_grass', 3]], 'toad_venom', 'a beast’s venom', {
    category: 'pill',
    sellPrice: 40,
    description: 'A marsh toad’s venom tamed into a pill. For a while the body slips away from blows the way the toad slips under the water. A recipe no master teaches.',
    pill: { toxicity: 6, buff: { id: 'toadBreath', name: 'Toad Breath', modifiers: [{ key: 'evasionPct', value: 10 }], durationSec: 600 } },
  }),
  recipe('alchemy', 'silk_step_pill', 'Silk Step Pill', '🕸️', 30, 1, [['spider_silk', 2], ['dew_lotus', 2]], 'spider_silk', 'something a spider spins', {
    category: 'pill',
    sellPrice: 120,
    description: 'Spider silk dissolved in lotus dew. The hands move before the thought does. A recipe no master teaches.',
    pill: { toxicity: 7, buff: { id: 'silkStep', name: 'Silk Step', modifiers: [{ key: 'attackSpeedPct', value: 8 }], durationSec: 600 } },
  }),
  recipe('alchemy', 'frost_clarity_pill', 'Frost Clarity Pill', '❄️', 46, 2, [['frost_jade', 1], ['jade_ginseng', 2]], 'frost_jade', 'a cold stone', {
    category: 'pill',
    sellPrice: 420,
    description: 'Frost jade ground into ginseng. The qi comes back cold and clear. A recipe no master teaches.',
    pill: { toxicity: 8, buff: { id: 'frostClarity', name: 'Frost Clarity', modifiers: [{ key: 'qiRegenPct', value: 20 }], durationSec: 600 } },
  }),
  recipe('cuisine', 'bone_broth', 'Iron-Pot Bone Broth', '🍲', 12, undefined, [['boar_tusk', 1], ['spirit_rice', 4]], 'boar_tusk', 'a beast’s tusk', {
    category: 'food',
    sellPrice: 30,
    description: 'A boar’s tusk boiled all night with rice. It sticks to the ribs. A dish no cook teaches.',
    food: { heal: 300, buff: { name: 'Bone Broth', modifiers: [{ key: 'maxHpPct', value: 6 }], durationSec: 600 } },
  }),
  recipe('cuisine', 'gilded_lotus_candy', 'Gilded Lotus Candy', '🍬', 26, 1, [['copper_ore', 1], ['dew_lotus', 3]], 'copper_ore', 'an ore, of all things', {
    category: 'food',
    sellPrice: 70,
    description: 'Lotus root candied in copper-dust syrup. Merchants swear it brings luck. A dish no cook teaches.',
    food: { heal: 400, buff: { name: 'Gilded Luck', modifiers: [{ key: 'luckFlat', value: 3 }], durationSec: 600 } },
  }),
  recipe('cuisine', 'marrow_rice', 'Earth Marrow Rice', '🍛', 44, 2, [['earth_marrow_crystal', 1], ['spirit_rice', 4]], 'earth_marrow_crystal', 'a crystal from deep in the earth', {
    category: 'food',
    // Held under a modest wage from bought rice and crystals (data/marketEconomy.test.ts).
    sellPrice: 110,
    description: 'Rice steamed over an earth marrow crystal until the grains are heavy. The bones feel it. A dish no cook teaches.',
    food: { heal: 900, buff: { name: 'Earth Marrow', modifiers: [{ key: 'physiquePct', value: 6 }], durationSec: 600 } },
  }),
];

export const HIDDEN_ITEMS: ItemDef[] = HIDDEN_RECIPES.map((h) => h.item);
export const hiddenActions = (): SkillActionDef[] => HIDDEN_RECIPES.map((h) => h.action);
export const HIDDEN_BY_ACTION: Record<string, HiddenRecipe> = Object.fromEntries(HIDDEN_RECIPES.map((h) => [h.action.id, h]));
/** The crafts with hidden recipes, where Experiment is offered. */
export const EXPERIMENT_SKILLS: SkillId[] = ['alchemy', 'cuisine'];
