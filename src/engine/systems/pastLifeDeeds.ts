import { MONSTERS, TECHNIQUES } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import type { GameState, Grave, LifeEcho, PastLife } from '../state';
import { lifeOrdinal } from './lifeEchoes';

/**
 * Which past life left this, and what it did (the Foundations audit, 8 Dec 2026). An echo met on the
 * road, a grave on a land's sheet and a seal in the clan hall each name the life that left them and
 * a deed of it, from the record kept when that life ended (legacy.pastLives, systems/lifeMarks.ts):
 * "Your third life, Lin Yuan, left this: Frost Fang, named at 212, which brought down the Ashen Tiger."
 *
 * Only what the save keeps is said. Only the last 50 lives keep a record, and lives before roadmap
 * stage 46 kept no marks: then the line says what is known (name, realm, age at the end) and no more.
 * Nothing here changes what the encounter offers or how the player settles it.
 */

const foeName = (id: string | null | undefined): string | null => (id ? (MONSTERS[id]?.name ?? null) : null);

/** The record kept for a life, if it is still kept. */
export function pastLifeRecord(state: GameState, life: number): PastLife | null {
  return state.legacy.pastLives.find((p) => p.life === life) ?? null;
}

/** "Your third life, Lin Yuan". */
export function lifeLead(life: number, name: string): string {
  const o = lifeOrdinal(life);
  return `${o.charAt(0).toUpperCase()}${o.slice(1)}, ${name}`;
}

/** How a life ended, in a few words: "reached Core Formation and died of age at 240". */
export function lifeEnding(p: PastLife): string {
  const age = Math.floor(p.ageYears);
  const end = p.cause === 'oldAge' ? `died of age at ${age}` : `chose rebirth at ${age}`;
  return `reached ${realmTitle(p.realm)} and ${end}`;
}

/** The one deed a life is best remembered by, or null when its record kept none. */
export function bestDeed(p: PastLife): string | null {
  const m = p.marks;
  if (!m) return null;
  const felled = foeName(m.greatestFoe);
  if (m.weapon?.name && felled && foeName(m.weapon.felled) === felled) return `brought down ${felled} with ${m.weapon.name}`;
  if (felled) return `brought down ${felled}`;
  if (m.narrowest) {
    const n = m.narrowest;
    const what = n.kind === 'storm' ? `the tribulation of ${n.what}` : n.kind === 'talisman' ? 'death by a talisman’s flare' : (foeName(n.what) ?? 'a fight it nearly lost');
    return `walked away from ${what} at ${n.age}`;
  }
  if (m.weapon?.name) return `carried ${m.weapon.name}`;
  const made = m.masterpieces?.[0];
  if (made && ITEMS[made]) return `made the masterpiece ${ITEMS[made].name}`;
  return null;
}

/** What an echo itself is, in deeds: the weapon's, the disciple's or the art's. */
function echoThing(e: LifeEcho): string | null {
  if (e.kind === 'heirloom' && e.weapon) {
    const d = e.weapon.deeds;
    const name = d.name ?? ITEMS[e.weapon.itemId]?.name ?? 'a weapon';
    const felled = foeName(d.felled);
    const named = d.name ? `, named at ${d.namedAge}` : '';
    return `${name}${named}, ${d.kills.toLocaleString('en-US')} kills${felled ? `, ${felled} among them` : ''}`;
  }
  if (e.kind === 'line' && e.disciple) return `${e.disciple.name}, the disciple it taught, whose family kept its name`;
  if (e.kind === 'art' && e.art) return `${TECHNIQUES[e.art.techniqueId]?.name ?? 'an art'}, cast ${e.art.uses.toLocaleString('en-US')} times`;
  return null;
}

/** A sentence about the life itself: its deed and its end, or what of it is kept. */
function lifeSentence(p: PastLife | null): string {
  if (!p) return 'That life’s record is no longer kept: only the last 50 are.';
  const deed = bestDeed(p);
  return `That life ${deed ? `${deed}, ` : ''}${lifeEnding(p)}.`;
}

/** Who left an echo met on the road, and what they did: shown on the encounter before you choose. */
export function echoOrigin(state: GameState, e: LifeEcho): string {
  const p = pastLifeRecord(state, e.life);
  const thing = echoThing(e);
  return `${lifeLead(e.life, e.lifeName)}, left this${thing ? `: ${thing}` : ''}. ${lifeSentence(p)}`;
}

/** Who lies in a grave, and what they did: shown beside "Sweep and open". */
export function graveOrigin(state: GameState, grave: Grave): string {
  return `${lifeLead(grave.life, grave.name)}, lies here. ${lifeSentence(pastLifeRecord(state, grave.life))}`;
}

/** Who sealed an inheritance for your blood, and what they did. */
export function sealOrigin(state: GameState, life: number): string | null {
  const p = pastLifeRecord(state, life);
  if (!p) return null;
  return `${lifeLead(life, p.name)}, sealed this. ${lifeSentence(p)}`;
}
