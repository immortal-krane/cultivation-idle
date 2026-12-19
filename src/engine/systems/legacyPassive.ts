import { keepOrder } from './imprintCraft';
// The passive Legacy rework (docs/LEGACY-PASSIVE-REWORK.md, accepted 2026-12-07): what the wheel itself
// carries for the perks that need no choosing. Called from rebirthState, once the next life is built.
// Only state here; each perk's effect lives with the system it changes.

import { MONSTERS } from '../../data/combat';
import type { SkillId } from '../../data/types';
import { addStat, type GameContext, type GameState, type TreasureInstance } from '../state';
import { impActiveOf, marksOf, owns, prefsNow, prefsOf } from './imprints';
import type { RootGrade } from '../../data/types';
import { MAX_DISCIPLES } from '../../data/lineage';
import { DISCIPLE_BACKGROUNDS } from '../../data/discipleStories';
import { rejoinSect } from './ownSect';
import { ITEMS } from '../../data/items';
import { TREASURE_BY_ID } from '../../data/treasures';
import { attunedTreasures } from './treasures';
import { addItem } from './inventory';
import { INCENSE_PER, INCENSE_REGION_WORTH } from '../../data/imprints';
import { STAGE_NAMES, stageRealm, SUPREME_BY_ID } from '../../data/supremeArts';

/** Everything the passive perks carry from `old` into `next`. */
export function passiveRebirth(old: GameState, next: GameState): void {
  keepOrder(next);
  keepComprehension(old, next);
  rememberBosses(old, next);
  keepPlaces(old, next);
  keepTreasure(old, next);
  fillChest(old, next);
  rememberRoster(old, next);
  keepSectLine(old, next);
  keepArts(old, next);
}

/** Name on the Gate: the sect you die leading, as it stands at the wheel. */
function keepSectLine(old: GameState, next: GameState): void {
  const o = old.ownSect;
  if (!o.founded || !owns(old, 'nameOnGate')) return;
  impActiveOf(next).sectLine = {
    name: o.name, alignment: o.alignment, specialty: o.specialty, halls: { ...o.halls }, grounds: o.grounds ?? 0,
    conquered: o.conquered ?? 0, outer: [...(o.outer ?? [])], submitted: [...(o.submitted ?? [])], reputation: o.reputation,
    relations: Object.fromEntries(Object.entries(o.relations ?? {}).map(([id, r]) => [id, { regard: r.regard, pact: r.pact }])),
  };
}

/** What the passive perks give as the new life grows into them: the chair's treasure and the chest. */
export function tickPassives(g: GameContext): void {
  giveKeptTreasure(g);
  openChest(g);
  disciplesReturn(g);
  wakeKeptArts(g);
}

// ── A Disciple Remembers ────────────────────────────────────────────────────────────────────────

/** The realm remembered disciples come back at, and the realm they come back as (Nascent Soul). */
export const DISCIPLES_RETURN_REALM = 4;

/**
 * At the wheel: every disciple of your sect and of your abode joins the roster, or adds this life to
 * theirs (once a life). Each starts the new life not yet returned.
 */
function rememberRoster(old: GameState, next: GameState): void {
  const life = old.legacy.lives;
  const roster = [...(marksOf(next).roster ?? [])].map((d) => ({ ...d, returned: false }));
  const add = (origin: 'abode' | 'sect', d: { uid: number; name: string; gender: 'male' | 'female'; grade: RootGrade }, extra: { trait?: string; background?: string }) => {
    const was = roster.find((r) => r.origin === origin && r.name === d.name && r.grade === d.grade);
    if (was) was.lives = was.lives.includes(life) ? was.lives : [...was.lives, life];
    else roster.push({ uid: d.uid, origin, name: d.name, gender: d.gender, grade: d.grade, ...extra, lives: [life], returned: false });
  };
  for (const d of old.ownSect.founded ? old.ownSect.disciples : []) add('sect', d, { trait: d.trait });
  for (const d of old.lineage.disciples) add('abode', d, { background: d.background });
  if (roster.length) marksOf(next).roster = roster;
}

/**
 * From Nascent Soul, the roster comes back at your realm's Nascent Soul: abode disciples to your
 * lineage, sect disciples to your sect once you lead one (until then they wait). Overflow waits too.
 */
