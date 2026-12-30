import { burnEmbers, pillHealShare } from './races';
import { useRescue } from './imprintLife';
import { onGuardianFelled } from './namedRoots';
import { awakenInnate, currentRank } from './ascent';
import { abilityValue, atUnity } from './daoAbilities';
import { HEAVEN_RANK } from '../../data/physiqueRanks';
import { feedDaos } from './dao';
import { ITEMS } from '../../data/items';
import { autoHealHolds, hitChance, pauseDungeon } from './combat';
import { REALMS, realmTitle } from '../../data/realms';
import { RIVAL_BY_ID } from '../../data/rivals';
import { GIFT_PHYSIQUES } from '../../data/roots';
import {
  ENTRY_MIN_HP_PCT,
  EXPULSION_INJURY_SEC,
  FLOOR_WEIGHTS,
  FORK_HINTS,
  FORK_PASSAGES,
  LAMP_CLARITY,
  GUARDIAN_SCALE,
  HERB_FAIL_DAMAGE,
  MONSTER_SCALE_PER_FLOOR,
  REALM_FIGHT_MAX_SEC,
  RIVAL_LOSS_DAMAGE,
  SAFE_POINT_EVERY,
  SECRET_REALM_BY_ID,
  SPRING_HEAL,
  STELE_MIN_FLOOR,
  SUPPLY_USES,
  TRAP_DAMAGE,
  TRAP_FORCE_DAMAGE,
  TRAP_ODDS_MAX,
  TRAP_ODDS_MIN,
  TRAPS,
  ILLUSION_MARGIN_PER_FLOOR,
  ILLUSION_MARGIN_SPAN,
  type FloorType,
  type TrapKind,
  type SecretRealmDef,
  type WeightedItem,
  SECRET_REALMS,
  realmBeast,
  SEAL_DROP_CHANCE,
  sealItemId,
} from '../../data/secretRealms';
import { festivalGuardianBeaten, festivalRealmFor, festivalRealmSchedule } from './festivals';
import { OWN_REALM_ID, ownRealmDef } from './beyond';
import { pathLevel } from '../modifiers';
import { chance, randInt, weightedPick } from '../rng';
import { coreId, coreTierOf, GUARDIAN_CORE_QTY } from '../../data/beastCores';
import { addStat, type FloorEvent, type GameContext, type GameState, type SecretRealmRun, earnStones } from '../state';
import { playerStats } from '../stats';
import { purityCap } from './circulation';
import { inSeclusion } from './seclusion';
import { talentMultiplier } from './gates';
import { addItem, healAmount, itemCount, removeItem, takeDose } from './inventory';
import { pronouns } from '../../data/pronouns';
import { effectiveLuck, luckyRoll } from './luck';
import { luckCheckOdds } from './opportunities';
import { fightOdds, monsterDuelStats, simulateFight } from './quickFight';
import { changeRelation, duelOdds, livingRivals, duelRival, floorFighter, playerDuelStats, playerProgress, rivalCultivation, statsAtProgress } from './rivals';
import { amount, an } from '../numText';
import { MARGIN_SEE_DOOR, SOUL_LAMP_RANK } from '../../data/soul';
import { senseMargin } from './sense';
import { sightManualHeld } from './soul';

// Secret realms & inheritance trials. See docs/SPEC.md (M5) §1–2.

// ── Schedule ─────────────────────────────────────────────

export interface RealmSchedule {
  open: boolean;
  openingId: number;
  opensAt: number;
  closesAt: number;
}

export function realmSchedule(def: SecretRealmDef, now: number): RealmSchedule {
  if (def.festival) return festivalRealmSchedule(def.festival, now);
  // Your own realm opens all day, by your own clock's day, and a run of it lasts its own while.
  if (def.own) {
    const day = new Date(now);
    day.setHours(0, 0, 0, 0);
    return { open: true, openingId: Math.round(day.getTime() / 86_400_000), opensAt: day.getTime(), closesAt: now + def.openMinutes * 60_000 };
  }
  const period = def.periodHours * 3_600_000;
  const openMs = def.openMinutes * 60_000;
  const offset = def.offsetHours * 3_600_000;
  const cycle = Math.floor((now - offset) / period);
  const start = cycle * period + offset;
  if (now - start < openMs) return { open: true, openingId: cycle, opensAt: start, closesAt: start + openMs };
  return { open: false, openingId: cycle + 1, opensAt: start + period, closesAt: start + period + openMs };
}

/**
 * What an entry is recorded under: the realm's own id, or for a festival's realm the festival's, so
 * breaking through to the next band does not open its realm a second time the same day.
 */
function entryKey(def: SecretRealmDef): string {
  return def.festival ? `festival:${def.festival}` : def.id;
}

/**
 * The number an entry at this opening is recorded as: the opening's own, or its day's for a realm that
 * takes one entry a day. The day's number is what a 24 hour opening's was, so an old save reads the same.
 */
function entryOpening(def: SecretRealmDef, openingId: number): number {
  return def.oncePerDay ? Math.floor((openingId * def.periodHours) / 24) : openingId;
}

/** A secret realm by its id: one of the world's, a festival's, or the one you shaped. */
export function realmDef(state: GameState, id: string): SecretRealmDef | null {
  return id === OWN_REALM_ID ? ownRealmDef(state) : (SECRET_REALM_BY_ID[id] ?? null);
}

/** The secret realms listed for you: your own, the festival's realm for your band while a festival is on, and every realm on its clock. */
export function visibleRealms(state: GameState, now: number): SecretRealmDef[] {
  const fest = festivalRealmFor(state, now);
  const own = ownRealmDef(state);
  return [...(own ? [own] : []), ...(fest ? [fest] : []), ...SECRET_REALMS];
}

