import { raceOf } from '../../data/races';
import { DAY_REAL_SEC } from '../../data/time';
import { JEALOUS_COOLDOWN_DAYS } from '../../data/natures';
import { abilityValue } from './daoAbilities';
import { geniusEdge } from '../../data/cast';
import { PATHS } from '../../data/combat';
import {
  BOND_PER_GIFT_POINT,
  BOND_PER_HOUR_DUAL,
  BOND_PER_KILL,
  BOND_PER_LEVEL_SQ,
  BOND_PER_TIME,
  BOND_PER_TRIBULATION,
  BREAKUP_DAO_HEART,
  COMPANION_BY_ID,
  COMPANIONS,
  GIFT_DISLIKE_PENALTY,
  GIFT_MAX_POINTS,
  HEART_LINKED_LEVEL,
  BOND_SHIELD_LEVEL,
  ONE_BREATH_LEVEL,
  ONE_ROAD_LEVEL,
  OWN_GIFT_LEVEL,
  ownGift,
  SHARED_CRAFT_LEVEL,
  WATCHES_BACK_LEVEL,
  MAX_BOND_LEVEL,
  RIVAL_BREAKUP_RELATION,
  RIVAL_COURT_RELATION,
  RIVAL_VOW_RELATION,
  SOUL_RESONANCE_LEVEL,
  VOW_AFFINITY,
  VOW_COST_BASE,
  VOW_KARMA_CLASH,
  type CompanionDef,
  MAX_GIFT_QTY,
  DUAL_BASE_PCT,
  DUAL_PER_LEVEL_PCT,
  ETERNAL_VOW_LEVEL,
  ETERNAL_VOW_MODS,
  ONE_ROAD_PCT,
} from '../../data/companions';
import { ITEMS } from '../../data/items';
import { pronouns } from '../../data/pronouns';
import { MANUALS } from '../../data/manuals';
import { REALMS, realmTitle } from '../../data/realms';
import { FEATS_COUNTED } from '../../data/deeds';
import { partnerHeld } from './curse';
import { masked } from './maskFace';
import { npcTraining, RIVAL_BY_ID } from '../../data/rivals';
import { GENERATES, OVERCOMES } from '../../data/roots';
import type { BaseElement, BonusLayer, Modifier } from '../../data/types';
import { addStat, type GameContext, type GameState, spendStones } from '../state';
import { feedDaos, giveInsight } from './dao';
import { itemCount, removeItem } from './inventory';
import { natalKeptLine, natalSpares } from './natal';
import { effectiveLuck, luckyRoll } from './luck';
import { changeRelation, cultivationAt, npcProgress, rivalGone, rivalProgress, rivalStats, statsAtProgress, type DuelStats } from './rivals';
import { localDateKey } from './time';
import { amount } from '../numText';
import { wallClock } from '../clock';

// Dao companions. See docs/SPEC.md ("Dao Companions").

export function companionDef(id: string | null | undefined): CompanionDef | undefined {
  return id ? COMPANION_BY_ID[id] : undefined;
}

export function isKnown(state: GameState, id: string): boolean {
  const def = COMPANION_BY_ID[id];
  return !!def && (def.kind === 'rival' || state.companions.met.includes(id));
}

export function affinity(state: GameState, id: string): number {
  return state.companions.affinity[id] ?? 0;
}

export function partnerDef(state: GameState): CompanionDef | undefined {
  return companionDef(state.companions.partner);
}

export function bondLevel(state: GameState): number {
  if (!state.companions.partner) return 0;
  return Math.min(MAX_BOND_LEVEL, Math.floor(Math.sqrt(state.companions.bond / BOND_PER_LEVEL_SQ)) + 1);
}

/** Bond needed to reach a level. */
export function bondForLevel(level: number): number {
  return BOND_PER_LEVEL_SQ * (level - 1) * (level - 1);
}

export function companionProgress(state: GameState, id: string): number {
  const def = COMPANION_BY_ID[id];
  // A rival is where the Martial Stage says they are (systems/rivals.ts): one person, one number.
  if (def.kind === 'rival' && RIVAL_BY_ID[id]) return rivalProgress(state, RIVAL_BY_ID[id]);
  return Math.min(REALMS.length - 0.001, npcProgress(state, id, def.talent, def.root, 0, state.companions.together?.[id] ?? 0) + (state.companions.lift?.[id] ?? 0));
}

