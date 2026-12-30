// A land's terror, met in its lair and fought by hand in the Steam world, as a hunting ground's king is (hunts.ts).
//
// It adds no rule. Whether its lair is open to them is the website's (systems/wilds.ts, terrorBlocker: found, not dead, in its
// land, out of any secret realm, and at least half their vitality to go in); how strong it is, how much of it is left when they
// have studied it, every blow either way, what it leaves and the town's bounty are the website's own numbers (data/terrors.ts,
// systems/combat.ts, onTerrorSlain). A blow is rolled as the hunt on foot rolls one (systems/hunt.ts) and as the raid at the
// gate does for a foe that is no hunted animal (systems/raid.ts). What they were doing idle goes on, and is not changed by the
// kill. How much of it is left is kept here, so the kill is the engine's word. Nothing new in the save.
import { BACKLASH_WINDOW_SEC, LAST_STAND_BELOW, LAST_STAND_SPEED, SHELL_EVERY_SEC, SHELL_SEC, SHELL_TAKES, TIDE_DRAIN_PCT, TIDE_EVERY_SEC, TIDE_MAX_STACKS } from '../data/bossHabits';
import { MONSTERS, PATHS } from '../data/combat';
import { BURST, FOE_REACH, FOE_WINDUP_SEC, GROUND_RADIUS, AGGRO_RADIUS, HERD_RETURN_SEC, STRIKE_REACH, STRIKE_SEC } from '../data/hunt';
import { ITEMS } from '../data/items';
import { REGION_MAP_BY_ID } from '../data/map';
import { realmStageName, realmTitle } from '../data/realms';
import { TERROR_BY_REGION, TERROR_MIN_HP, TERROR_STUDIED_HP, isTerror } from '../data/terrors';
import type { DamageType, MonsterDef } from '../data/types';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import { addStat, type GameState } from '../engine/state';
import { skinSoftens } from '../engine/systems/bodyRoad';
import { claimFamiliar } from '../engine/systems/carryRecords';
import { backlashOf, blowAt, blowFrom, fightHabit, killExperience, killSpoils } from '../engine/systems/combat';
import { turnDefeatAside } from '../engine/systems/favours';
import { beltArt, burstCost, castByHand, type HandArt, type HandBlow } from '../engine/systems/hunt';
import { healings } from '../engine/systems/inventory';
import { currentRegionId, isTravelling, regionName } from '../engine/systems/map';
import { duelPower, powerAgainst } from '../engine/systems/power';
import { monsterDuelStats } from '../engine/systems/quickFight';
import { playerDuelStats } from '../engine/systems/rivals';
import { onTerrorSlain, terrorBlocker, terrorHabitLine, terrorOf } from '../engine/systems/wilds';
import { playerStats } from '../engine/stats';
import { powerTone } from '../ui/powerTone';

const SLACK_MS = 120;
/**
 * What each stack of venom drains a second in a fight by hand, as a share of their vitality. Less than the website's
 * TIDE_DRAIN_PCT: a fight by hand lasts minutes, and out there they mend 2% a second, so five stacks at the website's 0.5
 * took 30% a minute and drove off people the blows never touched (measured 2026-12-26, unity/out/overhaul/e1/damage.cjs).
 * At this it stops their mending and takes about 6% a minute more.
 */
export const HAND_TIDE_DRAIN_PCT = 0.42;
/** Fought once a life: when it is down, it does not come back. */
const NEVER_SEC = 1e7;
/** hunts.ts, SKIN_ENCOUNTER_SEC in systems/hunt.ts: a foe met again after a minute's quiet is a new encounter. */
const SKIN_ENCOUNTER_SEC = 60;

export interface Told { refused: string; lines: string[]; crit: boolean; hit: boolean; amount: string; part: number; fell: boolean; got: string; stun: number }
const none = (why: string): Told => ({ refused: why, lines: [], crit: false, hit: false, amount: '', part: -1, fell: false, got: '', stun: 0 });

/** The land whose lair they are at, or null. */
let lair: string | null = null;
/** The fight under way: the client's number for it, and how much vitality it has left. */
let fight: { uid: string; hp: number } | null = null;
/** They went in whole enough: the website's rule of half their vitality is asked at the door, not in the middle of the fight. */
let engaged = false;
/**
 * Its habit (data/bossHabits.ts), as its page promises it and as the Combat page plays it, by the fight's own seconds, which
 * the client tells (terrorHabit): they stand still while a page is open over the fight.
 */
