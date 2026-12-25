// Hunting by hand in the Steam world: what the client asks at a hunting ground (data/hunt.ts), and the answers in text.
//
// It adds no rule. Every blow, wound, win, loss, drop and cost is the website's own hunt by hand (engine/systems/hunt.ts); the
// client moves the animals and says who is in reach, as world3d/herd.ts does for the page. The one thing kept here is how much
// life each animal has left, so a kill is always the engine's word and never the client's. None of it is in the save.
import { MONSTERS } from '../data/combat';
import {
  AGGRO_RADIUS, BURST, FOE_REACH, FOE_WINDUP_SEC, GROUND_HERD, GROUND_RADIUS, HERD_RETURN_SEC, HUNTING_GROUND_BY_ID, KING_RETURN_SEC, SKITTISH, STRIKE_REACH, STRIKE_SEC,
  type HuntingGroundDef,
} from '../data/hunt';
import { ITEMS } from '../data/items';
import { REGION_MAP_BY_ID } from '../data/map';
import { realmStageName, realmTitle } from '../data/realms';
import type { MonsterDef } from '../data/types';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import { artBlocker, artCooldown, beltArt, burstCost, huntBlocker, type HandBlow } from '../engine/systems/hunt';
import { currentRegionId, isTravelling, regionName } from '../engine/systems/map';
import { duelPower, powerAgainst } from '../engine/systems/power';
import { monsterDuelStats } from '../engine/systems/quickFight';
import { playerDuelStats } from '../engine/systems/rivals';
import { playerStats } from '../engine/stats';
import { powerTone } from '../ui/powerTone';
import { isTerror } from '../data/terrors';
import { atLair, calmTerror, castAtTerror, forgetTerror, habitSaid, isLair, lairGround, lairShort, leaveLair, strikeTerror, terrorLand, terrorStrikes, terrorTarget } from './terror';

/** A blow may come this much before its time: the client's clock and this one are not read at the same moment. */
const SLACK_MS = 120;
const SLOTS = 4;

/** Animals that have been wounded, by the client's number for them. Whole ones are not here. */
const hurt = new Map<string, { monster: string; hp: number }>();
/** Kings that have fallen, by ground, and when the next comes to the lair (ms). */
const kingBack = new Map<string, number>();
const artReady = new Map<string, number>();
let ground: HuntingGroundDef | null = null;
let strikeAt = 0;
let burstAt = 0;

/** Another cultivator is opened: nothing of the last one's hunt is theirs. */
export function forgetHunt(): void {
  hurt.clear();
  kingBack.clear();
  artReady.clear();
  ground = null;
  strikeAt = burstAt = 0;
  forgetTerror();
}

/** Why this ground cannot be hunted now, in the website's own words, or empty. */
function refused(g: Game, def: HuntingGroundDef): string {
  const s = g.state;
  if (isTravelling(s)) return 'You are on the road.';
  if (currentRegionId(s) !== def.regionId) {
    // A land their realm cannot bear says so as its road does (systems/map.ts, travelBlocker); any other is a journey not yet made.
    const wants = REGION_MAP_BY_ID[def.regionId]?.realmReq ?? 0;
    if (s.player.realm < wants) return `The road there would kill you. It wants ${realmTitle(wants)}.`;
    return `You have not made the journey to ${regionName(def.regionId)}. Open the map and go there by road or by array, and you can hunt here.`;
  }
  return huntBlocker(s, def.monsters[0]) ?? '';
}

/** What it is known to leave: what it often has, or anything at all once one has fallen to them (the combat page's rule). */
function leaves(g: Game, m: MonsterDef): string {
  const met = (g.state.stats[`kill_${m.id}`] ?? 0) > 0;
  const names = [...new Set(m.loot.filter((l) => met || (l.chance ?? 1) > 0.1).map((l) => ITEMS[l.itemId]?.name ?? ''))].filter(Boolean);
  const shown = names.slice(0, 3);
  return shown.length ? `Leaves ${shown.join(', ')}${names.length > 3 ? ' and more' : ''}` : '';
}

