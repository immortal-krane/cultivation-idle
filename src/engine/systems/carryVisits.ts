// The meetings a life carries into the next (data/carry.ts): the kindness repaid, and the disciple who
// kept a task. Kept apart from systems/carry.ts, which rebirth imports: these reach the farm and Daos.

import { DISCIPLE_DISTANT, DISCIPLE_RARE_SEEDS, DISCIPLE_TEACHING_POINTS, DISCIPLE_TIER_SEC, DISCIPLE_WARM, DISCIPLE_YOUNG_CROP, KIND_DEEDS, KINDNESS_AGAIN_SEC, KINDNESS_ID, KINDNESS_POINTS, type KindDeedId } from '../../data/carry';
import { DAOS, daoOpen, MAX_DAO_LEVEL } from '../../data/daos';
import { CROPS, type CropDef } from '../../data/farming';
import { ITEMS } from '../../data/items';
import { OPPORTUNITY_BY_ID, OPPORTUNITY_INBOX_MAX } from '../../data/opportunities';
import { DISCIPLE_SURNAMES } from '../../data/ownSect';
import { wallClock } from '../clock';
import type { GameContext, GameState, OpportunityInstance } from '../state';
import { playerStats } from '../stats';
import { carries, carryOf } from './carryRecords';
import { addComprehension, highestOpenDaoPick } from './dao';
import { cropUnlocked, growthTarget, plotCount } from './farming';
import { addItem } from './inventory';
import { daoStillWaking } from './memory';
import { regionName } from './place';

// ── An Unpaid Kindness ──────────────────────────────────────────────────────────────────────────

/** Record a deed someone will owe you for, if this answer to this encounter was one. */
export function noteKindDeed(state: GameState, inst: OpportunityInstance, choiceId: string, success: boolean): void {
  const found = (Object.entries(KIND_DEEDS) as [KindDeedId, (typeof KIND_DEEDS)[KindDeedId]][]).find(([, d]) => d.opportunity === inst.id && d.choice === choiceId);
  if (!found || !success) return;
  const [deed, def] = found;
  const surname = DISCIPLE_SURNAMES[(state.legacy.lives * 31 + inst.uid) % DISCIPLE_SURNAMES.length];
  const life = carryOf(state).life;
  const entry = { key: `${state.legacy.lives + 1}:${inst.uid}`, deed, who: def.who(surname), place: regionName(state.map.regionId) };
  // One of each kind: the latest of its sort is the one remembered.
  life.deeds = [...(life.deeds ?? []).filter((d) => d.deed !== deed), entry];
}

/** Send the repayment to the inbox once it can find you. It waits there until you answer it. */
export function offerKindness(g: GameContext): void {
  const s = g.state;
  const k = s.legacy.carry?.active.kindness;
  if (!k || k.status === 'used' || !carries(s, 'unpaidKindness')) return;
  const there = s.opportunities.inbox.some((o) => o.id === KINDNESS_ID);
  if (there) return;
  if (k.status === 'offered') k.status = 'waiting';
  if (s.player.realm < KIND_DEEDS[k.deed.deed].minRealm || s.time.worldSec < (k.notBefore ?? 0)) return;
  if (s.opportunities.inbox.length >= OPPORTUNITY_INBOX_MAX) return;
  const inst: OpportunityInstance = {
    uid: s.opportunities.nextUid++,
    id: KINDNESS_ID,
    foundAt: wallClock(),
    realm: s.player.realm,
    rivalId: null,
    companionId: null,
    fill: { who: k.deed.who, deed: KIND_DEEDS[k.deed.deed].deed(k.deed.place) },
  };
  s.opportunities.inbox.push(inst);
  (s.opportunities.record[KINDNESS_ID] ??= { met: 0, chose: {} }).met++;
  k.status = 'offered';
  const def = OPPORTUNITY_BY_ID[KINDNESS_ID];
  g.log(`${def.icon} A debt remembered: ${k.deed.who} have sent for you. It waits on the Opportunities page.`, 'loot');
}

/** The repayment chosen: what the encounter's own words do not give is given here. Returns what to list. */
export function settleKindness(g: GameContext, choiceId: string): string[] {
  const s = g.state;
  const k = s.legacy.carry?.active.kindness;
  if (!k || k.status === 'used') return [];
  k.status = 'used';
  k.chosen = choiceId;
  if (choiceId === 'shelter') {
    s.player.hp = playerStats(s, g.mods()).maxHp;
    return ['❤️ Vitality restored'];
  }
  if (choiceId === 'merchant') {
    k.discount = true;
    return ['🛒 15% off your next purchase from a wandering merchant'];
  }
  const dao = highestOpenDaoPick(s);
  addComprehension(s, dao, KINDNESS_POINTS);
  return [`☯️ +${KINDNESS_POINTS} comprehension (${DAOS[dao].name})`];
}

/** Let pass: it is owed still, and they look for you again later. */
export function declineKindness(state: GameState): void {
  const k = state.legacy.carry?.active.kindness;
  if (!k || k.status !== 'offered') return;
  k.status = 'waiting';
  k.notBefore = state.time.worldSec + KINDNESS_AGAIN_SEC;
}

// ── A Disciple Remembers ────────────────────────────────────────────────────────────────────────

