import { an } from '../numText';
import { spendStones } from '../state';
import { grantTreasure } from './treasures';
import { FOUNDER_TREASURES } from '../../data/treasures';
import { SECT_BY_ID, SECT_INHERITANCE_CONTRIBUTION, SECT_INHERITANCE_RANK, SECT_RANKS } from '../../data/sects';
import { REALMS, realmTitle } from '../../data/realms';
import { potentialOf, stageMastery, stageRealm, stageStrength, STAGE_NAMES, SUPREME_BY_ID, supremePassive, type SupremeArtDef } from '../../data/supremeArts';
import type { GameContext, GameState } from '../state';
import type { ModifierSource } from '../modifiers';
import { playerStats } from '../stats';
import { highestDaoLevel } from './dao';
import { haveForCost, payCost } from './inventory';
import { simulateFight } from './quickFight';
import { playerDuelStats, type DuelStats } from './rivals';
import { wallClock } from '../clock';

// Supreme Inheritance Arts and the Nine Sages (data/supremeArts.ts): their trials, their slot, their
// stages, and what they do in a fight. The combat engine calls the hooks at the bottom.

/** A failed guardian fight must wait this long before the next try (real ms). */
export const TRIAL_RETRY_MS = 60 * 60 * 1000;
const GUARDIAN_SEC = 300;

/** The art you hold in the slot, with its stage, or null. */
export function beltedSupreme(state: GameState): { def: SupremeArtDef; stage: number } | null {
  const id = state.supreme.belted;
  const own = id ? state.supreme.owned[id] : null;
  const def = id ? SUPREME_BY_ID[id] : undefined;
  return def && own ? { def, stage: own.stage } : null;
}

export function stageName(stage: number): string {
  return STAGE_NAMES[Math.max(0, stage - 1)] ?? '';
}

// ── The trial ───────────────────────────────────────────────────────

/**
 * The guardian of an inheritance: a projection of its last master, which takes the shape of whoever
 * comes to it. It is you as you would be on first reaching the art's realm, a little stronger, and
 * a little longer-lived for an art of great potential. So at the art's own realm it is a real fight
 * that grows easier as you climb its stages, and a realm later it is yours to lose; and it is the
 * same fight whatever your gear, your path or your luck with crits.
 */
export function trialGuardian(def: SupremeArtDef, me: DuelStats, realm: number, stage: number): DuelStats {
  const from = REALMS[Math.max(0, Math.min(REALMS.length - 1, realm))].stats;
  const to = REALMS[def.realm].stats;
  // A stage within a realm is worth about this much of your strength.
  const fresh = GUARDIAN_SCALE / (1 + stage * 0.06);
  const k = (key: 'hp' | 'attack' | 'defense' | 'accuracy' | 'evasion') => (to[key] / from[key]) * fresh;
  return {
    ...me,
    realm: def.realm,
    maxHp: me.maxHp * k('hp') * (1 + potentialOf(def).power * 0.2),
    attack: me.attack * k('attack'),
    accuracy: me.accuracy * (to.accuracy / from.accuracy),
    evasion: me.evasion * (to.evasion / from.evasion),
    defense: { physical: me.defense.physical * k('defense'), qi: me.defense.qi * k('defense'), soul: me.defense.soul * k('defense') },
  };
}

/** How much stronger than you on first reaching its realm a guardian stands. */
export const GUARDIAN_SCALE = 1.05;

/** What the question asks: a Dao Heart this firm, or a Dao understood this deeply. */
export function trialQuestion(def: SupremeArtDef): { heart: number; daoLevel: number } {
  const p = potentialOf(def).power;
  return { heart: Math.min(95, Math.round(55 + p * 30)), daoLevel: Math.min(9, 3 + Math.round(p * 5)) };
}

/** The price of comprehending it: stones, and the cores of its realm. */
export function trialPrice(def: SupremeArtDef): { stones: number; items: { itemId: string; qty: number }[]; contribution?: number } {
  const core = def.realm >= 16 ? 'beast_core_8' : def.realm >= 14 ? 'beast_core_7' : def.realm >= 12 ? 'beast_core_6' : def.realm >= 8 ? 'beast_core_5' : 'beast_core_4';
  return {
    stones: Math.round(400 * Math.pow(4, def.realm)),
    items: [{ itemId: core, qty: 6 + Math.round(potentialOf(def).power * 6) }],
    // A sect's founding inheritance is also paid for in service to it.
    ...(def.sect ? { contribution: SECT_INHERITANCE_CONTRIBUTION } : {}),
  };
}