export function entryRequirements(g: GameContext, def: SecretRealmDef, now: number): { label: string; met: boolean }[] {
  const s = g.state;
  const sched = realmSchedule(def, now);
  return [
    { label: `Realm: ${realmTitle(def.minRealm)} to ${realmTitle(def.maxRealm)}`, met: s.player.realm >= def.minRealm && s.player.realm <= def.maxRealm },
    { label: def.festival ? 'The festival is on' : 'The realm is open', met: sched.open },
    { label: def.festival || def.own || def.oncePerDay ? 'Not yet entered today' : 'Not yet entered this opening', met: s.secretRealms.entered[entryKey(def)] !== entryOpening(def, sched.openingId) },
    { label: 'Not inside another realm', met: !s.secretRealms.run },
    ...(inSeclusion(s) ? [{ label: 'Out of seclusion', met: false }] : []),
    { label: 'At least 50% vitality', met: s.player.hp >= playerStats(s, g.mods()).maxHp * ENTRY_MIN_HP_PCT },
  ];
}

export function enterSecretRealm(g: GameContext, realmId: string, now: number): boolean {
  const s = g.state;
  const def = realmDef(s, realmId);
  if (!def || !entryRequirements(g, def, now).every((r) => r.met)) return false;
  const sched = realmSchedule(def, now);
  s.secretRealms.entered[entryKey(def)] = entryOpening(def, sched.openingId);
  return beginRun(g, def, sched.openingId, sched.closesAt);
}

/** The day by your own clock, for a seal's once a day. */
function sealDay(now: number): number {
  const day = new Date(now);
  day.setHours(0, 0, 0, 0);
  return Math.round(day.getTime() / 86_400_000);
}

/** What a seal's use today is recorded under, beside the realm's own openings. */
const sealKey = (def: SecretRealmDef) => `seal:${def.id}`;

/** Why you cannot open this realm with its seal now, or null. */
export function sealBlocker(g: GameContext, def: SecretRealmDef, now: number): string | null {
  const s = g.state;
  if (def.festival || def.own || itemCount(s, sealItemId(def.id)) <= 0) return 'You hold no seal for it.';
  if (s.player.realm < def.minRealm) return `Its seal opens it from ${realmTitle(def.minRealm)}.`;
  if (s.secretRealms.entered[sealKey(def)] === sealDay(now)) return 'Its seal has opened it once today already.';
  if (s.secretRealms.run) return 'You are inside another realm.';
  if (inSeclusion(s)) return 'You are sealed in seclusion. Break it first.';
  if (s.player.hp < playerStats(s, g.mods()).maxHp * ENTRY_MIN_HP_PCT) return 'You need at least half your vitality.';
  return null;
}

/** Open a realm with its seal: once a day, at any hour, for as long as one of its openings lasts. */
export function enterWithSeal(g: GameContext, realmId: string, now: number): boolean {
  const s = g.state;
  const def = realmDef(s, realmId);
  if (!def || sealBlocker(g, def, now)) return false;
  s.secretRealms.entered[sealKey(def)] = sealDay(now);
  g.log(`🔏 The seal of the ${def.name} cracks open a door that was not there.`, 'info');
  return beginRun(g, def, -sealDay(now), now + def.openMinutes * 60_000);
}

/** Why a fight cannot start now: you are inside a secret realm, which is a fight of its own. */
export function realmFightBlocker(state: GameState): string | null {
  const def = currentRealm(state);
  return def ? `You are inside the ${def.name}. Leave it first.` : null;
}

function beginRun(g: GameContext, def: SecretRealmDef, openingId: number, closesAt: number): boolean {
  const s = g.state;
  const realmId = def.id;
  // One dangerous encounter at a time: a hunt, a dungeon or an invasion under way stops at the door,
  // and the vitality it left you with is the vitality you carry in (review F35).
  const a = s.action;
  if (a && (a.type === 'combat' || a.type === 'dungeon' || a.type === 'invasion')) {
    // A dungeon's floor and paid entry wait for you, as they do whenever a run is left.
    pauseDungeon(s);
    s.action = null;
    s.combat = null;
    s.buffs = s.buffs.filter((b) => b.kind !== 'technique');
    g.log('You break off the fight to step into the secret realm.', 'info');
  }
  const run: SecretRealmRun = {
    realmId,
    openingId,
    closesAt,
    floor: 1,
    hp: s.player.hp,
    supplies: SUPPLY_USES,
    bag: {},
    secured: {},
    bagStones: 0,
    securedStones: 0,
    steleUsed: false,
    event: { type: 'beast', resolved: false, result: null, success: null },
  };
  run.event = pickFloor(g, def, run);
  s.secretRealms.run = run;
  addStat(s, 'secretRealmRuns');
  feedDaos(g, ['origin', 'primordial'], 200 * (1 + s.player.realm));
  g.log(`${def.icon} You pass through the seal into the ${def.name}.`, 'realm');
  return true;
}

// ── Floors ───────────────────────────────────────────────

