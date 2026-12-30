import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { HEAVENLY_GATES, MINOR_BENEFITS, REFINE_REALMS } from '../data/cycles';
import { gradedItemId } from '../data/items';
import { MOMENTS, SECLUSION_BY_ID, wallDays } from '../data/seclusion';
import { SKILL_ACTIONS } from '../data/skills';
import { DAY_REAL_SEC } from '../data/time';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { Game } from '../engine/game';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { availableRoutes } from '../engine/systems/circulation';
import { gateCost, refineCost } from '../engine/systems/gates';
import { termRealSeconds } from '../engine/systems/seclusion';
import { duration } from '../ui/format';

// Seclusion and the meridians, opened from the menu and pressed as the client presses them.

const open = () => (JSON.parse(steam.speak('self', 'sit')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'sit', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const kept = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud');
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
const MINOR = Object.keys(MINOR_BENEFITS);
const [first, second] = HEAVENLY_GATES;

function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
/** Someone with a sealed door and the first gates in reach, sitting as they were. */
function be(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 3;
  s.player.stage = 1;
  s.player.daoHeart = 60;
  s.action = null;
  s.story.aside = true;
  change(s);
  reopen(s);
}
/** The world moves on by so many days behind the door, and the engine ticks once. */
function days(n: number) {
  const s = state();
  s.time.worldSec += n * DAY_REAL_SEC;
  reopen(s);
  vi.setSystemTime(Date.now() + 1000);
  steam.tick();
}
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
const touched = (s: GameState) => ({ seclusion: s.seclusion, gates: s.gates, circulation: s.circulation, player: s.player, daos: s.daos, action: s.action, bank: s.bank, buffs: s.buffs, stats: s.stats, avatar: s.immortal.avatar, carry: s.legacy.carry, rng: s.rng });
/** What the website's button leaves behind, pressed on a copy of the same cultivator. */
function website(act: (g: Game) => void) {
  const g = Game.fromState(state(), 'twin', Date.now());
  act(g);
  return touched(JSON.parse(JSON.stringify(g.state)) as GameState);
}
/** The press does what the website's button does, and pressed again gives nothing more. */
function same(button: string, act: (g: Game) => void) {
  const want = website(act);
  const before = touched(state());
  const told = answer(button);
  expect(touched(state())).toEqual(want);
  expect(want).not.toEqual(before);
  answer(button);
  expect(touched(state())).toEqual(want);
  return told;
}
const nothing = (button: string) => {
  const before = touched(state());
  const told = answer(button);
  expect(touched(state()), button).toEqual(before);
  return told;
};
const readyToBreach = (s: GameState) => {
  s.circulation.opened = [...MINOR];
  s.gates.assault = { target: first.id, pressure: gateCost(first) };
};
const insight = (s: GameState) => void (s.player.enlightenment = { ...s.player.enlightenment, held: { until: Date.now() + 3600_000, why: 'Something comes clear.' } });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
});
afterEach(() => vi.useRealTimers());

describe('what is open', () => {
  it('says what the meridians ask, and offers nothing before them', () => {
    be((s) => {
      s.player.realm = 0;
      s.player.stage = 0;
      s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'meridians' && k !== 'seclusion');
    });
    expect(open().notes[0]).toContain(UNLOCK_BY_KEY.meridians.requirement);
    expect(open().buttons).toEqual([]);
    for (const b of ['door', 'seal:short:qi:any', 'pace:gentle', 'gates:0', `begin:${first.id}`]) nothing(b);
  });

  it('opens the meridians first, and says when a door can be sealed', () => {
    be((s) => {
      s.player.realm = 1;
      s.player.stage = 0;
      s.tutorial.announced = [...s.tutorial.announced.filter((k) => k !== 'seclusion'), 'meridians'];
    });
    expect(ids(open())).toContain('points');
    expect(ids(open())).not.toContain('door');
    expect(words(open())).toContain(UNLOCK_BY_KEY.seclusion.requirement);
    for (const b of ['door', 'seal:short:qi:any', 'faceWall']) nothing(b);
  });
});

