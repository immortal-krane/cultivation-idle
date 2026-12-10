// What a scroll does for you, said first on the scroll itself (the Foundations audit, 8 Dec 2026:
// "Picking a martial manual versus a cultivation manual"). A cultivation manual and a martial scroll
// looked alike in the ring: both "Scrolls", both "Comprehend". This names the result as a short lead,
// then keeps the element and weapon fit beside it. Pure readers: nothing here changes what reading does.

import { PATHS, TECHNIQUES } from '../../data/combat';
import { BODY_METHOD_BY, PATH_METHOD_OFF_PATH } from '../../data/bodyMethods';
import { ITEMS } from '../../data/items';
import { MANUALS } from '../../data/manuals';
import { ACQUIRED_BY_ID } from '../../data/physiques';
import { realmTitle } from '../../data/realms';
import { ELEMENT_INFO } from '../../data/roots';
import { SOUL_METHOD_BY } from '../../data/soul';
import { WEAPON_LABELS } from '../../data/weapons';
import type { GameState } from '../state';
import { manualCompatibility } from './cultivation';
import { compatRoot, originElement } from './namedRoots';
import { artFitsPath, sutraRing } from './sixPaths';
import { techniqueReached } from './combat';
import { equippedWeaponType } from './weaponStyle';

export type ScrollTone = 'plain' | 'good' | 'bad';
export interface ScrollLine {
  text: string;
  tone: ScrollTone;
}

/** The result of reading a scroll, in a few words, with no save needed: for shelves and hover cards. */
export function scrollKindLead(itemId: string): string | null {
  const t = ITEMS[itemId]?.teaches;
  if (!t) return null;
  if (sutraRing(itemId) || t.kind === 'technique') return 'Learn a combat art';
  if (t.kind === 'manual') return 'Changes your meditation rate';
  if (t.kind === 'physique') return 'Learn to forge a body';
  if (BODY_METHOD_BY[t.id]) return 'Learn a body method';
  if (SOUL_METHOD_BY[t.id]) return 'Learn a soul method';
  return 'Learn a method';
}

const two = (n: number) => Math.round(n * 100) / 100;

/** The lead, then what it means for you now: the manual's element against your root, the art's path and weapon against yours. */
export function scrollLead(state: GameState, itemId: string): { lead: string; lines: ScrollLine[] } | null {
  const lead = scrollKindLead(itemId);
  const t = ITEMS[itemId]?.teaches;
  if (!lead || !t) return null;
  const lines: ScrollLine[] = [];
  const path = state.player.activePath;

  if (sutraRing(itemId)) {
    lines.push({ text: 'Teaches the next art its ring has turned far enough for. Any martial path can belt it.', tone: 'plain' });
    return { lead, lines };
  }

  if (t.kind === 'manual') {
    const m = MANUALS[t.id];
    if (!m) return { lead, lines };
    const els = m.elements?.length ? m.elements : m.element ? [m.element] : [];
    const element = els.length ? els.map((e) => ELEMENT_INFO[e].name).join(', ') : 'no element';
    lines.push({ text: `A cultivation manual: ×${m.cultivationMult} cultivation, ${element}.`, tone: 'plain' });
    const c = manualCompatibility(state.player.root, m.id, compatRoot(state), originElement(state));
    lines.push({ text: `With your spirit root: ${c.label}, ×${two(c.mult)}.`, tone: c.mult > 1 ? 'good' : c.mult < 1 ? 'bad' : 'plain' });
    lines.push({
      text: state.player.manual === m.id ? 'It is your main method now.' : 'Read, it joins your methods. Your rate changes only once you switch to it, under Techniques & Manuals, Methods.',
      tone: 'plain',
    });
    return { lead, lines };
  }

  if (t.kind === 'technique') {
    const art = TECHNIQUES[t.id];
    if (!art) return { lead, lines };
    if (art.sixPath) {
      lines.push({ text: 'Any martial path can belt it.', tone: 'plain' });
    } else {
      const own = PATHS[art.path];
      const wants = own.weapons?.map((w) => WEAPON_LABELS[w]).join(' or ');
      lines.push({ text: `An art of ${own.name}${wants ? `, fought with ${wants}` : ''}.`, tone: 'plain' });
      if (!artFitsPath(art, path)) {
        lines.push({ text: `You walk ${PATHS[path].name} now: only ${own.name} can belt it.`, tone: 'bad' });
      } else if (own.weapons && !own.weapons.includes(equippedWeaponType(state) ?? 'fist')) {
        lines.push({ text: `Your path fits, but your hand does not: it wants ${wants}.`, tone: 'bad' });
      } else {
        lines.push({ text: 'Your path and weapon fit it.', tone: 'good' });
      }
    }
    if (!techniqueReached(state, art)) {
      const realm = art.realm ? realmTitle(art.realm) : null;
      const level = art.sixPath ? null : `${PATHS[art.path].name} level ${art.pathLevel}`;
      lines.push({ text: `Belted from ${[realm, level].filter(Boolean).join(' and ')}.`, tone: 'plain' });
    }
    return { lead, lines };
  }

  if (t.kind === 'physique') {
    const p = ACQUIRED_BY_ID[t.id];
    if (p) lines.push({ text: `Teaches how to forge the ${p.name}.`, tone: 'plain' });
    return { lead, lines };
  }

  const body = BODY_METHOD_BY[t.id];
  if (body?.own) {
    const share = Math.round(PATH_METHOD_OFF_PATH * 100);
    lines.push({ text: `A method of ${PATHS[body.own.path].name}: all of it on that path, ${share}% on any other, cost and all.`, tone: body.own.path === path ? 'good' : 'plain' });
  }
  const soul = SOUL_METHOD_BY[t.id];
  if (soul?.own) lines.push({ text: soul.own.gives, tone: 'plain' });
  return { lead, lines };
}