/**
 * A breakthrough you saw your partner through (data/opportunities.ts, partnerBreakthrough): they come
 * out at the start of their next stage, or of the next realm from a peak, and keep it. Returns where.
 */
export function liftPartner(g: GameContext): string | null {
  const s = g.state;
  const id = s.companions.partner;
  if (!id || !COMPANION_BY_ID[id]) return null;
  const now = companionProgress(s, id);
  const realm = Math.floor(now);
  const stages = REALMS[realm].stageNames.length;
  const next = Math.min(REALMS.length - 0.001, realm + (Math.floor((now - realm) * stages) + 1) / stages + 1e-6);
  if (next <= now) return null;
  const before = s.companions.lift[id] ?? 0;
  s.companions.lift[id] = before + (next - now);
  // A rival partner is held under a ceiling (rivalProgress): a lift that moves nothing is not kept.
  if (companionProgress(s, id) <= now) {
    s.companions.lift[id] = before;
    return null;
  }
  return companionRealmLabel(s, id);
}

/** Whether the partner has anywhere left to go: at the ceiling, a breakthrough could not happen. */
export function partnerCanBreakThrough(state: GameState): boolean {
  const id = state.companions.partner;
  if (!id || !COMPANION_BY_ID[id]) return false;
  const copy = { ...state, companions: { ...state.companions, lift: { ...state.companions.lift } } } as GameState;
  return liftPartner({ state: copy } as unknown as GameContext) !== null;
}

export function companionCultivation(state: GameState, id: string) {
  return cultivationAt(companionProgress(state, id));
}

export function companionStats(state: GameState, id: string): DuelStats {
  const def = COMPANION_BY_ID[id];
  // The same numbers the Martial Stage shows for a rival (inirlan saw two sets for one person).
  if (def.kind === 'rival' && RIVAL_BY_ID[id]) return rivalStats(state, RIVAL_BY_ID[id]);
  const st = statsAtProgress(companionProgress(state, id) + geniusEdge(id), def.talent, def.element, PATHS[def.path].damageType, def.root);
  // What they have done with their own lives (data/deeds.ts): each feat a little more strength.
  const feats = 1 + FEAT_STRENGTH * Math.min(FEATS_COUNTED, state.cast?.feats?.[id] ?? 0);
  // And their years of training, as a rival's (data/rivals.ts, RIVAL_TRAINING): a companion past Void
  // Refinement was left far behind by any cultivator with Daos and past lives (El [FATE]).
  const k = npcTraining(st.realm);
  return { ...st, maxHp: st.maxHp * feats * k, attack: st.attack * feats * k, defense: { physical: st.defense.physical * k, qi: st.defense.qi * k, soul: st.defense.soul * k } };
}

/** How much stronger each feat of their own makes one of the cast. */
export const FEAT_STRENGTH = 0.015;

/**
 * Move a companion's affinity. With a rival, warmth also mends the rivalry, a third as much: the vow
 * asks for both, and once affinity was full, time together and opportunities with them did nothing
 * for the relationship, which only gifts and lost bouts moved (a player at 100 affinity and 34).
 * A gift passes `mend` false: it already moves the relationship by its own rule.
 */
export function changeAffinity(g: GameContext, id: string, delta: number, mend = true): void {
  const def = COMPANION_BY_ID[id];
  if (!def || !delta) return;
  const c = g.state.companions;
  // A fox spirit's charm (data/races.ts): warmth comes faster, coldness no faster.
  const by = delta > 0 ? delta * raceOf(g.state).charm : delta;
  c.affinity[id] = Math.max(0, Math.min(100, affinity(g.state, id) + by));
  if (mend && delta > 0 && def.kind === 'rival' && g.state.rivals[id]) changeRelation(g, id, Math.ceil(delta / 3));
}

export function gainBond(g: GameContext, amount: number): void {
  const s = g.state;
  if (!s.companions.partner || amount <= 0) return;
  const before = bondLevel(s);
  s.companions.bond += amount * (1 + abilityValue(s, 'emotion') / 100);
  const after = bondLevel(s);
  if (after > before) {
    g.log(`Your bond with ${partnerDef(s)!.name} deepens to level ${after}.`, 'success');
    g.invalidate();
  }
}