/** Which step of the trial you are on (0 to 2), or 3 once the art is yours. */
export function trialStep(state: GameState, id: string): number {
  if (state.supreme.owned[id]) return 3;
  return state.supreme.trials[id]?.step ?? 0;
}

/** Why the current step cannot be attempted now, or null. */
/**
 * Whether a sect's founding inheritance is open to you through its submission to your own sect
 * (systems/ownSect.ts, takeTerms): as to its own supreme elders, and no contribution asked.
 */
export function bySubmission(state: GameState, def: SupremeArtDef): boolean {
  return !!def.sect && state.sect.id !== def.sect && state.ownSect.founded && (state.ownSect.submitted ?? []).includes(def.sect);
}

export function trialBlocker(g: GameContext, id: string, now = wallClock()): string | null {
  const s = g.state;
  const def = SUPREME_BY_ID[id];
  if (!def) return 'No such inheritance.';
  if (s.supreme.owned[id]) return 'It is already yours.';
  if (s.player.realm < def.realm) return `Its inheritance does not open to anyone below ${realmTitle(def.realm)}.`;
  if (def.sect && !bySubmission(s, def)) {
    const sect = SECT_BY_ID[def.sect];
    if (s.sect.id !== def.sect) return `Only the ${sect?.name ?? 'sect'}’s own may seek it, or a sect it has submitted to.`;
    if (s.sect.rank < SECT_INHERITANCE_RANK) return `The ${sect?.name ?? 'sect'} opens it to its ${SECT_RANKS[SECT_INHERITANCE_RANK].name.toLowerCase()}s and above.`;
  }
  if (s.combat && (s.action?.type === 'combat' || s.action?.type === 'dungeon' || s.action?.type === 'invasion')) return 'Leave the fight first.';
  const step = trialStep(s, id);
  const t = s.supreme.trials[id];
  if (step === 0 && t && now - t.lastFailAt < TRIAL_RETRY_MS) return 'The guardian’s projection is still gathering itself. Come back within the hour.';
  if (step === 1) {
    const q = trialQuestion(def);
    if (s.player.daoHeart < q.heart && highestDaoLevel(s) < q.daoLevel) return `It asks for a Dao Heart of ${q.heart}, or a Dao understood to level ${q.daoLevel}.`;
  }
  if (step === 2) {
    const price = trialPrice(def);
    if (s.spiritStones < price.stones) return `It asks for ${price.stones.toLocaleString('en')} spirit stones.`;
    for (const it of price.items) if (haveForCost(s, it.itemId) < it.qty) return `It asks for ${it.qty} of a beast core you do not have enough of.`;
    if (price.contribution && !bySubmission(s, def) && s.sect.contribution < price.contribution) return `It asks for ${price.contribution.toLocaleString('en')} contribution.`;
  }
  return null;
}

/** Your odds against the guardian, from full vitality. */
export function guardianOdds(g: GameContext, id: string): number {
  const def = SUPREME_BY_ID[id];
  if (!def) return 0;
  const me = playerDuelStats(g);
  const hp = playerStats(g.state, g.mods()).maxHp;
  const guardian = trialGuardian(def, me, g.state.player.realm, g.state.player.stage);
  // A private stream, so looking at the odds never changes the next real roll.
  const rng = { seed: 0x5a9e };
  let wins = 0;
  for (let i = 0; i < 40; i++) if (beatGuardian(simulateFight(rng, me, hp, guardian, guardian.maxHp, GUARDIAN_SEC), hp, guardian.maxHp)) wins++;
  return wins / 40;
}

/** A guardian fight is won outright, or, when time runs out, by whoever has more of themselves left. */
function beatGuardian(r: { won: boolean; died: boolean; playerHp: number; enemyHp: number }, myHp: number, guardianHp: number): boolean {
  return r.won || (!r.died && r.playerHp / myHp > r.enemyHp / guardianHp);
}

export interface TrialResult {
  ok: boolean;
  text: string;
}

