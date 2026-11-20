import { describe, expect, it } from 'vitest';
import { FOUND_COST, guardStrength } from '../data/ownSect';
import { ANSWER_LOYALTY, BOTTLENECK_PILL, ERRANDS, LEAVE_DAYS, STORY_KEEP, TRAITS } from '../data/sectLife';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION, type DiscipleState, type SectRequest } from './state';
import { sectDefence, tickOwnSect } from './systems/ownSect';
import { discipleSays, errandBlocker, huntableBy, requestView } from './systems/sectLife';

// The sect's disciples as people (Roadmap stage 3): natures, their record, requests, errands.

function newGame(seed = 7): Game {
  const game = new Game(createInitialState(seed, 0), 'test');
  game.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }, { element: 'earth', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return game;
}

function disciple(uid: number, over: Partial<DiscipleState> = {}): DiscipleState {
  return {
    uid,
    name: `Disciple ${uid}`,
    gender: uid % 2 ? 'female' : 'male',
    grade: 'human',
    realm: 2,
    progress: 0,
    loyalty: 60,
    duty: 'gathering',
    joinedAt: 0,
    trait: 'quiet',
    story: [],
    away: null,
    bond: null,
    ...over,
  };
}

/** A founded sect on day 100 with these disciples, its days paid up to today. */
function sect(disciples: DiscipleState[], seed = 7): Game {
  const game = newGame(seed);
  game.state.player.realm = 4;
  game.state.spiritStones = FOUND_COST;
  game.foundOwnSect('Life Test', 'neutral', 'sword');
  const s = game.state.ownSect;
  s.halls = { discipleHall: 5 };
  s.disciples = disciples;
  s.nextDiscipleUid = disciples.length + 1;
  game.state.time.worldSec = 100 * DAY_REAL_SEC + 10;
  s.incomeDay = 100;
  return game;
}

/** Lets `days` days pass, one at a time. */
function live(game: Game, days: number, each?: (day: number) => void): void {
  for (let i = 0; i < days; i++) {
    game.state.time.worldSec += DAY_REAL_SEC;
    tickOwnSect(game, 0);
    each?.(i);
  }
}

function ask(game: Game, r: Partial<SectRequest>): void {
  const day = Math.floor(game.state.time.worldSec / DAY_REAL_SEC);
  game.state.ownSect.request = { kind: 'cores', uid: 1, other: null, itemId: null, qty: 0, topic: 0, expiresDay: day + 8, ...r };
}

describe('a disciple’s nature and record', () => {
  it('everyone who comes up the mountain has a nature, and the record starts with their arrival', () => {
    const game = sect([]);
    game.state.ownSect.reputation = 2000;
    live(game, 60);
    const list = game.state.ownSect.disciples;
    expect(list.length).toBeGreaterThan(2);
    for (const d of list) expect(TRAITS.map((t) => t.id)).toContain(d.trait);
    // The newest arrival's record still begins where they came in (older ones have moved on).
    expect(list.at(-1)!.story[0].text).toMatch(/asked to be taken in/);
  });

  it('over a season things happen to them: moments at their duties, bonds, things asked of you', () => {
    const game = sect(Array.from({ length: 12 }, (_, i) => disciple(i + 1, { trait: TRAITS[i % TRAITS.length].id, duty: (['guarding', 'alchemy', 'gathering', 'cultivating'] as const)[i % 4] })));
    let asked = 0;
    live(game, 200, () => {
      if (game.state.ownSect.request) {
        asked++;
        game.answerSectRequest(requestView(game.state)!.choices.length - 1);
      }
    });
    const list = game.state.ownSect.disciples;
    expect(asked, 'nobody asked anything in a season').toBeGreaterThan(8);
    expect(list.filter((d) => d.story.length > 0).length).toBeGreaterThan(6);
    expect(list.some((d) => d.bond)).toBe(true);
    // Bonds go both ways.
    for (const d of list.filter((x) => x.bond)) expect(list.find((x) => x.uid === d.bond!.uid)?.bond?.uid).toBe(d.uid);
    // The record keeps only the latest few.
    expect(Math.max(...list.map((d) => d.story.length))).toBeLessThanOrEqual(STORY_KEEP);
  });

  it('what they tell you is what happened to them lately', () => {
    const game = sect([disciple(1, { trait: 'brave' }), disciple(2)]);
    const d = game.state.ownSect.disciples[0];
    expect(discipleSays(game.state, d).first).toBeNull();
    expect(discipleSays(game.state, d).rest).toContain(TRAITS.find((t) => t.id === 'brave')!.say);
    d.story.push({ day: 100, text: 'Held the gate.', say: 'We held the gate.' });
    expect(discipleSays(game.state, d).first).toBe('We held the gate.');
    // Long ago, it is not news.
    live(game, 20);
    expect(discipleSays(game.state, d).first).not.toBe('We held the gate.');
  });

  it('a brave one counts more on the gate', () => {
    const plain = sect([disciple(1, { duty: 'guarding' })]);
    const brave = sect([disciple(1, { duty: 'guarding', trait: 'brave' })]);
    expect(sectDefence(plain.state)).toBe(Math.round(guardStrength(2, 'human')));
    expect(sectDefence(brave.state)).toBe(Math.round(guardStrength(2, 'human') * 1.25));
  });
});