/** A hunting ground come near: what lives there, how it fights, and why not, if not. Null when there is no such ground. */
export function huntGround(g: Game, id: string): object | null {
  // A land's terror in its lair: a ground with its king alone (terror.ts).
  if (isLair(id)) {
    ground = null;
    hurt.clear();
    return lairGround(g, id);
  }
  const def = HUNTING_GROUND_BY_ID[id];
  if (!def) return null;
  leaveLair();
  ground = def;
  const me = playerDuelStats(g);
  const mine = duelPower(me).power;
  const back = (kingBack.get(id) ?? 0) - Date.now();
  return {
    id, name: def.name, refused: refused(g, def),
    herd: GROUND_HERD, herdBack: HERD_RETURN_SEC, kingBack: KING_RETURN_SEC, kingIn: Math.max(0, back / 1000),
    radius: GROUND_RADIUS, aggro: AGGRO_RADIUS, reach: STRIKE_REACH, foeReach: FOE_REACH, windup: FOE_WINDUP_SEC, strike: STRIKE_SEC, burst: BURST.cooldownSec,
    animals: [...def.monsters, ...(def.king ? [def.king] : [])].map((m) => {
      const x = MONSTERS[m];
      const tone = powerTone(powerAgainst(me, monsterDuelStats(x), true).theirs, mine);
      return {
        id: m, name: x.name, king: m === def.king, shy: SKITTISH.has(m), realm: x.realm, stage: x.stage, every: x.attackIntervalSec,
        rank: realmStageName(x.realm, x.stage), strength: tone.word, danger: tone.className === 'danger-text' ? 2 : tone.className === 'warning-text' ? 1 : 0, leaves: leaves(g, x),
      };
    }),
  };
}

export function leaveGround(): void {
  ground = null;
  hurt.clear();
  leaveLair();
}

interface Told { refused: string; lines: string[]; crit: boolean; hit: boolean; amount: string; part: number; fell: boolean; got: string; stun: number }
const none = (why: string): Told => ({ refused: why, lines: [], crit: false, hit: false, amount: '', part: -1, fell: false, got: '', stun: 0 });

/** Is that animal one of this ground's, and is it there to be fought? Why not, or empty. */
function wrong(g: Game, uid: string, monster: string): string {
  if (!ground || !uid || !(ground.king === monster || ground.monsters.includes(monster))) return 'There is nothing there.';
  if (ground.king === monster && (kingBack.get(ground.id) ?? 0) > Date.now()) return 'There is nothing there.';
  return refused(g, ground) || (huntBlocker(g.state, monster) ?? '');
}

/** The blows as they fell on it: what is left of it, and what it left if that was the end. */
function land(g: Game, uid: string, monster: string, blows: HandBlow[], stun: number): Told {
  const m = MONSTERS[monster];
  const it = hurt.get(uid) ?? { monster, hp: m.hp };
  const did = blows.filter((b) => b.hit).reduce((a, b) => a + b.amount, 0);
  it.hp = Math.max(0, it.hp - did);
  hurt.set(uid, it);
  const out: Told = { refused: '', lines: [], hit: did > 0, crit: blows.some((b) => b.crit), amount: did > 0 ? amount(did) : '', part: it.hp / m.hp, fell: false, got: '', stun };
  if (it.hp > 0) return out;
  hurt.delete(uid);
  out.fell = true;
  const got = g.huntKill(monster);
  if (ground?.king === monster) kingBack.set(ground.id, Date.now() + KING_RETURN_SEC * 1000);
  if (got) out.got = [...(got.stones > 0 ? [`${amount(got.stones)} spirit ${got.stones === 1 ? 'stone' : 'stones'}`] : []), ...got.items.map((x) => `${amount(x.qty)} ${ITEMS[x.itemId]?.name ?? x.itemId}`)].join(', ');
  return out;
}

/** The blade meets it. `burst`: the heavy blow, paid in qi. */
export function strikeFoe(g: Game, uid: string, monster: string, burst: boolean): Told {
  if (isTerror(monster)) return strikeTerror(g, uid, monster, burst);
  const why = wrong(g, uid, monster);
  if (why) return none(why);
  const now = Date.now();
  if (now < (burst ? burstAt : strikeAt) - SLACK_MS) return none('Not yet.');
  const was = hurt.get(uid);
  if (was && was.monster !== monster) return none('There is nothing there.');
  const blow = g.huntStrike(monster, burst);
  if (!blow) return none(burst ? `A burst needs ${amount(burstCost(g))} qi.` : 'There is nothing there.');
  strikeAt = now + STRIKE_SEC * 1000;
  if (burst) burstAt = now + BURST.cooldownSec * 1000;
  return land(g, uid, monster, [blow], 0);
}

