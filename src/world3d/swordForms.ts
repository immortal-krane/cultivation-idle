import type { FxEvent } from './moves';

/**
 * The forms of the sword arts in the walk (docs/3D-WORLD-PLAN.md, release 1, "The jian first, four
 * arts with a form"). Each art still does exactly what it does today (data/combat.ts); this is only
 * how it looks: which of the figure's clips it plays and how, whether you lunge, and what it leaves
 * in the air. Every other art keeps the one Cast clip and the column of light.
 *
 * - Cloud-Piercing Thrust: one long lunge, blade level, a straight white streak ahead.
 * - Sword Qi Crescent: a wide sweeping cut that throws a crescent of light at the target.
 * - Flowing Water Sword: not a strike, so not a cut: a circling flourish, then for its eight seconds
 *   every cut trails water.
 * - Plum Blossom Sword: five quick points, a burst of petals where each lands.
 */

export type FormId = 'thrust' | 'crescent' | 'flowing' | 'plum';

/** The arts with a form, by technique id. */
export const FORM_OF: Record<string, FormId> = {
  cloudPiercingThrust: 'thrust',
  swordQiCrescent: 'crescent',
  flowingWaterSword: 'flowing',
  art_plum_blossom: 'plum',
};

export interface FormLook {
  /** The figure's clip (playerModel.ts, Clips): the cut, the heavy sweep, the second cut. */
  clip: 'strike' | 'heavy' | 'slash2';
  /** How many times the clip plays in the move's time: five points are five strikes. */
  repeat: number;
  /** A lunge: how far forward, in metres, over the move's first part. 0 for none. */
  lunge: number;
}

export const FORM_LOOK: Record<FormId, FormLook> = {
  thrust: { clip: 'strike', repeat: 1, lunge: 1.6 },
  crescent: { clip: 'heavy', repeat: 1, lunge: 0 },
  flowing: { clip: 'slash2', repeat: 1, lunge: 0 },
  plum: { clip: 'strike', repeat: 5, lunge: 0 },
};

/** How long Flowing Water Sword's trail lasts on your cuts: its buff's eight seconds (data/combat.ts). */
export const FLOWING_SEC = 8;

/** The colours the forms leave: a white streak, petals, and water. */
export const FORM_COLOUR = { streak: '#f4f6ff', petal: '#f4a6bd', water: '#7cc7e8' } as const;

/** An effect a form leaves, `after` seconds into the move: where (`at` the target, or at you) and what. */
export interface FormFx {
  kind: FxEvent['kind'];
  after: number;
  at: 'self' | 'target';
  colour: string | null;
}

/**
 * What a form leaves in the air. A colour of null is the art's own (its element's); the streak,
 * the petals and the water keep theirs.
 */
export function formFx(form: FormId, hasTarget: boolean): FormFx[] {
  switch (form) {
    case 'thrust':
      return [{ kind: 'streak', after: 0.12, at: 'self', colour: FORM_COLOUR.streak }];
    case 'crescent':
      return [{ kind: 'crescent', after: 0.25, at: 'self', colour: null }];
    case 'flowing':
      return [{ kind: 'ripple', after: 0, at: 'self', colour: FORM_COLOUR.water }];
    case 'plum':
      // Five points, a burst of petals as each lands: on the foe, or in the air ahead.
      return Array.from({ length: 5 }, (_, i) => ({ kind: 'petal' as const, after: 0.08 + i * 0.15, at: hasTarget ? ('target' as const) : ('self' as const), colour: FORM_COLOUR.petal }));
  }
}