describe('behind the door', () => {
  it('says how long a term is in real time, asks first, and seals it as the website does', () => {
    be();
    const terms = answer(press(answer('door').page, 'terms:qi').id).page!;
    const season = SECLUSION_BY_ID.season;
    expect(words(terms)).toContain('about 4 min of real time');
    const page = nothing(press(terms, 'term:season').id).page!;
    expect(page.sub).toContain('30 days');
    same(press(page, 'seal:').id, (g) => g.beginSeclusion('season', 'qi', null));
    expect(state().seclusion.termId).toBe('season');
    expect(words(open())).toContain(duration(termRealSeconds(state(), season)));
    expect(kept().seclusion.termId).toBe('season');
  });

  it('sends the insight to the Dao chosen, and lets go of one that cannot learn', () => {
    be();
    const daos = answer('daos:insight:0').page!;
    const pick = daos.buttons.filter((b) => b.id.startsWith('terms:insight:'))[1].id.split(':')[2];
    expect(pick).not.toBe('any');
    same(`seal:short:insight:${pick}`, (g) => g.beginSeclusion('short', 'insight', pick as never));
    expect(state().seclusion.daoId).toBe(pick);
    be();
    answer('seal:short:insight:toString');
    expect(state().seclusion.daoId).toBeNull();
  });

  it('will not seal it with work in hand', () => {
    be();
    const work = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering')!.id;
    const s = state();
    s.action = { type: 'skill', actionId: work, progressSec: 0 };
    reopen(s);
    expect(state().action).toMatchObject({ actionId: work });
    const page = answer('term:short:qi:any').page!;
    expect(press(page, 'seal:').can).toBe(false);
    nothing('seal:short:qi:any');
  });

  it('breaks the seal once, at the cost it named', () => {
    be();
    answer('seal:season:insight:any');
    days(10);
    const page = nothing('leave').page!;
    expect(page.sub).toContain('10 of 30 days');
    expect(words(page)).toMatch(/lose \d+ Dao Heart/);
    const told = same(press(page, 'broke:').id, (g) => g.breakSeclusion());
    expect(told.page!.sub).toContain('10 days served');
    expect(state().seclusion.termId).toBeNull();
    expect(kept().seclusion.termId).toBeNull();
  });

  it('does not break a second door with a page of the first', () => {
    be();
    answer('seal:season:qi:any');
    const old = press(answer('leave').page, 'broke:').id;
    answer(old);
    days(1);
    answer('seal:season:qi:any');
    nothing(old);
    expect(state().seclusion.termId).toBe('season');
  });

  it('puts every moment to them, and takes one answer', () => {
    for (const kind of Object.keys(MOMENTS) as (keyof typeof MOMENTS)[]) {
      for (const c of MOMENTS[kind].choices) {
        be();
        answer('seal:season:insight:any');
        const s = state();
        s.seclusion.moment = { kind, expiresDay: 20 };
        reopen(s);
        const page = answer(press(open(), 'moment').id).page!;
        expect(page.title).toBe(MOMENTS[kind].title);
        nothing(`answer:${kind}.20:nonsense`);
        nothing(`answer:${kind}.19:${c.id}`);
        same(press(page, `answer:${kind}.20:${c.id}`).id, (g) => g.answerMoment(c.id));
        expect(state().seclusion.moment).toBeNull();
      }
    }
  });

  it('tells what a served term came to until it is read, and no page sits before it', () => {
    be();
    answer('seal:short:insight:any');
    days(8);
    const page = open();
    expect(page.title).toBe('The door opens');
    expect(page.sub).toContain('7 days served');
    nothing('door');
    expect(answer('door').page!.title).toBe('The door opens');
    same(press(page, 'read:').id, (g) => g.dismissSeclusionReport());
    expect(open().title).toBe('Seclusion and meridians');
  });

  it('seals the same term again when asked, and stops from the report', () => {
    be();
    answer(press(answer('terms:qi:any').page, 'repeat:').id);
    expect(state().seclusion.repeat).toBe(true);
    answer('seal:short:qi:any');
    days(8);
    expect(open().title).toBe('A term ends');
    answer(press(open(), 'stop:').id);
    expect(state().seclusion).toMatchObject({ repeat: false, pendingReport: null, termId: 'short' });
  });

  it('faces the wall with karma to clear, and only then', () => {
    be((s) => void (s.player.karma = 0));
    expect(ids(open())).not.toContain('wall');
    nothing('faceWall');
    be((s) => void (s.player.karma = -23));
    const page = nothing('wall').page!;
    expect(page.sub).toContain(`${wallDays(-23)} days`);
    same('faceWall', (g) => g.faceWall());
    expect(open().title).toBe('Facing the wall');
    expect(ids(open()).some((b) => b.startsWith('again'))).toBe(false);
    days(wallDays(-23) + 1);
    expect(words(open())).toContain('Karma from -23 to 0');
    expect(state().player.karma).toBe(0);
  });

  it('holds a term with Sealed Breath and takes it up again', () => {
    be();
    answer('seal:season:qi:any');
    expect(ids(open())).not.toContain('hold');
    nothing('held:0');
    be((s) => void (s.legacy.perks.sealedBreath = 1));
    answer('seal:season:qi:any');
    days(5);
    same(press(answer('hold').page, 'held:').id, (g) => g.holdBreath());
    expect(press(open(), 'resume').under).toContain('5 days of 30 served');
    same(press(answer('resume').page, 'resumed').id, (g) => g.resumeBreath());
    expect(kept().seclusion.termId).toBe('season');
  });

  it('leaves a shadow at work outside, and calls it back', () => {
    be();
    answer('seal:season:qi:any');
    const skill = press(answer('shadow').page, 'shadow:').id;
    const work = answer(skill).page!.buttons.find((b) => b.id.startsWith('work:') && b.can)!;
    same(work.id, (g) => g.setAvatarWork(work.id.slice(5)));
    nothing('work:constructor');
    same('rest', (g) => g.setAvatarWork(null));
  });
});