/** Whether you may court this candidate (gifts, time together, courtship events). */
export function courtCheck(state: GameState, id: string): { ok: boolean; reason?: string } {
  const def = COMPANION_BY_ID[id];
  if (!def) return { ok: false, reason: 'Unknown cultivator' };
  if (!isKnown(state, id)) return { ok: false, reason: 'You have not met' };
  if (state.companions.exes.includes(id)) return { ok: false, reason: `${def.name} will not forgive a broken vow` };
  if (rivalGone(state, id)) return { ok: false, reason: `${def.name} died by your hand` };
  if (def.kind === 'rival' && state.companions.partner !== id && (state.rivals[id]?.relation ?? 0) < RIVAL_COURT_RELATION) {
    return { ok: false, reason: `Your rivalry must warm to Friendly (${RIVAL_COURT_RELATION}+)` };
  }
  return { ok: true };
}

export type GiftTaste = 'loved' | 'liked' | 'neutral' | 'disliked';

export function giftTaste(def: CompanionDef, itemId: string): GiftTaste {
  const item = ITEMS[itemId];
  if (!item) return 'neutral';
  const base = item.baseId ?? itemId;
  if (def.loves.includes(base)) return 'loved';
  if (def.dislikes.includes(item.category)) return 'disliked';
  if (def.likes.includes(item.category)) return 'liked';
  return 'neutral';
}

/** Affinity a gift is worth (negative for a disliked gift). */
export function giftPoints(def: CompanionDef, itemId: string): number {
  const taste = giftTaste(def, itemId);
  if (taste === 'disliked') return -GIFT_DISLIKE_PENALTY;
  const mult = taste === 'loved' ? 3 : taste === 'liked' ? 2 : 1;
  const price = ITEMS[itemId]?.sellPrice ?? 0;
  return Math.min(GIFT_MAX_POINTS, Math.round(mult * (3 + 2 * Math.log10(1 + price))));
}

export function giftCheck(state: GameState, id: string, now: number): { ok: boolean; reason?: string } {
  const court = courtCheck(state, id);
  // A rival who is not yet Friendly still takes a peace offering: it mends the rivalry, not a courtship.
  if (!court.ok && !isPeaceOffering(state, id)) return court;
  if (state.companions.giftDate[id] === localDateKey(now)) return { ok: false, reason: 'Already gave a gift today' };
  return { ok: true };
}

/** A gift softens a rival: three a day (five if they love it), so a grudge takes weeks of them to undo. */
export const RIVAL_GIFT_RELATION = 3;
export const RIVAL_LOVED_GIFT_RELATION = 5;

/** A gift to a rival still too cold to court: it mends the rivalry and nothing else. */
export function isPeaceOffering(state: GameState, id: string): boolean {
  const def = COMPANION_BY_ID[id];
  if (def?.kind !== 'rival' || state.companions.exes.includes(id) || state.companions.partner === id) return false;
  return !courtCheck(state, id).ok;
}

/** Rivals the Companions page does not list (it shows only those you could court) take gifts on the stage. */
export function giftOnStage(state: GameState, id: string): boolean {
  const def = COMPANION_BY_ID[id];
  if (def?.kind !== 'rival' || state.companions.exes.includes(id) || state.companions.partner === id) return false;
  return isPeaceOffering(state, id) || def.gender === state.player.gender;
}

/**
 * How many of this you could give at once: what your ring holds, up to a gift's limit, and never the
 * copy a natal bond lives in (systems/natal.ts). The pickers list by it, and giveGift gives by it.
 */
export function giftableQty(state: GameState, itemId: string): number {
  return Math.min(natalSpares(state, itemId), MAX_GIFT_QTY);
}

