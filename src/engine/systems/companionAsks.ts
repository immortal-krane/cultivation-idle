import { onAskAnswered, onAskLapsed } from './namedRoots';
import { COMPANION_BY_ID, COMPANIONS, type CompanionDef } from '../../data/companions';
import {
  ASK_AFFINITY,
  ASK_BOND,
  ASK_CHANCE_PER_DAY,
  ASK_DAYS,
  ASK_FOE_QTY,
  ASK_LAPSE_AFFINITY,
  ASK_LINES,
  ASK_LINES_IF,
  ASK_THANKS,
  ASK_THANKS_IF,
  OUTING_BOND,
  OUTING_DAYS,
  OUTING_GOODS_MULT,
  OUTING_MOMENT_CHANCE,
  OUTING_MOMENTS,
  OUTING_REST_DAYS,
  type AskCtx,
  type CompanionAskKind,
} from '../../data/companionAsks';
import { MONSTERS, REGIONS } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { REGION_MAP_BY_ID } from '../../data/map';
import { pickLine, type Line } from '../../data/linePicker';
import { fillPronouns } from '../../data/pronouns';
import { DAY_REAL_SEC } from '../../data/time';
import { chance, randInt } from '../rng';
import type { CompanionAsk, GameContext, GameState } from '../state';
import { affinity, bondLevel, changeAffinity, gainBond } from './companions';
import { giveInsight } from './dao';
import { friendTier } from './friendship';
import { addItem, anyGradeIds, haveAnyGrade, payAnyGrade } from './inventory';
import { natalStaysNote } from './natal';
import { currentRegionId, regionName } from './place';
import { inSeclusion } from './seclusion';
import { masked } from './maskFace';

// Your Dao companion and close friends ask things of you, and you and your companion take to the road
// (data/companionAsks.ts). Both run on the in-game calendar, so they happen whether you watch or not.

const dayOf = (state: GameState) => Math.floor(state.time.worldSec / DAY_REAL_SEC);
const pick = <T,>(s: GameState, list: T[]): T => list[randInt(s.rng, 0, list.length - 1)];

/** Who might ask: your Dao companion (twice as likely) and your close friends. */
function askers(state: GameState): CompanionDef[] {
  const out: CompanionDef[] = [];
  const partner = state.companions.partner ? COMPANION_BY_ID[state.companions.partner] : null;
  if (partner) out.push(partner, partner);
  for (const d of COMPANIONS) if (friendTier(state, d.id) === 'close') out.push(d);
  return out;
}

/** What the game remembers about you and this person, as their lines read it. */
export function askCtx(state: GameState, id: string): AskCtx {
  const c = state.companions;
  return { affinity: affinity(state, id), partner: c.partner === id, bondLevel: c.partner === id ? bondLevel(state) : 0, outings: c.outingDoneDay >= 0 };
}

/**
 * A line that fits where you two stand, or else one of the plain ones. One draw from the game's
 * random stream, the same as the plain pick always was, so nothing later in a life shifts.
 */
function sayFor(state: GameState, id: string, plain: string[], conditional: Line<AskCtx>[]): string {
  const turn = randInt(state.rng, 0, plain.length - 1);
  return pickLine([...plain.map((text) => ({ text })), ...conditional], askCtx(state, id), turn) ?? plain[turn];
}

/** Kills of a monster, by hand or in a fight. */
function killsOf(state: GameState, monsterId: string): number {
  return (state.stats[`kill_${monsterId}`] ?? 0) + (state.stats[`hunted_${monsterId}`] ?? 0);
}

function fill(def: CompanionDef, text: string, ask: Pick<CompanionAsk, 'itemId' | 'qty' | 'monsterId' | 'regionId'>): string {
  return fillPronouns(
    text
      .replaceAll('{name}', def.name)
      .replaceAll('{item}', ask.itemId ? (ITEMS[ask.itemId]?.name ?? ask.itemId) : '')
      .replaceAll('{qty}', String(ask.qty))
      .replaceAll('{monster}', ask.monsterId ? (MONSTERS[ask.monsterId]?.name ?? ask.monsterId) : '')
      .replaceAll('{region}', ask.regionId ? regionName(ask.regionId) : ''),
    'c',
    def.gender,
  );
}

