import { COMPANIONS, COMPANION_BY_ID } from '../../data/companions';
import { FRIEND_AFFINITY } from '../../data/friendship';
import {
  CAST_NATURES,
  DEED_WORDS,
  DRIFT_AT,
  FAVOUR_EVERY,
  FAVOUR_HELP_CHANCE,
  FAVOUR_INSIGHT,
  FAVOURS_MAX,
  FAVOUR_STONES,
  GLAD_CEILING,
  DISTANT_CEILING,
  HEART_WHOLE,
  NATURE_BY_ID,
  NOTE_KEEP,
  OFFENDED_AFFINITY,
  OFFENDED_RELATION,
  OWN_AGAINST_HEART,
  OWN_WITH_HEART,
  PLEASED_AFFINITY,
  PLEASED_RELATION,
  REACT_EVERY_DAYS,
  SECT_PILL_RANKS,
  SECT_TEACHING_PRICE,
  TRAITS_EACH,
  YOUR_NATURES,
  naturesClash,
  type Deed,
  type NatureDef,
} from '../../data/natures';
import { SWORN_BETRAY_AFFINITY } from '../../data/circle';
import { daoOpen, DAOS } from '../../data/daos';
import { pronouns } from '../../data/pronouns';
import { TRAIT_BY_ID } from '../../data/sectLife';
import { DAY_REAL_SEC } from '../../data/time';
import type { Modifier } from '../../data/types';
import type { ShopEntry } from '../../data/sects';
import { ITEMS } from '../../data/items';
import { amount } from '../numText';
import { earnStones, freshNatures, type GameContext, type GameState, type NaturesState } from '../state';
import { affinity, changeAffinity, isKnown } from './companions';
import { daoForElement, gainInsight, highestOpenDaoPick } from './dao';
import { changeRelation, rivalGone } from './rivals';
import { deedRenown } from './renown';

// People with a nature (roadmap stage 60, Release 1; data/natures.ts, docs/STAGE-60-PEOPLE-PLAN.md).

/** The natures slice, made whole on a save that has none (a test's hand-built state, an old save). */
export function natures(state: GameState): NaturesState {
  return (state.natures ??= freshNatures());
}

function today(state: GameState): number {
  return Math.floor(state.time.worldSec / DAY_REAL_SEC);
}

// ── Who is who ───────────────────────────────────────────

/** A disciple of your own sect, by the key natures keep them under. */
export const sectKey = (uid: number) => `s:${uid}`;
/** A personal disciple (systems/lineage.ts), by the key the hold-back list keeps them under. */
export const discipleKey = (uid: number) => `p:${uid}`;
/** A tamed beast, by the key the hold-back list keeps it under. */
export const beastKey = (uid: number) => `b:${uid}`;

function sectDisciple(state: GameState, key: string) {
  if (!key.startsWith('s:')) return undefined;
  const uid = Number(key.slice(2));
  return state.ownSect?.disciples.find((d) => d.uid === uid);
}

/** A person's traits: two for the cast, the one a disciple of your sect was born with, none for anyone else. */
export function natureOf(state: GameState, id: string): NatureDef[] {
  const cast = CAST_NATURES[id];
  if (cast) return cast.map((t) => NATURE_BY_ID[t]).filter(Boolean);
  const d = sectDisciple(state, id);
  return d && NATURE_BY_ID[d.trait] ? [NATURE_BY_ID[d.trait]] : [];
}

export function personName(state: GameState, id: string): string {
  return COMPANION_BY_ID[id]?.name ?? sectDisciple(state, id)?.name ?? 'Someone';
}

/** Everyone who hears what you do: the cast you know (the living), and your sect's disciples at home. */
export function listeners(state: GameState): string[] {
  const cast = COMPANIONS.filter((d) => isKnown(state, d.id) && !rivalGone(state, d.id) && CAST_NATURES[d.id]).map((d) => d.id);
  const sect = (state.ownSect?.disciples ?? []).filter((d) => !d.away && NATURE_BY_ID[d.trait]).map((d) => sectKey(d.uid));
  return [...cast, ...sect];
}

/** Someone close enough that what they think of a deed is worth saying before you do it: a friend or your partner. */
function close(state: GameState, id: string): boolean {
  if (!COMPANION_BY_ID[id]) return false;
  return state.companions.partner === id || affinity(state, id) >= FRIEND_AFFINITY;
}