function pickFloor(g: GameContext, def: SecretRealmDef, run: SecretRealmRun, floor = run.floor): FloorEvent {
  const s = g.state;
  const base = { resolved: false, result: null, success: null };
  if (floor >= def.floors) return { type: 'guardian', monsterId: def.guardian, ...base };
  const rivals = livingRivals(s).filter((r) => {
    const c = rivalCultivation(s, r);
    return c.realm >= def.minRealm && c.realm <= def.maxRealm;
  });
  const types = (Object.keys(FLOOR_WEIGHTS) as Exclude<FloorType, 'guardian'>[]).filter((t) => {
    if (t === 'spring') return floor > 1;
    if (t === 'stele') return floor >= STELE_MIN_FLOOR && !run.steleUsed;
    if (t === 'rival') return rivals.length > 0;
    // A fork leads on to a floor of its own on each side, so never on the floor before the guardian,
    // and never straight into another fork.
    if (t === 'fork') return floor > 1 && floor + 1 < def.floors && run.event?.type !== 'fork';
    return true;
  });
  const type = weightedPick(s.rng, types, (t) => FLOOR_WEIGHTS[t]);
  if (type === 'beast') return { type, monsterId: def.monsters[randInt(s.rng, 0, def.monsters.length - 1)], ...base };
  if (type === 'rival') return { type, rivalId: rivals[randInt(s.rng, 0, rivals.length - 1)].id, ...base };
  if (type === 'trap') {
    const kinds = Object.keys(TRAPS) as TrapKind[];
    return { type, trap: kinds[randInt(s.rng, 0, kinds.length - 1)], ...base };
  }
  if (type === 'fork') {
    // Two passages to two different floors, rolled now, so seeing into one shows what is truly there.
    const routes: FloorEvent[] = [];
    for (let tries = 0; routes.length < FORK_PASSAGES.length && tries < 20; tries++) {
      const r = pickFloor(g, def, { ...run, event: { type: 'fork', ...base } }, floor + 1);
      if (r.type !== 'fork' && !routes.some((x) => x.type === r.type)) routes.push(r);
    }
    while (routes.length < FORK_PASSAGES.length) routes.push({ type: 'beast', monsterId: def.monsters[0], ...base });
    // A Sense margin of 300 over the realm's beasts sees behind both doors at once.
    const door = senseMargin(s, def.maxRealm) >= MARGIN_SEE_DOOR;
    return { type, routes, seen: routes.map(() => door), ...base };
  }
  return { type, ...base };
}

/** What can be told of a fork's passage now: the faint hint, once seen into. */
export function passageHint(ev: FloorEvent, i: number): string | null {
  const r = ev.routes?.[i];
  if (!r || !ev.seen?.[i] || r.type === 'fork' || r.type === 'guardian') return null;
  if (r.type === 'beast' && r.monsterId) return `${FORK_HINTS.beast}: ${an(realmBeast(r.monsterId).name)}`;
  if (r.type === 'rival' && r.rivalId) return `${FORK_HINTS.rival}: ${RIVAL_BY_ID[r.rivalId]?.name ?? 'a rival'}`;
  return FORK_HINTS[r.type];
}

/** The Soul Lamp lights a passage (Soul Lamp on, for Clarity); a Sight Soul Manual reads one echo free a fork. */
export function forkSight(state: GameState): { lamp: boolean; echo: boolean } {
  return { lamp: state.soul.rank >= SOUL_LAMP_RANK, echo: sightManualHeld(state) };
}

export function currentRealm(state: GameState): SecretRealmDef | null {
  return state.secretRealms.run ? realmDef(state, state.secretRealms.run.realmId) : null;
}

function maxHp(g: GameContext): number {
  return playerStats(g.state, g.mods()).maxHp;
}

/**
 * Slipping past a beast: harder each floor, to a ceiling. It rose 3% a floor without one, past 100%
 * on floor 20, so the deepest floors of the longest realms could never be sneaked (and showed -16%).
 */
export function sneakDifficulty(floor: number): number {
  return Math.min(0.85, 0.4 + floor * 0.03);
}

function treasureDifficulty(floor: number): number {
  return Math.min(0.8, 0.35 + floor * 0.02);
}

/** Beasts grow stronger floor by floor; the guardian (already a boss) has its own fixed multiplier. */
function monsterScale(floor: number, guardian: boolean): number {
  return guardian ? GUARDIAN_SCALE : 1 + MONSTER_SCALE_PER_FLOOR * (floor - 1);
}

/**
 * What a fight's odds count, said under the choices (NorrynNovis saw 0% against a guardian beaten
 * every time, 2026-12-10). The odds are an estimate from trial fights of the two sides' power; the
 * math is unchanged, only said.
 */
export const FIGHT_ODDS_NOTE =
  'Fight odds are an estimate from trial fights of your power against theirs: attack, defence, speed, accuracy and evasion, critical strikes, and your vitality as it stands. Sustain such as lifesteal and regeneration is not counted.';

/** The note for a floor that offers a fight, or null. */
export function fightOddsNote(type: string): string | null {
  return type === 'beast' || type === 'guardian' || type === 'rival' ? FIGHT_ODDS_NOTE : null;
}

export interface FloorChoice {
  id: string;
  label: string;
  odds: number | null;
  detail?: string;
  /** The choice cannot fail (Truth Unity on a treasure search): show "Guaranteed" instead of a chance. */
  guaranteed?: boolean;
}

/**
 * The odds of answering a trap by its stat (docs/TRAPS-AND-WEATHER-PLAN.md). Blades: your evasion
 * against the aim of the realm's beasts at this floor. An illusion: your sense margin over the realm,
 * a little more asked each floor.
 */
