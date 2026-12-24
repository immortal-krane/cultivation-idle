// The page the owner reads of a land's new places (spots-to-read.mjs): every word of a place stands on it, and an answer is kept.
import { describe, expect, it } from 'vitest';
import { YARD, YARD_ID, YARD_TASKS } from '../src/steam/spots/invented';
import { ROOM_KINDS } from '../src/steam/rooms/uses';
// @ts-expect-error a plain script, run by hand as `node scripts/spots-to-read.mjs`
import { answered, landPage, roomsPage } from './spots-to-read.mjs';

const land = (tasks = YARD_TASKS, spots = [YARD]): string => landPage({
  title: 'Red Dust', spots, tasks, places: [{ id: YARD_ID }], words: { [YARD_ID]: { name: 'The Invented Yard', size: '1 yard', realm: 'Anyone' } },
  names: { items: { spirit_grass: 'Spirit Grass', spirit_rice: 'Spirit Rice', steamed_spirit_rice: 'Steamed Spirit Rice' }, realms: ['Mortal'], daos: { beastTaming: 'Dao of Beast Taming' }, arts: {} },
}) as string;

/** Every word a player would read, whatever field it is in. */
function wordsOf(x: unknown, key = ''): string[] {
  if (typeof x === 'string') return ['says', 'asks', 'ask', 'end', 'hint', 'seat', 'title', 'name', 'who', 'use', 'wrong', 'label', 'tell'].includes(key) ? [x] : [];
  if (Array.isArray(x)) return x.flatMap((y) => wordsOf(y, key));
  return x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => wordsOf(v, k)) : [];
}

describe('the page of a land for the owner to read', () => {
  it('holds every word of its places and of what is done there', () => {
    const page = land();
    for (const x of wordsOf([YARD, YARD_TASKS.map(({ parts, ...t }) => [t, parts.map((p) => (p.is === 'solve' ? { says: p.says, wrong: p.wrong } : p))])])) expect(page, x).toContain(x);
    expect(page).not.toMatch(/undefined|\[object|NaN|[a-z]+_[a-z]+/);
  });

  it('says when each line is said, who is there when, and what is given, in plain words', () => {
    const page = land();
    for (const x of ['- *First:* Mind the rope.', 'If you chose “It is his” in “Who keeps the goat”', '*20:00 to 05:00:* It is late.', '*Comes one day in 3.*', '*Comes with a singer.*',
      'Hidden: seen once you have looked at the marked stone.', '*Gives:* 5 spirit stones.', 'a little insight into the Dao of Beast Taming', 'it takes 2 Spirit Grass, or 1 Spirit Rice', '- Welcome: after “Carry the rope round”.', '*The answer:* down, round.']) expect(page, x).toContain(x);
  });

  it('asks for a yes at each place, tells each activity once, and says what is not finished', () => {
    const page = land();
    expect(page.match(/^Owner: \[ \] yes {2}\[ \] changes:$/gm)).toHaveLength(1);
    for (const t of YARD_TASKS) expect(page.split(`**${t.title}** (`)).toHaveLength(2);
    expect(land([...YARD_TASKS, { ...YARD_TASKS[0], id: `${YARD_ID}.spare`, title: 'A spare one' }])).toContain('### Also here');
    expect(land(YARD_TASKS, [])).toContain('## Not finished yet');
  });

  it('holds every word of the rooms, and what each thing lets one do', () => {
    const page = roomsPage(ROOM_KINDS) as string;
    for (const x of wordsOf(ROOM_KINDS)) expect(page, x).toContain(x);
    for (const k of ROOM_KINDS) for (const x of [...(k.stories ?? []), ...k.things.flatMap((t) => t.leave?.not ?? [])]) expect(page).toContain(x);
    expect(page).not.toMatch(/undefined|\[object|NaN/);
    // Every kind of house can be said yes or no to by itself, each on its own page.
    expect(new Set(ROOM_KINDS.map((k) => k.id)).size).toBe(ROOM_KINDS.length);
    expect(page.match(/^Owner: \[ \] yes {2}\[ \] changes:$/gm)).toHaveLength(ROOM_KINDS.length);
    expect(answered(page)).toBe(false);
    expect(answered(page.replace('All of them: [ ] yes  [ ] changes:', 'All of them: [ ] yes  [ ] changes: shorter'))).toBe(true);
  });

  it('knows an answer when it sees one', () => {
    const page = land();
    expect(answered(page)).toBe(false);
    expect(answered(page.replace('Owner: [ ] yes', 'Owner: [x] yes'))).toBe(true);
    expect(answered(page.replace(/Owner: (.*)changes:/, 'Owner: $1changes: shorter please'))).toBe(true);
    expect(answered(page.replaceAll('\n', '\r\n'))).toBe(false);
  });
});