interface Habit { clock: number; timer: number; stacks: number; shell: number; cracked: number; lastCast: number; undone: boolean; healed: number; at: number }
let habit: Habit | null = null;
let said: string[] = [];
let strikeAt = 0;
let burstAt = 0;
let skinAt: number | null = null;

/** Another cultivator is opened: nothing of the last one's lair is theirs. */
export function forgetTerror(): void {
  lair = null;
  fight = habit = null;
  engaged = false;
  strikeAt = burstAt = 0;
  skinAt = null;
}

export function leaveLair(): void {
  lair = null;
  fight = habit = null;
  engaged = false;
}

export const atLair = (): boolean => lair !== null;
export const isLair = (id: string): boolean => isTerror(id) && !!TERROR_BY_REGION[id.slice('terror_'.length)];

/** Why its lair is not for them now, in the website's words, or empty. */
function refused(g: Game, land: string): string {
  const s = g.state;
  if (isTravelling(s)) return 'You are on the road.';
  if (currentRegionId(s) !== land) {
    // As hunts.ts says it for a ground: a land their realm cannot bear, or a journey not yet made.
    const wants = REGION_MAP_BY_ID[land]?.realmReq ?? 0;
    if (s.player.realm < wants) return `The road there would kill you. It wants ${realmTitle(wants)}.`;
    return `You have not made the journey to ${regionName(land)}. Open the map and go there by road or by array, and you can go into its lair.`;
  }
  const why = terrorBlocker(g, land) ?? '';
  // In the middle of the fight their vitality may fall below half: that rule is for going in.
  if (engaged && why && s.player.hp < playerStats(s, g.mods()).maxHp * TERROR_MIN_HP && why.startsWith('Recover')) return '';
  return why;
}

function leaves(g: Game, m: MonsterDef): string {
  const met = (g.state.stats[`kill_${m.id}`] ?? 0) > 0;
  const names = [...new Set(m.loot.filter((l) => met || (l.chance ?? 1) > 0.1).map((l) => ITEMS[l.itemId]?.name ?? ''))].filter(Boolean);
  const shown = names.slice(0, 3);
  return shown.length ? `Leaves ${shown.join(', ')}${names.length > 3 ? ' and more' : ''}` : '';
}

/**
 * Its lair come near, as a hunting ground with its king alone (hunts.ts, huntGround). It stands there only once its lair is
 * found and while it lives; until then `animals` is empty and `refused` says why, as the website does.
 */
export function lairGround(g: Game, id: string): object | null {
  if (!isLair(id)) return null;
  const land = id.slice('terror_'.length);
  const t = terrorOf(g.state, land);
  const m = MONSTERS[id];
  if (!t || !m) return null;
  if (lair !== land) {
    fight = habit = null;
    engaged = false;
  }
  lair = land;
  const there = t.stage === 'lair' || t.stage === 'studied';
  const me = playerDuelStats(g);
  const tone = powerTone(powerAgainst(me, monsterDuelStats(m), true).theirs, duelPower(me).power);
  return {
    id, name: t.def.lair, refused: refused(g, land),
    herd: 0, herdBack: HERD_RETURN_SEC, kingBack: NEVER_SEC, kingIn: 0,
    radius: GROUND_RADIUS, aggro: AGGRO_RADIUS, reach: STRIKE_REACH, foeReach: FOE_REACH, windup: FOE_WINDUP_SEC, strike: STRIKE_SEC, burst: BURST.cooldownSec,
    studied: t.stage === 'studied',
    animals: there
      ? [{
          id, name: m.name, king: true, shy: false, realm: m.realm, stage: m.stage, every: m.attackIntervalSec,
          rank: realmStageName(m.realm, m.stage), strength: tone.word, danger: tone.className === 'danger-text' ? 2 : tone.className === 'warning-text' ? 1 : 0, leaves: leaves(g, m),
        }]
      : [],
  };
}

/** Is that the terror of this lair, there to be fought? Why not, or empty. */
function wrong(g: Game, uid: string, monster: string): string {
  if (!lair || !uid || monster !== `terror_${lair}`) return 'There is nothing there.';
  const t = terrorOf(g.state, lair);
  if (!t || (t.stage !== 'lair' && t.stage !== 'studied')) return refused(g, lair) || 'There is nothing there.';
  if (fight && fight.uid !== uid) return 'There is nothing there.';
  return refused(g, lair);
}