/** Which of the three outcomes the time they have had gives: 0, 1 or 2. */
export function discipleTier(state: GameState): number {
  const d = state.legacy.carry?.active.disciple;
  if (!d) return 0;
  const spent = state.time.worldSec - d.who.startedSec;
  return DISCIPLE_TIER_SEC.filter((t) => spent >= t).length;
}

/** World seconds until the next, fuller outcome; null once it is as full as it gets. */
export function discipleNextIn(state: GameState): number | null {
  const d = state.legacy.carry?.active.disciple;
  const next = DISCIPLE_TIER_SEC[discipleTier(state)];
  return d && next !== undefined ? Math.max(0, d.who.startedSec + next - state.time.worldSec) : null;
}

const HIGH_ROOTS = ['heavenly', 'variant', 'earth'];

/** The crop they kept: the best you can grow for a gifted disciple, the one below it otherwise. */
function gardenCrop(state: GameState): CropDef | null {
  const open = CROPS.filter((c) => cropUnlocked(state, c).ok).sort((a, b) => a.level - b.level);
  if (!open.length) return null;
  const grade = state.legacy.carry!.active.disciple!.who.grade;
  return open[Math.max(0, open.length - (HIGH_ROOTS.includes(grade) ? 1 : 2))];
}

const freePlot = (state: GameState) => state.farming.plots.findIndex((p, i) => i < plotCount(state) && !p.crop);

/** Why what they kept cannot be taken up now, or null. Nothing is spent while something is in the way. */
export function discipleBlocker(state: GameState): string | null {
  const d = state.legacy.carry?.active.disciple;
  if (!d || !carries(state, 'discipleRemembers')) return 'Nobody waits for you.';
  if (d.used) return 'You have taken up what they kept.';
  if (d.who.task === 'garden') {
    if (!gardenCrop(state)) return 'The garden waits until you can farm.';
    if (freePlot(state) < 0) return 'The garden waits until one of your fields is empty.';
  }
  if (d.who.task === 'teaching') {
    const dao = d.who.dao!;
    const now = state.daos[dao];
    if (!now || !daoOpen(state.player.realm, dao)) return `The teaching waits until your realm can take up the ${DAOS[dao].name}.`;
    if (daoStillWaking(state, dao)) return `The teaching waits until the ${DAOS[dao].name} has wholly woken.`;
    if (now.level >= MAX_DAO_LEVEL) return `You have mastered the ${DAOS[dao].name}: there is no more to teach.`;
  }
  return null;
}

/** Go to them, and take up what they kept: once. */
export function visitDisciple(g: GameContext): string | null {
  const s = g.state;
  if (discipleBlocker(s)) return null;
  const d = s.legacy.carry!.active.disciple!;
  const who = d.who;
  const tier = discipleTier(s);
  let said: string;
  if (who.task === 'garden') {
    const crop = gardenCrop(s)!;
    const plot = freePlot(s);
    s.farming.plots[plot] = { crop: crop.id, growthSec: tier === 0 ? growthTarget(crop) * DISCIPLE_YOUNG_CROP : growthTarget(crop), fertilized: false };
    if (tier === 2) addItem(s, crop.seed, DISCIPLE_RARE_SEEDS);
    said = [
      `${who.name} had only just broken the soil. A young crop of ${crop.name} goes into your field.`,
      `${who.name} kept your beds. A ripe crop of ${crop.name} stands in your field.`,
      `${who.name} kept your beds for years, and saved seed besides: a ripe crop of ${crop.name}, and ${DISCIPLE_RARE_SEEDS}× ${ITEMS[crop.seed].name}.`,
    ][tier];
  } else if (who.task === 'teaching') {
    const points = DISCIPLE_TEACHING_POINTS[tier];
    addComprehension(s, who.dao!, points);
    said = [
      `${who.name} has kept your lessons on the ${DAOS[who.dao!].name}, and gives back the first of them: +${points} comprehension.`,
      `${who.name} has worked your teaching of the ${DAOS[who.dao!].name} through: +${points} comprehension.`,
      `${who.name} wrote notes of their own in the margins of your teaching on the ${DAOS[who.dao!].name}: +${points} comprehension.`,
    ][tier];
  } else {
    const dao = who.dao!;
    const left = `Your ${DAOS[dao].name} stood ${who.daoPercent ?? 0}% into its level when you left.`;
    const lead = `The letter ends with where to take it up: ${DAOS[dao].passiveSource}.`;
    said = [
      `A letter from ${who.name}, barely begun. “${left} I have only started on it.” ${lead}`,
      `A letter from ${who.name}. “${left} I solved what I could; the rest is yours.” ${lead}`,
      `${who.name} is gone from here. A successor holds a letter under their name. “${left} I did not finish it either.” ${lead}`,
    ][tier];
  }
  const close =
    who.task === 'letter' && tier === 2
      ? ''
      : who.closeness >= DISCIPLE_WARM
        ? ' “Teacher. I knew you would come back.”'
        : who.closeness < DISCIPLE_DISTANT
          ? ' The bow you are given is the kind one gives a stranger.'
          : ' “You asked this of me. It is done.”';
  d.used = true;
  d.outcome = said + close;
  g.log(`🙏 ${d.outcome}`, 'realm');
  g.invalidate();
  return d.outcome;
}
