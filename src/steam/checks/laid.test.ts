// What has to be gone to has a spot to go to: every mark of every task of a place, and of its days, stands in the layout the game
// reads (shared/world/spots/, written by scripts/spots-layout.py). One that is laid nowhere can never be reached, and its task never ended.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LANDS, tasks } from './world';

type Marks = Record<string, { at?: number[]; inside?: string }>;
interface Laid { places: Record<string, { run?: { marks?: Marks; events?: Record<string, { marks?: Marks }> } }> }
/** Laid out by the sect's own plan and not with the places (shared/world/schools). */
const ELSEWHERE = new Set(['willowmere:willowStaffHall']);
const placeIn = (id: string): string => id.slice(0, id.lastIndexOf('.'));

describe('every mark of a task is laid out', () => {
  it.each(LANDS)('in %s', (land) => {
    const { places } = JSON.parse(readFileSync(`shared/world/spots/${land}.json`, 'utf8')) as Laid;
    // The errands a sect gives (`order.…`) belong to no place of the layout.
    const mine = tasks.filter((t) => t.land === land && t.id.startsWith(`${land}:`) && !ELSEWHERE.has(placeIn(t.id)));
    expect(mine.length).toBeGreaterThan(0);
    const nowhere = mine.flatMap((t) => {
      const run = places[placeIn(t.id).slice(land.length + 1)]?.run, all = [run?.marks, ...Object.values(run?.events ?? {}).map((e) => e.marks)];
      return t.parts.flatMap((p) => (p.is === 'marks' ? p.marks : [])).filter((m) => !all.some((x) => x?.[m.id]?.at ?? x?.[m.id]?.inside)).map((m) => `${t.id}: ${m.id}`);
    });
    expect(nowhere).toEqual([]);
  });
});
