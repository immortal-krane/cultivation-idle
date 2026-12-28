// A ladder of opponents (engine/systems/world/ladder.ts): the next one, or somebody they have beaten, for practice. Before a bout one sees
// how the other stands, and chooses how to meet it. After it one is told how it went and whether the way was the right one, never
// which one would have been.
//
// "face:<n>" is somebody of the ladder, "way:<n>:<way>:<bouts so far>" a bout, "old:<page>" those already beaten.
import { SPARS_A_DAY, type LadderDef, type SparWay } from '../../data/steamWorks';
import type { Game } from '../../engine/game';
import type { GameState } from '../../engine/state';
import { RANKED } from '../../engine/systems/blessing';
import { beatenOf, blowsOf, boutsLeft, foughtOf, ladderAt, sparBout, sparWhy, SPAR_WAYS, type Spar } from '../../engine/systems/world/ladder';
import { part } from '../doorCraft';
import { button, came, type Button, type Page } from '../page';
import { howItWent } from '../schools/run';
import { DEF } from './defs';
import { keyOf, type Handler } from './registry';

const WAYS: Record<SparWay, string> = { force: 'Go straight through them', speed: 'Be there before they are', patience: 'Wait for their mistake', guard: 'Give them nothing to hit' };
const DID: Record<SparWay, string> = { force: 'with force', speed: 'quickly', patience: 'patiently', guard: 'behind your guard' };
const COUNT = ['no', 'one', 'two', 'three', 'four', 'five'];
const others = button('home', 'See who else is here');

/** Their record on a ladder, in one line. */
export const recordOf = (s: GameState, key: string): string => { const l = ladderAt(s, key); return l.won + l.lost ? `${l.won} won, ${l.lost} lost` : ''; };
const left = (s: GameState, key: string): string => {
  const n = boutsLeft(s, key);
  return !n ? 'That is enough for one day. Your arms agree.' : n < SPARS_A_DAY ? `You have ${COUNT[n]} more ${n === 1 ? 'bout' : 'bouts'} in you today.` : '';
};

function home(s: GameState, key: string, def: LadderDef): Page {
  const n = beatenOf(s, key, def), next = def.rungs[n];
  return {
    title: def.name, sub: recordOf(s, key), text: [next ? def.says : def.top], notes: [next ? '' : 'There is nobody above you here.', left(s, key)].filter(Boolean),
    buttons: [...(next ? [button(`face:${n}`, next.name, n ? 'Next in line' : 'First in line')] : []), ...(n ? [button('old:0', 'Practise with somebody you have beaten')] : [])],
  };
}
function face(s: GameState, key: string, def: LadderDef, i: number): Page {
  const r = def.rungs[i], why = sparWhy(s, key, def, i), fought = foughtOf(s, key);
  return {
    title: r.name, sub: r.who, text: [r.tell], notes: [i < beatenOf(s, key, def) ? 'You have beaten them before. This is practice.' : 'Look at how they stand, and choose your way by it.', why ?? left(s, key)].filter(Boolean),
    buttons: [...SPAR_WAYS.map((w) => button(`way:${i}:${w}:${fought}`, WAYS[w], '', !why)), others],
  };
}
function over(s: GameState, key: string, def: LadderDef, i: number, way: SparWay, b: Spar): Page {
  const r = def.rungs[i], next = def.rungs[i + 1], more = !sparWhy(s, key, def, i);
  const lesson = b.r.won ? (b.right ? '' : 'It was the harder way to do it, and you did it all the same.')
    : b.right ? 'Your way was the right one. The rest is practice.' : `You went in ${DID[way]}, and that was what they hoped for. How they stood had said so.`;
  const buttons: Button[] = [
    ...(b.r.won && next && more ? [button(`face:${i + 1}`, next.name, b.first ? 'Next in line' : '')] : []),
    ...(more ? [button(`face:${i}`, 'Once more')] : []), others,
  ];
  return { title: r.name, sub: b.r.won ? 'You won' : 'You lost', text: [b.r.won ? r.wins : r.loses, lesson].filter(Boolean), notes: [r.look ? '' : howItWent(b), ...b.said, left(s, key)].filter(Boolean), buttons };
}
function old(s: GameState, key: string, def: LadderDef, n: number): Page {
  const { shown, more } = part(def.rungs.slice(0, beatenOf(s, key, def)).map((r, i) => ({ r, i })), n, (p) => `old:${p}`);
  return { title: 'Those you have beaten', sub: def.name, text: [], notes: [left(s, key)].filter(Boolean), buttons: [...shown.map(({ r, i }) => button(`face:${i}`, r.name, r.who)), ...more, others] };
}

export const spar: Handler<'spar'> = {
  button(g, c, w) {
    const def = DEF.ladders.get(w.ladder);
    if (!def) return { label: '', hide: true };
    const next = def.rungs[beatenOf(g.state, keyOf(c, def), def)];
    return { label: 'Ask for a bout', under: next ? `Next in line: ${next.name}` : 'Nobody here is above you', why: g.state.legacy.seasonal ? RANKED : null };
  },
  press(g: Game, c, w, inner) {
    const def = DEF.ladders.get(w.ladder);
    if (!def) return came({});
    const s = g.state, key = keyOf(c, def), [verb = '', a = '', way = '', fought = '', end = ''] = (inner ?? '').split(':');
    const i = /^\d+$/.test(a) ? Number(a) : -1, met = i >= 0 && i < def.rungs.length && i <= beatenOf(s, key, def);
    if (verb === 'old') return came({ page: old(s, key, def, i) });
    if (verb === 'face' && met) return came({ page: face(s, key, def, i) });
    if (verb !== 'way' || !met) return came({ page: home(s, key, def) });
    const why = sparWhy(s, key, def, i);
    const n = /^\d+$/.test(fought) ? Number(fought) : -1, r = def.rungs[i], hand = r?.look ? (end === 'won' ? true : end === 'lost' ? false : null) : undefined;
    // By hand: the client is told whom and how, and comes back with what came of it. Nothing is written down until then.
    if (hand === null && !why && n === foughtOf(s, key) && SPAR_WAYS.includes(way as SparWay)) return came({ bout: { look: r.look!, name: r.name, ...blowsOf(r.edge, way === r.right) } });
    const b = why || hand === null ? null : g.world((x) => sparBout(x, key, def, i, way as SparWay, n, hand));
    return came(b ? { page: over(s, key, def, i, way as SparWay, b) } : { toast: why ?? '', page: face(s, key, def, i) });
  },
};
