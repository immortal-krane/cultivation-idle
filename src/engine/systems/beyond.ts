import { an } from '../numText';
import { raceFound } from './races';
import { MONSTERS } from '../../data/combat';
import { DAOS, daoFruitFor, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { ITEMS } from '../../data/items';
import { MONSTER_PARTS, partId } from '../../data/monsterParts';
import { PRINCIPLE_BY_ID } from '../../data/principles';
import { RACE_BY_ID, raceOf, type RaceId } from '../../data/races';
import { REALMS, realmTitle } from '../../data/realms';
import { PHYSIQUES, ROOT_GRADES } from '../../data/roots';
import type { SecretRealmDef, WeightedItem } from '../../data/secretRealms';
import type { EquipSlot, MonsterDef, Modifier, RootGrade } from '../../data/types';
import { addStat, type GameContext, type GameState, type SpiritRoot } from '../state';
import { daoPower } from './dao';
import { addItem, itemCount, removeItem } from './inventory';
import { localDateKey } from './time';

// What only the realms past Dao Ancestor have (the owner's plan, 2026-10-30): something of its own
// for each. The first three are about the Daos themselves, as their names are.
//
//   Dao Sovereign: the Dao Throne. Up to three mastered Daos sit on it and give what they give twice.
//   Dao Emperor: suppression. Every mastered Dao presses on every enemy, and their blows land softer.
//   Dao Supreme: the Supreme Dao. One mastered Dao goes on past the last level, a Dao Seal at a time.
//
// The next three are about heaven, fate and time, as theirs are:
//
//   Heavenly Transcendent: defying heaven. The tribulation is struck back at, not only endured.
//   Fate Severing: rewriting fate. Once a life, the race, root or physique you were born with.
//   Eternal Sovereign: outside time. You stop ageing, and once a day one part of your life runs fast.
//
// And the next three about what was before heaven, as theirs are:
//
//   Primordial Monarch: primordial qi. It condenses as you meditate, and what you wear is tempered in it.
//   Primordial Emperor: a realm of your own. Shape a secret realm, and enter it once a day.
//   Chaos Sovereign: the beasts of chaos (data/beasts.ts, CHAOS_SPECIES), which bond with no one less.
//
// The three after them (Chaos Emperor's peoples, Chaos Supreme's storm, Origin Lord's well) are in
// systems/beyondOrigin.ts; what they leave in you, and the well's filling, are kept here. So are the
// last two: Eternal Origin's echoes of your past lives, and the Nameless One's name in the Dao.

export const THRONE_REALM = 18;
export const THRONE_SEATS = 3;
export const PRESS_REALM = 19;
/** Each mastered Dao presses this share off every enemy's blows, to the most. */
export const PRESS_PER_DAO = 0.01;
export const PRESS_MAX = 0.25;
export const SUPREME_REALM = 20;
/** Levels a Supreme Dao can climb past the last, and the Dao Seals each one asks. */
export const SUPREME_LEVELS = 9;
export const supremeCost = (level: number) => 2 + 2 * level;
/** The Dao Seals spent taking a Supreme Dao `level` past the last (2 + 4 + …). */
export const supremeSealsSpent = (level: number) => level * (level + 1);
/**
 * What comes back when you choose another Supreme Dao: half the seals spent on the old one, rounded
 * down. Switching still costs the levels and half their price, so the choice keeps its weight, but a
 * change of heart no longer throws away up to 90 seals (the owner's pick, 2026-11-25).
 */
export const supremeSwitchRefund = (level: number) => Math.floor(supremeSealsSpent(level) / 2);
const SEAL = 'dao_seal';

/** The Daos you have mastered: at the last level there is. */
export function masteredDaos(state: GameState): DaoId[] {
  return (Object.keys(state.daos) as DaoId[]).filter((id) => (state.daos[id]?.level ?? 0) >= MAX_DAO_LEVEL);
}

// ── The Dao Throne ───────────────────────────────────────

/** Why the throne cannot be seated with these Daos now, or null. */
export function throneBlocker(state: GameState, ids: DaoId[], now: number): string | null {
  if (state.player.realm < THRONE_REALM) return `The Dao Throne is ${an(realmTitle(THRONE_REALM))}’s.`;
  if (ids.length > THRONE_SEATS) return `It has ${THRONE_SEATS} seats.`;
  if (new Set(ids).size !== ids.length) return 'A Dao can sit in one seat.';
  const mastered = new Set(masteredDaos(state));
  if (ids.some((id) => !mastered.has(id))) return 'Only a Dao you have mastered can sit on the throne.';
  if (state.beyond.throneDay === localDateKey(now)) return 'The throne was seated today. Tomorrow.';
  return null;
}

/** Seat the throne. Once a day, and the Daos must be mastered. */
export function seatThrone(ctx: GameContext, ids: DaoId[], now: number): boolean {
  const s = ctx.state;
  if (throneBlocker(s, ids, now)) return false;
  s.beyond.throne = [...ids];
  s.beyond.throneDay = localDateKey(now);
  ctx.log(ids.length ? `🀄 You seat ${ids.map((id) => DAOS[id].name).join(', ')} on the Dao Throne.` : '🀄 You leave the Dao Throne empty.', 'realm');
  ctx.invalidate();
  return true;
}

// ── Suppression ──────────────────────────────────────────

/** How much softer every enemy's blows land: a share for each mastered Dao, from Dao Emperor. */
export function daoPress(state: GameState): number {
  if (state.player.realm < PRESS_REALM) return 0;
  return Math.min(PRESS_MAX, PRESS_PER_DAO * masteredDaos(state).length);
}

// ── The Supreme Dao ──────────────────────────────────────

/** Why this Dao cannot be made your Supreme Dao now, or null. */
export function supremeChoiceBlocker(state: GameState, id: DaoId): string | null {
  if (state.player.realm < SUPREME_REALM) return `The Supreme Dao is ${an(realmTitle(SUPREME_REALM))}’s.`;
  if (!masteredDaos(state).includes(id)) return 'Only a Dao you have mastered.';
  if (state.beyond.supreme === id) return 'It is already your Supreme Dao.';
  return null;
}

/** Choose your Supreme Dao. Choosing another starts the new one from the last level again. */
export function chooseSupreme(ctx: GameContext, id: DaoId): boolean {
  const s = ctx.state;
  if (supremeChoiceBlocker(s, id)) return false;
  const refund = s.beyond.supreme && s.beyond.supreme !== id ? supremeSwitchRefund(s.beyond.supremeLevel) : 0;
  s.beyond.supreme = id;
  s.beyond.supremeLevel = 0;
  if (refund > 0) addItem(s, SEAL, refund);
  ctx.log(
    `⛰️ ${DAOS[id].name} becomes your Supreme Dao. It can go on past where every other Dao stops.${refund > 0 ? ` ${refund} ${ITEMS[SEAL].name}s come back to you.` : ''}`,
    'realm',
  );
  ctx.invalidate();
  return true;
}

export function raiseBlocker(state: GameState): string | null {
  const b = state.beyond;
  if (!b.supreme) return 'Choose a Supreme Dao first.';
  if (b.supremeLevel >= SUPREME_LEVELS) return 'It has gone as far as any Dao can.';
  const cost = supremeCost(b.supremeLevel);
  if (itemCount(state, SEAL) < cost) return `Needs ${cost} ${ITEMS[SEAL].name}s; you have ${itemCount(state, SEAL)}.`;
  return null;
}

/** Take your Supreme Dao a level further past the last, for Dao Seals. */
export function raiseSupreme(ctx: GameContext): boolean {
  const s = ctx.state;
  if (raiseBlocker(s)) return false;
  removeItem(s, SEAL, supremeCost(s.beyond.supremeLevel));
  s.beyond.supremeLevel++;
  ctx.log(`⛰️ Your ${DAOS[s.beyond.supreme!].name} goes a level further: ${MAX_DAO_LEVEL} and ${s.beyond.supremeLevel} past it.`, 'success');
  ctx.invalidate();
  return true;
}

// ── Defying heaven (Heavenly Transcendent) ───────────────
//
// A Heavenly Transcendent can meet the tribulation by striking back instead of only enduring it.
// Heaven takes offence, so the storm opens harder, but every bolt stood through is answered and the
// rest come a little weaker; stood through to the end, the storm leaves heaven's own fruit behind.

export const DEFY_REALM = 21;
/** How much harder heaven strikes at one who defies it. */
export const DEFY_ANGER = 1.15;
/** What each answered bolt takes off every bolt after it. */
export const DEFY_CUT = 0.01;
const DEFY_REWARD = 'heaven_defying_fruit';

/** Whether the storm ahead is met by striking back. */
export function defying(state: GameState): boolean {
  return state.player.realm >= DEFY_REALM && state.beyond.defy;
}

/** A defied storm's bolt, as a share of the one heaven would have sent: harder first, then weaker. */
export function defyFactor(bolt: number): number {
  return DEFY_ANGER * Math.pow(1 - DEFY_CUT, bolt);
}

export function setDefy(ctx: GameContext, on: boolean): boolean {
  const s = ctx.state;
  if (s.player.realm < DEFY_REALM || s.beyond.defy === on) return false;
  s.beyond.defy = on;
  ctx.log(on ? '🌩️ The next storm heaven sends, you will answer.' : '🌩️ You will sit through heaven’s next storm, as cultivators always have.', 'realm');
  return true;
}

/** A defied storm stood through to its end: heaven leaves its fruit behind. */
export function heavenDefied(ctx: GameContext): void {
  addItem(ctx.state, DEFY_REWARD, 1);
  addStat(ctx.state, 'heavensDefied');
  ctx.log(`🌩️ You struck back at heaven and stood. Where the last bolt fell lies ${an(ITEMS[DEFY_REWARD].name)}.`, 'success');
}

// ── Rewriting fate (Fate Severing) ───────────────────────
//
// Once in a life, a cultivator whose fate is cut can rewrite one thing it gave them at birth: the
// race they were born as, the root (a grade better, losing its weakest element), or the physique.

export const FATE_REALM = 22;
export const FATE_COST = 5;
const THREAD = 'severed_thread';
export type FateRewrite = 'race' | 'root' | 'physique';
/** The grade a root is rewritten to; the two highest have nowhere better to go. */
export const ROOT_REWRITTEN: Partial<Record<RootGrade, RootGrade>> = { pseudo: 'mixed', mixed: 'human', human: 'earth', earth: 'heavenly' };

/** Why fate cannot be rewritten now, or null. */
export function fateBlocker(state: GameState): string | null {
  if (state.player.realm < FATE_REALM) return `Fate is rewritten from ${realmTitle(FATE_REALM)}.`;
  if (state.beyond.fateRewritten) return 'Your fate has been rewritten once in this life. A life holds one rewriting.';
  const have = itemCount(state, THREAD);
  if (have < FATE_COST) return `Needs ${FATE_COST} ${ITEMS[THREAD].name}s; you have ${have}.`;
  return null;
}

function spendFate(ctx: GameContext, kind: FateRewrite, line: string): boolean {
  removeItem(ctx.state, THREAD, FATE_COST);
  ctx.state.beyond.fateRewritten = kind;
  addStat(ctx.state, 'fatesRewritten');
  ctx.log(`✂️ ${line}`, 'realm');
  ctx.invalidate();
  return true;
}

export function rewriteRace(ctx: GameContext, race: RaceId): boolean {
  const s = ctx.state;
  if (fateBlocker(s) || !RACE_BY_ID[race] || race === raceOf(s).id || !raceFound(s, race)) return false;
  s.player.race = race;
  return spendFate(ctx, 'race', `You cut the thread you were born on and tie on another: you are ${RACE_BY_ID[race].name} now, and always were.`);
}

/** Why the root cannot be rewritten, besides fate itself, or null. */
export function rootRewriteBlocker(state: GameState): string | null {
  return ROOT_REWRITTEN[state.player.root.grade] ? null : 'Your root is already as high as fate reaches.';
}

/** The root a rewrite makes: a grade better, one element fewer (the weakest let go). Null when none is higher. */
export function rewrittenRoot(root: SpiritRoot): SpiritRoot | null {
  const to = ROOT_REWRITTEN[root.grade];
  if (!to) return null;
  const weakest = root.elements.reduce((lo, e, i, all) => (e.purity < all[lo].purity ? i : lo), 0);
  return { grade: to, elements: root.elements.filter((_, i) => i !== weakest) };
}

export function rewriteRoot(ctx: GameContext): boolean {
  const s = ctx.state;
  const root = s.player.root;
  const to = ROOT_REWRITTEN[root.grade];
  const next = rewrittenRoot(root);
  if (fateBlocker(s) || !to || !next) return false;
  s.player.root = next;
  return spendFate(ctx, 'root', `Your root is rewritten: ${an(ROOT_GRADES[to].name)} now, as if it had been one from birth.`);
}

export function rewritePhysique(ctx: GameContext, id: string): boolean {
  const s = ctx.state;
  const def = PHYSIQUES.find((p) => p.id === id);
  if (fateBlocker(s) || !def || s.player.physique === id) return false;
  s.player.physique = id;
  return spendFate(ctx, 'physique', `Your body is rewritten from its first day: you were born with the ${def.name}.`);
}

// ── Outside time (Eternal Sovereign) ─────────────────────
//
// An Eternal Sovereign no longer ages (systems/time.ts), and once a day can step outside time and
// let one part of their life run on at twice the pace while the rest waits.

export const AGELESS_REALM = 23;
export const QUICKEN_SEC = 7200;
export const QUICKENINGS = {
  cultivation: { name: 'Cultivation outside time', modifiers: [{ key: 'cultivationMorePct', value: 100 }] as Modifier[], says: 'Cultivation runs at twice the pace' },
  professions: { name: 'Work outside time', modifiers: [{ key: 'skillSpeedPct', value: 100 }] as Modifier[], says: 'Every profession works twice as fast' },
  combat: { name: 'A fight outside time', modifiers: [{ key: 'attackSpeedPct', value: 100 }] as Modifier[], says: 'You strike twice as often' },
} as const;
export type Quickening = keyof typeof QUICKENINGS;
const QUICKEN_BUFF = 'outsideTime';

/** Why time cannot be quickened now, or null. */
export function quickenBlocker(state: GameState, now: number): string | null {
  if (state.player.realm < AGELESS_REALM) return `Stepping outside time is an ${realmTitle(AGELESS_REALM)}’s.`;
  if (state.beyond.timeDay === localDateKey(now)) return 'You stepped outside time today. Tomorrow.';
  return null;
}

export function quickenTime(ctx: GameContext, kind: Quickening, now: number): boolean {
  const s = ctx.state;
  const def = QUICKENINGS[kind];
  if (quickenBlocker(s, now) || !def) return false;
  s.beyond.timeDay = localDateKey(now);
  s.buffs = s.buffs.filter((b) => b.id !== QUICKEN_BUFF);
  s.buffs.push({ id: QUICKEN_BUFF, name: def.name, kind: 'pill', modifiers: [...def.modifiers], remainingSec: QUICKEN_SEC });
  ctx.log(`⌛ You step outside time. ${def.says} for two hours.`, 'success');
  ctx.invalidate();
  return true;
}

// ── Primordial qi (Primordial Monarch) ──────────────────
//
// What was here before heaven and earth were parted condenses, a wisp at a time, around a
// Primordial Monarch who meditates. It is what their gear is forged from, and each piece they wear
// can be tempered in it, the tempering kept by the place it is worn rather than the piece, as
// refining runes are, so a better sword takes over what the last one was given.

export const PRIMORDIAL_REALM = 24;
export const PRIMORDIAL = 'primordial_qi';
/** Seconds of meditation for each wisp that condenses: six an hour. */
export const CONDENSE_SEC = 600;
/** How far a piece can be tempered, what each level adds to all it gives, and the wisps each asks. */
export const FORGE_LEVELS = 9;
export const FORGE_PER_LEVEL = 0.05;
export const forgeCost = (level: number) => 3 + 3 * level;

/** A Primordial Monarch's meditation, condensing primordial qi (systems/cultivation.ts calls it). */
export function condensePrimordial(state: GameState, dt: number): void {
  if (state.player.realm < PRIMORDIAL_REALM || state.action?.type !== 'meditate') return;
  state.beyond.condenseSec += dt;
  const wisps = Math.floor(state.beyond.condenseSec / CONDENSE_SEC);
  if (wisps <= 0) return;
  state.beyond.condenseSec -= wisps * CONDENSE_SEC;
  addItem(state, PRIMORDIAL, wisps);
}

/** What the tempering of a place you wear gear multiplies it by. */
export function forgeMult(state: GameState, slot: EquipSlot): number {
  return 1 + FORGE_PER_LEVEL * (state.beyond.forged[slot] ?? 0);
}

/** Why the gear worn here cannot be tempered now, or null. */
export function forgeBlocker(state: GameState, slot: EquipSlot): string | null {
  if (state.player.realm < PRIMORDIAL_REALM) return `Primordial qi is ${an(realmTitle(PRIMORDIAL_REALM))}’s.`;
  if (!state.equipment[slot]) return 'Nothing is worn there.';
  const level = state.beyond.forged[slot] ?? 0;
  if (level >= FORGE_LEVELS) return 'It is tempered as far as primordial qi goes.';
  const cost = forgeCost(level);
  if (itemCount(state, PRIMORDIAL) < cost) return `Needs ${cost} ${ITEMS[PRIMORDIAL].name}s; you have ${itemCount(state, PRIMORDIAL)}.`;
  return null;
}

export function forgeGear(ctx: GameContext, slot: EquipSlot): boolean {
  const s = ctx.state;
  if (forgeBlocker(s, slot)) return false;
  const level = s.beyond.forged[slot] ?? 0;
  removeItem(s, PRIMORDIAL, forgeCost(level));
  s.beyond.forged[slot] = level + 1;
  if (level + 1 >= FORGE_LEVELS) addStat(s, 'primordialForgedFull');
  ctx.log(`🔨 You temper your ${ITEMS[s.equipment[slot]!].name} in primordial qi, ${level + 1} of ${FORGE_LEVELS}.`, 'success');
  ctx.invalidate();
  return true;
}

// ── A realm of your own (Primordial Emperor) ─────────────
//
// A Primordial Emperor shapes realms like clay, and can shape a secret realm of their own: which
// beasts live in it, which guardian waits at the bottom, and how deep it goes. The beasts and the
// guardian must be ones they have slain, of the last few realms, and what it yields is theirs: their
// parts and the rare drop of their realm. It opens once a day among the secret realms.

export const REALM_MAKER_REALM = 25;
export const OWN_REALM_ID = 'ownRealm';
/** Wisps of primordial qi each shaping asks. */
export const OWN_REALM_COST = 12;
export const OWN_REALM_BEASTS = { min: 3, max: 8 };
export const OWN_REALM_FLOORS = [12, 18, 24, 30, 36];
/** How many realms below your own its beasts may be from. */
export const OWN_REALM_REACH = 6;
/** How long a run of it lasts once entered. */
export const OWN_REALM_MINUTES = 150;
export const OWN_REALM_NAME_MAX = 32;

export interface OwnRealmDesign {
  name: string;
  monsters: string[];
  guardian: string;
  floors: number;
}

const slain = (state: GameState, m: MonsterDef) => (state.stats[`kill_${m.id}`] ?? 0) > 0;

/** The beasts (or, with `boss`, the guardians) a realm of your own can hold: slain, and of the last few realms. */
export function ownRealmCandidates(state: GameState, boss: boolean): MonsterDef[] {
  const low = state.player.realm - OWN_REALM_REACH;
  return Object.values(MONSTERS)
    .filter((m) => !!m.boss === boss && m.realm >= low && m.realm <= state.player.realm && slain(state, m))
    .sort((a, b) => a.realm - b.realm || a.name.localeCompare(b.name));
}

/** Why a realm cannot be shaped this way now, or null. */
export function shapeBlocker(state: GameState, d: OwnRealmDesign): string | null {
  if (state.player.realm < REALM_MAKER_REALM) return `Shaping a realm is ${an(realmTitle(REALM_MAKER_REALM))}’s.`;
  const name = d.name.trim();
  if (!name) return 'Give it a name.';
  if (name.length > OWN_REALM_NAME_MAX) return `A name of ${OWN_REALM_NAME_MAX} letters at most.`;
  if (new Set(d.monsters).size !== d.monsters.length) return 'Each beast once.';
  if (d.monsters.length < OWN_REALM_BEASTS.min || d.monsters.length > OWN_REALM_BEASTS.max) return `Choose ${OWN_REALM_BEASTS.min} to ${OWN_REALM_BEASTS.max} beasts.`;
  const beasts = new Set(ownRealmCandidates(state, false).map((m) => m.id));
  if (d.monsters.some((id) => !beasts.has(id))) return 'Only beasts you have slain, of the last few realms.';
  if (!ownRealmCandidates(state, true).some((m) => m.id === d.guardian)) return 'Choose a guardian you have slain.';
  if (!OWN_REALM_FLOORS.includes(d.floors)) return 'Choose how deep it goes.';
  if (state.secretRealms.run?.realmId === OWN_REALM_ID) return 'Not while you are inside it.';
  if (itemCount(state, PRIMORDIAL) < OWN_REALM_COST) return `Needs ${OWN_REALM_COST} ${ITEMS[PRIMORDIAL].name}s; you have ${itemCount(state, PRIMORDIAL)}.`;
  return null;
}

export function shapeRealm(ctx: GameContext, d: OwnRealmDesign): boolean {
  const s = ctx.state;
  if (shapeBlocker(s, d)) return false;
  removeItem(s, PRIMORDIAL, OWN_REALM_COST);
  const name = d.name.trim();
  s.beyond.ownRealm = { name, monsters: [...d.monsters], guardian: d.guardian, floors: d.floors };
  addStat(s, 'realmsShaped');
  ctx.log(`🏺 You shape ${name} out of primordial clay. It opens among the secret realms once a day.`, 'realm');
  ctx.invalidate();
  return true;
}

/** The rare drop of a realm's creatures (data/highRealms.ts, lootFor), from Dao Sovereign up. */
const rareOf = (realm: number) => (realm >= PRIMORDIAL_REALM ? PRIMORDIAL : realm >= 21 ? 'severed_thread' : 'dao_seal');
const pick = (itemId: string, min: number, max: number, weight: number): WeightedItem => ({ itemId, min, max, weight });

/** Your own realm as a secret realm, once a Primordial Emperor has shaped one. */
export function ownRealmDef(state: GameState): SecretRealmDef | null {
  const d = state.beyond.ownRealm;
  if (!d || state.player.realm < REALM_MAKER_REALM || !MONSTERS[d.guardian]) return null;
  const monsters = d.monsters.filter((id) => MONSTERS[id]);
  if (!monsters.length) return null;
  const guardian = MONSTERS[d.guardian];
  const rares = [...new Set(monsters.map((id) => rareOf(MONSTERS[id].realm)))];
  return {
    id: OWN_REALM_ID,
    name: d.name,
    icon: '🏺',
    description: `A realm of your own shaping: ${monsters.length} kinds of beast, ${d.floors} floors deep, and ${guardian.name.replace(/^The /, 'the ')} at the bottom.`,
    minRealm: REALM_MAKER_REALM,
    maxRealm: REALMS.length - 1,
    periodHours: 24,
    openMinutes: OWN_REALM_MINUTES,
    offsetHours: 0,
    floors: d.floors,
    monsters,
    guardian: d.guardian,
    herbs: [...monsters.filter((id) => MONSTER_PARTS[id]).map((id) => pick(partId(id), 1, 2, 2)), ...rares.map((id) => pick(id, 1, 1, 3))],
    treasures: [pick(rareOf(guardian.realm), 1, 2, 3), pick(daoFruitFor(state.player.realm), 1, 1, 2), pick('heaven_defying_fruit', 1, 2, 2), pick('immortal_peach_pill', 1, 1, 1)],
    guardianLoot: [...(MONSTER_PARTS[guardian.id] ? [pick(partId(guardian.id), 1, 2, 2)] : []), pick(rareOf(guardian.realm), 2, 3, 3), pick('heaven_defying_fruit', 1, 2, 1)],
    inheritance: [pick('manual_primordial_chaos', 1, 1, 1), pick('manual_five_elements', 1, 1, 1), pick('manual_azure_dragon', 1, 1, 1), pick('manual_kiln_fire', 1, 1, 2), pick('manual_evergreen_pine', 1, 1, 2)],
    own: true,
  };
}

// ── Tempered by chaos, and the Origin Well (systems/beyondOrigin.ts) ──

/** Times the Chaos Tribulation can temper you in a life, and what each time leaves in you. */
export const CHAOS_TEMPER_MAX = 9;
export const CHAOS_TEMPER: Modifier[] = [
  { key: 'maxHpPct', value: 4 },
  { key: 'attackPct', value: 3 },
  { key: 'tribulationResistPct', value: 2 },
];

export const WELL_REALM = 29;
/** How long the Origin Well takes to fill for one draw, and how many draws it holds. */
export const WELL_FILL_SEC = 8 * 3600;
export const WELL_STORE = 3;

/** An Origin Lord's well fills as time passes, online and away. */
export function fillWell(state: GameState, dt: number): void {
  if (state.player.realm < WELL_REALM) return;
  state.beyond.wellSec = Math.min(WELL_FILL_SEC * WELL_STORE, state.beyond.wellSec + dt);
}

// ── Echoes of past lives (Eternal Origin) ────────────────
//
// An Eternal Origin is where existence comes from, their own earlier lives included. Echoes of the
// greatest of them come out of the past to fight beside them (systems/allies.ts): stronger the
// higher that life climbed.

export const ECHO_REALM = 34;
export const ECHO_MAX = 3;

/** The echoes that fight beside you: your greatest past lives, each a share of your attack a strike. */
export function pastLifeEchoes(state: GameState): { name: string; realm: number; power: number }[] {
  if (state.player.realm < ECHO_REALM) return [];
  return [...state.legacy.pastLives]
    .sort((a, b) => b.realm - a.realm || b.stage - a.stage)
    .slice(0, ECHO_MAX)
    .map((pl) => ({ name: pl.name, realm: pl.realm, power: Math.round((0.2 + 0.01 * Math.min(pl.realm, REALMS.length - 1)) * 100) / 100 }));
}

// ── A name in the Dao (the Nameless One) ─────────────────
//
// At the last realm there is a blank page at the end of the Dao, and a Nameless One can write their
// name on it, beside one Dao. It is kept in the legacy: in every life after, that Dao gives as if
// it had NAME_LEVELS levels more, from birth. Written once a life; a later life may write it again.

export const NAME_REALM = 35;
export const NAME_LEVELS = 5;
export const NAME_MAX = 24;

/** Why a name cannot be written beside this Dao now, or null. */
export function nameBlocker(state: GameState, dao: DaoId, name: string): string | null {
  if (state.player.realm < NAME_REALM) return `Only the ${realmTitle(NAME_REALM)} reaches the last page of the Dao.`;
  if (!DAOS[dao]) return 'Choose a Dao to write it beside.';
  const n = name.trim();
  if (!n) return 'Write a name.';
  if (n.length > NAME_MAX) return `A name of ${NAME_MAX} letters at most.`;
  if (state.legacy.nameInDao?.life === state.legacy.lives) return 'Your name is on the page in this life already.';
  return null;
}

export function writeName(ctx: GameContext, dao: DaoId, name: string): boolean {
  const s = ctx.state;
  if (nameBlocker(s, dao, name)) return false;
  s.legacy.nameInDao = { dao, name: name.trim(), life: s.legacy.lives };
  addStat(s, 'namesWritten');
  ctx.log(`✍️ On the last page of the Dao, beside the ${DAOS[dao].name}, you write: ${name.trim()}. It will be there in every life you live.`, 'realm');
  ctx.invalidate();
  return true;
}

// ── What they give ───────────────────────────────────────

/** The throne's Daos given again, and the Supreme Dao's levels past the last, as bonus sources. */
export function beyondSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const out: { source: string; modifiers: Modifier[] }[] = [];
  const mastered = new Set(masteredDaos(state));
  if (state.player.realm >= THRONE_REALM) {
    const seated = state.beyond.throne.filter((id) => mastered.has(id));
    if (seated.length) {
      out.push({
        source: 'The Dao Throne',
        modifiers: seated.flatMap((id) => DAOS[id].perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * daoPower(state, id) * 100) / 100 }))),
      });
    }
  }
  const b = state.beyond;
  if (state.player.realm >= SUPREME_REALM && b.supreme && b.supremeLevel > 0 && mastered.has(b.supreme)) {
    out.push({
      source: `Supreme ${DAOS[b.supreme].name}, ${b.supremeLevel} past the last`,
      modifiers: DAOS[b.supreme].perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * b.supremeLevel * 100) / 100 })),
    });
  }
  // The principles an Origin Sovereign has rewritten (systems/beyondOrigin.ts), while still one.
  if (state.player.realm >= 30) {
    for (const id of b.principles) {
      const def = PRINCIPLE_BY_ID[id];
      if (def) out.push({ source: `Principle: ${def.name.toLowerCase()}`, modifiers: def.modifiers });
    }
  }
  // A name written into the Dao, in this life or an earlier one: kept in the legacy.
  const named = state.legacy.nameInDao;
  if (named && DAOS[named.dao]) {
    out.push({
      source: `Your name in the ${DAOS[named.dao].name}`,
      modifiers: DAOS[named.dao].perLevel.map((m) => ({ key: m.key, value: Math.round(m.value * NAME_LEVELS * 100) / 100 })),
    });
  }
  if (b.chaosTempered > 0) {
    out.push({ source: `Tempered by chaos ×${b.chaosTempered}`, modifiers: CHAOS_TEMPER.map((m) => ({ key: m.key, value: m.value * b.chaosTempered })) });
  }
  return out;
}
