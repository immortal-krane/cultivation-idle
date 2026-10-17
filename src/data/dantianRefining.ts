/**
 * Refining the dantian: raising a Foundation or a Golden Core after it has formed (the owner's
 * call, 2026-10-17: "it should be hard to do"). One grade at a time. Each step is hours of
 * refining in the slot meditation would take, then a trial that reads your qi purity, the flaws in
 * your base, your Dao Heart and your luck. A failed trial spends the materials, loses the refining,
 * and leaves a day's injury before the dantian can be touched again. The grade itself never drops.
 * Both reach the very top, and the last step of each is the hardest of all.
 */

export type DantianTarget = 'foundation' | 'core';

export interface RefineStep {
  /** The grade id this step rises into. */
  to: string;
  /** The realm (REALMS index) it asks for. */
  realmReq: number;
  /** Seconds of refining before the trial. */
  refineSec: number;
  items: { itemId: string; qty: number }[];
  /** Spirit stones: `stonesBase` × 5^realmReq. */
  stonesBase: number;
  /** The trial's odds before purity, flaws, Dao Heart and luck. */
  baseChance: number;
  /** The best the odds can be, however well everything else stands. */
  cap: number;
}

const H = 3600;

/** From each Foundation grade (worst first in FOUNDATION_GRADES) to the next. */
export const FOUNDATION_STEPS: Record<string, RefineStep> = {
  cracked: { to: 'flawed', realmReq: 2, refineSec: 1 * H, items: [{ itemId: 'earth_marrow_root', qty: 20 }, { itemId: 'spirit_stone_shard', qty: 30 }], stonesBase: 300, baseChance: 0.6, cap: 0.85 },
  flawed: { to: 'standard', realmReq: 3, refineSec: 2 * H, items: [{ itemId: 'earth_marrow_root', qty: 40 }, { itemId: 'earth_marrow_crystal', qty: 30 }], stonesBase: 300, baseChance: 0.5, cap: 0.85 },
  standard: { to: 'perfect', realmReq: 5, refineSec: 6 * H, items: [{ itemId: 'earth_marrow_crystal', qty: 80 }, { itemId: 'spirit_shard', qty: 15 }], stonesBase: 300, baseChance: 0.35, cap: 0.75 },
  perfect: {
    to: 'heavenly',
    realmReq: 9,
    refineSec: 16 * H,
    items: [{ itemId: 'earth_marrow_crystal', qty: 200 }, { itemId: 'ascendant_marrow', qty: 30 }, { itemId: 'immortal_jade', qty: 20 }],
    stonesBase: 300,
    baseChance: 0.15,
    cap: 0.5,
  },
};

/** From each Golden Core grade (best first in CORE_GRADES) to the one above it. */
export const CORE_STEPS: Record<string, RefineStep> = {
  grade9: { to: 'grade8', realmReq: 3, refineSec: 1 * H, items: [{ itemId: 'golden_essence_ore', qty: 15 }, { itemId: 'beast_core_3', qty: 8 }], stonesBase: 300, baseChance: 0.6, cap: 0.85 },
  grade8: { to: 'grade7', realmReq: 3, refineSec: 1.5 * H, items: [{ itemId: 'golden_essence_ore', qty: 25 }, { itemId: 'beast_core_3', qty: 12 }], stonesBase: 300, baseChance: 0.55, cap: 0.85 },
  grade7: { to: 'grade6', realmReq: 4, refineSec: 2 * H, items: [{ itemId: 'golden_essence_ore', qty: 35 }, { itemId: 'beast_core_4', qty: 10 }], stonesBase: 300, baseChance: 0.5, cap: 0.85 },
  grade6: { to: 'grade5', realmReq: 4, refineSec: 3 * H, items: [{ itemId: 'golden_essence_ore', qty: 50 }, { itemId: 'beast_core_4', qty: 15 }], stonesBase: 300, baseChance: 0.45, cap: 0.8 },
  grade5: { to: 'grade4', realmReq: 5, refineSec: 4 * H, items: [{ itemId: 'golden_essence_ore', qty: 70 }, { itemId: 'spirit_shard', qty: 15 }], stonesBase: 300, baseChance: 0.4, cap: 0.8 },
  grade4: { to: 'grade3', realmReq: 6, refineSec: 6 * H, items: [{ itemId: 'golden_essence_ore', qty: 100 }, { itemId: 'spirit_shard', qty: 30 }], stonesBase: 300, baseChance: 0.35, cap: 0.75 },
  grade3: { to: 'grade2', realmReq: 7, refineSec: 8 * H, items: [{ itemId: 'golden_essence_ore', qty: 140 }, { itemId: 'ascendant_marrow', qty: 20 }], stonesBase: 300, baseChance: 0.3, cap: 0.7 },
  grade2: { to: 'grade1', realmReq: 9, refineSec: 12 * H, items: [{ itemId: 'golden_essence_ore', qty: 200 }, { itemId: 'immortal_jade', qty: 15 }], stonesBase: 300, baseChance: 0.22, cap: 0.65 },
  grade1: {
    to: 'flawless',
    realmReq: 11,
    refineSec: 24 * H,
    items: [{ itemId: 'golden_essence_ore', qty: 300 }, { itemId: 'void_iron', qty: 30 }, { itemId: 'immortal_jade', qty: 30 }],
    stonesBase: 300,
    baseChance: 0.12,
    cap: 0.45,
  },
};

/** A failed trial: a day before the dantian can be touched again, and a day hurt. */
export const REFINE_RETRY_MS = 24 * 3_600_000;
export const REFINE_INJURY_SEC = 24 * 3600;
export const REFINE_INJURY_CULTIVATION_PCT = -20;

/** How each of the four things the trial reads moves the odds. */
export const REFINE_ODDS = {
  /** Per point of qi purity above (or below) 80. */
  purity: 0.004,
  /** Per flaw in the base. */
  flaw: -0.05,
  /** Per point of Dao Heart above (or below) 50. */
  heart: 0.003,
  /** Per point of luck above (or below) 50. */
  luck: 0.002,
} as const;