/** A request this person could make of you now, or null when there is nothing fitting to ask. */
function makeAsk(state: GameState, def: CompanionDef): CompanionAsk | null {
  const kinds: CompanionAskKind[] = ['gift', 'foe', 'meet'];
  const start = randInt(state.rng, 0, kinds.length - 1);
  for (let i = 0; i < kinds.length; i++) {
    const kind = kinds[(start + i) % kinds.length];
    const base = { id: def.id, kind, itemId: null, qty: 0, monsterId: null, regionId: null, since: 0, untilDay: dayOf(state) + ASK_DAYS, text: '' } as CompanionAsk;
    if (kind === 'gift') {
      const loved = def.loves.filter((id) => ITEMS[id]);
      if (!loved.length) continue;
      const itemId = pick(state, loved);
      base.itemId = itemId;
      base.qty = (ITEMS[itemId].sellPrice ?? 0) > 5000 ? 1 : 3;
    } else if (kind === 'foe') {
      const realm = state.player.realm;
      const near = REGIONS.flatMap((r) => r.monsters).filter((id) => MONSTERS[id] && MONSTERS[id].realm <= realm && MONSTERS[id].realm >= realm - 1);
      if (!near.length) continue;
      base.monsterId = pick(state, near);
      base.qty = ASK_FOE_QTY;
      base.since = killsOf(state, base.monsterId);
    } else {
      const here = currentRegionId(state);
      const known = state.map.visited.filter((id) => id !== here && REGION_MAP_BY_ID[id] && REGION_MAP_BY_ID[id].realmReq <= state.player.realm);
      if (!known.length) continue;
      base.regionId = pick(state, known);
    }
    base.text = fill(def, sayFor(state, def.id, ASK_LINES[kind], ASK_LINES_IF[kind]), base);
    return base;
  }
  return null;
}

/** Whether the request waiting can be answered now, and if not, why. */
export function askBlocker(state: GameState): string | null {
  const a = state.companions.ask;
  if (!a) return 'Nobody is asking.';
  if (askFaceAway(state)) return a.mask ? 'This was asked of your mask. Put it on to answer.' : 'This was asked of your own face. Take the mask off to answer.';
  if (a.kind === 'gift' && haveAnyGrade(state, a.itemId!) < a.qty) {
    // The ring may show one more than counts here: a natal treasure's bonded copy is not given away.
    const stays = natalStaysNote(state, anyGradeIds(a.itemId!));
    return `You need ${a.qty} ${ITEMS[a.itemId!]?.name ?? a.itemId}.${stays ? ` ${stays}` : ''}`;
  }
  if (a.kind === 'foe') {
    const done = killsOf(state, a.monsterId!) - a.since;
    if (done < a.qty) return `${Math.max(0, done)} of ${a.qty} put down so far (${MONSTERS[a.monsterId!]?.name ?? a.monsterId}).`;
  }
  if (a.kind === 'meet' && currentRegionId(state) !== a.regionId) return `Go to ${regionName(a.regionId!)} first.`;
  return null;
}

/**
 * Whether what is asked was asked of the face you are not wearing (systems/maskFace.ts). Your Dao
 * companion knows both faces, so their asks always reach you.
 */
export function askFaceAway(state: GameState): boolean {
  const a = state.companions.ask;
  return !!a && a.id !== state.companions.partner && !!a.mask !== masked(state);
}

/** Answer what was asked: affinity, and bond when it was your Dao companion who asked. */
export function answerAsk(ctx: GameContext): string | null {
  const s = ctx.state;
  const a = s.companions.ask;
  if (!a || askBlocker(s)) return null;
  const def = COMPANION_BY_ID[a.id];
  if (a.kind === 'gift') payAnyGrade(s, a.itemId!, a.qty);
  changeAffinity(ctx, a.id, ASK_AFFINITY);
  if (s.companions.partner === a.id) gainBond(ctx, ASK_BOND);
  if (a.kind === 'meet') giveInsight(ctx, 30 * (1 + s.player.realm));
  s.companions.ask = null;
  // A promise kept: the Karmic Thread Root (systems/namedRoots.ts).
  onAskAnswered(ctx);
  const text = fill(def, sayFor(s, a.id, ASK_THANKS[a.kind], ASK_THANKS_IF[a.kind]), a);
  ctx.log(`💌 ${text}`, 'success');
  ctx.invalidate();
  return text;
}

/** Say no. It cools things, a little. */
export function declineAsk(ctx: GameContext): void {
  const s = ctx.state;
  const a = s.companions.ask;
  if (!a || askFaceAway(s)) return;
  changeAffinity(ctx, a.id, -ASK_LAPSE_AFFINITY);
  s.companions.ask = null;
  ctx.invalidate();
}

// ── Outings with your Dao companion ──────────────────────────────────

