import type { ItemDef, SkillActionDef } from './types';
import { ESSENCE_ITEM } from './lifespan';

// Life-price pills (docs/LIFESPAN-CURRENCY-PLAN.md; Adorian and Ava, 2026-12-03): heaven-defying
// recipes with years of life among their ingredients, as Life Essence (Character page, "Draw life
// essence"). Per year they give more than burning the years would, once the herbs, the recipe and the
// furnace's time are paid. The demonic one leaves a price when it ends.

export const LIFE_PILL_ITEMS: ItemDef[] = [
  {
    id: ESSENCE_ITEM,
    name: 'Life Essence',
    category: 'material',
    icon: '🩸',
    sellPrice: 0,
    description: 'Years of your own life drawn out and pressed into a bead that keeps. The furnace makes heaven-defying pills of it. It cannot be sold: nobody else can use it.',
  },
  {
    id: 'heaven_defying_qi_pill',
    name: 'Heaven-Defying Qi Pill',
    category: 'pill',
    icon: '💊',
    sellPrice: 400,
    description: 'Years of life burned slowly in the dantian instead of all at once. An hour of cultivation far past your own.',
    pill: { toxicity: 15, buff: { id: 'heavenDefyingQi', name: 'Heaven-Defying Qi', modifiers: [{ key: 'cultivationMorePct', value: 60 }], durationSec: 3600 } },
  },
  {
    id: 'life_bound_body_pill',
    name: 'Life-Bound Body Pill',
    category: 'pill',
    icon: '💊',
    sellPrice: 900,
    description: 'A life bound into the flesh for an hour. The body fights as if it had years to spare.',
    pill: { toxicity: 15, buff: { id: 'lifeBoundBody', name: 'Life-Bound Body', modifiers: [{ key: 'attackMorePct', value: 40 }, { key: 'maxHpMorePct', value: 25 }], durationSec: 3600 } },
  },
  {
    id: 'heart_devouring_pill',
    name: 'Heart-Devouring Pill',
    category: 'pill',
    icon: '💊',
    sellPrice: 1600,
    description: 'A demonic recipe. A quarter hour of cultivation no righteous pill allows, and then the meridians tear for half an hour.',
    pill: {
      toxicity: 10,
      buff: {
        id: 'heartDevouring',
        name: 'Heart-Devouring',
        modifiers: [{ key: 'cultivationMorePct', value: 150 }],
        durationSec: 900,
        after: { id: 'tornMeridians', name: 'Torn Meridians', modifiers: [{ key: 'cultivationPct', value: -40 }, { key: 'attackPct', value: -15 }], durationSec: 1800 },
      },
    },
  },
];

export const LIFE_PILL_RECIPES: SkillActionDef[] = [
  {
    id: 'brew_heaven_defying_qi',
    skill: 'alchemy',
    name: 'Heaven-Defying Qi Pill',
    icon: '💊',
    level: 40,
    realmReq: 2,
    intervalSec: 30,
    xp: 300,
    inputs: [{ itemId: ESSENCE_ITEM, qty: 1 }, { itemId: 'ember_ginseng', qty: 3 }, { itemId: 'snow_lotus', qty: 2 }],
    outputs: [{ itemId: 'heaven_defying_qi_pill', qty: 1 }],
    description: 'Takes a Life Essence.',
  },
  {
    id: 'brew_life_bound_body',
    skill: 'alchemy',
    name: 'Life-Bound Body Pill',
    icon: '💊',
    level: 55,
    realmReq: 3,
    intervalSec: 35,
    xp: 600,
    inputs: [{ itemId: ESSENCE_ITEM, qty: 1 }, { itemId: 'dragon_blood_grass', qty: 2 }, { itemId: 'purple_lingzhi', qty: 2 }, { itemId: 'beast_core_3', qty: 1 }],
    outputs: [{ itemId: 'life_bound_body_pill', qty: 1 }],
    description: 'Takes a Life Essence.',
  },
  {
    id: 'brew_heart_devouring',
    skill: 'alchemy',
    name: 'Heart-Devouring Pill',
    icon: '💊',
    level: 70,
    realmReq: 4,
    intervalSec: 40,
    xp: 1000,
    inputs: [{ itemId: ESSENCE_ITEM, qty: 1 }, { itemId: 'bloodvine', qty: 12 }, { itemId: 'beast_core_4', qty: 1 }],
    outputs: [{ itemId: 'heart_devouring_pill', qty: 1 }],
    description: 'A demonic recipe. Takes a Life Essence.',
  },
];