function disciplesReturn(g: GameContext): void {
  const s = g.state;
  const roster = s.legacy.marks?.roster;
  if (!roster?.length || s.player.realm < DISCIPLES_RETURN_REALM || !owns(s, 'discipleRemembers')) return;
  const realm = Math.min(DISCIPLES_RETURN_REALM, s.player.realm);
  // "What They Left Behind": a disciple who came back counts (also for those who returned before it did).
  if (!(s.stats.disciplesVisited > 0) && roster.some((d) => d.returned)) addStat(s, 'disciplesVisited');
  for (const d of roster) {
    if (d.returned) continue;
    if (d.origin === 'abode') {
      if (s.lineage.disciples.length >= MAX_DISCIPLES) continue;
      s.lineage.disciples.push({
        uid: s.lineage.nextUid++, name: d.name, gender: d.gender, grade: d.grade, realm, progress: 0, taughtCount: 0, takenAt: s.time.worldSec,
        background: d.background && DISCIPLE_BACKGROUNDS.some((b) => b.id === d.background) ? d.background : DISCIPLE_BACKGROUNDS[0].id,
        closeness: 60, read: 0, choice: null, timeDate: null,
      });
    } else if (!rejoinSect(g, { name: d.name, gender: d.gender, grade: d.grade, trait: d.trait, realm, lives: d.lives.length })) continue;
    d.returned = true;
    addStat(s, 'disciplesVisited');
    g.log(`🧑‍🤝‍🧑 ${d.name} finds you again, as they did in ${d.lives.length === 1 ? 'a life before' : `${d.lives.length} lives before`}.`, 'success');
    g.invalidate();
  }
}

// ── The Empty Chair ─────────────────────────────────────────────────────────────────────────────

/** The treasure the chair keeps: the one pinned, else the one attuned first, else the first held. */
export function chairTreasure(state: GameState): TreasureInstance | null {
  if (!owns(state, 'emptyChair')) return null;
  const owned = state.treasures.owned.filter((t) => TREASURE_BY_ID[t.defId]);
  const pin = owned.find((t) => t.uid === prefsNow(state).chair);
  return pin ?? attunedTreasures(state)[0] ?? owned[0] ?? null;
}

/** Pin the treasure The Empty Chair keeps for the next life. */
export function pinChair(g: GameContext, uid: number): boolean {
  if (!owns(g.state, 'emptyChair') || !g.state.treasures.owned.some((t) => t.uid === uid)) return false;
  prefsOf(g.state).chair = uid;
  g.invalidate();
  return true;
}

function keepTreasure(old: GameState, next: GameState): void {
  const t = chairTreasure(old);
  if (t) impActiveOf(next).keptTreasure = { defId: t.defId, devourPoints: t.devourPoints, devoured: t.devoured };
}

/** The kept treasure comes back subdued once your realm could subdue it. */
function giveKeptTreasure(g: GameContext): void {
  const s = g.state;
  const k = s.legacy.carry?.active.imp?.keptTreasure;
  const def = k && TREASURE_BY_ID[k.defId];
  if (!k || k.given || !def || s.player.realm < def.realmReq) return;
  k.given = true;
  s.treasures.owned.push({ uid: s.treasures.nextUid++, defId: k.defId, subdued: true, devourPoints: k.devourPoints, devoured: k.devoured, foundAt: s.time.worldSec, temperedDay: -1 });
  g.log(`🪑 The Empty Chair: the ${def.name} you kept has waited for you. It is yours again, subdued.`, 'loot');
  g.invalidate();
}

// ── The Heirloom Chest ──────────────────────────────────────────────────────────────────────────

/** The piece as worn: a forged or merged piece keeps its id, and so its forged stat, trait and merges. */
const baseOf = (id: string | null) => (id && ITEMS[id] ? id : undefined);

/** The robe and the treasure-slot gear worn at the wheel go into the chest, forge bonus and all. */
function fillChest(old: GameState, next: GameState): void {
  if (!owns(old, 'heirloomChest')) return;
  const robe = baseOf(old.equipment.robe);
  const treasure = baseOf(old.equipment.treasure);
  if (robe || treasure) impActiveOf(next).chest = { ...(robe ? { robe } : {}), ...(treasure ? { treasure } : {}) };
}

/** Each piece in the chest comes out once you can wear it. */
function openChest(g: GameContext): void {
  const s = g.state;
  const c = s.legacy.carry?.active.imp?.chest;
  if (!c || !owns(s, 'heirloomChest')) return;
  for (const [slot, flag] of [['robe', 'robeGiven'], ['treasure', 'treasureGiven']] as const) {
    const id = c[slot];
    const item = id ? ITEMS[id] : undefined;
    if (!id || c[flag] || !item?.equip || s.player.realm < item.equip.realmReq) continue;
    c[flag] = true;
    addItem(s, id, 1);
    g.log(`🧰 The Heirloom Chest opens: your ${item.name}, from a life before, is in your ring.`, 'loot');
  }
}

// ── Incense Across Lifetimes ────────────────────────────────────────────────────────────────────

/**
 * The places counted: every landmark and secret found in any life, or three for each World region
 * visited in any life, whichever is more, so an edition with no walking (itch, 3D off) is not shut out.
 */
export function incensePlaces(state: GameState): number {
  const m = state.legacy.marks;
  const walked = new Set([...(m?.landmarks ?? []), ...state.walk.landmarks]).size + new Set([...(m?.secrets ?? []), ...state.walk.secrets]).size;
  const regions = new Set([...(m?.regions ?? []), ...state.map.visited]).size;
  return Math.max(walked, INCENSE_REGION_WORTH * regions);
}

/** What Incense multiplies cultivation by: 1 + INCENSE_PER a place. */
export function incenseMult(state: GameState): number {
  return owns(state, 'incenseAcrossLifetimes') ? 1 + INCENSE_PER * incensePlaces(state) : 1;
}

