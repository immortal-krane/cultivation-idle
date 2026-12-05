import type { Modifier } from './types';

/**
 * Routes (roadmap stage 64, docs/STAGE-64-ROUTES-AND-MANUALS-PLAN.md): one for each road. A route is
 * found once, through three clues, and kept in Legacy. In a life where its road has come far enough
 * you may commit to it, which holds that road's next breakthrough until its three trials are done or
 * you suspend it. Finishing it gives a reward for the rest of the life, a signature art that fires by
 * itself on any path, and once ever, a benefit in every life after (engine/systems/routes.ts).
 */

export type RouteRoad = 'qi' | 'body' | 'soul';
export type RouteId = 'nineTurnCore' | 'unbrokenFrame' | 'dreamingLantern';

/** A clue is a thing done after the road has come far enough: counted from a stat (state.stats). */
export interface RouteClue {
  stat: string;
  text: string;
}

export interface RouteDef {
  id: RouteId;
  road: RouteRoad;
  name: string;
  fantasy: string;
  /** Where the road must have come before its clues count, or it can be committed to. */
  opens: string;
  clues: [RouteClue, RouteClue, RouteClue];
  trials: [string, string, string];
  /** What a failed attempt costs, said before commitment. */
  failure: string;
  /** For the rest of the life it is finished in. */
  lifeReward: string;
  lifeMods: Modifier[];
  /** In every later life, once it has been finished in any. */
  rebirth: string;
  rebirthMods: Modifier[];
  art: { name: string; text: string };
  /** The manuals that ease its trials (never needed): any one held is enough, or 'guard' for any guard body method. */
  eases: string[] | 'guard';
}

// ── The Nine-Turn Core ───────────────────────────────────────────────
/** A recasting spends this share of the qi the current stage asks for, from the qi cultivated in it. */
export const RECAST_QI_SHARE = 0.25;
/** Its chance: this, plus Qi purity / RECAST_PURITY_DIV, at most RECAST_MAX. */
export const RECAST_BASE = 0.45;
export const RECAST_PURITY_DIV = 200;
export const RECAST_MAX = 0.95;
/** The Deep Well Scripture held: a steadier recasting. */
export const RECAST_EASED = 0.1;
/** Recastings to a trial, and trials. Each recasting cast raises your purity cap by 1. */
export const RECASTS_PER_TRIAL = 3;
export const ROUTE_TRIALS = 3;

// ── The Unbroken Frame ───────────────────────────────────────────────
/** Blows each trial's road boss lands, unanswered and unhealed. */
export const FRAME_BLOWS = [6, 9, 12] as const;
/**
 * What each blow takes, as a share of your vitality: each lands between half and half again of it, at
 * random. Twelve at 8% is 96% on average, so the last stand fails about a third of the time unaided.
 */
export const FRAME_BLOW_SHARE = [0.12, 0.095, 0.08] as const;
export const FRAME_BLOW_SPREAD = 0.5;
/** A guard body method held: each blow lands this much softer in the trials. */
export const FRAME_EASED = 0.12;
/** A failed stand injures the Body Road for this long (real seconds), and the next stand waits for it. */
export const FRAME_FAIL_INJURY_SEC = 6 * 3600;
/** The signature art: the strike after the Frame holds is ×(1 + this × the vitality you are missing). */
export const FRAME_COUNTER_PER_MISSING = 2;

// ── The Lantern in the Dreaming Sea ─────────────────────────────────
export type DemonTrick = 'copies' | 'hides' | 'splits';
export type LanternAnswer = 'still' | 'raise' | 'shadow';
/** The answer each trick yields to. */
export const ANSWER_FOR: Record<DemonTrick, LanternAnswer> = { copies: 'still', hides: 'raise', splits: 'shadow' };
export const DEMON_TELL: Record<DemonTrick, string> = {
  copies: 'At the door of the room, your own last art comes back at you, a breath late and a little crooked.',
  hides: 'The room is quiet. The lantern flame leans toward one corner, then another, though there is no wind.',
  splits: 'Two shapes stand in the room, the same shape twice. Only one of them throws a shadow.',
};
export const ANSWERS: { id: LanternAnswer; label: string; text: string }[] = [
  { id: 'still', label: 'Hold still', text: 'Use no art at all, so there is nothing to copy, and wait for it to come to you.' },
  { id: 'raise', label: 'Raise the lantern', text: 'Lift the light high, so the whole room shows, corners and all.' },
  { id: 'shadow', label: 'Strike at the shadow', text: 'Ignore the shapes and strike where the shadow falls.' },
];
/** The right answer: this, plus Clarity / LANTERN_CLARITY_DIV, at most LANTERN_MAX. A wrong one: LANTERN_WRONG. */
export const LANTERN_RIGHT = 0.7;
export const LANTERN_CLARITY_DIV = 400;
export const LANTERN_MAX = 0.95;
export const LANTERN_WRONG = 0.15;
/** Pressing Mountain Gaze held: steadier in the dark. */
export const LANTERN_EASED = 0.1;
/** A descent asks for this much Clarity, and a failed one costs this much. */
export const LANTERN_CLARITY_NEED = 50;
export const LANTERN_FAIL_CLARITY = 50;
/** The signature art: the first plain strike at a marked foe each fight. */
export const LANTERN_VERDICT_MULT = 1.6;