export function trapOdds(g: GameContext, def: SecretRealmDef, floor: number, kind: TrapKind): number {
  let odds: number;
  if (TRAPS[kind].stat === 'evasion') {
    const aim = monsterDuelStats(realmBeast(def.monsters[0]), monsterScale(floor, false)).accuracy;
    odds = 1 - hitChance(aim, floorFighter(g).evasion);
  } else {
    odds = 0.5 + (senseMargin(g.state, def.maxRealm) - ILLUSION_MARGIN_PER_FLOOR * floor) / ILLUSION_MARGIN_SPAN;
  }
  return Math.max(TRAP_ODDS_MIN, Math.min(TRAP_ODDS_MAX, odds));
}

/** Share of maximum vitality a failed treasure search costs: the trap, less what Truth lets you foresee. One number for the preview and the outcome. */
export function trapDamage(state: GameState): number {
  return TRAP_DAMAGE * (1 - abilityValue(state, 'truth') / 100);
}

function vitalityPct(frac: number): string {
  return `${Math.round(frac * 1000) / 10}%`;
}

export function floorChoices(g: GameContext): FloorChoice[] {
  const s = g.state;
  const run = s.secretRealms.run;
  const def = currentRealm(s);
  if (!run || !def) return [];
  const ev = run.event;
  if (ev.resolved) {
    return [
      ...(run.floor < def.floors ? [{ id: 'deeper', label: `Push deeper to floor ${run.floor + 1}`, odds: null }] : []),
      { id: 'leave', label: 'Leave with your treasures', odds: null },
    ];
  }
  const luck = effectiveLuck(s, g.mods());
  const fight = (monsterId: string, guardian: boolean) =>
    fightOdds(floorFighter(g), run.hp, monsterDuelStats(realmBeast(monsterId), monsterScale(run.floor, guardian)), REALM_FIGHT_MAX_SEC);
  switch (ev.type) {
    case 'beast':
      return [
        { id: 'fight', label: `Fight the ${realmBeast(ev.monsterId!).name}`, odds: fight(ev.monsterId!, false) },
        { id: 'sneak', label: 'Sneak past', odds: luckCheckOdds(luck, sneakDifficulty(run.floor)), detail: 'Failure forces the fight' },
      ];
    case 'herbs':
      return [
        { id: 'gather', label: 'Gather the herbs', odds: luckCheckOdds(luck, 0.3), detail: `Failure: thorns for ${vitalityPct(HERB_FAIL_DAMAGE)} vitality` },
        { id: 'skip', label: 'Move on', odds: null },
      ];
    case 'treasure': {
      const sure = atUnity(s, 'truth');
      return [
        sure
          ? { id: 'search', label: 'Search the chamber', odds: 1, guaranteed: true }
          : { id: 'search', label: 'Search the chamber', odds: luckCheckOdds(luck, treasureDifficulty(run.floor)), detail: `Failure: a trap for ${vitalityPct(trapDamage(s))} vitality` },
        { id: 'skip', label: 'Leave it', odds: null },
      ];
    }
    case 'trap': {
      const t = TRAPS[ev.trap ?? 'blades'];
      return [
        { id: 'answer', label: t.answer, odds: trapOdds(g, def, run.floor, ev.trap ?? 'blades'), detail: `${t.stat === 'evasion' ? 'Your evasion' : 'Your spiritual sense'}. Failure: ${vitalityPct(trapDamage(s))} vitality, and nothing found` },
        { id: 'force', label: 'Force your way through', odds: null, detail: `${vitalityPct(TRAP_FORCE_DAMAGE)} vitality, nothing found` },
      ];
    }
    case 'spring':
      return [{ id: 'rest', label: 'Rest in the spring', odds: null, detail: '+40% vitality, +3 purity' }];
    case 'stele':
      return [
        { id: 'trial', label: 'Take the inheritance trial', odds: null },
        { id: 'skip', label: 'Walk past the stele', odds: null },
      ];
    case 'rival':
      return [
        { id: 'duel', label: `Duel ${RIVAL_BY_ID[ev.rivalId!].name} for ${pronouns(RIVAL_BY_ID[ev.rivalId!].gender).their} haul`, odds: duelOdds(g, ev.rivalId!) },
        { id: 'skip', label: `Avoid ${pronouns(RIVAL_BY_ID[ev.rivalId!].gender).them}`, odds: null },
      ];
    case 'fork': {
      const sight = forkSight(s);
      const echoUsed = ev.seen?.some(Boolean) ?? false;
      const out: FloorChoice[] = FORK_PASSAGES.map((name, i) => ({
        id: `take${i}`,
        label: `Take ${name}`,
        odds: null,
        detail: passageHint(ev, i) ?? 'you cannot tell what lies beyond',
      }));
      FORK_PASSAGES.forEach((name, i) => {
        if (ev.seen?.[i]) return;
        if (sight.echo && !echoUsed) out.push({ id: `echo${i}`, label: `Read the echo of ${name}`, odds: null, detail: 'your Sight manual, once a fork' });
        else if (sight.lamp) out.push({ id: `lamp${i}`, label: `Light the Soul Lamp down ${name}`, odds: null, detail: `${LAMP_CLARITY} Clarity, you have ${Math.floor(s.soul.clarity)}` });
      });
      return out;
    }
    case 'guardian':
      return [
        { id: 'fight', label: `Challenge the guardian, ${realmBeast(ev.monsterId!).name}`, odds: fight(ev.monsterId!, true) },
        { id: 'leave', label: 'Leave with your treasures', odds: null },
      ];
  }
}

function giveBag(run: SecretRealmRun, itemId: string, qty: number): void {
  run.bag[itemId] = (run.bag[itemId] ?? 0) + qty;
}

