import { masteryStep } from './disciplines';
import { baseArtId } from '../../data/artForms';
import { palaceArtMult } from '../../data/soul';
import { turnDefeatAside } from './favours';
import { BURST, STRIKE_SEC } from '../../data/hunt';
import { ITEMS } from '../../data/items';
import { playerStats } from '../stats';
import { addStat, type GameContext, type GameState } from '../state';
import { artBlowAt, blowAt, blowFrom, killExperience, killSpoils, masteredBuff, masteryCooldownMult, masteryCostMult, masteryEffectMult, masteryTier, masteryUses, techniqueQiCost } from './combat';
import { MASTERY_TIERS, MONSTERS, PATHS, TECHNIQUES } from '../../data/combat';
import type { MonsterDef, TechniqueDef } from '../../data/types';
import { itemCount, payCost } from './inventory';
import { currentRegionId, huntableHere, isTravelling, regionName } from './map';
import { amount } from '../numText';
import { wildsKill } from './wilds';
import { ammoHeld, spendAmmo } from './ammo';
import { skinSoftens } from './bodyRoad';
import { AMMO } from '../../data/ammo';
import { wallClock } from '../clock';

/**
 * Hunting by hand (docs/SPEC.md (M19), M19.6; the grounds and the feel of the fight are
 * data/hunt.ts). The 3D world moves the monsters and says who is in reach; this rolls every blow by
 * the idle fight's own formula and pays every kill by the idle kill's own reward, so walking out to
 * hunt is the same hunt with your hands on it.
 *
 * What makes it worth doing by hand is not a better rate: a strike is as strong over a minute as
 * the idle fight's. It is that a monster's blow can be stepped away from.
 */

/** Why a monster cannot be hunted here, or null if it can. */
export function huntBlocker(state: GameState, monsterId: string): string | null {
  if (!MONSTERS[monsterId]) return 'There is nothing there.';
  if (isTravelling(state)) return 'You are on the road.';
  if (!huntableHere(state).includes(monsterId)) return `Nothing like that lives in ${regionName(currentRegionId(state))}.`;
  return null;
}

/** Qi a burst costs. */
export function burstCost(g: GameContext): number {
  return Math.ceil((playerStats(g.state, g.mods()).maxQi * BURST.qiPct) / 100);
}

export interface HandBlow {
  hit: boolean;
  amount: number;
  crit: boolean;
  /** What Skin Tempering took off the first physical blow from this foe (data/bodyRoad.ts). */
  absorbed?: number;
}

/**
 * The foes whose first physical blow your tempered skin has met, by foe and when (play seconds), so
 * Skin Tempering softens the first blow of each encounter on foot as it does each idle fight. Kept off
 * the save: a foe met again after a minute's quiet, or after a reload, is a new encounter.
 */
const skinMet = new WeakMap<GameState, Map<string, number>>();
const SKIN_ENCOUNTER_SEC = 60;

/**
 * Your blow. A strike comes every STRIKE_SEC and carries that share of an idle strike, so the two
 * are the same over a minute; a burst is BURST.mult strikes, paid for in qi. Returns null if it
 * could not be struck (nothing here like that; not enough qi for a burst).
 */
export function strike(g: GameContext, monsterId: string, burst = false): HandBlow | null {
  const s = g.state;
  if (huntBlocker(s, monsterId)) return null;
  const stats = playerStats(s, g.mods());
  if (burst) {
    const cost = burstCost(g);
    if (s.player.qi < cost) return null;
    s.player.qi -= cost;
  }
  const mult = (STRIKE_SEC / Math.max(STRIKE_SEC, stats.attackIntervalSec)) * (burst ? BURST.mult : 1);
  const blow = blowAt(g, MONSTERS[monsterId], mult);
  if (blow.hit && handSoulPath(s)) setHandSoul(s, handSoulEnergy(s) + (PATHS.soul.basicGain ?? 0));
  return blow;
}

// ── Soul Energy by hand (the Soul Road, release 2) ──────────────────
// The hunt by hand keeps the soul path's Soul Energy as the idle fight does: it fills by the second
// and by each blow that lands, and arts spend it, Heavenly Soul Execution all of it, only from half.

function handSoulPath(state: GameState): boolean {
  return PATHS[state.player.activePath]?.resource === 'soulEnergy';
}