/** Every place found is remembered; with the perk, what was found stays found (its first gifts are not paid again). */
function keepPlaces(old: GameState, next: GameState): void {
  const m = marksOf(next);
  m.landmarks = [...new Set([...(m.landmarks ?? []), ...old.walk.landmarks])];
  m.secrets = [...new Set([...(m.secrets ?? []), ...old.walk.secrets])];
  m.regions = [...new Set([...(m.regions ?? []), ...old.map.visited])];
  if (!owns(next, 'incenseAcrossLifetimes')) return;
  next.walk = { ...next.walk, landmarks: [...m.landmarks], secrets: [...m.secrets] };
}

/** A Familiar Opponent: the bosses this life defeated join those of every life before. */
function rememberBosses(old: GameState, next: GameState): void {
  const killed = Object.keys(old.stats).filter((k) => k.startsWith('kill_') && (old.stats[k] ?? 0) > 0 && MONSTERS[k.slice(5)]?.boss).map((k) => k.slice(5));
  if (!killed.length) return;
  marksOf(next).beaten = [...new Set([...(marksOf(next).beaten ?? []), ...killed])];
}

/**
 * Grandmaster's Legacy: every recipe keeps the most comprehension it reached in any life, a max and
 * never a sum, so partial progress is kept exactly and nothing is counted twice.
 */
function keepComprehension(old: GameState, next: GameState): void {
  const book = marksOf(next).comprehension ?? {};
  for (const [skill, s] of Object.entries(old.skills) as [SkillId, { comprehension: Record<string, number> }][]) {
    for (const [recipe, sec] of Object.entries(s.comprehension ?? {})) {
      if (!(sec > 0)) continue;
      const row = (book[skill] ??= {});
      row[recipe] = Math.max(row[recipe] ?? 0, sec);
    }
  }
  marksOf(next).comprehension = book;
  if (!owns(next, 'grandmasterLegacy')) return;
  for (const [skill, row] of Object.entries(book)) {
    const s = next.skills[skill as SkillId];
    if (!s) continue;
    for (const [recipe, sec] of Object.entries(row)) s.comprehension[recipe] = Math.max(s.comprehension[recipe] ?? 0, sec);
  }
}

// ── Keeper of Legacies (hentaiko, approved 2026-12-10) ─────────────────────────────────────────

export const KEEPER_PERK = 'keeperOfLegacies';

/**
 * At the wheel: every Supreme Inheritance Art this life held goes into the keeping, at the furthest
 * stage and mastery any life took it. Kept only by a life that ends with the perk engraved.
 */
function keepArts(old: GameState, next: GameState): void {
  if (!owns(old, KEEPER_PERK)) return;
  const kept = { ...(old.legacy.marks?.keptArts ?? {}) };
  for (const [id, own] of Object.entries(old.supreme?.owned ?? {})) {
    if (!SUPREME_BY_ID[id]) continue;
    const was = kept[id];
    kept[id] = { stage: Math.max(was?.stage ?? 0, own.stage), mastery: Math.max(was?.mastery ?? 0, own.mastery) };
  }
  if (Object.keys(kept).length) marksOf(next).keptArts = kept;
}

/** The stage a kept art is awake at in this realm: its kept stage, no further than the realm allows. */
export function keptArtStage(state: GameState, id: string): number {
  const def = SUPREME_BY_ID[id];
  const kept = state.legacy.marks?.keptArts?.[id];
  if (!def || !kept || state.player.realm < def.realm) return 0;
  let stage = Math.max(1, kept.stage);
  while (stage > 1 && stageRealm(def, stage) > state.player.realm) stage--;
  return stage;
}

/**
 * Like a remembered Dao (systems/memory.ts, awakenDaos): a kept art wakes once your realm reaches the one
 * its inheritance first opened at, its mastery whole, and climbs back stage by stage as the realm allows.
 * One won again by its trial this life rises to the kept stage too; it never falls.
 */
function wakeKeptArts(g: GameContext): void {
  const s = g.state;
  const kept = s.legacy.marks?.keptArts;
  if (!kept || !owns(s, KEEPER_PERK) || !s.supreme) return;
  for (const [id, k] of Object.entries(kept)) {
    const def = SUPREME_BY_ID[id];
    const stage = keptArtStage(s, id);
    if (!def || stage === 0) continue;
    const own = s.supreme.owned[id];
    if (!own) {
      s.supreme.owned[id] = { stage, mastery: k.mastery };
      delete s.supreme.trials[id];
      if (!s.supreme.belted) s.supreme.belted = id;
      g.log(`📿 Keeper of Legacies: ${def.name} wakes in you again, ${STAGE_NAMES[stage - 1] ?? ''}, its mastery whole.`, 'realm');
      g.invalidate();
    } else if (own.stage < stage || own.mastery < k.mastery) {
      own.stage = Math.max(own.stage, stage);
      own.mastery = Math.max(own.mastery, k.mastery);
      g.invalidate();
    }
  }
}