export function giveGift(g: GameContext, id: string, itemId: string, now: number, qty = 1): number | null {
  const s = g.state;
  const def = COMPANION_BY_ID[id];
  if (!Number.isInteger(qty) || qty < 1) return null;
  if (!giftCheck(s, id, now).ok) return null;
  const amount = Math.min(qty, giftableQty(s, itemId));
  if (amount < 1) {
    // Held, and still nothing to give: the one copy is the bonded one.
    if (itemCount(s, itemId) > 0) g.log(natalKeptLine(itemId), 'warning');
    return null;
  }
  const peace = isPeaceOffering(s, id);
  removeItem(s, itemId, amount);
  // Giving ten of something is generous, not ten times as meaningful: the extra counts for less.
  const points = peace ? 0 : Math.round(giftPoints(def, itemId) * (1 + Math.log2(amount)));
  changeAffinity(g, id, points, false);
  s.companions.giftDate[id] = localDateKey(now);
  const taste = giftTaste(def, itemId);
  if (def.kind === 'rival' && taste !== 'disliked') {
    changeRelation(g, id, taste === 'loved' ? RIVAL_LOVED_GIFT_RELATION : RIVAL_GIFT_RELATION);
  }
  if (s.companions.partner === id && points > 0) gainBond(g, points * BOND_PER_GIFT_POINT);
  addStat(s, 'companionGifts');
  feedDaos(g, ['desire'], 10 * (1 + s.player.realm));
  const p = pronouns(def.gender);
  const reaction =
    taste === 'loved'
      ? `${def.name}’s eyes light up, it is exactly what ${p.they} wanted.`
      : taste === 'liked'
        ? `${def.name} accepts it with a warm smile.`
        : taste === 'disliked'
          ? `${def.name} accepts it politely, but you can tell it was a poor choice.`
          : `${def.name} thanks you.`;
  const label = amount > 1 ? `${amount}× ${ITEMS[itemId].name}` : ITEMS[itemId].name;
  if (peace) {
    const mended = taste === 'disliked' ? `${def.name} takes it as an insult.` : `${def.name} accepts it, and the rivalry cools a little.`;
    g.log(`You send ${def.name} ${label}. ${mended}`, taste === 'disliked' ? 'warning' : 'success');
    return points;
  }
  g.log(`You give ${def.name} ${label}. ${reaction} (${points > 0 ? '+' : ''}${points} affinity)`, points > 0 ? 'success' : 'warning');
  return points;
}

export function timeCheck(state: GameState, id: string, now: number): { ok: boolean; reason?: string } {
  const court = courtCheck(state, id);
  if (!court.ok) return court;
  if (state.companions.timeDate[id] === localDateKey(now)) return { ok: false, reason: 'You already spent time together today' };
  return { ok: true };
}

const TIME_SCENES = [
  'You walk the mountain paths together until the sun sets.',
  'You share a pot of spirit tea and argue happily about the Dao.',
  'You spar lightly, and laugh more than you fight.',
  'You sit together watching the clouds roll across the valley.',
  'You trade stories of the road, and some secrets too.',
];

export function spendTime(g: GameContext, id: string, now: number): number | null {
  const s = g.state;
  const def = COMPANION_BY_ID[id];
  if (!timeCheck(s, id, now).ok) return null;
  const gain = 4 + Math.round(4 * luckyRoll(s.rng, effectiveLuck(s, g.mods())));
  changeAffinity(g, id, gain);
  s.companions.timeDate[id] = localDateKey(now);
  giveInsight(g, 20 * (1 + s.player.realm));
  feedDaos(g, ['emotion'], 20 * (1 + s.player.realm));
  if (s.companions.partner === id) gainBond(g, BOND_PER_TIME);
  addStat(s, 'companionTime');
  g.log(`${TIME_SCENES[Math.floor(luckyRoll(s.rng, 50) * TIME_SCENES.length) % TIME_SCENES.length]} (+${gain} affinity with ${def.name})`, 'success');
  return gain;
}

export function vowCost(state: GameState): number {
  return VOW_COST_BASE * Math.pow(4, state.player.realm);
}

