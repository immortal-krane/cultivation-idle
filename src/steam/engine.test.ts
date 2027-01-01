import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import { SECRETS } from '../data/explore';
import { Game } from '../engine/game';
import { cloudSum, upgradeRaw } from '../engine/save';

// The Steam client's way into the engine, played as the client plays it: text in, text out.
// Run in the packed script with no page around it by unity/tools/engine-check.mjs, and in the packaged
// game by unity/tools/save-check.py.

const START = Date.parse('2026-12-15T10:00:00Z');
interface View {
  created: boolean;
  doing: string;
  cultivating: boolean;
  gathering: boolean;
  cycles: number;
  herbs: { open: boolean; needs: string; level: number };
  ring: { name: string; have: number }[];
  away: { time: string; counted: string } | null;
}
const view = () => JSON.parse(steam.view()) as View;
const pass = (sec: number) => {
  for (let i = 0; i < sec; i++) {
    vi.setSystemTime(Date.now() + 1000);
    steam.tick();
  }
};
const settle = () => {
  while (steam.catchUp(1000) < 1);
};

function newCultivator() {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  return steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
}

describe('the Steam client and the engine', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(START);
  });
  afterEach(() => vi.useRealTimers());

  it('a new cultivator turns three cycles, then herbs open, and gathering fills the ring', () => {
    expect(newCultivator()).toBe('');
    steam.gather();
    expect(view().gathering, 'not before it opens').toBe(false);
    steam.cultivate();
    expect(view()).toMatchObject({ cultivating: true, herbs: { open: false } });
    pass(20);
    expect(view().cycles).toBeGreaterThanOrEqual(3);
    expect(view().herbs.open).toBe(true);
    steam.gather();
    pass(30);
    expect(view()).toMatchObject({ gathering: true, cultivating: false });
    expect(view().ring[0]).toMatchObject({ name: 'Spirit Grass' });
    expect(view().ring[0].have).toBeGreaterThan(5);
  });

  it('a life that ended of old age is told, and nobody goes on cultivating in it', () => {
    newCultivator();
    steam.cultivate();
    pass(20);
    const old = JSON.parse(steam.stateJson()) as { player: { bornWorldSec: number } };
    old.player.bornWorldSec = -1e9; // their age is counted from it
    steam.open(JSON.stringify(old));
    settle();
    pass(3);
    const told = () => JSON.parse(steam.view()) as View & { ended: boolean; log: { text: string }[] };
    expect(told()).toMatchObject({ created: true, ended: true, cultivating: false });
    expect(told().log.some((l) => l.text.includes('passes away'))).toBe(true);
    steam.cultivate();
    steam.gather();
    pass(3);
    expect(told()).toMatchObject({ ended: true, cultivating: false, gathering: false });
    // What goes to the website still has the ending in it: that is where the next life is chosen.
    expect((JSON.parse(steam.row('')) as { legacy: { ending: { cause: string } | null } }).legacy.ending?.cause).toBe('oldAge');
  });

  it('the sky over a land is the website\'s: mist on the foothills until noon, and the same when asked again', () => {
    newCultivator();
    const sky = (region: string, hour: number) => JSON.parse(steam.sky(region, hour)) as { kind: string; season: string; day: number };
    expect(sky('azureFoothills', 9).kind).toBe('mist');
    expect(['clear', 'rain']).toContain(sky('azureFoothills', 14).kind);
    expect(sky('soulValley', 14).kind).toBe('motes');
    const now = sky('frostpeak', 14);
    pass(60);
    expect(sky('frostpeak', 14)).toEqual(now);
  });

  it('the sky says which festival is on: the great moon of Mid-Autumn has its day, and most days have none', () => {
    newCultivator();
    const feast = (at: string) => {
      vi.setSystemTime(Date.parse(at));
      return (JSON.parse(steam.sky('azureFoothills', 23)) as { feast: string }).feast;
    };
    expect(feast('2027-09-15T12:00:00Z')).toBe('midAutumn');
    expect(feast('2027-11-10T12:00:00Z')).toBe('');
  });

  it('closing and coming back goes on with the same work, at most a day of it', () => {
    newCultivator();
    steam.cultivate();
    pass(20);
    steam.gather();
    pass(5);
    const row = steam.row(JSON.stringify({ place: { spot: 'teahouse' } }));
    const before = view().ring[0].have;
    vi.setSystemTime(Date.now() + 60 * 3_600_000);
    expect(steam.open(row)).toBe(86_400);
    settle();
    expect(view()).toMatchObject({ gathering: true, away: { time: '2 days 12 h', counted: '24 h' } });
    expect(view().ring[0].have).toBeGreaterThan(before + 20_000);
    steam.dismissAway();
    expect(view().away).toBeNull();
  }, 60_000); // a whole day is really played through: about six seconds here

  interface Panel {
    to: string;
    chance: string;
    ready: boolean;
    fails: string;
    later: string;
    needs: { met: boolean }[];
    pills: { id: string; in: boolean }[];
  }
  interface Came {
    success: boolean;
    title: string;
    story: string[];
    changes: unknown[];
  }
  const short = () => (view() as unknown as { breakthrough: { to: string; ready: boolean; chance: string } | null }).breakthrough;
  const panel = () => JSON.parse(steam.breakthroughView()) as Panel;
  /** A cultivator with a full, steady base at the peak of a realm. */
  const atPeak = (realm: number, seed = 1) => {
    newCultivator();
    const s = JSON.parse(steam.stateJson()) as Record<string, unknown> & { player: Record<string, unknown>; circulation: Record<string, unknown>; bank: Record<string, number>; rng: unknown };
    Object.assign(s.player, { realm, stage: 8, cultivation: 1000 });
    Object.assign(s.circulation, { phase: 'stabilize', stability: 100 });
    s.rng = { seed };
    if (realm === 1) s.bank = { ...s.bank, foundation_establishment_pill: 2 };
    steam.open(JSON.stringify(s));
    settle();
  };

  it('breakthrough: not offered before the peak, then tried once, and the new realm is saved', () => {
    newCultivator();
    expect(short()).toBeNull();
    expect(steam.breakThrough(), 'nothing to try yet').toBe('');
    // Whatever the dice say, a try or a few gets a mortal through.
    for (let seed = 1; ; seed++) {
      atPeak(0, seed);
      expect(short()).toMatchObject({ to: 'Qi Refining', ready: true });
      expect(panel().chance).toBe(short()!.chance);
      const came = JSON.parse(steam.breakThrough()) as Came;
      if (!came.success) continue;
      expect(came.title).toContain('Qi Refining');
      expect(came.changes).toHaveLength(3);
      // Pages Steam does not have are not promised.
      expect(came.story.join(' ')).not.toContain('opens to you');
      break;
    }
    expect(steam.takeWantsSave()).toBe(true);
    expect((JSON.parse(steam.row('')) as { player: { realm: number } }).player.realm).toBe(1);
    expect(short()).toBeNull();
  });

  it('breakthrough: a failure costs the base, uses the pill, and steadies the next try', () => {
    for (let seed = 1; ; seed++) {
      atPeak(1, seed);
      const pill = panel().pills[0];
      const bare = parseInt(panel().chance);
      steam.pick(pill.id);
      expect(panel().pills[0].in).toBe(true);
      expect(parseInt(panel().chance)).toBeGreaterThan(bare);
      expect(panel().fails).toContain('If it fails');
      const came = JSON.parse(steam.breakThrough()) as Came;
      if (came.success) continue;
      expect(came.title).toBe('The breakthrough fails');
      const after = JSON.parse(steam.stateJson()) as { player: { realm: number; breakthroughLog: unknown[] }; bank: Record<string, number>; breakthroughPicks: string[] };
      expect(after.player.realm).toBe(1);
      expect(after.bank[pill.id]).toBe(1);
      expect(after.breakthroughPicks).toEqual([]);
      expect(after.player.breakthroughLog).toHaveLength(1);
      expect(short(), 'the base must be steadied again').toBeNull();
      expect(JSON.stringify(panel())).toContain('Earlier attempts (1)');
      break;
    }
  });

  it('breakthrough: what is not met cannot be tried, and what Steam cannot meet yet is said', () => {
    atPeak(8);
    expect(panel().later).toContain('no way to meet all of this yet');
    atPeak(2);
    expect(panel()).toMatchObject({ to: 'Core Formation', ready: false });
    expect(panel().later, 'a Dao can be learned here').toBe('');
    expect(steam.breakThrough()).toBe('');
  });

  it('Dao: chosen, contemplated in place of cultivating until full, then broken through, and Core Formation stops asking', () => {
    interface One {
      can: boolean;
      contemplating: boolean;
      through: { ready: boolean } | null;
    }
    const one = () => JSON.parse(steam.panel('dao:fire')) as One;
    newCultivator();
    expect(steam.panel('dao'), 'not open to a mortal').toBe('');
    steam.contemplate('fire');
    expect(view().doing).not.toContain('Contemplating');
    atPeak(2);
    const asks = () => JSON.parse(steam.panel('breakthrough')) as Panel & { wantsDao: boolean };
    expect(asks()).toMatchObject({ which: 'breakthrough', ready: false, wantsDao: true, later: '' });
    expect((JSON.parse(steam.panel('dao/conceptual')) as { sealed: string }).sealed).toContain('Sealed until');
    for (let tries = 0; asks().wantsDao && tries < 8; tries++) {
      expect(one().can).toBe(true);
      steam.contemplate('fire');
      expect(one()).toMatchObject({ contemplating: true, through: null });
      for (let i = 0; i < 300 && !one().through; i++) pass(1);
      expect(one().through?.ready).toBe(true);
      pass(1);
      expect(view().cultivating, 'a full Dao gives way to cultivating').toBe(true);
      const came = JSON.parse(steam.breakDao('fire')) as Came;
      if (came.success) break;
      expect(one(), 'clouded after a failure').toMatchObject({ can: false });
      pass(601);
    }
    expect(steam.breakDao('fire'), 'nothing more to try').toBe('');
    expect(asks()).toMatchObject({ wantsDao: false });
    expect(asks().needs.every((n) => n.met)).toBe(true);
    expect((JSON.parse(steam.row('')) as { daos: { fire: { level: number } } }).daos.fire.level).toBe(1);
  });

  it('Dao: a Dao Barrier is said, and cannot be tried without a catalyst or an epiphany', () => {
    atPeak(2);
    const s = JSON.parse(steam.stateJson()) as { daos: Record<string, { level: number; percent: number; epiphany: boolean }>; bank: Record<string, number> };
    Object.assign(s.daos.fire, { level: 2, percent: 100 });
    steam.open(JSON.stringify(s));
    settle();
    const one = () => JSON.parse(steam.panel('dao:fire')) as { barrier: string; through: { ready: boolean } };
    expect(one().barrier).toContain('Dao Barrier');
    expect(one().through.ready).toBe(false);
    expect(steam.breakDao('fire')).toBe('');
    s.daos.fire.epiphany = true;
    steam.open(JSON.stringify(s));
    settle();
    expect(one()).toMatchObject({ barrier: '', through: { ready: true, chance: '100%' } });
  });

  it('what it saves is a save the website opens, unedited, with the place kept', () => {
    newCultivator();
    steam.row(JSON.stringify({ place: { spot: 'teahouse' }, found: ['a'] }));
    const data = JSON.parse(steam.row('')) as Record<string, unknown>;
    const { csum, ...rest } = data;
    expect(csum).toBe(cloudSum(rest));
    expect(data.steam).toEqual({ place: { spot: 'teahouse' }, found: ['a'] });
    const state = upgradeRaw(JSON.parse(JSON.stringify(data)), 'cloud');
    expect(state.edited).toBeUndefined();
    expect(Game.fromState(state, 'web', Date.now()).state.player.name).toBe('Wei Lan');
  });

  it('the tests of the root run out, and closing the game does not give them back', () => {
    steam.beginBirth('');
    for (let i = 0; i < 9; i++) steam.testAgain();
    const kept = steam.birthKept();
    const shown = steam.birthView();
    expect(JSON.parse(shown)).toMatchObject({ tests: 0 });
    steam.beginBirth(kept);
    expect(steam.birthView()).toBe(shown);
    expect(steam.createCultivator(JSON.stringify({ name: ' ' }))).toBe('a name, who you are, a manual and a martial path');
    expect(view().created).toBe(false);
  });

  it('an older save goes through the website\'s own migrations', () => {
    const { data } = JSON.parse(readFileSync(join('shared', 'fixtures', 'older-save-158.json'), 'utf8')) as { data: Record<string, unknown> };
    expect(data.version).toBe(158);
    steam.open(JSON.stringify(data));
    settle();
    expect((JSON.parse(steam.row('')) as { version: number }).version).toBe(steam.saveVersion());
  }, 60_000); // a late cultivator's whole day away, played through

  describe('a page that throws', () => {
    const GOODS = ['towns', 'azureFoothills|stallholder|3'] as const;
    const told = (text: string) => JSON.parse(text) as { toast: string; says: string; page: { title: string; text: string[]; buttons: { id: string }[] } | null };
    let said: ReturnType<typeof vi.spyOn>;
    beforeEach(() => {
      newCultivator();
      const s = JSON.parse(steam.stateJson()) as Game['state'];
      s.player.realm = 1;
      s.player.stage = 7;
      s.spiritStones = 5000;
      steam.open(JSON.stringify(s));
      settle();
      steam.cultivate();
      steam.takeWantsSave();
      said = vi.spyOn(console, 'error').mockImplementation(() => {});
    });
    afterEach(() => vi.restoreAllMocks());

    it('half way through a press: nothing of it is kept or saved, they are told, it is logged whole, and the days go on', () => {
      const shelf = told(steam.answer(...GOODS, 'buy:All:0')).page!;
      const goods = told(steam.answer(...GOODS, shelf.buttons.find((b) => b.id.startsWith('goods:'))!.id)).page!;
      const take = goods.buttons.find((b) => b.id.startsWith('take:1:'))!.id;
      steam.takeWantsSave();
      const before = steam.stateJson();
      // It pays, and falls over before the page is made.
      const fault = new Error('the shelf fell over');
      const buy = Game.prototype.buyGoods;
      const falls = vi.spyOn(Game.prototype, 'buyGoods').mockImplementation(function (this: Game, ...a: Parameters<typeof buy>) {
        buy.apply(this, a);
        expect(this.state.spiritStones).toBeLessThan(5000);
        throw fault;
      });
      const came = told(steam.answer(...GOODS, take));
      expect(falls).toHaveBeenCalledOnce();
      expect(came).toMatchObject({ toast: '', says: '' });
      expect(came.page!.text.join(' ')).toContain('nothing of it was kept');
      expect(steam.stateJson()).toBe(before);
      expect(said).toHaveBeenCalledOnce();
      expect(said.mock.calls[0]).toEqual([expect.stringContaining(`towns azureFoothills|stallholder|3 ${take}`), fault]);
      pass(20);
      expect(view().cycles, 'it goes on ticking').toBeGreaterThan(0);
      expect((JSON.parse(steam.row('')) as Game['state']).spiritStones).toBe(5000);
      // Mended, the same press does what it always did.
      falls.mockRestore();
      expect(told(steam.answer(...GOODS, take)).page).not.toBeNull();
      expect((JSON.parse(steam.stateJson()) as Game['state']).spiritStones).toBeLessThan(5000);
      expect(steam.takeWantsSave()).toBe(true);
    });

    it('when it is opened: they are told and the days go on, and a secret is not taken for found', () => {
      const before = steam.stateJson();
      vi.spyOn(Game.prototype, 'mods').mockImplementation(() => {
        throw new Error('no page');
      });
      vi.spyOn(Game.prototype, 'claimSecret').mockImplementation(() => {
        throw new Error('no secret');
      });
      const secret = SECRETS.find((x) => x.regionId === 'azureFoothills')!.id;
      const searched = told(steam.speak('secret', secret));
      expect(searched.toast, 'the client draws a find across the screen when a search has a toast').toBe('');
      expect(searched.page!.text.join(' ')).toContain('nothing of it was kept');
      expect(told(steam.speak('self', 'body')).page!.text.join(' ')).toContain('nothing of it was kept');
      expect(steam.stateJson()).toBe(before);
      expect(steam.takeWantsSave()).toBe(false);
      vi.restoreAllMocks();
      pass(20);
      expect(view().cycles).toBeGreaterThan(0);
    });
  });

  it('answers the shared engine vectors', () => {
    const told = steam.selfCheck(readFileSync(join('shared', 'vectors', 'engine.json'), 'utf8')).split('\n');
    expect(told.filter((l) => !l.startsWith('ok '))).toEqual([]);
    expect(told.length).toBeGreaterThanOrEqual(4);
  });
});