/** Its whole vitality as it meets them: a fifth less once they know where it is weak (systems/wilds.ts, fightTerror). */
function whole(g: Game, m: MonsterDef): number {
  const t = terrorOf(g.state, lair!);
  return t?.stage === 'studied' ? Math.round(m.hp * TERROR_STUDIED_HP) : m.hp;
}

/** The blows as they fell on it; and if that was the end, the website's kill of a terror. */
function land(g: Game, uid: string, monster: string, blows: HandBlow[], stun: number): Told {
  const m = MONSTERS[monster];
  const it = fight ?? { uid, hp: whole(g, m) };
  fight = it;
  engaged = true;
  const did = blows.filter((b) => b.hit).reduce((a, b) => a + b.amount, 0);
  it.hp = Math.max(0, it.hp - did);
  const out: Told = { refused: '', lines: [], hit: did > 0, crit: blows.some((b) => b.crit), amount: did > 0 ? amount(did) : '', part: it.hp / m.hp, fell: false, got: '', stun };
  if (it.hp > 0) return out;
  out.fell = true;
  const got = slay(g, m);
  out.got = got.got;
  out.lines = got.lines;
  return out;
}

/** As the Combat page's kill of it (systems/combat.ts, onKill, then onTerrorSlain), by hand: what it left and the bounty. */
function slay(g: Game, m: MonsterDef): { got: string; lines: string[] } {
  const s = g.state;
  const land_ = lair!;
  // Whatever they were doing idle goes on: onTerrorSlain sets them to meditate after the Combat page's fight, which this was not.
  const wasIt = s.action?.type === 'combat' && s.action.monsterId === m.id;
  const action = s.action;
  const combat = s.combat;
  const stones = s.spiritStones;
  const before = { ...s.bank };
  killExperience(g, m);
  killSpoils(g, m);
  addStat(s, 'huntKills');
  addStat(s, `hunted_${m.id}`);
  onTerrorSlain(g, m.id);
  if (!wasIt) {
    s.action = action;
    s.combat = combat;
  }
  fight = habit = null;
  engaged = false;
  g.invalidate();
  g.emit();
  const items = Object.keys(s.bank)
    .map((itemId) => ({ itemId, qty: (s.bank[itemId] ?? 0) - (before[itemId] ?? 0) }))
    .filter((x) => x.qty > 0);
  const earned = s.spiritStones - stones;
  const got = [...(earned > 0 ? [`${amount(earned)} spirit ${earned === 1 ? 'stone' : 'stones'}`] : []), ...items.map((x) => `${amount(x.qty)} ${ITEMS[x.itemId]?.name ?? x.itemId}`)].join(', ');
  return { got, lines: [`The roads into ${regionName(land_)} are quieter for the rest of this life.`] };
}

const habitNow = (g: Game): Habit => (habit ??= { clock: 0, timer: 0, stacks: 0, shell: 0, cracked: 0, lastCast: -Infinity, undone: false, healed: healings.get(g.state) ?? 0, at: Date.now() });

/** A Familiar Opponent: the first showing of its habit in this life comes to nothing. */
function undo(g: Game, m: MonsterDef): boolean {
  const h = habitNow(g);
  if (h.undone || !claimFamiliar(g.state, m.id)) return false;
  h.undone = true;
  said.push('You have seen this before: its habit comes to nothing.');
  return true;
}

/**
 * `sec` more seconds of the fight have gone by, no page open over it. What its habit is doing now, for the screen: `on` while it
 * shows, `word` what to do about it, `quick` how many times as fast it strikes. Null when there is no such fight, or no habit.
 */