export function vowRequirements(state: GameState, id: string): { label: string; met: boolean }[] {
  const def = COMPANION_BY_ID[id];
  if (!def) return [{ label: 'Unknown cultivator', met: false }];
  const karma = state.player.karma;
  const reqs = [
    // A Dao partner is of the opposite gender. Friendship, gifts and time are open to anyone.
    {
      label: `${def.name} would take a partner of your gender`,
      met: !state.player.gender || def.gender !== state.player.gender,
    },
    { label: `Affinity ${VOW_AFFINITY}+`, met: affinity(state, id) >= VOW_AFFINITY },
    { label: 'No current Dao companion', met: !state.companions.partner },
    // JOLicorice: the vow is sworn with your own face (systems/maskFace.ts).
    { label: 'Your own face, not a mask', met: !masked(state) },
    { label: 'No broken vow between you', met: !state.companions.exes.includes(id) },
    { label: `💠 ${amount(vowCost(state))} spirit stones for the ceremony`, met: state.spiritStones >= vowCost(state) },
  ];
  if (def.alignment === 'righteous') reqs.push({ label: `Karma above −${VOW_KARMA_CLASH} (${def.name} walks the righteous path)`, met: karma > -VOW_KARMA_CLASH });
  if (def.alignment === 'demonic') reqs.push({ label: `Karma below ${VOW_KARMA_CLASH} (${def.name} walks the demonic path)`, met: karma < VOW_KARMA_CLASH });
  if (def.kind === 'rival') {
    const rel = state.rivals[id]?.relation ?? 0;
    const met = rel >= RIVAL_VOW_RELATION;
    reqs.push({
      label: met
        ? `Relationship ${RIVAL_VOW_RELATION}+`
        : `Relationship ${RIVAL_VOW_RELATION}+ (now ${rel}: gifts, time together and opportunities with ${def.name} mend it)`,
      met,
    });
  }
  return reqs;
}

export function proposeVow(g: GameContext, id: string): boolean {
  const s = g.state;
  const def = COMPANION_BY_ID[id];
  if (!def || !isKnown(s, id) || vowRequirements(s, id).some((r) => !r.met)) return false;
  spendStones(s, vowCost(s), 'Dao companion');
  s.companions.partner = id;
  s.companions.bond = 0;
  s.companions.vowAt = wallClock();
  s.companions.dualCultivation = true;
  if (def.kind === 'rival') s.rivals[id].relation = 100;
  addStat(s, 'daoVows');
  g.log(`Before heaven and earth, you and ${def.name} swear the Dao vow. From this day your paths are one.`, 'realm');
  g.invalidate();
  return true;
}

export function dissolveBond(g: GameContext, reason: string): void {
  const s = g.state;
  const def = partnerDef(s);
  if (!def) return;
  const c = s.companions;
  c.exes.push(def.id);
  c.partner = null;
  c.bond = 0;
  c.vowAt = null;
  c.affinity[def.id] = 0;
  s.player.daoHeart = Math.max(0, s.player.daoHeart - BREAKUP_DAO_HEART);
  if (def.kind === 'rival') changeRelation(g, def.id, RIVAL_BREAKUP_RELATION - (s.rivals[def.id]?.relation ?? 0));
  addStat(s, 'bondsBroken');
  g.log(`${reason} Your Dao vow with ${def.name} is broken. Something in your heart cracks.`, 'danger');
  g.invalidate();
}

/** Keep your distance from someone, or stop: their gladness at your deeds stops at Close while on. */
export function setDistance(g: GameContext, id: string, on: boolean): void {
  const c = g.state.companions;
  const list = (c.distant ?? []).filter((x) => x !== id);
  if (on) list.push(id);
  c.distant = list;
}

export function setDualCultivation(g: GameContext, on: boolean): void {
  g.state.companions.dualCultivation = on;
  g.invalidate();
}

export function isDualCultivating(state: GameState): boolean {
  // Away on the road together, there is no mat to share (systems/companionAsks.ts, outings).
  return !!state.companions.partner && state.companions.dualCultivation && state.action?.type === 'meditate' && !state.companions.outing;
}

/** +5 when either element generates the other, −5 when either overcomes the other. */
export function elementHarmony(state: GameState): number {
  const partner = partnerDef(state);
  const mine = MANUALS[state.player.manual]?.element ?? null;
  const theirs = partner?.element ?? null;
  if (!mine || !theirs) return 0;
  const gen = (a: BaseElement, b: BaseElement) => GENERATES[a] === b;
  const over = (a: BaseElement, b: BaseElement) => OVERCOMES[a] === b;
  if (gen(mine, theirs) || gen(theirs, mine) || mine === theirs) return 5;
  if (over(mine, theirs) || over(theirs, mine)) return -5;
  return 0;
}

