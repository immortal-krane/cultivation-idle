import type { Gender } from './pronouns';
import type { Alignment } from './sects';
import { RACES, type RaceId } from './races';
import type { BaseElement } from './types';
import { isProfileStatus } from './profileStatus';

/**
 * A profile card: what one cultivator shows another online. No free text at all: a name and title
 * (already public on the ranking), numbers, and choices from fixed lists. The bio stays on the
 * device. The server holds it as columns with range checks (migration 026); this is the same list
 * read back, and `cleanCard` refuses anything that is not one of them.
 */
export interface ProfileCard {
  name: string;
  title: string | null;
  race: RaceId;
  path: string;
  realm: number;
  stage: number;
  achievements: number;
  element: BaseElement | null;
  alignment: Alignment;
  gender: Gender | null;
  /** An index into PROFILE_STATUSES, or null. */
  status: number | null;
}

export const CARD_ELEMENTS: BaseElement[] = ['metal', 'wood', 'water', 'fire', 'earth'];
export const CARD_ALIGNMENTS: Alignment[] = ['righteous', 'neutral', 'demonic'];
export const CARD_GENDERS: Gender[] = ['male', 'female'];
/** Every race this version knows (data/races.ts). The server keeps its own list: see races.test.ts. */
export const CARD_RACES: RaceId[] = RACES.map((r) => r.id);

const int = (n: unknown, lo: number, hi: number): n is number => typeof n === 'number' && Number.isInteger(n) && n >= lo && n <= hi;

/** A card read from the server, checked field by field; null if any field is not what it should be. */
export function cleanCard(raw: unknown): ProfileCard | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.name !== 'string' || !r.name || r.name.length > 24) return null;
  if (r.title != null && (typeof r.title !== 'string' || r.title.length > 40)) return null;
  if (!CARD_RACES.includes(r.race as RaceId)) return null;
  if (typeof r.path !== 'string' || !/^[a-zA-Z0-9_]{1,24}$/.test(r.path)) return null;
  if (!int(r.realm, 0, 99) || !int(r.stage, 0, 9) || !int(r.achievements, 0, 1000)) return null;
  const element = r.element ?? null;
  if (element !== null && !CARD_ELEMENTS.includes(element as BaseElement)) return null;
  const alignment = r.alignment ?? 'neutral';
  if (!CARD_ALIGNMENTS.includes(alignment as Alignment)) return null;
  const gender = r.gender ?? null;
  if (gender !== null && !CARD_GENDERS.includes(gender as Gender)) return null;
  // A status number this version does not know (the list only grows) is shown as none.
  const status = isProfileStatus(r.status) ? r.status : null;
  return {
    name: r.name,
    title: (r.title as string | null | undefined) ?? null,
    race: r.race as RaceId,
    path: r.path,
    realm: r.realm,
    stage: r.stage,
    achievements: r.achievements,
    element: element as BaseElement | null,
    alignment: alignment as Alignment,
    gender: gender as Gender | null,
    status,
  };
}

/** A card from a ranking row, if the row carries the card's fields (migration 026); null for older rows. */
export function cardOfRanking(e: {
  name: string; title: string | null; race: ProfileCard['race']; path: string; realm: number; stage: number; achievements: number;
  element?: ProfileCard['element'] | null; alignment?: ProfileCard['alignment'] | null; gender?: ProfileCard['gender'] | null; status?: number | null;
}): ProfileCard {
  return {
    name: e.name, title: e.title, race: e.race, path: e.path, realm: e.realm, stage: e.stage, achievements: e.achievements,
    element: e.element ?? null, alignment: e.alignment ?? 'neutral', gender: e.gender ?? null,
    status: isProfileStatus(e.status) ? e.status : null,
  };
}
