import { MONSTERS, PATHS, STARTER_TECHNIQUES } from './combat';
import { DUNGEONS } from './dungeons';
import { pavilionStock } from './pavilion';
import { ITEMS } from './items';
import { realmTitle } from './realms';
import { SECRET_REALMS } from './secretRealms';
import { SECTS } from './sects';
import { WORLD_BOSSES } from './worldBosses';
import type { TechniqueDef } from './types';
import { WEAPON_LABELS } from './weapons';
import { DAO_LEVEL_NAMES } from './daos';
import { SAMSARA_LEVEL } from './sixPaths';

/**
 * How a technique is learned, in a sentence, for the card of one you do not know yet.
 *
 * Every locked card used to say that martial scrolls drop from enemies and dungeons, including the
 * four hundred a path teaches by walking it, for which no scroll exists. A player went looking for
 * them and wrote in that there was no way to get them. Read from the game's own tables, so it
 * cannot drift from where the scrolls actually are.
 */
let shelved: Map<string, number> | null = null;
/**
 * The Pavilion floor a technique is shelved on, or null. 63 cards said a Pavilion also taught them
 * when it shelves only Mortal to Heaven grade (2026-11-11), so this asks the shelves themselves.
 */
export function pavilionFloor(techniqueId: string): number | null {
  shelved ??= new Map(pavilionStock().filter((e) => e.kind === 'technique').map((e) => [e.id, e.floor]));
  return shelved.get(techniqueId) ?? null;
}

let scrolls: Map<string, string> | null = null;
/** The scroll that teaches a technique, or null (a path's own arts are taught by walking it). */
export function scrollFor(techniqueId: string): string | null {
  scrolls ??= new Map(Object.values(ITEMS).flatMap((i) => (i.teaches?.kind === 'technique' ? [[i.teaches.id, i.id] as [string, string]] : [])));
  return scrolls.get(techniqueId) ?? null;
}

let manualScrolls: Map<string, string> | null = null;
/** The scroll that teaches a cultivation manual, or null for one no scroll teaches. */
export function manualScrollFor(manualId: string): string | null {
  manualScrolls ??= new Map(Object.values(ITEMS).flatMap((i) => (i.teaches?.kind === 'manual' ? [[i.teaches.id, i.id] as [string, string]] : [])));
  return manualScrolls.get(manualId) ?? null;
}

export function howToLearn(t: TechniqueDef): string {
  const path = PATHS[t.path];
  // A Six Paths art (data/sixPaths.ts): its ring, then the Dao of Samsara or the temple's sutra.
  if (t.sixPath) {
    const ring = t.sixPath.ring === 'merit' ? 'Golden Ring of Merit' : 'Crimson Ring of Sin';
    return `From ${realmTitle(t.realm ?? 0)}, with your ${ring} at turn ${t.sixPath.turn}: the Dao of Samsara at ${DAO_LEVEL_NAMES[SAMSARA_LEVEL]} works it out, or a ${t.sixPath.ring === 'merit' ? 'Sutra of the Upper Wheel' : 'Sutra of the Lower Wheel'} from the Temple of the Six Paths teaches it.`;
  }
  if (t.innate) {
    const rank = t.realm ? ` once you have reached ${realmTitle(t.realm)}` : '';
    return `${path.name} teaches this at path level ${t.pathLevel}${rank}.`;
  }
  const scroll = Object.values(ITEMS).find((i) => i.teaches?.kind === 'technique' && i.teaches.id === t.id);
  const floor = pavilionFloor(t.id);
  const pavilion = floor === null ? null : `a sect’s Scripture Pavilion (${ordinal(floor)} floor)`;
  if (!scroll) {
    if (STARTER_TECHNIQUES.includes(t.id)) return `Known from the start on ${path.name}.${pavilion ? ` Anyone else can study it in ${pavilion}.` : ''}`;
    return pavilion ? `Taught in ${pavilion}.` : 'Not taught anywhere yet.';
  }
  const where: string[] = [];
  const droppers = Object.values(MONSTERS).filter((m) => m.loot.some((l) => l.itemId === scroll.id));
  if (droppers.length) where.push(`dropped by ${list(droppers.map((m) => m.name))}`);
  const dungeons = DUNGEONS.filter((d) => d.chest.loot.some((l) => l.itemId === scroll.id) || d.firstClear.some((i) => i.itemId === scroll.id));
  if (dungeons.length) where.push(`found in ${list(dungeons.map((d) => d.name))}`);
  const sects = SECTS.filter((s) => [...s.library, ...s.treasury].some((e) => e.itemId === scroll.id));
  if (sects.length) where.push(`sold by ${list(sects.map((s) => s.name))}`);
  const scrollText = where.length ? `${scroll.name}: ${where.join('; ')}.` : `${scroll.name}.`;
  return `Read the scroll ${scrollText}${pavilion ? ` ${pavilion[0].toUpperCase()}${pavilion.slice(1)} also teaches it.` : ''}`;
}

function ordinal(n: number): string {
  return ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'][n - 1] ?? `${n}th`;
}

/**
 * Where an item comes from, in a few words each: the monsters that drop it, the dungeons and secret
 * realms that hold it, the world bosses that leave it, the sects that sell it. A player could not
 * find where one spirit beast's egg came from, because nothing said.
 */
export function sourcesOf(itemId: string): string[] {
  const out: string[] = [];
  const droppers = Object.values(MONSTERS).filter((m) => m.loot.some((l) => l.itemId === itemId));
  if (droppers.length) out.push(`dropped by ${list(droppers.map((m) => m.name))}`);
  const dungeons = DUNGEONS.filter((d) => d.chest.loot.some((l) => l.itemId === itemId) || d.firstClear.some((i) => i.itemId === itemId));
  if (dungeons.length) out.push(`in ${list(dungeons.map((d) => d.name))}`);
  const guards = SECRET_REALMS.filter((r) => r.guardianLoot.some((l) => l.itemId === itemId));
  if (guards.length) out.push(`from the guardian of ${list(guards.map((r) => r.name))}`);
  const found = SECRET_REALMS.filter((r) => !guards.includes(r) && [...r.treasures, ...r.inheritance, ...r.herbs].some((l) => l.itemId === itemId));
  if (found.length) out.push(`found in ${list(found.map((r) => r.name))}`);
  const bosses = WORLD_BOSSES.filter((b) => [...b.silver, ...b.gold].some((l) => l.itemId === itemId));
  if (bosses.length) out.push(`left by the world boss ${list(bosses.map((b) => b.name))}`);
  const sects = SECTS.filter((s) => [...s.library, ...s.treasury].some((e) => e.itemId === itemId));
  if (sects.length) out.push(`sold by ${list(sects.map((s) => s.name))}`);
  return out;
}

/** How a path is awakened, for one you have not taken up. */
export function howToAwaken(pathId: TechniqueDef['path']): string {
  const path = PATHS[pathId];
  // Named by what you hold, not by what you become: it read "Take up a puppeteer" (review, 2026-11-28).
  if (path.weapons?.length) return `Unawakened. Take up ${WEAPON_LABELS[path.weapons[0]]} and it starts to teach you.`;
  return 'Unawakened. Learn any one of its techniques from a scroll or a Scripture Pavilion.';
}

function list(names: string[]): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}