/** How a nature takes a deed: 1 glad of it, -1 minds it, 0 indifferent. A nature glad and minding both is indifferent. */
export function takes(traits: NatureDef[], deed: Deed): -1 | 0 | 1 {
  const glad = traits.some((t) => t.likes.includes(deed));
  const minds = traits.some((t) => t.dislikes.includes(deed));
  return glad === minds ? 0 : glad ? 1 : -1;
}

// ── Before you choose ────────────────────────────────────

export interface DeedOutlook {
  /** Friends and your partner who would be glad of it, and who would mind it. */
  glad: string[];
  mind: string[];
  /** Your own nature: true to it, against it, or neither. */
  own: 'with' | 'against' | null;
}

/** What a deed would mean to the people close to you and to your own nature, said before you do it. */
export function deedOutlook(state: GameState, deed: Deed): DeedOutlook {
  const out: DeedOutlook = { glad: [], mind: [], own: null };
  for (const id of listeners(state)) {
    if (!close(state, id)) continue;
    const t = takes(natureOf(state, id), deed);
    if (t > 0) out.glad.push(personName(state, id));
    else if (t < 0) out.mind.push(personName(state, id));
  }
  const own = ownNature(state);
  if (own.length) {
    const t = takes(own, deed);
    out.own = t > 0 ? 'with' : t < 0 ? 'against' : null;
  }
  return out;
}

/** The outlook in one line, or null when nobody close cares either way. */
export function deedOutlookLine(state: GameState, deed: Deed): string | null {
  const o = deedOutlook(state, deed);
  const bits: string[] = [];
  if (o.mind.length) bits.push(`${listNames(o.mind)} will mind it`);
  if (o.glad.length) bits.push(`${listNames(o.glad)} will be glad of it`);
  if (o.own === 'against') bits.push('it goes against your nature');
  if (o.own === 'with') bits.push('it is true to your nature');
  if (!bits.length) return null;
  const line = bits.join('; ');
  return line[0].toUpperCase() + line.slice(1) + '.';
}

function listNames(names: string[]): string {
  if (names.length <= 2) return names.join(' and ');
  return `${names.slice(0, 2).join(', ')} and ${names.length - 2} more`;
}

/** The deed an encounter or story choice is, by the karma it moves: a kindness, a cruel deed, or neither. */
export function deedOfKarma(karma: number | undefined): Deed | null {
  if (!karma) return null;
  return karma > 0 ? 'kind' : 'cruel';
}

// ── When you do it ───────────────────────────────────────

/**
 * People hear what you did. Each who is glad of it or minds it warms or cools toward you (affinity, a
 * rival's relation, a disciple's loyalty), at most once a kind of deed in REACT_EVERY_DAYS, and their
 * card keeps why. A pleasing deed at full affinity goes toward winning their heart wholly. Your own
 * nature steadies or shakes your Dao Heart. `why` is what happened, in a few words; `except` is the
 * person it was done to, who answers it by the rule of the deed itself.
 */
let answeringAutomatically = false;
/** Run `fn` while a standing answer (systems/standing.ts) acts for you: the Chronicle line says so. */
export function asAutomaticAnswer<T>(fn: () => T): T {
  answeringAutomatically = true;
  try {
    return fn();
  } finally {
    answeringAutomatically = false;
  }
}