function rollWeighted(g: GameContext, table: WeightedItem[], bonusQty = 0): { itemId: string; qty: number } {
  const pick = weightedPick(g.state.rng, table, (e) => e.weight);
  return { itemId: pick.itemId, qty: randInt(g.state.rng, pick.min, pick.max) + bonusQty };
}

function passLuck(g: GameContext, difficulty: number): boolean {
  return luckyRoll(g.state.rng, effectiveLuck(g.state, g.mods())) >= difficulty;
}

function hurt(g: GameContext, run: SecretRealmRun, pct: number): boolean {
  run.hp -= maxHp(g) * pct;
  return run.hp > 0;
}

type FightOutcome = 'won' | 'withdrew' | 'ejected';

/** Dying ejects you; a fight you cannot finish in time means withdrawing empty-handed. */
function resolveFight(g: GameContext, def: SecretRealmDef, run: SecretRealmRun, monsterId: string, guardian: boolean): FightOutcome {
  const s = g.state;
  const m = realmBeast(monsterId);
  const enemy = monsterDuelStats(m, monsterScale(run.floor, guardian));
  const r = simulateFight(s.rng, floorFighter(g), run.hp, enemy, enemy.maxHp, REALM_FIGHT_MAX_SEC);
  run.hp = r.playerHp;
  if (r.died) {
    // A Phoenixkin's ember feathers burn in place of you, once until they grow back (systems/races.ts):
    // you stand again, and the fight is not won, so you withdraw from it alive.
    const ember = burnEmbers(g, maxHp(g));
    if (ember > 0) {
      run.hp = ember;
      run.event.success = false;
      run.event.result = `The ${m.name} strikes you down, and your ember feathers burn in your place. You withdraw, alive.`;
      return 'withdrew';
    }
    eject(g, `The ${m.name} strikes you down.`);
    return 'ejected';
  }
  if (!r.won) {
    run.event.success = false;
    run.event.result = `You cannot overcome the ${m.name} and withdraw, wounded but alive.`;
    return 'withdrew';
  }
  if (guardian) {
    // The Sunken Sutra Library's guardian finds a Void Root (systems/namedRoots.ts).
    onGuardianFelled(g, def.id);
    const prize = rollWeighted(g, def.guardianLoot);
    giveBag(run, prize.itemId, prize.qty);
    // And the core of its realm (roadmap stage 47, data/beastCores.ts).
    const core = coreId(coreTierOf(m.realm));
    const cores = randInt(s.rng, GUARDIAN_CORE_QTY[0], GUARDIAN_CORE_QTY[1]);
    giveBag(run, core, cores);
    run.bagStones += Math.round(m.spiritStones[1] * 2);
    run.event.result = `The guardian falls! Its treasure is yours: ${prize.qty}× ${ITEMS[prize.itemId].name}, and ${cores}× ${ITEMS[core].name}.`;
  } else {
    const bonus = 1 + 0.05 * run.floor;
    const found: string[] = [];
    for (const l of m.loot) {
      if (!chance(s.rng, Math.min(1, l.chance * bonus))) continue;
      const qty = randInt(s.rng, l.min, l.max);
      giveBag(run, l.itemId, qty);
      found.push(`${qty}× ${ITEMS[l.itemId].name}`);
    }
    run.bagStones += Math.round(((m.spiritStones[0] + m.spiritStones[1]) / 2) * (1 + 0.1 * run.floor));
    run.event.result = `You defeat the ${m.name}${found.length ? ` and take ${found.join(', ')}` : ''}.`;
  }
  return 'won';
}

/**
 * The path level the Trial of the Path asks: ten levels a realm, but never more than three fifths of
 * what a path can reach when this secret realm first opens. It was ten a realm without end, which from Earth Immortal asked
 * for a level past 99 that no path can hold.
 */
export function trialPathLevel({ minRealm: realm }: Pick<SecretRealmDef, 'minRealm'>): number {
  return Math.min(10 + 10 * realm, Math.floor(REALMS[Math.min(realm, REALMS.length - 1)].skillCap * 0.6));
}
/** How far past your stage the will that sealed the realm stands, in realms. */
const TRIAL_PATH_EDGE = 0.15;

/** Whom the Trial of the Path sets against you: the realm's own measure, a little past your stage. */
export function trialSealer(state: GameState) {
  return statsAtProgress(playerProgress(state) + TRIAL_PATH_EDGE, 1, null, 'qi', 'human');
}
/** The least talent the Trial of Talent counts: about one roll in eighteen passes on it, more with luck. */
const TRIAL_TALENT_FLOOR = 0.9;