/** Soul Energy held in the hunt now (it fills while you are away from it too, to the full pool). */
export function handSoulEnergy(state: GameState, now = wallClock()): number {
  const h = state.handSoul;
  const max = PATHS.soul.resourceMax;
  if (!h) return max;
  // Never less than was held: a clock put back would otherwise take the energy below nothing.
  return Math.min(max, h.energy + (Math.max(0, now - h.at) / 1000) * (PATHS.soul.resourceRegenPerSec ?? 0));
}

function setHandSoul(state: GameState, energy: number, now = wallClock()): void {
  state.handSoul = { energy: Math.max(0, Math.min(PATHS.soul.resourceMax, energy)), at: now };
}

/** What an art asks of Soul Energy by hand: its cost, or half the pool for one that takes it all. */
function handSoulCost(t: TechniqueDef, costMult: number): number {
  if (t.resourceCost === 'all') return PATHS.soul.resourceMax / 2;
  return typeof t.resourceCost === 'number' ? t.resourceCost * costMult : 0;
}

/**
 * Its blow, landing on you. At no health you are driven off: left on your feet with one point of
 * it, as a defeat in the idle fight leaves you, and whatever you were doing idle goes on.
 */
export function struck(g: GameContext, monsterId: string, foe?: string): (HandBlow & { fell: boolean }) | null {
  const s = g.state;
  if (huntBlocker(s, monsterId)) return null;
  const m = MONSTERS[monsterId];
  const r: HandBlow = blowFrom(g, m);
  const skin = skinSoftens(s);
  if (r.hit && skin && m.damageType === 'physical') {
    const met = skinMet.get(s) ?? new Map<string, number>();
    skinMet.set(s, met);
    const key = foe ?? monsterId;
    const last = met.get(key);
    if (last === undefined || s.playSec - last > SKIN_ENCOUNTER_SEC) {
      r.absorbed = Math.round(r.amount * skin);
      r.amount = Math.max(1, r.amount - r.absorbed);
    }
    met.set(key, s.playSec);
  }
  if (r.hit) {
    s.player.hp -= r.amount;
    addStat(s, 'damageTaken', r.amount);
  }
  // The Widow of the Ash Gate holds the line once (systems/favours.ts).
  if (s.player.hp <= 0) turnDefeatAside(g);
  const fell = s.player.hp <= 0;
  if (fell) {
    s.player.hp = 1;
    addStat(s, 'huntDefeats');
    g.log(`${m.name} drives you off. You come to where you arrived, with nothing left in you.`, 'danger');
    g.invalidate();
  }
  return { ...r, fell };
}

/** No two foes fall to one hand closer together than this, over any stretch (seconds). */
const HAND_KILL_SEC = 2;
/** How far kills by hand may run ahead of that: a pack cut down together (seconds). */
const HAND_BANK_SEC = 20;
/** The best a fight by hand can do (bursts, crits, everything landing), against its usual pace. */
const HAND_BEST = 5;

/** What your strikes and the arts on your belt usually take off this foe a second, by dice of their own. */
function handDamagePerSec(g: GameContext, m: MonsterDef): number {
  const s = g.state;
  const still = { state: { ...s, rng: { seed: 20261222 } }, mods: () => g.mods() } as GameContext;
  const usual = (blow: () => { amount: number }) => (blow().amount + blow().amount + blow().amount + blow().amount) / 4;
  let perSec = usual(() => blowAt(still, m, 1)) / Math.max(STRIKE_SEC, playerStats(s, g.mods()).attackIntervalSec);
  for (let slot = 0; slot < s.player.loadout.length; slot++) {
    const t = beltArt(s, slot);
    if (!t?.damageMult) continue;
    const mult = (t.damageMult + (t.damagePerResource ?? 0) * PATHS.soul.resourceMax) * masteryEffectMult(masteryTier(s, t.id)) * (m.boss && t.bossMult ? t.bossMult : 1);
    const hit = usual(() => artBlowAt(still, m, mult, t.damageType ?? PATHS[t.path].damageType, t.element ?? null, true, t.nature));
    perSec += (hit * (t.hits ?? 1)) / Math.max(1, artCooldown(s, t));
  }
  return perSec;
}

/**
 * Whether a foe can have fallen by hand yet, in a season (security audit, 2026-12-22). The walk says
 * when a foe falls, and the server cannot see the fight, so a page could claim two thousand kills in
 * one breath. This asks only that the time a fight like it takes has gone by since the last was paid,
 * five times faster than your strikes and arts usually manage. Outside a season nobody is racing you, and nothing asks.
 */
