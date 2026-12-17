import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { xpForLevel } from '../engine/xp';

// The player's own spirit fields as beds in the Steam world (placeFarm.ts), as the client asks for them.

const START = Date.parse('2026-06-15T10:00:00Z');
type Site = [string, string, string];
const bed = (i: number): Site => [`field_azureFoothills_${i}`, 'bench', 'farming'];
const FURNACE: Site = ['bench_alchemy', 'bench', 'alchemy'];
const state = () => JSON.parse(steam.stateJson()) as GameState;
interface Told { busy: boolean; open: boolean; needs: string; press: string; title: string; note: string; page: string; got: string; hand: { act: string; made: number; got: { id: string; n: number }[] } | null }
const told = (s: Site) => JSON.parse(steam.place(...s)) as Told;
const view = () => JSON.parse(steam.view()) as { place: { at: string; doing: string; paused: string; fields: { look: string; part: number }[] } };
const page = (which: string) => JSON.parse(steam.panel(which) || 'null') as { can: boolean; why: string; start: string; recipes: { id: string; to: string }[]; kinds: { id: string }[]; use: { id: string }[]; live: Record<string, string> } | null;
const pass = (sec: number) => {
  for (let i = 0; i < sec * 2; i++) {
    vi.setSystemTime(Date.now() + 500);
    steam.tick();
  }
};
function open(change: (s: GameState) => void) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  change(s);
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const farmer = (s: GameState) => {
  s.player.realm = 2;
  s.stats.cycles = 50;
  for (const k of ['farming', 'alchemy'] as const) {
    s.tutorial.announced.push(`skill:${k}`);
    s.skills[k].xp = xpForLevel(12);
  }
  s.bank = { spirit_rice: 9, dew_lotus: 2, spirit_grass: 60, pill_dregs: 3 };
  s.rng = { seed: 5 };
  s.farming.auto = false;
};

describe('the fields of the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(START);
  });
  afterEach(() => vi.useRealTimers());

  it('before farming opens a bed says what opens it, and nothing can be done', () => {
    open(() => {});
    expect(told(bed(0))).toMatchObject({ open: false, press: '', page: '' });
    expect(told(bed(0)).needs).toContain('opens');
    expect(steam.work(...bed(0), 'spiritRice')).not.toBe('');
    expect(view().place.fields).toEqual([]);
  });

  it('a seed is chosen, sown and grown, and the bed brought in: the same as the website makes of it, and what they were doing goes on', () => {
    open(farmer);
    const first = state();
    const t = Date.now();
    expect(view().place.fields).toHaveLength(3);
    const at = told(bed(1));
    expect(at).toMatchObject({ open: true, title: 'An empty bed', press: 'Sow this bed' });
    const list = page(at.page)!;
    expect(list.recipes.map((r) => r.id).sort()).toEqual(['dewLotus', 'spiritGrass', 'spiritRice']);
    expect(page(list.recipes.find((r) => r.id === 'spiritRice')!.to)).toMatchObject({ can: true, start: 'Sow it' });
    expect(steam.work(...bed(1), 'spiritRice')).toBe('');
    expect(state().action, 'sowing takes the place of nothing').toEqual(first.action);
    expect(told(bed(1))).toMatchObject({ busy: true, title: 'Sowing Spirit Rice', hand: { made: 1 } });
    expect(told(bed(1)).hand!.act).toMatch(/^sow\|/);
    expect(view().place).toMatchObject({ at: bed(1)[0], paused: '' });
    expect(steam.leave(), 'nothing is paused by getting up').toBe('');
    expect(told(bed(1))).toMatchObject({ busy: false, press: 'See to the Spirit Rice' });
    expect(told(bed(1)).note).toContain('Ready in about');
    expect(steam.work(...bed(1), ''), 'not before it is ripe').not.toBe('');
    pass(400);
    const ripe = told(bed(1));
    expect(ripe).toMatchObject({ press: 'Bring in the Spirit Rice', page: '' });
    expect(view().place.fields[1].part).toBe(1);
    const had = state().bank.spirit_rice;
    expect(steam.work(...bed(1), '')).toBe('');
    const n = state().bank.spirit_rice - had;
    expect(n).toBeGreaterThanOrEqual(6);
    expect(told(bed(1)).hand).toMatchObject({ got: [{ id: 'spirit_rice', n }] });
    expect(told(bed(1)).got).toContain(`${n} Spirit Rice`);
    expect(steam.work(...bed(1), ''), 'not twice').not.toBe('');
    expect(state().bank.spirit_rice).toBe(had + n);

    vi.setSystemTime(t);
    const g = Game.fromState(first, 'web', t);
    g.plant(1, 'spiritRice');
    for (let i = 0; i < 800; i++) {
      vi.setSystemTime(Date.now() + 500);
      g.update(Date.now());
    }
    g.harvest(1);
    expect(state().bank).toEqual(g.state.bank);
    expect(state().skills.farming).toEqual(g.state.skills.farming);
    expect(state().farming).toEqual(g.state.farming);
    expect(state().player.cultivation).toBe(g.state.player.cultivation);
  });

  it('what is not theirs or not held is refused in words, and nothing is spent', () => {
    open(farmer);
    const before = state().bank;
    expect(told(bed(3)), 'a fourth field comes with a higher level').toMatchObject({ open: false, needs: '' });
    expect(steam.work(...bed(3), 'spiritRice')).not.toBe('');
    expect(steam.work(...bed(0), 'bloodvine')).toContain('Crimson Bloodvine');
    expect(steam.work(...bed(0), 'jadeGinseng')).toContain('Farming 20');
    expect(steam.work(...bed(0), 'nothing')).not.toBe('');
    expect(state().bank).toEqual(before);
  });

  it('a growing bed takes what feeds it once, and can be sown again by itself', () => {
    open(farmer);
    steam.work(...bed(0), 'spiritRice');
    steam.leave();
    const p = page(told(bed(0)).page)!;
    expect(p.use.map((u) => u.id)).toEqual(['bed:0:pill_dregs', 'bed:0:again']);
    steam.use('bed:0:pill_dregs');
    steam.use('bed:0:pill_dregs');
    expect(state().bank.pill_dregs).toBe(2);
    steam.use('bed:0:again');
    expect(state().farming.auto).toBe(true);
    expect(page(told(bed(0)).page)!.live['usebed:0:again']).toContain('by themselves');
  });

  it('a brew laid down stays laid down while they see to a bed', () => {
    open(farmer);
    expect(steam.work(...FURNACE, 'brew_qi_gathering')).toBe('');
    pass(10);
    const words = steam.leave();
    expect(words).toContain('is paused');
    expect(words).toContain('If you close the game, you go back to cultivating.');
    const paused = view().place.paused;
    expect(steam.work(...bed(0), 'spiritRice')).toBe('');
    steam.leave();
    expect(view().place.paused).toBe(paused);
    expect((JSON.parse(steam.row('')) as GameState).action).toEqual({ type: 'meditate' });
  });
});