function resolveTrial(g: GameContext, def: SecretRealmDef, run: SecretRealmRun): void {
  const s = g.state;
  run.steleUsed = true;
  addStat(s, 'inheritanceTrials');
  const luck = effectiveLuck(s, g.mods());
  const kind = (['heart', 'path', 'talent'] as const)[randInt(s.rng, 0, 2)];
  let passed = false;
  let name = '';
  // Why it was failed, said: "judges you unworthy" alone left a player failing every trial with no
  // idea what any of them weighed (mrityunjay).
  let why = '';
  if (kind === 'heart') {
    name = 'Trial of the Heart';
    passed = s.player.daoHeart + luckyRoll(s.rng, luck) * 30 >= 75;
    why = 'your Dao Heart wavered. A steadier heart (and luck) carries it.';
  } else if (kind === 'path') {
    name = 'Trial of the Path';
    const need = trialPathLevel(def);
    if (pathLevel(s, s.player.activePath) < need) {
      why = `your path is not yet level ${need}.`;
    } else {
      // The will that sealed the realm, as a cultivator a little past your stage: the realm's own
      // measure, so a cultivator stronger than their realm passes. It was an echo of you made a
      // tenth stronger, which no amount of strength could beat more than half the time.
      const me = playerDuelStats(g);
      const sealer = trialSealer(s);
      passed = simulateFight(s.rng, me, me.maxHp, sealer, sealer.maxHp, REALM_FIGHT_MAX_SEC).won;
      why = 'the will that sealed this realm beat you in the fight. Grow stronger and come again.';
    }
  } else {
    name = 'Trial of Talent';
    // The poorest root keeps a slim chance: a pseudo root's talent could never reach the mark at all.
    passed = luckyRoll(s.rng, luck) * Math.max(TRIAL_TALENT_FLOOR, talentMultiplier(s)) >= 0.85;
    why = 'your root’s grade and your luck fell short. Purity does not count here.';
  }

  if (!passed) {
    if (kind === 'heart') s.player.daoHeart = Math.max(0, s.player.daoHeart - 2);
    if (kind === 'path') hurt(g, run, 0.2);
    run.event.success = false;
    run.event.result = `${name}: the inheritance judges you unworthy: ${why}`;
    return;
  }

  addStat(s, 'inheritancesWon');
  run.event.success = true;
  if (kind === 'talent' && currentRank(s) < HEAVEN_RANK) {
    const physique = weightedPick(s.rng, GIFT_PHYSIQUES, (p) => p.weight);
    awakenInnate(g, physique.id);
    run.event.result = `${name}: the inheritance reshapes your body. You awaken the ${physique.name}!`;
    g.log(`Your body awakens: ${physique.name}!`, 'realm');
    return;
  }
  const prize = rollWeighted(g, def.inheritance);
  // An inheritance can never be lost, so it goes straight to the storage ring. It waited with the
  // secured haul until the realm was left, and a player looking for it in the ring meanwhile thought
  // it was gone (AaruOP).
  addItem(s, prize.itemId, prize.qty);
  run.event.result = `${name}: you are deemed worthy and receive ${ITEMS[prize.itemId].name}. It is in your storage ring.`;
  // Said to be in the ring already, apart from the haul: a player saw another Method in the haul when
  // they left and took it for the inheritance swapped (Inner Sect Janitor Elder, 2026-11-23).
  g.log(`Inheritance received: ${ITEMS[prize.itemId].name}! It is already in your Storage Ring, apart from the haul.`, 'loot');
}

export function useSupplies(g: GameContext, run: SecretRealmRun): void {
  const s = g.state;
  const id = s.autoHeal.itemId;
  const max = maxHp(g);
  // As auto-heal in a fight (combat.ts, autoHealHolds): no pill over the toxicity limit until near death.
  while (id && run.supplies > 0 && run.hp < max * 0.5 && itemCount(s, id) > 0 && healAmount(id) > 0 && !autoHealHolds(g, run.hp / max)) {
    // A pill is paid for as any dose is (inventory.ts, takeDose): its strength after toxicity and your
    // resistance to it, its toxicity after the Dao of Medicine and the season, and the resistance it
    // leaves. It heals the expedition's own vitality, not yours outside it. A dish heals in full.
    const efficacy = ITEMS[id].pill ? takeDose(g, id, true) : (removeItem(s, id, 1), 1);
    run.hp = Math.min(max, run.hp + healAmount(id) * efficacy * (ITEMS[id].pill ? pillHealShare(s) : 1));
    run.supplies--;
  }
}

function secureBag(run: SecretRealmRun): void {
  for (const [id, qty] of Object.entries(run.bag)) run.secured[id] = (run.secured[id] ?? 0) + qty;
  run.bag = {};
  run.securedStones += run.bagStones;
  run.bagStones = 0;
}

function finishRun(g: GameContext, run: SecretRealmRun, reason: string, kind: 'success' | 'warning' | 'danger'): void {
  const s = g.state;
  for (const [id, qty] of Object.entries(run.secured)) addItem(s, id, qty);
  earnStones(s, run.securedStones, 'Secret realms');
  s.player.hp = Math.max(1, Math.min(maxHp(g), run.hp));
  const haul = Object.entries(run.secured).map(([id, qty]) => `${qty}× ${ITEMS[id].name}`);
  g.log(`${reason} Haul: ${amount(run.securedStones)} spirit stones${haul.length ? `, ${haul.join(', ')}` : ''}.`, kind);
  s.secretRealms.run = null;
}

export function exitRealm(g: GameContext, reason: string): void {
  const run = g.state.secretRealms.run;
  if (!run) return;
  secureBag(run);
  finishRun(g, run, reason, 'success');
}

function eject(g: GameContext, reason: string): void {
  const s = g.state;
  const run = s.secretRealms.run;
  if (!run) return;
  let lost = Object.keys(run.bag).length + (run.bagStones > 0 ? 1 : 0);
  // Gentle Fate (Imprint Tree): a rescue earned keeps half the bag.
  const saved = lost ? useRescue(g, run.bag, run.bagStones) : null;
  run.bag = {};
  run.bagStones = 0;
  if (saved) {
    run.bag = saved.bag;
    run.bagStones = saved.stones;
    secureBag(run);
    lost = 0;
  }
  run.hp = Math.max(1, run.hp);
  s.buffs = s.buffs.filter((b) => b.id !== 'expulsionWounds');
  s.buffs.push({
    id: 'expulsionWounds', name: 'Expulsion Wounds', kind: 'injury', remainingSec: EXPULSION_INJURY_SEC,
    modifiers: [{ key: 'cultivationPct', value: -20 }, { key: 'attackPct', value: -10 }],
  });
  g.invalidate();
  addStat(s, 'secretRealmEjections');
  finishRun(g, run, `${reason} The realm hurls you out${lost ? ', and your unsecured bag is lost' : ''}.`, 'danger');
}