/** Dual cultivation's share of cultivation at this bond level, before the elements' harmony. */
export function dualCultivationPct(level: number): number {
  return DUAL_BASE_PCT + DUAL_PER_LEVEL_PCT * level;
}

/**
 * What the bond gives. Every source is in the Bonds of the heart layer (data/companions.ts): its rates
 * multiply the pile; luck, chances, resistances and other flat things add as they always did.
 */
export function companionModifierSources(state: GameState): { source: string; modifiers: Modifier[]; layer: BonusLayer }[] {
  const partner = partnerDef(state);
  // Held away by a curse (systems/curse.ts, Severed Fate): nothing the bond gives holds.
  if (!partner || partnerHeld(state)) return [];
  const level = bondLevel(state);
  const out: { source: string; modifiers: Modifier[]; layer: BonusLayer }[] = [];
  const push = (source: string, modifiers: Modifier[]) => out.push({ source, modifiers, layer: 'bonds' });
  if (isDualCultivating(state)) {
    push(`Dual Cultivation with ${partner.name}`, [
      { key: 'cultivationPct', value: dualCultivationPct(level) + elementHarmony(state) },
      { key: 'stabilityPct', value: 5 + level },
      { key: 'turbulenceDecayPct', value: 10 },
    ]);
  }
  if (level >= SHARED_CRAFT_LEVEL) push('Shared Craft', [{ key: 'skillXpPct', value: 5 }]);
  if (level >= HEART_LINKED_LEVEL) push(`Heart-Linked with ${partner.name}`, [{ key: 'heartDemonResist', value: 4 + level }]);
  if (level >= WATCHES_BACK_LEVEL) push(`${partner.name} watches your back`, [{ key: 'maxHpPct', value: 8 }]);
  if (level >= OWN_GIFT_LEVEL) push(`${partner.name}'s own gift`, [ownGift(partner)]);
  if (level >= SOUL_RESONANCE_LEVEL) push('Soul Resonance', [{ key: 'luckFlat', value: 5 }, { key: 'insightPct', value: 10 }]);
  if (level >= ONE_BREATH_LEVEL) push('One Breath', [{ key: 'breakthroughChance', value: 3 }]);
  if (level >= BOND_SHIELD_LEVEL) push('Shield of the Bond', [{ key: 'tribulationResistPct', value: 8 }]);
  if (level >= ONE_ROAD_LEVEL) push('Two Daos, One Road', [{ key: 'cultivationPct', value: ONE_ROAD_PCT }]);
  // The vow made while you live (the progression rework): a marriage of the Dao is its own step, not
  // only a promise for the next life.
  if (level >= ETERNAL_VOW_LEVEL) push(`The Eternal Vow with ${partner.name}`, ETERNAL_VOW_MODS);
  return out;
}

/** Share of each tribulation bolt your partner takes. */
export function tribulationAbsorb(state: GameState): number {
  return state.companions.partner && !partnerHeld(state) ? Math.min(0.25, 0.1 + 0.015 * bondLevel(state)) : 0;
}

/** Fraction of your attack your partner deals per ally strike. */
export function partnerAllyPower(state: GameState, playerAttack: number): number {
  const partner = partnerDef(state);
  // A mask fights alone: your partner does not follow it into a fight (systems/maskFace.ts).
  if (!partner || playerAttack <= 0 || partnerHeld(state) || masked(state)) return 0;
  const ratio = Math.max(0.3, Math.min(1.2, companionStats(state, partner.id).attack / playerAttack));
  return ratio * (0.4 + 0.02 * bondLevel(state));
}

/** Attack your partner adds to a world boss assault. */
export function partnerAssaultAttack(state: GameState): number {
  const partner = partnerDef(state);
  return partner && !masked(state) ? companionStats(state, partner.id).attack * 0.4 : 0;
}

/**
 * A partner sitting with you cultivates half again as fast as alone (rayquaza, 2026-11-25): every
 * second of dual cultivation counts as this much more of their own. A rival partner keeps the
 * Martial Stage's clock, which already follows yours.
 */
export const TOGETHER_PACE = 0.5;