describe('what a disciple asks of you', () => {
  it('a pill to break a bottleneck: given, they break through; without one, you cannot give it', () => {
    const game = sect([disciple(1, { realm: 1, progress: 0.7 }), disciple(2)]);
    const pill = BOTTLENECK_PILL[2];
    ask(game, { kind: 'bottleneck', itemId: pill.itemId, qty: pill.qty });
    expect(requestView(game.state)!.choices[0].blocker).toMatch(/You have 0/);
    expect(game.answerSectRequest(0)).toBeNull();
    game.state.bank[pill.itemId] = 1;
    expect(game.answerSectRequest(0)).toMatch(/breaks through/);
    const d = game.state.ownSect.disciples[0];
    expect(d.realm).toBe(2);
    expect(d.loyalty).toBe(60 + ANSWER_LOYALTY.gave);
    expect(game.state.bank[pill.itemId] ?? 0).toBe(0);
    expect(game.state.ownSect.request).toBeNull();
  });

  it('a quarrel settled in the yard makes them rivals, and both better for it', () => {
    const game = sect([disciple(1), disciple(2)]);
    ask(game, { kind: 'quarrel', other: 2 });
    expect(requestView(game.state)!.text).toMatch(/Disciple 1 and Disciple 2 have quarrelled/);
    game.answerSectRequest(2);
    const [a, b] = game.state.ownSect.disciples;
    expect(a.bond).toEqual({ uid: 2, kind: 'rival' });
    expect(b.bond).toEqual({ uid: 1, kind: 'rival' });
    expect(a.progress).toBeGreaterThan(0);
  });

  it('siding with one costs you the other', () => {
    const game = sect([disciple(1), disciple(2)]);
    ask(game, { kind: 'quarrel', other: 2 });
    game.answerSectRequest(1);
    const [a, b] = game.state.ownSect.disciples;
    expect(b.loyalty).toBe(60 + ANSWER_LOYALTY.sided);
    expect(a.loyalty).toBe(60 + ANSWER_LOYALTY.against);
  });

  it('let go home, they are away a few days and come back grateful', () => {
    const game = sect([disciple(1), disciple(2)]);
    ask(game, { kind: 'leave' });
    game.answerSectRequest(0);
    const d = game.state.ownSect.disciples[0];
    expect(d.away?.kind).toBe('leave');
    const stones = game.state.ownSect.pending.stones;
    live(game, LEAVE_DAYS);
    expect(d.away).toBeNull();
    expect(d.loyalty).toBeGreaterThan(60 + ANSWER_LOYALTY.leave - 1);
    expect(game.state.ownSect.pending.stones).toBeGreaterThan(stones);
    expect(d.story.at(-1)?.text).toMatch(/home/);
  });

  it('left unanswered, it is taken as no, and they remember', () => {
    const game = sect([disciple(1, { trait: 'proud' }), disciple(2)]);
    ask(game, { kind: 'leave', expiresDay: 101 });
    live(game, 1);
    const d = game.state.ownSect.disciples[0];
    expect(game.state.ownSect.request?.uid === 1 && game.state.ownSect.request.kind === 'leave').toBe(false);
    // A proud one minds it more.
    expect(d.loyalty).toBeLessThan(60 + ANSWER_LOYALTY.ignored);
    expect(d.story.some((m) => /never came/.test(m.text))).toBe(true);
  });

  it('a request goes with the one who asked it', () => {
    const game = sect([disciple(1), disciple(2)]);
    ask(game, { kind: 'quarrel', other: 2 });
    game.expelSectDisciple(2);
    expect(game.state.ownSect.request).toBeNull();
  });
});