export function chooseFloor(g: GameContext, choiceId: string, now: number): void {
  const s = g.state;
  const run = s.secretRealms.run;
  const def = currentRealm(s);
  if (!run || !def) return;
  if (now >= run.closesAt) {
    exitRealm(g, 'The realm closes and spits you out, clutching your bag.');
    return;
  }
  const ev = run.event;

  // At a fork, seeing down a passage does not take it: by the Soul Lamp's light, or the Sight manual's echo.
  if (ev.type === 'fork' && !ev.resolved && /^(lamp|echo)\d$/.test(choiceId)) {
    const i = Number(choiceId.slice(-1));
    const sight = forkSight(s);
    if (!ev.seen || ev.seen[i]) return;
    if (choiceId.startsWith('echo')) {
      if (!sight.echo || ev.seen.some(Boolean)) return;
    } else {
      if (!sight.lamp || s.soul.clarity < LAMP_CLARITY) return;
      s.soul.clarity -= LAMP_CLARITY;
    }
    ev.seen = ev.seen.map((x, j) => x || j === i);
    ev.result = `Down ${FORK_PASSAGES[i]}: ${passageHint(ev, i)}.`;
    ev.success = true;
    return;
  }

  if (ev.resolved) {
    if (choiceId === 'leave') exitRealm(g, `You step out of the ${def.name}.`);
    if (choiceId === 'deeper' && run.floor < def.floors) {
      run.floor++;
      run.event = run.next ?? pickFloor(g, def, run);
      run.next = undefined;
      const best = s.secretRealms.bestFloor;
      best[def.id] = Math.max(best[def.id] ?? 0, run.floor);
    }
    return;
  }

  const max = maxHp(g);
  // A trap blocks the way: only answering it or forcing through gets past.
  if (ev.type === 'trap' && choiceId !== 'answer' && choiceId !== 'force') return;
  switch (`${ev.type}:${choiceId}`) {
    case 'beast:fight':
      if (resolveFight(g, def, run, ev.monsterId!, false) === 'ejected') return;
      break;
    case 'beast:sneak':
      if (passLuck(g, sneakDifficulty(run.floor))) ev.result = 'You slip past unseen.';
      else if (resolveFight(g, def, run, ev.monsterId!, false) === 'ejected') return;
      else ev.result = `It notices you! ${ev.result}`;
      break;
    case 'herbs:gather':
      if (passLuck(g, 0.3)) {
        const herb = rollWeighted(g, def.herbs, Math.floor(run.floor / 3));
        giveBag(run, herb.itemId, herb.qty);
        ev.result = `You gather ${herb.qty}× ${ITEMS[herb.itemId].name}.`;
      } else {
        ev.result = 'Poisoned thorns tear at you.';
        if (!hurt(g, run, HERB_FAIL_DAMAGE)) return eject(g, ev.result);
      }
      break;
    case 'treasure:search':
      if (atUnity(g.state, 'truth') || passLuck(g, treasureDifficulty(run.floor))) {
        const t = rollWeighted(g, def.treasures);
        giveBag(run, t.itemId, t.qty);
        ev.result = `Hidden in the dust: ${t.qty}× ${ITEMS[t.itemId].name}!`;
      } else {
        ev.result = 'A trap formation erupts around you.';
        // What Is So: you saw it coming.
        if (!hurt(g, run, trapDamage(g.state))) return eject(g, ev.result);
      }
      break;
    case 'trap:answer': {
      const kind = ev.trap ?? 'blades';
      const t = TRAPS[kind];
      if (chance(s.rng, trapOdds(g, def, run.floor, kind))) {
        const found = rollWeighted(g, def.treasures);
        giveBag(run, found.itemId, found.qty);
        ev.success = true;
        ev.result = `${t.passed} Beyond it: ${found.qty}× ${ITEMS[found.itemId].name}.`;
        addStat(s, 'trapsPassed');
      } else {
        ev.success = false;
        ev.result = `${t.sprung} You get through, with nothing.`;
        if (!hurt(g, run, trapDamage(s))) return eject(g, t.sprung);
      }
      break;
    }
    case 'trap:force':
      ev.success = false;
      ev.result = 'You take the trap on your body and walk through it, bleeding.';
      if (!hurt(g, run, TRAP_FORCE_DAMAGE)) return eject(g, 'The trap is more than your body can take.');
      break;
    case 'spring:rest':
      run.hp = Math.min(max, run.hp + max * SPRING_HEAL);
      s.circulation.purity = Math.min(purityCap(g), s.circulation.purity + 3);
      ev.result = 'The spring’s qi soaks into your wounds.';
      break;
    case 'stele:trial':
      resolveTrial(g, def, run);
      if (run.hp <= 0) return eject(g, 'The trial’s backlash is too much.');
      break;
    case 'rival:duel': {
      const rival = RIVAL_BY_ID[ev.rivalId!];
      if (duelRival(g, rival.id).won) {
        const t = rollWeighted(g, def.treasures);
        giveBag(run, t.itemId, t.qty);
        changeRelation(g, rival.id, -5);
        ev.result = `You best ${rival.name} and take ${t.qty}× ${ITEMS[t.itemId].name} from ${pronouns(rival.gender).their} haul.`;
      } else {
        changeRelation(g, rival.id, 2);
        ev.result = `${rival.name} bests you.`;
        if (!hurt(g, run, RIVAL_LOSS_DAMAGE)) return eject(g, ev.result);
      }
      break;
    }
    case 'guardian:fight': {
      const outcome = resolveFight(g, def, run, ev.monsterId!, true);
      if (outcome === 'ejected') return;
      if (outcome === 'won') {
        s.secretRealms.clears[def.id] = (s.secretRealms.clears[def.id] ?? 0) + 1;
        addStat(s, 'secretRealmClears');
        if (def.own) addStat(s, 'ownRealmClears');
        if (def.festival) festivalGuardianBeaten(g, def.festival, run.secured);
        exitRealm(g, `${ev.result} The ${def.name} is conquered.`);
        return;
      }
      break;
    }
    case 'fork:take0':
    case 'fork:take1': {
      const i = Number(choiceId.slice(-1));
      run.next = ev.routes?.[i];
      ev.result = `You take ${FORK_PASSAGES[i]}.`;
      break;
    }
    case 'guardian:leave':
      exitRealm(g, `You leave the guardian undisturbed and step out of the ${def.name}.`);
      return;
    default:
      ev.result = 'You move on.';
  }

  ev.resolved = true;
  if (ev.success === null) ev.success = true;
  useSupplies(g, run);
  if (run.floor % SAFE_POINT_EVERY === 0) {
    secureBag(run);
    ev.result = `${ev.result} This is a safe point, your bag is secured.`;
  }
}

