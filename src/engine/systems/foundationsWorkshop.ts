import { an, sentence } from '../numText';
import { SPECIES_BY_EGG } from '../../data/beasts';
import { parseForged, FAMILY_BY_ID, TRAIT_BY_ID } from '../../data/gearAffixes';
import { ITEMS } from '../../data/items';
import { PUPPET_BY_ITEM } from '../../data/puppets';
import { SKILL_ACTIONS } from '../../data/skills';
import type { EquipSlot } from '../../data/types';
import type { GameState } from '../state';
import { ANSWER_SELF, raidAnswerer, roomLevel } from './abode';
import { eggCheck, incubatorCount } from './beasts';
import { slotGlyphs } from './enchanting';
import { townWarden } from './invasion';
import { combatPuppetIn, combatPuppetSlots, hasCombatPuppetSlot, workerSlotCount } from './puppets';
import { isUnlocked } from './tutorial';

// The Foundations audit, 8 Dec 2026: three workshop pages said what you could do and not where things
// already stood. Forging and Enchanting did not say whether an improvement goes with the piece or stays
// with the slot; Puppetry did not say where your puppets are posted before you post one; an egg with no
// Beast Pen to hatch it in said so with no way there. Read-only: nothing here changes the state.

// ── Forging and enchanting: the item's, or the slot's ──────────────────────────────────────────────

/** One improvement on a gear slot, and whose it is. */
export interface ImprovementHome {
  label: string;
  /** 'item': it goes with the piece when you swap it. 'slot': it stays when what you wear changes. */
  home: 'item' | 'slot';
}

/** What improves a gear slot now, each said as the piece's or the slot's (the Foundations audit, 8 Dec 2026). */
export function improvementHomes(state: GameState, slot: EquipSlot): ImprovementHome[] {
  const out: ImprovementHome[] = [];
  const worn = state.equipment[slot];
  const parts = worn ? parseForged(worn) : null;
  if (parts?.family) out.push({ label: `forged ${FAMILY_BY_ID[parts.family]?.name ?? 'stat'}`, home: 'item' });
  if (parts?.trait) out.push({ label: `the ${TRAIT_BY_ID[parts.trait]?.name ?? 'forged'} trait`, home: 'item' });
  if (parts?.merge) out.push({ label: parts.merge > 1 ? 'merged twice' : 'merged once', home: 'item' });
  const runes = state.refinement[slot] ?? 0;
  if (runes > 0) out.push({ label: `refinement +${runes}`, home: 'slot' });
  for (const id of slotGlyphs(state, slot)) if (id) out.push({ label: ITEMS[id]?.name ?? id, home: 'slot' });
  return out;
}

/** The same in a sentence for the page: what goes with the piece, and what stays with the slot. */
export function improvementHomeLine(state: GameState, slot: EquipSlot): string {
  const all = improvementHomes(state, slot);
  const item = all.filter((x) => x.home === 'item').map((x) => x.label);
  const kept = all.filter((x) => x.home === 'slot').map((x) => x.label);
  const parts: string[] = [];
  if (item.length) parts.push(`Goes with the piece if you swap it: ${item.join(', ')}.`);
  if (kept.length) parts.push(`Stays with the slot whatever you wear: ${kept.join(', ')}.`);
  return parts.length ? parts.join(' ') : 'Nothing worked into it yet.';
}

// ── Puppets: where each one stands now ──────────────────────────────────────────────────────────────

/** A post a puppet can hold. */
export type PuppetPost = { kind: 'beside'; slot: number } | { kind: 'abode' } | { kind: 'gate' } | { kind: 'worker'; slot: number };

export interface PostedPuppet {
  post: PuppetPost;
  itemId: string;
  name: string;
  /** Where, in a few words: "answering raids on your abode". */
  where: string;
}

const samePost = (a: PuppetPost, b: PuppetPost) => a.kind === b.kind && ('slot' in a ? a.slot : -1) === ('slot' in b ? b.slot : -1);
const nameOf = (id: string) => PUPPET_BY_ITEM[id]?.name ?? ITEMS[id]?.name ?? id;

