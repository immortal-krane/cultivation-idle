// The board of a place: their own best at each of its courses, the next tier and what it wants, and where they stand on its ladder.
// It only tells what tasks/run.ts and engine/systems/world/ladder.ts have written down.
import type { GameState } from '../../engine/state';
import { courseOf } from '../../engine/systems/world/course';
import { beatenOf } from '../../engine/systems/world/ladder';
import { button, came, type Page } from '../page';
import { TASK_BY_ID } from '../tasks/list';
import { bestOf } from '../tasks/run';
import type { Task } from '../tasks/types';
import { DEF } from './defs';
import type { Ctx, Handler } from './registry';
import { recordOf } from './spar';

/** Paragraphs of a page. */
const ROWS = 4;
const secs = (n: number): string => (n < 100 ? `${n} seconds` : `${Math.floor(n / 60)} ${n < 120 ? 'minute' : 'minutes'}${n % 60 ? ` ${n % 60} seconds` : ''}`);
const courses = (all: string[]): Task[] => all.map((id) => TASK_BY_ID.get(id)).filter((t): t is Task => !!t?.course);

function courseLine(s: GameState, t: Task): string {
  const { runs, tier } = courseOf(s, t.id), c = t.course!, next = c.tiers[tier];
  const of = t.parts[0].is === 'marks' ? t.parts[0].marks.length : 0;
  const wants = next && (c.by === 'time' ? `within ${secs(next.within ?? 0)}` : `${next.marks ?? 0} of ${of}`);
  return `${t.title}: ${runs ? `${bestOf(s, t)}. ${runs === 1 ? 'Run once' : `Run ${runs} times`}` : 'you are not on the board yet'}. ${next ? `${runs ? 'Next' : 'First'} is ${next.name}, ${wants}.` : 'Nothing stands above that.'}`;
}
/** The ladders of this place. One that stands in every house of a kind is on the board once they have stood on it there. */
function ladderLines(s: GameState, c: Ctx): string[] {
  return [...DEF.ladders.values()].flatMap((d) => {
    const key = d.place ? d.id : `${c.place}.${d.id}`;
    if (d.place ? d.place !== c.place : !Object.hasOwn(s.kept.world.rungs, key)) return [];
    const n = beatenOf(s, key, d), next = d.rungs[n], record = recordOf(s, key);
    return [`${d.name}: ${record || 'you have not stood there yet'}. ${next ? `${n ? `Beaten so far: ${n} of ${d.rungs.length}. ` : ''}Next in line is ${next.name}.` : 'Your name stands at the top.'}`];
  });
}
function board(s: GameState, c: Ctx, ids: string[], n: number): Page {
  const all = [...courses(ids).map((t) => courseLine(s, t)), ...ladderLines(s, c)];
  const last = Math.max(0, Math.ceil(all.length / ROWS) - 1), page = Math.min(Math.max(0, n), last);
  return {
    title: 'The board', sub: '', text: all.slice(page * ROWS, (page + 1) * ROWS), notes: [],
    buttons: last ? [button(`more:${page === last ? 0 : page + 1}`, page === last ? 'Back to the first' : `More (${page + 1} of ${last + 1})`)] : [],
  };
}

export const records: Handler<'records'> = {
  button(g, c, w) {
    const all = courses(w.courses);
    if (!all.length && !ladderLines(g.state, c).length) return { label: '', hide: true };
    const best = all.length === 1 ? bestOf(g.state, all[0]) : '';
    return { label: 'Read the board', under: best && `Your best: ${best}` };
  },
  press: (g, c, w, inner) => came({ page: board(g.state, c, w.courses, Math.floor(Number((inner ?? '').split(':')[1])) || 0) }),
};