describe('errands', () => {
  it('a hunting errand takes them off their duty and the gate, and brings back what they hunted', () => {
    const game = sect([disciple(1, { duty: 'guarding', realm: 2 }), disciple(2)]);
    const region = game.state.map.visited.find((r) => huntableBy(r, 2).length > 0)!;
    expect(region).toBeTruthy();
    const gate = sectDefence(game.state);
    expect(game.sendOnErrand(1, 'hunt', region)).toBe(true);
    expect(sectDefence(game.state)).toBeLessThan(gate);
    const before = game.state.ownSect.pending.stones;
    live(game, ERRANDS.hunt.days);
    const d = game.state.ownSect.disciples[0];
    expect(d.away).toBeNull();
    expect(game.state.ownSect.pending.stones).toBeGreaterThan(before);
    expect(d.story.at(-1)?.text).toMatch(/Hunted in/);
  });

  it('remembers the last errand, and sets out on it again when back only if asked to (Fordal)', () => {
    const game = sect([disciple(1, { realm: 2 }), disciple(2)]);
    const region = game.state.map.visited.find((r) => huntableBy(r, 2).length > 0)!;
    expect(game.sendOnErrand(1, 'hunt', region)).toBe(true);
    const d = () => game.state.ownSect.disciples[0];
    expect(d().errand).toEqual({ kind: 'hunt', regionId: region, repeat: false });
    live(game, ERRANDS.hunt.days);
    expect(d().away).toBeNull();
    expect(d().errand?.regionId).toBe(region);
    game.setErrandRepeat(1, true);
    expect(game.sendOnErrand(1, 'hunt', region)).toBe(true);
    live(game, ERRANDS.hunt.days);
    expect(d().away).toMatchObject({ kind: 'hunt', regionId: region });
    expect(game.state.stats.errandsDone).toBe(2);
    // Stopped: back, and stays.
    game.setErrandRepeat(1, false);
    live(game, ERRANDS.hunt.days);
    expect(d().away).toBeNull();
  });

  it('only somewhere you have been, only what they can face, and only as many as the hall can spare', () => {
    const game = sect([disciple(1, { realm: 0 }), disciple(2), disciple(3), disciple(4), disciple(5)]);
    game.state.ownSect.halls.discipleHall = 1;
    expect(errandBlocker(game.state, 2, 'hunt', 'voidSea')).toMatch(/somewhere you have been/);
    const deep = game.state.map.visited.find((r) => huntableBy(r, 2).length > 0 && !huntableBy(r, 0).length);
    if (deep) expect(errandBlocker(game.state, 1, 'hunt', deep)).toMatch(/could face/);
    const region = game.state.map.visited.find((r) => huntableBy(r, 2).length > 0)!;
    expect(game.sendOnErrand(2, 'hunt', region)).toBe(true);
    expect(errandBlocker(game.state, 3, 'hunt', region)).toMatch(/as many are out/i);
    expect(errandBlocker(game.state, 2, 'hunt', region)).toMatch(/Already away/);
  });
});

describe('save migration to version 32', () => {
  it('a version 31 save gives every disciple a nature and an empty record', () => {
    const game = newGame();
    const raw = JSON.parse(serialize(game.state));
    raw.ownSect.disciples = [{ uid: 3, name: 'Old Hand', gender: 'male', grade: 'human', realm: 1, progress: 0, loyalty: 70, duty: 'guarding', joinedAt: 0 }];
    delete raw.ownSect.request;
    raw.version = 31;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    const d = loaded.ownSect.disciples[0];
    expect(TRAITS.map((t) => t.id)).toContain(d.trait);
    expect(d.story).toEqual([]);
    expect(d.away).toBeNull();
    expect(d.bond).toBeNull();
    expect(loaded.ownSect.request).toBeNull();
  });
});