export const ROUTES: RouteDef[] = [
  {
    id: 'nineTurnCore',
    road: 'qi',
    name: 'The Nine-Turn Core',
    fantasy: 'You melt your core and recast it nine times, each time purer.',
    opens: 'Nascent Soul',
    clues: [
      { stat: 'opportunitiesResolved', text: 'Follow an opportunity to its end: someone in the world has heard of a core recast nine times.' },
      { stat: 'secretRealmClears', text: 'Clear a secret realm: the legacy of one who tried it lies in one.' },
      { stat: 'dungeonClears', text: 'Clear a dungeon: its guardian keeps the last page.' },
    ],
    trials: ['The First Three Turns', 'The Middle Three Turns', 'The Last Three Turns'],
    failure: 'Each recasting spends a quarter of the qi your current stage asks for, out of what you have cultivated in it, whether it holds or not; a stage it takes below full fills and steadies again. One that fails also loses the turns of the trial under way; the trials already passed are kept.',
    lifeReward: 'Qi purity cap +1 for each turn cast (+9 in all), and turbulence settles 20% faster.',
    lifeMods: [{ key: 'turbulenceDecayPct', value: 20 }],
    rebirth: 'Every later life starts with the first turn already cast: purity cap +1.',
    rebirthMods: [{ key: 'purityCapFlat', value: 1 }],
    art: { name: 'Ninth Revolution', text: 'Your first plain strike at each foe lands ×(1 + Qi purity ÷ 200).' },
    eases: ['deepWellScripture', 'heavenSplittingBreath'],
  },
  {
    id: 'unbrokenFrame',
    road: 'body',
    name: 'The Unbroken Frame',
    fantasy: 'You let the world break you, and build back stronger from each break.',
    opens: 'Golden Body',
    clues: [
      { stat: 'opportunitiesResolved', text: 'Follow an opportunity to its end: an old wrestler speaks of a body that would not fall.' },
      { stat: 'temperingTrials', text: 'Pass a Body Road trial: the body learns what it can take.' },
      { stat: 'dungeonClears', text: 'Clear a dungeon: its guardian is said to have stood a hundred blows.' },
    ],
    trials: ['Six Blows', 'Nine Blows', 'Twelve Blows'],
    failure: 'A stand that fails injures the Body Road for 6 hours, as a failed Body Road trial does: tempering is slower and vitality lower until it heals, and the next stand waits for it. The stands already passed are kept.',
    lifeReward: 'Max vitality +10%, and the Frame: once a fight, the first blow that would end you leaves you at 1 vitality instead.',
    lifeMods: [{ key: 'maxHpPct', value: 10 }],
    rebirth: 'Every later life the bones remember: body tempering 15% faster.',
    rebirthMods: [{ key: 'temperingPct', value: 15 }],
    art: { name: 'Frame That Does Not Fall', text: 'The strike after the Frame holds lands ×(1 + 2 × the share of vitality you are missing).' },
    eases: 'guard',
  },
  {
    id: 'dreamingLantern',
    road: 'soul',
    name: 'The Lantern in the Dreaming Sea',
    fantasy: 'You carry a lantern down into your own sea of consciousness and light each dark room.',
    opens: 'Soul Lamp',
    clues: [
      { stat: 'opportunitiesResolved', text: 'Follow an opportunity to its end: a blind monk asks whether you have ever looked down.' },
      { stat: 'secretRealmClears', text: 'Clear a secret realm: a lamp burns in one with no oil in it.' },
      { stat: 'dungeonClears', text: 'Clear a dungeon: its guardian dreams, and something in the dream knows your name.' },
    ],
    trials: ['The First Room', 'The Second Room', 'The Third Room'],
    failure: `A descent that fails costs ${LANTERN_FAIL_CLARITY} Clarity, and you go down again once it is back to ${LANTERN_CLARITY_NEED}. The rooms already lit stay lit.`,
    lifeReward: 'Heart demon resistance +15, and soul defence +10%.',
    lifeMods: [
      { key: 'heartDemonResist', value: 15 },
      { key: 'soulDefensePct', value: 10 },
    ],
    rebirth: 'Every later life starts with the first room lit: the soul grows 10% faster.',
    rebirthMods: [{ key: 'soulPacePct', value: 10 }],
    art: { name: 'Lantern-Light Verdict', text: `Your first plain strike at a foe carrying an element mark lands ×${LANTERN_VERDICT_MULT}, once a fight.` },
    eases: ['sm_pressingMountainGaze', 'sm_heavenPressingWill'],
  },
];

export const ROUTE_BY_ID: Record<RouteId, RouteDef> = Object.fromEntries(ROUTES.map((r) => [r.id, r])) as Record<RouteId, RouteDef>;