export function witness(g: GameContext, deed: Deed, why: string, except?: string): void {
  const s = g.state;
  const n = natures(s);
  const day = today(s);
  n.shown[deed] = (n.shown[deed] ?? 0) + 1;
  const glad: string[] = [];
  const mind: string[] = [];
  const won: string[] = [];
  for (const id of listeners(s)) {
    // The one it was done to already answers it by its own rule, which its button states (a refused challenger's favour).
    if (id === except) continue;
    const t = takes(natureOf(s, id), deed);
    if (!t) continue;
    const key = `${id}|${deed}`;
    if (n.seen[key] !== undefined && day - n.seen[key] < REACT_EVERY_DAYS) continue;
    n.seen[key] = day;
    react(g, id, t > 0, deed, why, day);
    if (close(s, id)) (t > 0 ? glad : mind).push(personName(s, id));
    if (t > 0 && COMPANION_BY_ID[id] && affinity(s, id) >= 100 && !n.wholly.includes(id)) {
      n.heart[id] = (n.heart[id] ?? 0) + 1;
      if (n.heart[id] >= HEART_WHOLE) {
        n.wholly.push(id);
        won.push(id);
      }
    }
  }
  if (glad.length || mind.length) {
    const bits = [mind.length ? `${listNames(mind)} ${mind.length > 1 ? 'mind' : 'minds'} it` : '', glad.length ? `${listNames(glad)} ${glad.length > 1 ? 'are' : 'is'} glad of it` : ''].filter(Boolean);
    g.log(`${why}${answeringAutomatically ? ' (automatic)' : ''}: ${bits.join('; ')}.`, mind.length && !glad.length ? 'warning' : 'info');
  }
  for (const id of won) {
    const def = COMPANION_BY_ID[id];
    const gift = natureOf(s, id)[0]?.wholly;
    if (def && gift) g.log(`💮 ${def.name}'s heart is won wholly: ${pronouns(def.gender).they} ${gift.text}.`, 'success');
    g.invalidate();
  }
  // Sworn kin mind a bond broken whatever their nature: it is the one thing an oath asks (data/circle.ts).
  if (deed === 'betray') {
    for (const id of s.circle?.sworn ?? []) {
      if (id === except) continue;
      changeAffinity(g, id, -SWORN_BETRAY_AFFINITY);
      g.log(`🍶 ${personName(s, id)}, sworn to you, minds it most of all.`, 'warning');
    }
  }
  // Your name where you stand (systems/renown.ts): fame or infamy, a rumour answered, a nemesis sworn.
  deedRenown(g, deed, except);
  ownReacts(g, deed, day);
}

function react(g: GameContext, id: string, pleased: boolean, deed: Deed, why: string, day: number): void {
  const s = g.state;
  const n = natures(s);
  if (COMPANION_BY_ID[id]) {
    // Gladness warms a friend toward Devoted but never into it: that is for what you do with them.
    // Kept at a distance, gladness stops at Close; gifts and deeds you choose are not held to it.
    const ceiling = s.companions.distant?.includes(id) ? DISTANT_CEILING : GLAD_CEILING;
    const warmth = Math.max(0, Math.min(PLEASED_AFFINITY, ceiling - affinity(s, id)));
    if (!pleased) changeAffinity(g, id, -OFFENDED_AFFINITY, false);
    else if (warmth > 0) changeAffinity(g, id, warmth, false);
    // Minding a deed never sours a bond below nothing: that is for a life-and-death duel to do.
    if (s.rivals[id]) {
      const now = s.rivals[id].relation;
      const delta = pleased ? PLEASED_RELATION : -Math.min(OFFENDED_RELATION, Math.max(0, now));
      if (delta !== 0) changeRelation(g, id, delta);
    }
    if (!pleased && n.heart[id]) n.heart[id] = Math.max(0, n.heart[id] - 1);
  } else {
    const d = sectDisciple(s, id);
    if (d) d.loyalty = Math.max(0, Math.min(100, d.loyalty + (pleased ? PLEASED_RELATION : -OFFENDED_RELATION)));
  }
  const text = `${pleased ? 'Glad of' : 'Minded'} ${DEED_WORDS[deed]}: ${why}`;
  n.notes[id] = [...(n.notes[id] ?? []), { day, text, pleased }].slice(-NOTE_KEEP);
}

// ── Your own nature ──────────────────────────────────────

export function ownNature(state: GameState): NatureDef[] {
  return (natures(state).own ?? []).map((t) => NATURE_BY_ID[t]).filter(Boolean);
}

/** Why these traits cannot be your nature, or null. */
export function ownNatureBlocker(ids: string[]): string | null {
  if (ids.length !== TRAITS_EACH) return `Choose ${TRAITS_EACH} traits.`;
  if (new Set(ids).size !== ids.length) return 'Choose two different traits.';
  if (ids.some((id) => !NATURE_BY_ID[id]?.yours)) return 'That is not a nature you can take.';
  if (naturesClash(ids[0], ids[1])) return `${NATURE_BY_ID[ids[0]].name} and ${NATURE_BY_ID[ids[1]].name} pull against each other.`;
  return null;
}

/** Take your nature (at creation, or later from the Character page while you have none). */
export function chooseOwnNature(state: GameState, ids: string[]): boolean {
  const n = natures(state);
  if (n.own || ownNatureBlocker(ids)) return false;
  n.own = [...ids];
  n.against = {};
  return true;
}

