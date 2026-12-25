import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from '../engine';
import type { Came } from '../page';
import { SPOT_BY_ID } from '../spots/run';
import { TASK_BY_ID } from './list';
import { comeTo, PARTS } from './parts';
import { open, setClock, state } from './playing';

const LATER = Object.entries(PARTS).flatMap(([land, parts]) => parts.flatMap((p) => p.tasks.map((t) => ({ id: `${land}:${t}`, after: p.after }))));
const done = (s: ReturnType<typeof state>, ids: string[]) => { for (const id of ids) s.known.steps[id] = TASK_BY_ID.get(id)!.parts.length; };

beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); setClock(); });
afterEach(() => { vi.useRealTimers(); });

describe('a land that opens in parts', () => {
  it('names only tasks there are, each once', () => {
    expect(LATER.filter((x) => !TASK_BY_ID.has(x.id)).map((x) => x.id)).toEqual([]);
    expect(new Set(LATER.map((x) => x.id)).size).toBe(LATER.length);
  });

  it('leaves something to do at every place from the first visit, and enough of it to reach the next part', () => {
    for (const [land, parts] of Object.entries(PARTS)) {
      const later = new Set(parts.flatMap((p) => p.tasks.map((t) => `${land}:${t}`)));
      const places = [...SPOT_BY_ID.values()].filter((p) => p.id.startsWith(`${land}:`));
      const first = places.map((p) => [...(p.people ?? []), ...(p.things ?? [])].flatMap((x) => x.offers ?? []).filter((id) => {
        const w = TASK_BY_ID.get(id)?.when; return !later.has(id) && !w?.done && !w?.realm && !w?.sect;
      }));
      expect(places.filter((p, i) => !first[i].length && [...(p.people ?? []), ...(p.things ?? [])].some((x) => x.offers?.length)).map((p) => p.id)).toEqual([]);
      expect(first.flat().length).toBeGreaterThan(Math.max(...parts.map((p) => p.after)));
    }
  });

  it('offers a thing once enough has been done in the land, and always what they had begun', () => {
    open('willowmere');
    const s = state(), id = 'willowmere:townGoosewater.evening';
    expect(comeTo(s, 'willowmere:townGoosewater.names')).toBe(true);
    expect(comeTo(s, id)).toBe(false);
    done(s, ['willowmere:townPaddyford.furrow', 'willowmere:rainCupSpring.cup']);
    expect(comeTo(s, id)).toBe(false);
    done(s, ['willowmere:lowWater.well']);
    expect(comeTo(s, id)).toBe(true);
    open('willowmere', [], undefined, (x) => { x.known.steps[id] = 1; });
    expect(comeTo(state(), id)).toBe(true);
  });

  it('is so on the page of whoever offers it', () => {
    const labels = () => (JSON.parse(steam.speak('spot', 'willowmere:townGoosewater.douzi@18')) as Came).page!.buttons.map((b) => b.label);
    open('willowmere');
    const title = TASK_BY_ID.get('willowmere:townGoosewater.evening')!.title;
    expect(labels()).not.toContain(title);
    open('willowmere', [], undefined, (s) => done(s, ['willowmere:townPaddyford.furrow', 'willowmere:rainCupSpring.cup', 'willowmere:lowWater.well']));
    expect(labels()).toContain(title);
  });
});