describe('the meridians', () => {
  it('begins an assault, turns from it only when told what is lost, and gives it up only when asked', () => {
    be((s) => void (s.circulation.opened = [...MINOR]));
    same(press(answer(`gate:${first.id}`).page, 'begin:').id, (g) => g.startAssault(first.id));
    const s = state();
    s.gates.assault!.pressure = 50;
    reopen(s);
    const turn = nothing(`begin:${second.id}`).page!;
    expect(turn.text[0]).toContain('loses its 50 pressure');
    same(press(turn, `begin:${second.id}:sure`).id, (g) => g.startAssault(second.id));
    const quit = nothing(`quit:${second.id}`).page!;
    same(press(quit, 'quitted:').id, (g) => g.cancelAssault());
    expect(state().gates.assault).toBeNull();
  });

  it('says what failing costs, takes the pills ticked, and tries once', () => {
    const pill = 'meridian_breaking_pill';
    be((s) => {
      readyToBreach(s);
      s.bank[pill] = 3;
      s.bank[gradedItemId(pill, 2)] = 1;
    });
    const page = nothing(`breach:${first.id}::0`).page!;
    expect(words(page)).toMatch(/tears your meridians/);
    const row = page.buttons.find((b) => b.id.startsWith('breach:') && b.label.startsWith('Take'))!;
    const chosen = nothing(row.id).page!;
    expect(chosen.sub).not.toBe(page.sub);
    const go = press(chosen, 'try:').id;
    const pills = go.split(':')[3].split('+');
    expect(pills).toHaveLength(1);
    same(go, (g) => g.attemptBreach(pills));
    expect(state().stats.breachAttempts).toBe(1);
    expect(kept().stats.breachAttempts).toBe(1);
  });

  it('will not try a gate whose pressure is not full', () => {
    be((s) => {
      readyToBreach(s);
      s.gates.assault!.pressure = 1;
    });
    expect(press(answer(`breach:${first.id}::0`).page, 'try:').can).toBe(false);
    nothing(`try:${first.id}:0:`);
  });

  it('refines an acupoint, stops, and keeps what was put in', () => {
    const id = MINOR[0];
    be((s) => {
      s.player.realm = REFINE_REALMS[0];
      s.circulation.opened = [...MINOR];
    });
    expect(words(answer(`point:${id}`).page!)).toContain('Refined 0 of 5');
    same(press(answer(`point:${id}`).page, 'refine:').id, (g) => g.startRefine(id));
    const s = state();
    s.gates.refining!.pressure = Math.floor(refineCost(s, id) / 2);
    reopen(s);
    same(press(answer(`point:${id}`).page, 'unrefine:').id, (g) => g.cancelRefine());
    same('least:on', (g) => g.setRefineLowest(true));
  });

  it('changes route and pace once, and never restarts the lap of the route they keep', () => {
    be((s) => void (s.circulation.lapProgress = 0.4));
    const { route, pace } = state().circulation;
    nothing(`route:${route}`);
    nothing(`pace:${pace}`);
    const other = availableRoutes(state()).find((r) => r.id !== route)!;
    same(`route:${other.id}`, (g) => g.setRoute(other.id));
    const next = pace === 'gentle' ? 'steady' : 'gentle';
    same(`pace:${next}`, (g) => g.setPace(next));
    expect(kept().circulation).toMatchObject({ route: other.id, pace: next });
  });

  it('forces a stage only after asking, once', () => {
    be((s) => Object.assign(s.circulation, { phase: 'stabilize', stability: 80 }));
    const page = nothing(press(answer('base').page, 'force').id).page!;
    expect(words(page)).toContain('permanent flaw');
    same(press(page, 'forced:').id, (g) => g.forceAdvance());
    expect(state().circulation.flaws).toBe(1);
    const tear = nothing(press(answer('base').page, 'tear').id).page!;
    same(press(tear, 'torn:').id, (g) => g.tearDownPath());
    expect(state().circulation.flaws).toBe(0);
  });

  it('names a familiar pill, for those who have the mark', () => {
    be((s) => void (s.bank.minor_healing_pill = 2));
    nothing('pill:minor_healing_pill');
    be((s) => {
      s.legacy.perks.pillTolerance = 1;
      s.bank.minor_healing_pill = 2;
    });
    const pill = answer('familiar:0').page!.buttons.find((b) => b.id.startsWith('pill:') && b.can)!;
    same(pill.id, (g) => g.chooseMeridians(pill.id.slice(5)));
  });
});