/** Attempt the current step of an inheritance trial. */
export function attemptTrial(g: GameContext, id: string, now = wallClock()): TrialResult {
  const s = g.state;
  const def = SUPREME_BY_ID[id];
  const blocked = trialBlocker(g, id, now);
  if (!def || blocked) return { ok: false, text: blocked ?? 'No such inheritance.' };
  const t = (s.supreme.trials[id] ??= { step: 0, lastFailAt: 0 });
  if (t.step === 0) {
    const stats = playerStats(s, g.mods());
    const me = playerDuelStats(g);
    const guardian = trialGuardian(def, me, s.player.realm, s.player.stage);
    const r = simulateFight(s.rng, me, stats.maxHp, guardian, guardian.maxHp, GUARDIAN_SEC);
    if (!beatGuardian(r, stats.maxHp, guardian.maxHp)) {
      t.lastFailAt = now;
      s.player.hp = Math.max(1, Math.min(s.player.hp, stats.maxHp * 0.3));
      g.log(`The guardian of ${def.name} turns you away.`, 'warning');
      return { ok: false, text: 'The guardian is stronger than you are, for now. It lets you go, bruised, and will face you again within the hour.' };
    }
    t.step = 1;
    g.log(`You pass the guardian of ${def.name}.`, 'success');
    return { ok: true, text: 'The guardian steps aside. Beyond it, the inheritance asks you a question.' };
  }
  if (t.step === 1) {
    t.step = 2;
    g.log(`You answer the question of ${def.name}.`, 'success');
    return { ok: true, text: 'Your answer is accepted. One step remains: the price of carrying it.' };
  }
  const price = trialPrice(def);
  spendStones(s, price.stones, 'Supreme arts');
  for (const it of price.items) payCost(s, it.itemId, it.qty);
  if (price.contribution && !bySubmission(s, def)) s.sect.contribution -= price.contribution;
  delete s.supreme.trials[id];
  s.supreme.owned[id] = { stage: 1, mastery: 0 };
  if (!s.supreme.belted) s.supreme.belted = id;
  g.log(`✨ You inherit ${def.name}. It is ${stageName(1)} in you yet.`, 'realm');
  // And the founder's treasure with it, whole and already yours.
  const relic = def.sect ? FOUNDER_TREASURES.find((t) => t.founderOf === def.sect) : undefined;
  if (relic && !s.treasures.owned.some((t) => t.defId === relic.id)) {
    const inst = grantTreasure(g, relic.id, now);
    if (inst) {
      inst.subdued = true;
      g.log(`${relic.icon} The founder’s treasure comes with it: ${relic.name}.`, 'realm');
    }
  }
  g.invalidate();
  return { ok: true, text: `${def.name} is yours, ${stageName(1)} for now. It grows as you fight with it, and with your realm.` };
}

/** Put an art you hold in the slot, or empty it. */
export function beltSupremeArt(g: GameContext, id: string | null): void {
  if (id && !g.state.supreme.owned[id]) return;
  g.state.supreme.belted = id;
  g.invalidate();
}

// ── Stages ──────────────────────────────────────────────────────────

/** What the next stage asks for, or null at the last. */
export function nextStageNeeds(state: GameState, id: string): { stage: number; mastery: number; realm: number } | null {
  const def = SUPREME_BY_ID[id];
  const own = state.supreme.owned[id];
  if (!def || !own || own.stage >= potentialOf(def).stages) return null;
  const stage = own.stage + 1;
  return { stage, mastery: stageMastery(stage), realm: stageRealm(def, stage) };
}

/** A foe falls with the art belted: mastery grows, and a stage opens when it and the realm allow. */
export function gainSupremeMastery(g: GameContext, boss: boolean): void {
  const s = g.state;
  const b = beltedSupreme(s);
  if (!b) return;
  const own = s.supreme.owned[b.def.id];
  own.mastery += boss ? 10 : 1;
  let next = nextStageNeeds(s, b.def.id);
  while (next && own.mastery >= next.mastery && s.player.realm >= next.realm) {
    own.stage = next.stage;
    g.log(`✨ ${b.def.name} reaches ${stageName(own.stage)}.`, 'realm');
    g.invalidate();
    next = nextStageNeeds(s, b.def.id);
  }
}