/** An art from the belt, at an animal in reach, or at nothing (`uid` empty) for one that only mends or strengthens. */
export function castAt(g: Game, slot: number, uid: string, monster: string): Told {
  const s = g.state;
  const art = beltArt(s, slot);
  if (!art) return none('Nothing on your belt there.');
  const now = Date.now();
  const wait = (artReady.get(art.id) ?? 0) - now;
  if (wait > SLACK_MS) return none(`${art.name} is ready again in ${Math.ceil(wait / 1000)} s.`);
  const terror = isTerror(monster);
  const aimed = !!art.damageMult && !!uid && (terror ? !!terrorTarget(g, uid, monster) : !wrong(g, uid, monster));
  const why = artBlocker(g, slot, aimed ? MONSTERS[monster] : null);
  if (why) return none(why === 'Nothing in reach.' ? `${art.name}: nothing in reach.` : why);
  const done = terror && aimed ? castAtTerror(g, slot, monster) : g.castArt(slot, aimed ? { monsterId: monster } : null);
  if (!done) return none(`${art.name}: nothing in reach.`);
  artReady.set(art.id, now + artCooldown(s, art) * 1000);
  const out = aimed && done.blows.length ? (terror ? terrorLand(g, uid, monster, done.blows, done.stunSec) : land(g, uid, monster, done.blows, done.stunSec)) : { ...none(''), part: -1 };
  out.lines = [`${art.name}${done.healed > 0 ? `: ${amount(Math.round(done.healed))} vitality back` : ''}`, ...(terror ? habitSaid() : [])];
  return out;
}

/** Its blow comes down on them. `fell`: driven off. */
export function foeStrikes(g: Game, uid: string, monster: string): { hit: boolean; amount: string; absorbed: string; fell: boolean; part: number; line: string } | null {
  if (isTerror(monster)) return terrorStrikes(g, uid, monster);
  if (wrong(g, uid, monster)) return null;
  const r = g.huntStruck(monster, uid);
  if (!r) return null;
  if (r.fell) hurt.clear();
  const max = playerStats(g.state, g.mods()).maxHp;
  return {
    hit: r.hit, amount: r.hit ? amount(r.amount) : '', absorbed: r.absorbed ? amount(r.absorbed) : '', fell: r.fell, part: Math.max(0, Math.min(1, g.state.player.hp / max)),
    line: r.fell ? `${MONSTERS[monster].name} drives you off. You come to where you arrived.` : '',
  };
}

/** It has gone home: whole again, and it has forgotten them. Empty: all of them. */
export function calmFoe(uid: string): void {
  if (uid) hurt.delete(uid);
  else hurt.clear();
  calmTerror(uid);
}

/** The arts on their belt against a foe: which can be cast, and how long each waits. */
function belt(g: Game, foe: MonsterDef): { slot: number; name: string; wait: number; can: boolean }[] {
  const now = Date.now();
  const arts = [];
  for (let i = 0; i < SLOTS; i++) {
    const t = beltArt(g.state, i);
    if (!t) continue;
    const why = artBlocker(g, i, foe);
    arts.push({ slot: i, name: t.name, wait: Math.max(0, Math.ceil(((artReady.get(t.id) ?? 0) - now) / 1000)), can: !why });
  }
  return arts;
}

/** Their own state at a ground, with every look the client takes. Null away from one. */
export function huntShort(g: Game): object | null {
  if (!ground && atLair()) return lairShort(g, (foe) => belt(g, foe));
  if (!ground) return null;
  const s = g.state;
  const st = playerStats(s, g.mods());
  const now = Date.now();
  const bar = (have: number, most: number) => ({ part: Math.max(0, Math.min(1, most > 0 ? have / most : 0)), text: `${amount(Math.floor(Math.max(0, have)))} / ${amount(Math.floor(most))}` });
  const arts = belt(g, MONSTERS[ground.monsters[0]]);
  return {
    ground: ground.id, refused: refused(g, ground), hp: bar(s.player.hp, st.maxHp), qi: bar(s.player.qi, st.maxQi),
    burst: { can: s.player.qi >= burstCost(g), wait: Math.max(0, Math.ceil((burstAt - now) / 1000)) }, arts,
  };
}