export function handPace(g: GameContext, m: MonsterDef): boolean {
  const s = g.state;
  if (!s.legacy.seasonal) return true;
  const need = Math.max(HAND_KILL_SEC, m.hp / Math.max(1e-9, handDamagePerSec(g, m) * HAND_BEST)) * 1000;
  const now = wallClock();
  const from = Math.max(s.handPaidTo ?? 0, now - Math.max(HAND_BANK_SEC * 1000, need));
  if (!(from + need <= now)) return false;
  s.handPaidTo = from + need;
  return true;
}

/** A kill: the idle kill's experience and spoils. Returns what it left. */
export function kill(g: GameContext, monsterId: string): { stones: number; items: { itemId: string; qty: number }[] } | null {
  const s = g.state;
  if (huntBlocker(s, monsterId)) return null;
  const m = MONSTERS[monsterId];
  if (!handPace(g, m)) return null;
  const stones = s.spiritStones;
  const before = { ...s.bank };
  killExperience(g, m);
  killSpoils(g, m);
  addStat(s, 'huntKills');
  addStat(s, `hunted_${monsterId}`);
  // A track toward the land's terror (systems/wilds.ts), as an idle kill there is.
  wildsKill(g, currentRegionId(s), monsterId);
  const items = Object.keys(s.bank)
    .map((itemId) => ({ itemId, qty: (s.bank[itemId] ?? 0) - (before[itemId] ?? 0) }))
    .filter((x) => x.qty > 0);
  const got = s.spiritStones - stones;
  g.log(`⚔️ You bring down ${m.name}: ${[`${amount(got)} spirit stones`, ...items.map((x) => `${x.qty} ${ITEMS[x.itemId]?.name ?? x.itemId}`)].join(', ')}.`, 'loot');
  g.invalidate();
  return { stones: got, items };
}

// ── Arts by hand (Roadmap: combat moves) ─────────────────────────────

/** The art on your belt at this slot (0 to 3), if any. */
export function beltArt(state: GameState, slot: number): TechniqueDef | null {
  const id = state.player.loadout[slot];
  return id ? (TECHNIQUES[id] ?? null) : null;
}

/** How long an art waits before it can be cast again, with its mastery counted. */
export function artCooldown(state: GameState, t: TechniqueDef): number {
  return t.cooldownSec * masteryCooldownMult(masteryTier(state, t.id));
}

/** How far a page's clock and the server's may differ, in ms: a cast this early is taken, and its wait runs on from when it was due. */
const ART_SLACK_MS = 2_000;

/**
 * Seconds a technique still waits, in a season. The walk keeps its own time (world3d/hunting.ts) and the
 * server cannot see it, so a page could cast the same one a thousand times in a breath (2026-12-22).
 * Outside a season nobody is racing you, and nothing asks.
 */
function seasonArtWait(state: GameState, t: TechniqueDef): number {
  if (!state.legacy.seasonal) return 0;
  const left = (state.handArtAt?.[t.id] ?? 0) - wallClock();
  return left > ART_SLACK_MS ? left / 1000 : 0;
}

/** A technique cast in a season: it waits from now, or from when it was due if it came a moment early. */
function startArtWait(state: GameState, t: TechniqueDef): void {
  if (!state.legacy.seasonal) return;
  const now = wallClock();
  const waiting = Object.entries(state.handArtAt ?? {}).filter(([, at]) => at > now);
  state.handArtAt = { ...Object.fromEntries(waiting), [t.id]: Math.max(now, state.handArtAt?.[t.id] ?? 0) + artCooldown(state, t) * 1000 };
}

/**
 * Why the art at this slot cannot be cast now, or null when it can. What the idle fight asks of an
 * art, as far as a fight by hand has it: qi, vitality and formation flags. The path's own resource
 * (sword intent, blood qi, the element chain) is the idle fight's alone, and its arts are cast
 * without it, for their plain multiplier.
 */