function ownReacts(g: GameContext, deed: Deed, day: number): void {
  const s = g.state;
  const n = natures(s);
  const own = ownNature(s);
  if (!own.length) return;
  const t = takes(own, deed);
  if (!t) return;
  const key = `you|${deed}`;
  if (n.seen[key] !== undefined && day - n.seen[key] < REACT_EVERY_DAYS) return;
  n.seen[key] = day;
  const p = s.player;
  if (t > 0) {
    p.daoHeart = Math.min(100, p.daoHeart + OWN_WITH_HEART);
    g.log(`That was true to your nature: your Dao Heart steadies (+${OWN_WITH_HEART}).`, 'info');
    return;
  }
  p.daoHeart = Math.max(0, p.daoHeart - OWN_AGAINST_HEART);
  g.log(`That went against your nature: your Dao Heart is shaken (-${OWN_AGAINST_HEART}).`, 'warning');
  for (const trait of own) {
    if (!trait.dislikes.includes(deed)) continue;
    n.against[trait.id] = (n.against[trait.id] ?? 0) + 1;
    if (n.against[trait.id] >= DRIFT_AT) drift(g, trait.id);
  }
}

/** The trait your deeds show best, that sits beside `keep`: what a worn-away trait gives way to. */
export function driftTarget(state: GameState, keep: string, leaving: string): string | null {
  const shown = natures(state).shown;
  let best: string | null = null;
  let bestScore = 0;
  for (const t of YOUR_NATURES) {
    if (t.id === keep || t.id === leaving || naturesClash(t.id, keep)) continue;
    const score = t.likes.reduce((a, d) => a + (shown[d] ?? 0), 0) - t.dislikes.reduce((a, d) => a + (shown[d] ?? 0), 0);
    if (score > bestScore) {
      best = t.id;
      bestScore = score;
    }
  }
  return best;
}

function drift(g: GameContext, leaving: string): void {
  const n = natures(g.state);
  const own = n.own ?? [];
  const keep = own.find((t) => t !== leaving) ?? '';
  const next = driftTarget(g.state, keep, leaving);
  n.against[leaving] = 0;
  if (!next) return;
  n.own = own.map((t) => (t === leaving ? next : t));
  g.log(`Your deeds have worn your ${NATURE_BY_ID[leaving].name} nature away. You are ${NATURE_BY_ID[next].name} now.`, 'realm');
  g.invalidate();
}

// ── Hearts won wholly ────────────────────────────────────

/** Each heart won wholly gives its first trait's gift, while you know them and they have not turned from you. */
export function whollyModifierSources(state: GameState): { source: string; modifiers: Modifier[] }[] {
  const n = state.natures;
  if (!n?.wholly.length) return [];
  const out: { source: string; modifiers: Modifier[] }[] = [];
  for (const id of n.wholly) {
    const def = COMPANION_BY_ID[id];
    if (!def || !isKnown(state, id) || state.companions.exes.includes(id) || rivalGone(state, id)) continue;
    const gift = NATURE_BY_ID[CAST_NATURES[id]?.[0] ?? '']?.wholly;
    if (gift) out.push({ source: `${def.name}, won wholly`, modifiers: gift.modifiers });
  }
  return out;
}

export function heartProgress(state: GameState, id: string): { have: number; need: number; won: boolean } {
  const n = natures(state);
  return { have: Math.min(HEART_WHOLE, n.heart[id] ?? 0), need: HEART_WHOLE, won: n.wholly.includes(id) };
}

// ── Favours owed ─────────────────────────────────────────

export type FavourKind = 'gift' | 'insight' | 'help';

/** A gift given or time spent at a full bond banks toward a favour (FAVOUR_EVERY of them each). */
export function bankFavour(g: GameContext, id: string): void {
  const s = g.state;
  if (!COMPANION_BY_ID[id] || affinity(s, id) < 100) return;
  const n = natures(s);
  const before = favoursOwed(s, id);
  if (before >= FAVOURS_MAX) return;
  n.owed[id] = (n.owed[id] ?? 0) + 1;
  if (favoursOwed(s, id) > before) g.log(`${COMPANION_BY_ID[id].name} owes you a favour (${favoursOwed(s, id)} of ${FAVOURS_MAX}).`, 'success');
}

/** Whole favours a person owes you now. */
export function favoursOwed(state: GameState, id: string): number {
  return Math.min(FAVOURS_MAX, Math.floor((natures(state).owed[id] ?? 0) / FAVOUR_EVERY));
}

/** Gifts or times together still to give before the next favour, or null when no more can be owed. */
export function towardNextFavour(state: GameState, id: string): number | null {
  if (favoursOwed(state, id) >= FAVOURS_MAX) return null;
  return FAVOUR_EVERY - ((natures(state).owed[id] ?? 0) % FAVOUR_EVERY);
}