/** The belted art's bonus, for the modifier sources. */
export function supremeModifierSources(state: GameState): ModifierSource[] {
  const b = beltedSupreme(state);
  if (!b) return [];
  return [{ source: `${b.def.name} (${stageName(b.stage)})`, modifiers: supremePassive(b.def, b.stage) }];
}

// ── In a fight (called by systems/combat.ts) ────────────────────────

/** Copies of you that echo a swing: how many, and what each strikes for. */
export function incarnationEcho(state: GameState): { copies: number; share: number } | null {
  const b = beltedSupreme(state);
  if (!b || b.def.shape !== 'incarnation' || !b.def.copies || !b.def.copyShare) return null;
  const { stages } = potentialOf(b.def);
  return { copies: Math.max(1, Math.ceil((b.stage / stages) * b.def.copies)), share: Math.round(b.def.copyShare * (0.5 + (0.5 * b.stage) / stages) * 100) / 100 };
}

/** The chance a technique comes a second time. */
export function armsChance(state: GameState): number {
  const b = beltedSupreme(state);
  return b && b.def.shape === 'arms' ? Math.round((0.08 + 0.35 * stageStrength(b.def, b.stage)) * 100) / 100 : 0;
}

/** The vast form: how often, how long, and how strong. */
export function dharmaForm(state: GameState): { everySec: number; sec: number; attackPct: number; maxHpPct: number; name: string } | null {
  const b = beltedSupreme(state);
  if (!b || b.def.shape !== 'dharma') return null;
  const k = stageStrength(b.def, b.stage);
  return { everySec: 45, sec: Math.round(8 + 10 * k), attackPct: Math.round(20 + 70 * k), maxHpPct: Math.round(10 + 30 * k), name: b.def.name };
}

/** The seal laid on a foe as it appears. */
export function supremeSeal(state: GameState): { suppressPct: number; shredPct: number; sec: number } | null {
  const b = beltedSupreme(state);
  if (!b || b.def.shape !== 'seal') return null;
  const k = stageStrength(b.def, b.stage);
  return { suppressPct: Math.round(15 + 40 * k), shredPct: Math.round(10 + 40 * k), sec: Math.round(10 + 10 * k) };
}

/** A fatal blow turned aside: how much of you comes back, and how long before it can again. */
export function supremeRebirth(state: GameState): { healPct: number; cooldownSec: number } | null {
  const b = beltedSupreme(state);
  if (!b || b.def.shape !== 'rebirth') return null;
  const k = stageStrength(b.def, b.stage);
  return { healPct: Math.round(20 + 60 * k), cooldownSec: Math.round(180 - 70 * k) };
}

/** A line on what the art does in a fight at its stage, for the page. */
export function supremeEffectLine(state: GameState, def: SupremeArtDef, stage: number): string {
  // Read as if belted at this stage, without changing anything.
  const probe = { ...state, supreme: { ...state.supreme, belted: def.id, owned: { ...state.supreme.owned, [def.id]: { stage, mastery: 0 } } } } as GameState;
  switch (def.shape) {
    case 'incarnation': {
      const e = incarnationEcho(probe)!;
      return `${e.copies} ${e.copies === 1 ? 'copy of you strikes' : 'copies of you strike'} beside every blow, each for ${Math.round(e.share * 100)}% of it.`;
    }
    case 'arms':
      return `Every technique has ${an(`${Math.round(armsChance(probe) * 100)}%`)} chance to come twice.`;
    case 'dharma': {
      const d = dharmaForm(probe)!;
      return `Every ${d.everySec}s in a fight, a vast form for ${d.sec}s: +${d.attackPct}% attack and +${d.maxHpPct}% vitality.`;
    }
    case 'seal': {
      const d = supremeSeal(probe)!;
      return `Each foe is sealed as it appears: ${d.suppressPct}% weaker and ${d.shredPct}% easier to wound for ${d.sec}s.`;
    }
    case 'rebirth': {
      const d = supremeRebirth(probe)!;
      return `A blow that would kill you is turned aside and ${d.healPct}% of you rebuilt, once every ${d.cooldownSec}s.`;
    }
    case 'passive':
      return 'Nothing more in a fight; what it gives, it gives always.';
  }
}