export function artBlocker(g: GameContext, slot: number, target: MonsterDef | null): string | null {
  const s = g.state;
  const t = beltArt(s, slot);
  if (!t) return 'Nothing on your belt there.';
  const wait = seasonArtWait(s, t);
  if (wait > 0) return `${t.name} is ready again in ${Math.ceil(wait)}s.`;
  const costMult = masteryCostMult(masteryTier(s, t.id));
  // Yang's discount counts as in the idle fight. The free fifth cast is the fight's own counter, so a hand cast never uses it.
  const qiCost = techniqueQiCost(s, t);
  if (s.player.qi < qiCost) return `${t.name} needs ${Math.ceil(qiCost)} qi.`;
  const stats = playerStats(s, g.mods());
  if (t.hpCostPct && s.player.hp <= stats.maxHp * (t.hpCostPct / 100 + 0.25)) return `${t.name} would cost more vitality than you can spare.`;
  if (t.flagCost && itemCount(s, t.flagCost.itemId) < t.flagCost.qty) return `${t.name} needs ${t.flagCost.qty} ${ITEMS[t.flagCost.itemId]?.name ?? t.flagCost.itemId}.`;
  if (t.ammo && ammoHeld(s, t.path) < t.ammo) {
    const a = AMMO[t.path]!;
    return `${t.name} needs ${t.ammo} ${t.ammo === 1 ? a.one : a.many}. Make them at ${a.skillName}.`;
  }
  if (t.path === 'soul' && handSoulPath(s) && handSoulEnergy(s) < handSoulCost(t, costMult)) return `${t.name} needs ${Math.ceil(handSoulCost(t, costMult))} Soul Energy.`;
  if (t.damageMult && !target) return 'Nothing in reach.';
  return null;
}

export interface HandArt {
  technique: TechniqueDef;
  blows: HandBlow[];
  /** Seconds the target stands dazed, if the art stuns. */
  stunSec: number;
  healed: number;
}

/**
 * An art from your belt, cast by hand at `target` (or at nothing, for one that only heals or
 * strengthens you). Paid and counted as in the idle fight, its mastery included; its blows are
 * rolled as the idle fight rolls them. Returns what it did, or null if it could not be cast.
 */
export function castByHand(g: GameContext, slot: number, target: MonsterDef | null): HandArt | null {
  const s = g.state;
  if (artBlocker(g, slot, target)) return null;
  const t = beltArt(s, slot)!;
  const tier = masteryTier(s, t.id);
  const eff = masteryEffectMult(tier);
  const stats = playerStats(s, g.mods());
  s.player.qi -= techniqueQiCost(s, t);
  if (t.hpCostPct) s.player.hp -= (stats.maxHp * t.hpCostPct) / 100;
  if (t.flagCost) payCost(s, t.flagCost.itemId, t.flagCost.qty);
  const arrowMult = t.ammo ? spendAmmo(s, t.path, t.ammo) : 1;
  s.techniqueMastery[baseArtId(t.id)] = masteryUses(s, t.id) + masteryStep(s, t.id);
  startArtWait(s, t);
  const newTier = masteryTier(s, t.id);
  if (newTier > tier) g.log(`${t.name} reaches ${MASTERY_TIERS[newTier].name}!`, 'success');
  let healed = 0;
  if (t.healPctMaxHp) {
    const before = s.player.hp;
    s.player.hp = Math.min(stats.maxHp, s.player.hp + (stats.maxHp * t.healPctMaxHp * eff) / 100);
    healed = s.player.hp - before;
  }
  if (t.buff) {
    s.buffs = s.buffs.filter((b) => b.id !== t.buff!.id);
    s.buffs.push({ id: t.buff.id, name: t.buff.name, kind: 'technique', modifiers: masteredBuff(t.buff.modifiers, eff), remainingSec: t.buff.durationSec });
    g.invalidate();
  }
  // Soul Energy spent as the idle fight spends it: Heavenly Soul Execution all of it, for more.
  let consumed = 0;
  if (t.path === 'soul' && handSoulPath(s) && t.resourceCost !== undefined) {
    const held = handSoulEnergy(s);
    consumed = t.resourceCost === 'all' ? held : handSoulCost(t, masteryCostMult(tier));
    setHandSoul(s, held - consumed);
  }
  const blows: HandBlow[] = [];
  if (t.damageMult && target) {
    const mult = (t.damageMult + (t.damagePerResource ?? 0) * consumed) * eff * (target.boss && t.bossMult ? t.bossMult : 1) * arrowMult * (t.id === s.soul.palaceArt ? palaceArtMult(s.soul.rank) : 1);
    const type = t.damageType ?? PATHS[t.path].damageType;
    for (let i = 0; i < (t.hits ?? 1); i++) blows.push(artBlowAt(g, target, mult, type, t.element ?? null, t.cannotMiss, t.nature));
  }
  addStat(s, `cast_${t.id}`);
  addStat(s, 'artsByHand');
  return { technique: t, blows, stunSec: blows.some((b) => b.hit) || t.cannotMiss ? (t.stunSec ?? 0) : 0, healed };
}

/** The monster the hunt knows by this id, for an art aimed at it (null if it cannot be hunted here). */
export function huntTarget(state: GameState, monsterId: string): MonsterDef | null {
  return huntBlocker(state, monsterId) ? null : MONSTERS[monsterId];
}