/** What calling a favour of each kind would bring now, in words. */
export function favourOffer(state: GameState, id: string, kind: FavourKind): string {
  if (kind === 'gift') return `${amount(favourStones(state))} spirit stones`;
  if (kind === 'insight') return `${amount(Math.round(favourInsight(state)))} insight in the ${DAOS[favourDao(state, id)].name}`;
  return `+${Math.round(FAVOUR_HELP_CHANCE * 100)}% at your next breakthrough`;
}

/** Insight and stones grow with the realm as an encounter's do (systems/opportunities.ts, INSIGHT_SCALE and STONE_SCALE). */
const INSIGHT_SCALE = 3;
const STONE_SCALE = 4;

function favourInsight(state: GameState): number {
  return FAVOUR_INSIGHT * Math.pow(INSIGHT_SCALE, state.player.realm);
}

function favourStones(state: GameState): number {
  return Math.round(FAVOUR_STONES * Math.pow(STONE_SCALE, state.player.realm));
}

/** The Dao a favour of insight teaches: their element's, else your best open one. */
export function favourDao(state: GameState, id: string) {
  const own = daoForElement(COMPANION_BY_ID[id]?.element);
  return own && daoOpen(state.player.realm, own) ? own : highestOpenDaoPick(state);
}

/** Why a favour cannot be called in now, or null. */
export function favourBlocker(state: GameState, id: string, kind: FavourKind): string | null {
  if (favoursOwed(state, id) < 1) return 'They owe you nothing yet.';
  if (kind === 'help' && natures(state).armed) return `${personName(state, natures(state).armed!)} is already coming to your next breakthrough.`;
  return null;
}

/** Call a favour in. */
export function callFavourOf(g: GameContext, id: string, kind: FavourKind): boolean {
  const s = g.state;
  const def = Object.hasOwn(COMPANION_BY_ID, id) ? COMPANION_BY_ID[id] : undefined;
  if (!def || favourBlocker(s, id, kind)) return false;
  const n = natures(s);
  n.owed[id] = Math.max(0, (n.owed[id] ?? 0) - FAVOUR_EVERY);
  if (kind === 'gift') {
    const stones = favourStones(s);
    earnStones(s, stones, 'Favours');
    g.log(`${def.name} repays a favour: ${amount(stones)} spirit stones.`, 'loot');
  } else if (kind === 'insight') {
    const dao = favourDao(s, id);
    const much = favourInsight(s);
    gainInsight(g, dao, much);
    g.log(`${def.name} repays a favour: an evening talking over the ${DAOS[dao].name} (${amount(Math.round(much))} insight).`, 'loot');
  } else {
    n.armed = id;
    g.log(`${def.name} will be there at your next breakthrough.`, 'success');
  }
  g.invalidate();
  return true;
}

/** Who has come to help at this breakthrough, called in by a favour, or null. */
export function favourHelper(state: GameState): string | null {
  const id = state.natures?.armed;
  return id && COMPANION_BY_ID[id] ? COMPANION_BY_ID[id].name : null;
}

// ── Held back from orders to everyone ────────────────────

export function isHeld(state: GameState, key: string): boolean {
  return !!state.natures?.held.includes(key);
}

export function setHeld(state: GameState, key: string, on: boolean): void {
  const n = natures(state);
  n.held = n.held.filter((k) => k !== key);
  if (on) n.held.push(key);
}

// ── Your sect's own teachings ────────────────────────────

/** What your sect's library asks of you for one of its own books: its price, less for its own disciples. */
export function libraryCost(entry: ShopEntry): number {
  return Math.max(1, Math.round(entry.cost * SECT_TEACHING_PRICE));
}

/** The sect rank a treasury entry asks of you: lower for the pill your next breakthrough takes. */
export function treasuryRank(state: GameState, entry: ShopEntry): number {
  const pill = ITEMS[entry.itemId]?.pill;
  if (pill?.breakthroughBonus && pill.breakthroughRealm === state.player.realm + 1) return Math.max(0, entry.rank - SECT_PILL_RANKS);
  return entry.rank;
}

/** A disciple trait's own name, as the sect page says it (data/sectLife.ts). */
export function traitName(id: string): string {
  return NATURE_BY_ID[id]?.name ?? TRAIT_BY_ID[id]?.name ?? id;
}