export function outingBlocker(state: GameState, regionId: string): string | null {
  const c = state.companions;
  if (!c.partner) return 'Only with a Dao companion.';
  if (c.outing) return 'You are already on the road together.';
  const rest = c.outingDoneDay >= 0 ? dayOf(state) - c.outingDoneDay : Infinity;
  if (rest < OUTING_REST_DAYS) return `Home only ${rest} ${rest === 1 ? 'day' : 'days'}. Again in ${OUTING_REST_DAYS - rest}.`;
  const r = REGION_MAP_BY_ID[regionId];
  if (!r || !state.map.visited.includes(regionId)) return 'Only somewhere you have been.';
  if (r.realmReq > state.player.realm) return 'Too dangerous for you yet.';
  return null;
}

/** Set out together. Dual cultivation waits until you are home. */
export function startOuting(ctx: GameContext, regionId: string): boolean {
  const s = ctx.state;
  if (outingBlocker(s, regionId)) return false;
  s.companions.outing = { regionId, untilDay: dayOf(s) + OUTING_DAYS };
  const def = COMPANION_BY_ID[s.companions.partner!];
  ctx.log(`🧳 You and ${def.name} set out for ${regionName(regionId)}, ${OUTING_DAYS} days on the road.`, 'info');
  ctx.invalidate();
  return true;
}

/** Whether you and your companion are away together. */
export function onOuting(state: GameState): boolean {
  return !!state.companions.outing;
}

/** Home again: the region's goods, bond, and sometimes a moment worth remembering. */
function comeHome(ctx: GameContext): void {
  const s = ctx.state;
  const out = s.companions.outing!;
  s.companions.outing = null;
  s.companions.outingDoneDay = dayOf(s);
  const def = s.companions.partner ? COMPANION_BY_ID[s.companions.partner] : null;
  const region = REGION_MAP_BY_ID[out.regionId];
  const goods: string[] = [];
  for (const n of region?.natives ?? []) {
    const qty = n.qty * OUTING_GOODS_MULT;
    addItem(s, n.itemId, qty);
    goods.push(`${qty} ${ITEMS[n.itemId]?.name ?? n.itemId}`);
  }
  // Dual cultivation resumes: the cached bonuses must be worked out again.
  ctx.invalidate();
  if (!def) return;
  gainBond(ctx, OUTING_BOND);
  ctx.log(`🧳 You and ${def.name} are home from ${regionName(out.regionId)}${goods.length ? ` with ${goods.join(' and ')}` : ''}.`, 'success');
  if (chance(s.rng, OUTING_MOMENT_CHANCE)) {
    ctx.log(`💞 ${fill(def, pick(s, OUTING_MOMENTS), { itemId: null, qty: 0, monsterId: null, regionId: out.regionId })}`, 'info');
  }
}

/** Once a day: a request may come, one waiting may lapse, and an outing may end. */
export function tickCompanionAsks(ctx: GameContext): void {
  const s = ctx.state;
  if (!s.created) return;
  const c = s.companions;
  const today = dayOf(s);
  if (c.askDay === today) return;
  if (c.askDay < 0) {
    c.askDay = today;
    return;
  }
  const passed = today - c.askDay;
  c.askDay = today;
  if (c.outing && (today >= c.outing.untilDay || !c.partner)) comeHome(ctx);
  // Behind a sealed door you cannot hear them (LauCaRo: a two-hour seclusion left companions cross at
  // "ignoring their requests"): a request waiting keeps its days until you come out, and none is made.
  // Asked of the face you are not wearing: they cannot find you either, and wait the same way.
  if (inSeclusion(s) || askFaceAway(s)) {
    if (c.ask) c.ask.untilDay += passed;
    return;
  }
  if (c.ask && today > c.ask.untilDay) {
    const def = COMPANION_BY_ID[c.ask.id];
    changeAffinity(ctx, c.ask.id, -ASK_LAPSE_AFFINITY);
    ctx.log(`💌 ${def?.name ?? 'Someone'} stopped waiting for an answer.`, 'warning');
    c.ask = null;
    onAskLapsed(ctx);
  } else if (!c.ask) {
    // Rolled only when somebody could ask: a roll every day for nobody shifted every later roll of
    // a young cultivator's life.
    const who = askers(s);
    if (who.length && chance(s.rng, ASK_CHANCE_PER_DAY)) {
      const ask = makeAsk(s, pick(s, who));
      if (ask) {
        c.ask = masked(s) && ask.id !== c.partner ? { ...ask, mask: true } : ask;
        ctx.log(`💌 ${ask.text}`, 'info');
      }
    }
  }
}