/** Every puppet out of your ring, and where it stands (the Foundations audit, 8 Dec 2026). */
export function puppetPosts(state: GameState): PostedPuppet[] {
  const out: PostedPuppet[] = [];
  if (hasCombatPuppetSlot(state)) {
    for (let i = 0; i < Math.max(1, combatPuppetSlots(state)); i++) {
      const id = combatPuppetIn(state, i);
      if (id) out.push({ post: { kind: 'beside', slot: i }, itemId: id, name: nameOf(id), where: i === 0 ? 'fighting beside you' : `fighting beside you (slot ${i + 1})` });
    }
  }
  const answer = raidAnswerer(state);
  if (answer && answer !== ANSWER_SELF) out.push({ post: { kind: 'abode' }, itemId: answer, name: nameOf(answer), where: 'answering raids on your abode' });
  const warden = townWarden(state);
  if (warden) out.push({ post: { kind: 'gate' }, itemId: warden, name: nameOf(warden), where: 'warden at the town gates' });
  state.puppets.workers.slice(0, workerSlotCount(state)).forEach((w, i) => {
    if (!w.puppet) return;
    const task = w.actionId ? SKILL_ACTIONS[w.actionId]?.name : undefined;
    out.push({ post: { kind: 'worker', slot: i }, itemId: w.puppet, name: nameOf(w.puppet), where: `in workshop slot ${i + 1}${task ? `, on ${task}` : ', idle'}` });
  });
  return out;
}

/** What taking the puppet off this post costs. */
function leaving(post: PuppetPost): string {
  switch (post.kind) {
    case 'beside':
      return post.slot === 0 ? 'Taking it off loses its bonuses and its blows in your fights.' : 'Taking it off leaves one fewer puppet fighting beside you.';
    case 'abode':
      return 'Taking it off leaves raids on your abode with nobody to answer them.';
    case 'gate':
      return 'Taking it off leaves the town gates with no warden: a siege nobody meets is lost.';
    case 'worker':
      return 'Taking it off stops its work; it goes back to your ring.';
  }
}

export interface PostNote {
  /** What this post holds now and what emptying it costs, or null when it is empty. */
  now: string | null;
  /** Where your other puppets of this kind stand, or null when none are posted elsewhere. */
  elsewhere: string | null;
}

/**
 * What a puppet post shows before you change it (the Foundations audit, 8 Dec 2026): who stands here
 * and what leaving costs, and where the rest of your puppets of the same kind stand, so choosing one
 * from the ring never hides a post they are already holding.
 */
export function puppetPostNote(state: GameState, here: PuppetPost): PostNote {
  const posts = puppetPosts(state);
  const mine = posts.find((p) => samePost(p.post, here));
  const kind = here.kind === 'worker' ? 'worker' : 'combat';
  const others = posts.filter((p) => !samePost(p.post, here) && (p.post.kind === 'worker') === (kind === 'worker'));
  const now = mine ? `Now: ${mine.name}, ${mine.where}. ${leaving(here)}` : null;
  const elsewhere = others.length
    ? `Your other ${kind} puppets now: ${others.map((p) => `${p.name}, ${p.where}`).join('; ')}. Only those in your ring can be set here.`
    : null;
  return { now, elsewhere };
}

// ── Eggs: the place to hatch one, and the way back ─────────────────────────────────────────────────

/** Where an egg is missing its place to hatch, and where to go for it. */
export interface EggFacilityGap {
  /** What is missing, in a sentence. */
  why: string;
  /** Where to go, as `useGo` takes it, or none when that page is not open yet. */
  page?: string;
  focus?: string;
  /** The button's words. */
  go?: string;
}

/**
 * An egg you hold with nowhere to hatch it: no Beast Pen (the incubators are its), or every incubator
 * busy (the Foundations audit, 8 Dec 2026). Null when it can go in now, or it is not an egg. An egg's
 * own requirements (taming level, bond) are eggCheck's, and are left to it.
 */
export function eggFacilityGap(state: GameState, eggItem: string): EggFacilityGap | null {
  const species = SPECIES_BY_EGG[eggItem];
  if (!species) return null;
  if (incubatorCount(state) === 0 || roomLevel(state, 'beastPen') <= 0) {
    const open = isUnlocked(state, 'abode');
    return {
      why: `${sentence(an(species.name))} egg hatches only in a Beast Pen's incubator, and you have no Beast Pen yet.${open ? ' Build one in your Cave Abode.' : ' Your Cave Abode opens later.'}`,
      ...(open ? { page: 'abode', focus: 'room:beastPen', go: 'Go to the Beast Pen' } : {}),
    };
  }
  if (!eggCheck(state, eggItem).ok) return null;
  const free = state.beasts.incubators.slice(0, incubatorCount(state)).some((inc) => inc === null);
  if (free) return null;
  const open = isUnlocked(state, 'skill:beastTaming');
  return {
    why: 'Every incubator is busy.',
    ...(open ? { page: 'skill:beastTaming', go: 'See the incubators' } : {}),
  };
}
