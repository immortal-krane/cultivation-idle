// The people of the small orders have somewhere to stand, and what they ask for can be done there: each of them is somebody of one
// place of their own land (shared/world/spots/, written by scripts/spots-layout.py from shared/world/order-spots.json), and every mark
// of every errand of theirs lies in that same place, since that is where the game looks for it (School.PlaceOf).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ORDERS } from '../lore/orders';
import { LORE_TASKS } from '../tasks/list';

interface Run { people: { lore?: string; offers?: string[]; name: string; day: { at?: number[]; walk?: unknown; does: string }[] }[]; marks: Record<string, { at?: number[]; inside?: string }> }
interface Listed { id: string; order: string; land: string; name: string }
const read = <T>(file: string): T => JSON.parse(readFileSync(`shared/world/${file}.json`, 'utf8')) as T;
const listed = read<{ places: Listed[] }>('order-spots').places;
/** The places of a land in which somebody speaks for this order. */
const homes = (land: string, order: string): [string, Run][] =>
  Object.entries(read<{ places: Record<string, { status: string; run: Run }> }>(`spots/${land}`).places)
    .filter(([, p]) => p.status !== 'impossible' && p.run.people.some((q) => q.lore === order)).map(([k, p]) => [`${land}:${k}`, p.run]);
const errands = LORE_TASKS.filter((t) => t.id.startsWith('order.'));
const orderOf = (task: string): string => task.split('.').slice(0, 2).join('.');

describe('the small orders in the world', () => {
  it.each(ORDERS)('$id stands in one place of its own land, by its approved name', (o) => {
    const found = homes(o.land, o.id), row = listed.find((p) => p.order === o.id);
    expect(found.map(([id]) => id)).toEqual([row?.id]);
    expect(row).toMatchObject({ land: o.land, name: o.order!.name });
    const who = found[0][1].people.find((q) => q.lore === o.id)!;
    expect(who.name).toBe(o.name);
    expect(who.day.some((d) => d.at ?? d.walk)).toBe(true);
  });

  it('lists no order that nobody speaks for', () => {
    expect(listed.map((p) => p.order).sort()).toEqual(ORDERS.map((o) => o.id).sort());
  });

  it('has the errands to look at', () => { expect(errands.length).toBeGreaterThan(0); });

  it.each(errands)('$id has every mark laid where its order is', (t) => {
    const [, run] = homes(t.land, orderOf(t.id))[0];
    const marks = t.parts.flatMap((p) => (p.is === 'marks' ? p.marks : []));
    expect(marks.length).toBeGreaterThan(0);
    expect(marks.filter((m) => !(run.marks[m.id]?.at ?? run.marks[m.id]?.inside)).map((m) => m.id)).toEqual([]);
  });

  // An errand is not always called after whoever gives it (Chai Dou's rice): then the layout says whose it is, under `offers`.
  it.each(LORE_TASKS.filter((t) => t.id.startsWith('lamp.')))('$id of the Returning Lamp is found where its marks are', (t) => {
    const all = Object.values(read<{ places: Record<string, { run: Run }> }>(`spots/${t.land}`).places).map((p) => p.run);
    const there = all.filter((r) => r.people.some((q) => q.lore === orderOf(t.id) || q.offers?.includes(t.id)));
    expect(there).toHaveLength(1);
    const marks = t.parts.flatMap((p) => (p.is === 'marks' ? p.marks : []));
    expect(marks.filter((m) => !there[0].marks[m.id]).map((m) => m.id)).toEqual([]);
  });
});