export function terrorHabit(g: Game, uid: string, monster: string, sec: number): { on: boolean; word: string; quick: number; said: string[] } | null {
  if (wrong(g, uid, monster)) return null;
  const s = g.state;
  const m = MONSTERS[monster];
  const id = fightHabit(m, s);
  if (!id) return null;
  const h = habitNow(g);
  const now = Date.now();
  // The client's word for how long, and never more than has really gone by.
  const dt = Math.max(0, Math.min(sec, (now - h.at) / 1000 + 0.1, 2));
  h.at = now;
  h.clock += dt;
  let on = false;
  let word = '';
  let quick = 1;
  if (id === 'venomTide') {
    const healed = healings.get(s) ?? 0;
    if (healed !== h.healed) h.stacks = 0;
    h.healed = healed;
    for (h.timer += dt; h.timer >= TIDE_EVERY_SEC; h.timer -= TIDE_EVERY_SEC) if (!undo(g, m) && h.stacks < TIDE_MAX_STACKS) h.stacks++;
    if (h.stacks > 0) {
      engaged = true; // its venom has taken something: that is the fight begun, though no blow has met anyone yet
      const p = s.player;
      p.hp = Math.max(Math.min(p.hp, 1), p.hp - playerStats(s, g.mods()).maxHp * (HAND_TIDE_DRAIN_PCT / 100) * h.stacks * dt);
      g.emit();
    }
    on = h.stacks > 0;
    word = `Its venom is in you, ${h.stacks} of ${TIDE_MAX_STACKS}. A healing pill or a dish washes it out.`;
  } else if (id === 'stoneShell') {
    h.shell = Math.max(0, h.shell - dt);
    for (h.timer += dt; h.timer >= SHELL_EVERY_SEC; h.timer -= SHELL_EVERY_SEC) if (h.clock >= h.cracked && !undo(g, m)) h.shell = SHELL_SEC;
    on = h.shell > 0;
    word = 'Its shell has hardened. Wait it out, or crack it: a stun, or an art that breaks armour.';
  } else if (id === 'soulBacklash') {
    on = h.clock - h.lastCast < BACKLASH_WINDOW_SEC;
    word = 'It is listening: another art now strikes back at you.';
  } else if (fight && fight.hp > 0 && fight.hp < m.hp * LAST_STAND_BELOW && !h.undone && !undo(g, m)) {
    on = true;
    quick = LAST_STAND_SPEED;
    word = 'Its last stand: it strikes faster. Finish it, or stun it.';
  }
  return { on, word: on ? word : '', quick, said: habitSaid() };
}

/** Its habit as its page tells it (systems/wilds.ts), with the venom's drain as it is by hand. */
export function handHabitLine(s: GameState, land: string): string | null {
  return terrorHabitLine(s, land)?.replace(`draining ${TIDE_DRAIN_PCT}%`, `draining ${HAND_TIDE_DRAIN_PCT}%`) ?? null;
}

/** What its habit has just done, in words. Once. */
export function habitSaid(): string[] {
  const out = said;
  said = [];
  return out;
}

/** Through its shell, while it is hard: the share of a blow that the Combat page lets through. */
function shelled(blows: HandBlow[], type: DamageType): HandBlow[] {
  if (!habit || habit.shell <= 0) return blows;
  return blows.map((b) => (b.hit ? { ...b, amount: Math.max(1, Math.round(b.amount * SHELL_TAKES[type])) } : b));
}

/** The blade meets it. `burst`: the heavy blow, paid in qi. As systems/hunt.ts strikes, and systems/raid.ts for a raider. */
export function strikeTerror(g: Game, uid: string, monster: string, burst: boolean): Told {
  const why = wrong(g, uid, monster);
  if (why) return none(why);
  const now = Date.now();
  if (now < (burst ? burstAt : strikeAt) - SLACK_MS) return none('Not yet.');
  const s = g.state;
  const stats = playerStats(s, g.mods());
  if (burst) {
    const cost = burstCost(g);
    if (s.player.qi < cost) return none(`A burst needs ${amount(cost)} qi.`);
    s.player.qi -= cost;
  }
  const mult = (STRIKE_SEC / Math.max(STRIKE_SEC, stats.attackIntervalSec)) * (burst ? BURST.mult : 1);
  const [blow] = shelled([blowAt(g, MONSTERS[monster], mult)], PATHS[s.player.activePath].damageType);
  strikeAt = now + STRIKE_SEC * 1000;
  if (burst) burstAt = now + BURST.cooldownSec * 1000;
  g.invalidate();
  g.emit();
  return land(g, uid, monster, [blow], 0);
}

/** The foe an art is aimed at, if this one can be. */
export function terrorTarget(g: Game, uid: string, monster: string): MonsterDef | null {
  return wrong(g, uid, monster) ? null : MONSTERS[monster];
}

