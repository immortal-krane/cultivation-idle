import { MONSTERS, PATHS, STARTER_TECHNIQUES } from './combat';
import { DUNGEONS } from './dungeons';
import { ITEMS } from './items';
import { realmTitle } from './realms';
import { SECRET_REALMS } from './secretRealms';
import { SECTS } from './sects';
import { WORLD_BOSSES } from './worldBosses';
import type { TechniqueDef } from './types';

/**
 * How a technique is learned, in a sentence, for the card of one you do not know yet.
 *
 * Every locked card used to say that martial scrolls drop from enemies and dungeons, including the
 * four hundred a path teaches by walking it, for which no scroll exists. A player went looking for
 * them and wrote in that there was no way to get them. Read from the game's own tables, so it
 * cannot drift from where the scrolls actually are.
 */
export function howToLearn(t: TechniqueDef): string {
  const path = PATHS[t.path];
  if (t.innate) {
    const rank = t.realm ? ` once you have reached ${realmTitle(t.realm)}` : '';
    return `${path.name} teaches this at path level ${t.pathLevel}${rank}.`;
  }
  const scroll = Object.values(ITEMS).find((i) => i.teaches?.kind === 'technique' && i.teaches.id === t.id);
  if (!scroll) {
    return STARTER_TECHNIQUES.includes(t.id)
      ? `Known from the start on ${path.name}. Anyone else can study it in a sect’s Scripture Pavilion.`
      : 'Taught in a sect’s Scripture Pavilion.';
  }
  const where: string[] = [];
  const droppers = Object.values(MONSTERS).filter((m) => m.loot.some((l) => l.itemId === scroll.id));
  if (droppers.length) where.push(`dropped by ${list(droppers.map((m) => m.name))}`);
  const dungeons = DUNGEONS.filter((d) => d.chest.loot.some((l) => l.itemId === scroll.id) || d.firstClear.some((i) => i.itemId === scroll.id));
  if (dungeons.length) where.push(`found in ${list(dungeons.map((d) => d.name))}`);
  const sects = SECTS.filter((s) => [...s.library, ...s.treasury].some((e) => e.itemId === scroll.id));
  if (sects.length) where.push(`sold by ${list(sects.map((s) => s.name))}`);
  const scrollText = where.length ? `${scroll.name}: ${where.join('; ')}.` : `${scroll.name}.`;
  return `Read the scroll ${scrollText} A sect’s Scripture Pavilion also teaches it.`;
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
  if (path.weapons?.length && path.english) return `Unawakened. Take up a ${path.english.toLowerCase()} and it starts to teach you.`;
  return 'Unawakened. Learn any one of its techniques from a scroll or a Scripture Pavilion.';
}

function list(names: string[]): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}