/**
 * The secret realm a cultivator should know about next: one of their band that is open now and not
 * yet entered, or else the one of their band that opens soonest. A player missed every realm in a
 * whole life because nothing said when they opened; the cultivation page and the log say so now.
 */
export function nextRealmFor(state: GameState, now: number): { def: SecretRealmDef; open: boolean; at: number } | null {
  // A festival's realm, open today and not yet entered, comes first: it will not be back for a year.
  const fest = festivalRealmFor(state, now);
  if (fest) {
    const sched = realmSchedule(fest, now);
    if (state.secretRealms.entered[entryKey(fest)] !== sched.openingId) return { def: fest, open: true, at: sched.closesAt };
  }
  const band = SECRET_REALMS.filter((d) => state.player.realm >= d.minRealm && state.player.realm <= d.maxRealm);
  const open = band
    .map((def) => ({ def, sched: realmSchedule(def, now) }))
    .find(({ def, sched }) => sched.open && state.secretRealms.entered[def.id] !== entryOpening(def, sched.openingId));
  if (open) return { def: open.def, open: true, at: open.sched.closesAt };
  // A realm open now but already entered is next worth knowing about at its following opening.
  const nextOpening = (def: SecretRealmDef) => {
    const sched = realmSchedule(def, now);
    const period = def.periodHours * 3_600_000;
    let at = sched.open ? sched.opensAt + period : sched.opensAt;
    let id = sched.open ? sched.openingId + 1 : sched.openingId;
    // Entered today already: the day's other opening is of no use.
    while (state.secretRealms.entered[def.id] === entryOpening(def, id)) {
      at += period;
      id++;
    }
    return at;
  };
  const soonest = band.map((def) => ({ def, at: nextOpening(def) })).sort((a, b) => a.at - b.at)[0];
  return soonest ? { def: soonest.def, open: false, at: soonest.at } : null;
}

/** How long before an opening the log gives warning. */
export const REALM_WARNING_MS = 30 * 60_000;

/**
 * Put a realm's opening in the log, half an hour ahead and again as it opens, for the realms of
 * your band. `since` is the last time this ran; anything that happened between then and now is
 * announced once. Nothing is saved: a reload simply looks again from the moment it loaded.
 */
export function announceRealms(g: GameContext, since: number, now: number): void {
  if (!(since < now)) return;
  const s = g.state;
  for (const def of SECRET_REALMS) {
    if (s.player.realm < def.minRealm || s.player.realm > def.maxRealm) continue;
    const sched = realmSchedule(def, now);
    const opensAt = sched.opensAt;
    if (sched.open && since < opensAt) g.log(`🌀 The ${def.name} has opened. It stays open ${def.openMinutes} minutes: Combat, World Events.`, 'realm');
    else if (!sched.open && since < opensAt - REALM_WARNING_MS && now >= opensAt - REALM_WARNING_MS) {
      g.log(`🌀 The ${def.name} opens in half an hour.`, 'info');
    }
  }
}

export function checkRealmClosing(g: GameContext, now: number): void {
  const run = g.state.secretRealms.run;
  if (run && now >= run.closesAt) exitRealm(g, 'The realm closes and spits you out, clutching your bag.');
}

/**
 * Now and then a cleared dungeon's chest holds a secret realm's seal you do not have: one whose realms
 * you have reached, the nearer your own the likelier.
 */
export function rollRealmSeal(g: GameContext): void {
  const s = g.state;
  if (!chance(s.rng, SEAL_DROP_CHANCE)) return;
  const realm = s.player.realm;
  const missing = SECRET_REALMS.filter((r) => r.minRealm <= realm && itemCount(s, sealItemId(r.id)) <= 0);
  if (!missing.length) return;
  const away = (r: SecretRealmDef) => Math.max(0, realm - r.maxRealm);
  const def = weightedPick(s.rng, missing, (r) => 1 / (1 + away(r)));
  addItem(s, sealItemId(def.id), 1);
  g.log(`🔏 Under the chest's lining lies the Seal of the ${def.name.replace(/^The /, '')}. It opens that realm once a day, whenever you choose.`, 'loot');
}