export function tickCompanions(g: GameContext, dt: number): void {
  if (!isDualCultivating(g.state)) return;
  const partner = g.state.companions.partner!;
  const together = (g.state.companions.together ??= {});
  together[partner] = (together[partner] ?? 0) + dt * TOGETHER_PACE;
  gainBond(g, (BOND_PER_HOUR_DUAL / 3600) * dt);
  addStat(g.state, 'dualCultivationSec', dt);
}

export function onPartnerKill(g: GameContext): void {
  if (g.state.companions.partner) gainBond(g, BOND_PER_KILL);
}

export function onPartnerTribulation(g: GameContext, survived: boolean): void {
  const partner = partnerDef(g.state);
  if (!partner) return;
  if (survived) {
    gainBond(g, BOND_PER_TRIBULATION);
    g.log(`${partner.name} stood in the storm beside you, taking lightning meant for you.`, 'success');
  } else {
    g.log(`${partner.name} carries you out of the scorched crater.`, 'info');
  }
}

/** Candidates eligible for a companion opportunity. */
export function eligibleCompanions(
  state: GameState,
  cond: { stage: 'unmet' | 'courting' | 'partner'; minAffinity?: number; jealousy?: boolean; betrayal?: boolean; breakthrough?: boolean; unattached?: boolean },
): CompanionDef[] {
  const c = state.companions;
  if (cond.stage === 'unmet') return COMPANIONS.filter((d) => d.kind === 'wanderer' && !c.met.includes(d.id));
  if (cond.stage === 'partner') {
    const partner = partnerDef(state);
    if (!partner) return [];
    if (cond.breakthrough && !partnerCanBreakThrough(state)) return [];
    if (cond.jealousy) {
      if (!COMPANIONS.some((d) => d.id !== partner.id && affinity(state, d.id) >= 60)) return [];
      // Nothing to be jealous of once the heart is wholly won or the bond is at its top, and not again soon after one.
      if (bondLevel(state) >= MAX_BOND_LEVEL || state.natures?.wholly.includes(partner.id)) return [];
      const day = Math.floor(state.time.worldSec / DAY_REAL_SEC);
      if (c.jealousDay !== undefined && day - c.jealousDay < JEALOUS_COOLDOWN_DAYS) return [];
    }
    if (cond.betrayal) {
      const karma = state.player.karma;
      const clash = (partner.alignment === 'demonic' && karma >= VOW_KARMA_CLASH) || (partner.alignment === 'righteous' && karma <= -VOW_KARMA_CLASH);
      if (!clash || bondLevel(state) >= 5) return [];
    }
    return [partner];
  }
  // Asked only of one who walks alone: with a Dao companion already, neither answer led anywhere and
  // it was let pass every time (JOLicorice, 2026-12-05).
  if (cond.unattached && c.partner) return [];
  return COMPANIONS.filter((d) => d.id !== c.partner && courtCheck(state, d.id).ok && affinity(state, d.id) >= (cond.minAffinity ?? 0));
}

export function meetCompanion(g: GameContext, id: string): void {
  const s = g.state;
  if (!COMPANION_BY_ID[id] || s.companions.met.includes(id)) return;
  s.companions.met.push(id);
  addStat(s, 'companionsMet');
  g.log(`You have met ${COMPANION_BY_ID[id].name}, ${COMPANION_BY_ID[id].title}.`, 'success');
}

/**
 * Meeting a wanderer by walking up to them in the world (docs/SPEC.md (M19), M19.4): the same as the
 * encounter's "Introduce yourself" - you have met, and they think a little better of you for it.
 * Rivals need no meeting (the stele introduced you), and nobody is met twice.
 */
export const IN_PERSON_AFFINITY = 8;
export function meetInPerson(g: GameContext, id: string): boolean {
  const def = COMPANION_BY_ID[id];
  if (!def || def.kind !== 'wanderer' || g.state.companions.met.includes(id)) return false;
  meetCompanion(g, id);
  changeAffinity(g, id, IN_PERSON_AFFINITY);
  return true;
}

/** Realm name helper for UI. */
export function companionRealmLabel(state: GameState, id: string): string {
  const cult = companionCultivation(state, id);
  return `${realmTitle(cult.realm)}, ${REALMS[cult.realm].stageNames[cult.stage]}`;
}