describe('an insight held', () => {
  it('is spent once, on what they choose', () => {
    for (const way of ['qi', 'dao', 'craft']) {
      be(insight);
      const page = answer(press(open(), 'insight').id).page!;
      const list = way === 'qi' ? null : answer(way === 'dao' ? 'learn:0' : 'craft:0').page!;
      const ask = nothing(press(list ?? page, `spend:${way}:`).id).page!;
      const id = press(ask, 'spent:').id;
      const what = id.split(':')[3];
      same(id, (g) => g.spendInsight(way === 'qi' ? { qi: true } : way === 'dao' ? { dao: what as never } : { craft: what as never }));
      expect(ids(open())).not.toContain('insight');
      // The next insight is not spent by the last one's page.
      const s = state();
      insight(s);
      s.player.enlightenment.held!.until += 5000;
      reopen(s);
      nothing(id);
    }
  });
});

describe('every page', () => {
  const states: [string, (s: GameState) => void, string?][] = [
    ['early', (s) => void (s.player.realm = 2)],
    ['with everything in hand', (s) => {
      readyToBreach(s);
      insight(s);
      s.player.realm = 9;
      s.player.karma = 312;
      s.circulation.turbulence = 80;
      s.circulation.flaws = 2;
      Object.assign(s.legacy.perks, { sealedBreath: 1, pillTolerance: 1 });
      for (const p of ['minor_healing_pill', 'meridian_breaking_pill', 'qi_gathering_pill', 'body_tempering_pill', 'vitality_pill']) for (let t = 0; t < 4; t++) s.bank[gradedItemId(p, t)] = 5;
    }],
    ['sealed in', (s) => {
      insight(s);
      s.legacy.perks.sealedBreath = 1;
    }, 'seal:year:insight:any'],
  ];
  it.each(states)('fits, and says nothing broken: %s', (_name, change, start) => {
    be(change);
    if (start) {
      answer(start);
      const s = state();
      s.seclusion.moment = { kind: 'vision', expiresDay: 90 };
      s.seclusion.missed = Array.from({ length: 12 }, (_, i) => `Something ${i}`);
      reopen(s);
    }
    const acts = /^(seal|broke|held|resumed|faceWall|answer|read|stop|repeat|again|work|rest|begin|try|quitted|refine|unrefine|least|route|pace|forced|torn|pill|spent):?/;
    const before = touched(state());
    const seen = new Map<string, Page>([['home', open()]]);
    const queue = ids(open());
    while (queue.length && seen.size < 400) {
      const id = queue.shift()!;
      if (seen.has(id) || acts.test(id)) continue;
      const page = answer(id).page!;
      expect(page, id).toBeTruthy();
      seen.set(id, page);
      queue.push(...ids(page));
    }
    expect(seen.size).toBeGreaterThan(30);
    expect(touched(state())).toEqual(before);
    for (const [id, page] of seen) {
      expect(page.title, id).not.toBe('');
      expect(page.buttons.length, id).toBeLessThanOrEqual(12);
      expect(new Set(ids(page)).size, `${id}: ${ids(page).join(' ')}`).toBe(page.buttons.length);
      expect(ids(page).some((b) => b.startsWith('>')), id).toBe(false);
      expect(words(page), id).not.toMatch(/undefined|NaN|(?<!Dao of )Infinity|\[object|—|\p{Extended_Pictographic}/u);
    }
  });

  it('does not offer the soul before it opens', () => {
    be((s) => void Object.assign(s.player, { realm: 2, stage: 5 }));
    expect(ids(answer('door').page!)).toEqual(expect.arrayContaining(['terms:qi:any']));
    expect(ids(answer('door').page!)).not.toContain('terms:soul:any');
    nothing('seal:short:soul:any');
  });

  it('made-up and stale buttons change nothing', () => {
    be((s) => void (s.player.karma = 0));
    const bad = ['', ':', 'seal', 'seal:toString:qi:any', 'seal:short:constructor:any', 'term:__proto__:qi', 'pace:toString', 'pace:', 'route:nowhere', 'gate:toString', 'begin:constructor', `begin:${HEAVENLY_GATES[7].id}`, `try:${first.id}:NaN:`, 'try', 'quitted', 'refine:toString', `refine:${MINOR[0]}`, 'least:on', 'spent:NaN:qi:', 'spend:craft:toString', 'spent:0:dao:sword', 'pill:toString', 'forced:3.1', 'torn:3.1', 'answer:vision.1:follow', 'broke:0', 'held:0', 'resumed', 'read:1.7', 'stop:1.7', 'work:toString', 'rest', 'points:open:NaN', 'gates:-1', 'gates:99999', 'learn:1e9', 'faceWall'];
    for (const b of bad) {
      const page = nothing(b).page;
      if (page) expect(words(page), b).not.toMatch(/undefined|NaN/);
    }
  });
});