/** An art from the belt at it, paid and rolled as by hand at any foe (systems/hunt.ts, castByHand). */
export function castAtTerror(g: Game, slot: number, monster: string): HandArt | null {
  const m = MONSTERS[monster];
  const art = beltArt(g.state, slot);
  const r = castByHand(g, slot, m);
  if (r && art) {
    const h = habitNow(g);
    const id = fightHabit(m, g.state);
    if (id === 'stoneShell') {
      r.blows = shelled(r.blows, art.damageType ?? PATHS[art.path].damageType);
      const breaks = r.blows.some((b) => b.hit) ? Math.max(r.stunSec, art.shred?.sec ?? 0) : 0;
      if (breaks > 0) {
        if (h.shell > 0) said.push('Its shell cracks.');
        h.shell = 0;
        h.cracked = Math.max(h.cracked, h.clock + breaks);
      }
    } else if (id === 'soulBacklash') {
      if (h.clock - h.lastCast < BACKLASH_WINDOW_SEC && !undo(g, m)) {
        const took = backlashOf(g, m);
        const p = g.state.player;
        p.hp = Math.max(Math.min(p.hp, 1), p.hp - took);
        said.push(`Your art strikes back at you for ${amount(took)}.`);
      }
      h.lastCast = h.clock;
    }
  }
  g.invalidate();
  g.emit();
  return r;
}

export function terrorLand(g: Game, uid: string, monster: string, blows: HandBlow[], stun: number): Told {
  return land(g, uid, monster, blows, stun);
}

/** Its blow comes down on them. As systems/hunt.ts, struck: at no vitality they are driven off with one point of it. */
export function terrorStrikes(g: Game, uid: string, monster: string): { hit: boolean; amount: string; absorbed: string; fell: boolean; part: number; line: string } | null {
  if (wrong(g, uid, monster)) return null;
  const s = g.state;
  const m = MONSTERS[monster];
  const r: HandBlow = blowFrom(g, m);
  const skin = skinSoftens(s);
  if (r.hit && skin && m.damageType === 'physical') {
    if (skinAt === null || s.playSec - skinAt > SKIN_ENCOUNTER_SEC) {
      r.absorbed = Math.round(r.amount * skin);
      r.amount = Math.max(1, r.amount - r.absorbed);
    }
    skinAt = s.playSec;
  }
  engaged = true;
  if (!fight) fight = { uid, hp: whole(g, m) };
  if (r.hit) {
    s.player.hp -= r.amount;
    addStat(s, 'damageTaken', r.amount);
  }
  if (s.player.hp <= 0) turnDefeatAside(g);
  const fell = s.player.hp <= 0;
  if (fell) {
    s.player.hp = 1;
    addStat(s, 'huntDefeats');
    g.log(`${m.name} drives you out of its lair. You come to where you arrived, with nothing left in you.`, 'danger');
    fight = habit = null;
    engaged = false;
  }
  g.invalidate();
  g.emit();
  const max = playerStats(s, g.mods()).maxHp;
  return {
    hit: r.hit, amount: r.hit ? amount(r.amount) : '', absorbed: r.absorbed ? amount(r.absorbed) : '', fell, part: Math.max(0, Math.min(1, s.player.hp / max)),
    line: fell ? `${m.name} drives you out of its lair. You come to where you arrived.` : '',
  };
}

/** It has gone back into its lair: whole again, and the fight over. Empty: whatever there was. */
export function calmTerror(uid: string): void {
  if (!uid || !fight || fight.uid === uid) {
    fight = habit = null;
    engaged = false;
  }
}

/** Their own state at its lair (hunts.ts, huntShort), or null away from one. */
export function lairShort(g: Game, arts: (target: MonsterDef) => object[]): object | null {
  if (!lair) return null;
  const s = g.state;
  const st = playerStats(s, g.mods());
  const now = Date.now();
  const bar = (have: number, most: number) => ({ part: Math.max(0, Math.min(1, most > 0 ? have / most : 0)), text: `${amount(Math.floor(Math.max(0, have)))} / ${amount(Math.floor(most))}` });
  return {
    ground: `terror_${lair}`, refused: refused(g, lair), hp: bar(s.player.hp, st.maxHp), qi: bar(s.player.qi, st.maxQi),
    burst: { can: s.player.qi >= burstCost(g), wait: Math.max(0, Math.ceil((burstAt - now) / 1000)) }, arts: arts(MONSTERS[`terror_${lair}`]),
  };
}

