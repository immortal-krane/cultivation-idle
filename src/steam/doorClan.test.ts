import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { CARAVANS_MAX, CHILD_MONTHS, GROWN_AGE, MAX_CHILDREN } from '../data/clan';
import { COMPANIONS } from '../data/companions';
import { SETTLEMENTS } from '../data/settlements';
import { DAY_REAL_SEC, DAYS_PER_MONTH, DAYS_PER_YEAR } from '../data/time';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { Game } from '../engine/game';
import { upgradeRaw } from '../engine/save';
import type { ChildState, GameState } from '../engine/state';
import { caravanStake, caravanTerms, clanLineModifiers, foundCost, moveCost, townHolder } from '../engine/systems/clan';

// Their family and clan, opened from the menu and pressed as the client presses them.

const open = () => (JSON.parse(steam.speak('self', 'clan')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'clan', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const kept = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud');
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
const TEA = 'dao_enlightenment_tea';
const DAY = 40 * DAYS_PER_YEAR;
const [SEAT, NEAR, FAR] = ['cloudrest', 'reedmoor', 'cinderforge'];

function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const child = (uid: number, years: number, more: Partial<ChildState> = {}): ChildState => ({
  uid, name: `Wei Child${uid}`, gender: uid % 2 ? 'female' : 'male', grade: 'human', elements: ['metal', 'wood', 'water'], bornDay: DAY - Math.round(years * DAYS_PER_YEAR), realm: years > 6 ? 1 : 0, progress: years > 6 ? 0.2 : 0,
  closeness: 20, duty: 'cultivate', guardTown: null, lessonDate: null, timeDate: null, named: true, ...more,
});
/** Bound to a Dao companion, with stones to spare and no child yet. */
function be(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 4;
  s.player.stage = 1;
  s.action = null;
  s.story.aside = true;
  s.time.worldSec = DAY * DAY_REAL_SEC + 10;
  s.clan.day = DAY;
  s.clan.retakeMonth = Math.floor(DAY / DAYS_PER_MONTH);
  s.spiritStones = 1e9;
  s.companions.partner = COMPANIONS.find((c) => c.kind === 'wanderer')!.id;
  s.companions.bond = 1e7;
  s.bank[TEA] = 5;
  change(s);
  reopen(s);
}
/** A clan seated in Cloudrest: one grown and at their cultivation, one grown and running the house, one of ten and one of two. */
function clan(change: (s: GameState) => void = () => {}) {
  be((s) => {
    s.clan.children = [child(1, 20), child(2, 18, { duty: 'overseer' }), child(3, 10), child(4, 2, { named: false })];
    Object.assign(s.clan, { nextUid: 5, lastBirthDay: DAY - 2 * DAYS_PER_YEAR, founded: true, name: 'Wei Clan', seat: SEAT, foundedDay: DAY - 5 });
    change(s);
  });
}
const war = (s: GameState) => {
  s.ownSect.founded = true;
  s.ownSect.relations = { azureCloud: { regard: -50, pact: 'war', giftDay: -1, strikeDay: -1, wins: 0 } };
};
/** Some days of the world, lived as the engine lives them: the days are set, then a second passes. */
function live(days: number) {
  const s = state();
  s.time.worldSec += days * DAY_REAL_SEC;
  reopen(s);
  vi.setSystemTime(Date.now() + 1000);
  steam.tick();
}
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
const touched = (s: GameState) => ({ clan: s.clan, bank: s.bank, stats: s.stats, stones: s.spiritStones, seal: s.legacy.inheritance?.sealed ?? null, companions: s.companions, rng: s.rng });
/** What the website's button leaves behind, pressed on a copy of the same cultivator. */
function website(act: (g: Game) => boolean) {
  const g = Game.fromState(state(), 'twin', Date.now());
  expect(act(g)).toBe(true);
  return touched(JSON.parse(JSON.stringify(g.state)) as GameState);
}
/** The press does what the website's button does, and pressed again gives nothing more. */
function same(button: string, act: (g: Game) => boolean) {
  const want = website(act);
  expect(want, button).not.toEqual(touched(state()));
  const told = answer(button);
  expect(touched(state()), button).toEqual(want);
  answer(button);
  expect(touched(state()), `${button}, again`).toEqual(want);
  expect(touched(kept()), `${button}, kept`).toEqual(want);
  return told;
}
const nothing = (button: string) => {
  const before = touched(state());
  const told = answer(button);
  expect(touched(state()), button).toEqual(before);
  return told;
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
});
afterEach(() => vi.useRealTimers());

describe('what is open', () => {
  it('says what a clan asks while its page is closed, and does nothing', () => {
    clan((s) => {
      s.companions.partner = null;
      s.player.realm = 2;
      s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'clan');
    });
    expect(open().notes[0]).toContain(UNLOCK_BY_KEY.clan.requirement);
    expect(open().buttons).toEqual([]);
    ['family', 'raised:5', 'teach:1', 'time:1', `hand:1:${TEA}`, 'duty:2:cultivate', `founded:${SEAT}`, `moved:${SEAT}:${NEAR}`, `send:1:${NEAR}:train:-:off`, 'sealed:0:1000'].forEach(nothing);
  });

  it('shows the family and the founding first, and the clan’s parts only once it stands', () => {
    be();
    expect(ids(open())).toEqual(['family', 'found:0']);
    expect(open().buttons[1].under).toBe('A clan begins with a child of your blood.');
    ['stand', 'house', 'towns:0', 'seal'].forEach((b) => expect(ids(nothing(b).page!), b).toEqual(['family', 'found:0']));
    clan();
    expect(ids(open())).toEqual(['family', 'stand', 'house', 'towns:0', 'seal']);
    expect(open().title).toBe('Wei Clan');
    expect(open().buttons[0].under).toBe('4 children, 1 to name, 3 to teach today, 4 to spend an afternoon with');
  });
});

describe('the family', () => {
  it('raises a child after asking, and one is born who can be named once', () => {
    be();
    const page = nothing(press(answer('family').page, 'raise').id).page!;
    expect(words(page)).toContain(`${CHILD_MONTHS} months`);
    same(press(page, 'raised:').id, (g) => g.decideOnChild());
    expect(words(open())).toContain('A child is on the way');
    live(CHILD_MONTHS * DAYS_PER_MONTH);
    const born = state().clan.children[0];
    expect(born).toMatchObject({ uid: 1, named: false });
    expect(words(answer('family').page!)).toContain('To be named');
    nothing('raised:1');
    const naming = nothing(press(answer('child:1').page, 'name:').id).page!;
    same(press(naming, 'named:').id, (g) => g.nameChild(1, born.name));
    expect(ids(answer('child:1').page!)).not.toContain('name:1');
  });

  it('says why no child can be raised now, and an old button waits for no later child', () => {
    be((s) => void (s.companions.partner = null));
    // The page stays open to one who has seen it.
    const s = state();
    s.tutorial.announced = [...s.tutorial.announced, 'clan'];
    reopen(s);
    const page = answer('family').page!;
    expect(press(page, 'raise')).toMatchObject({ can: false, under: 'Only with a Dao companion.' });
    expect(words(page)).toContain('those who walk with you');
    nothing('raised:1');
    clan();
    expect(press(answer('family').page, 'raise').can).toBe(true);
    nothing('raised:4');
    clan((x) => void (x.clan.children = Array.from({ length: MAX_CHILDREN }, (_, i) => child(i + 1, 12))));
    expect(press(answer('family').page, 'raise').under).toContain('as many as one life can raise');
    nothing('raised:5');
  });

  it('teaches one and spends an afternoon with them, once a day', () => {
    clan();
    const told = same(press(answer('child:3').page, 'teach:').id, (g) => g.teachChild(3));
    expect(told.toast).toContain('sit Wei Child3 down');
    same('time:3', (g) => g.spendTimeWithChild(3));
    expect(press(answer('child:3').page, 'teach:')).toMatchObject({ can: false, under: 'Taught today.' });
    expect(press(answer('child:3').page, 'time:').can).toBe(false);
    expect(press(answer('child:4').page, 'teach:').can).toBe(false);
    nothing('teach:4');
    const s = state();
    vi.setSystemTime(Date.now() + 86_400_000);
    s.lastUpdate = Date.now();
    reopen(s);
    same('teach:3', (g) => g.teachChild(3));
  });

  it('gives a gift after asking, never one that is locked away', () => {
    clan((s) => {
      s.bank.stele_rubbing = 3;
      s.locked = ['stele_rubbing'];
    });
    const list = answer(press(answer('child:4').page, 'gifts:').id).page!;
    expect(ids(list)).toContain(`offer:4:${TEA}`);
    expect(ids(list)).not.toContain('offer:4:stele_rubbing');
    expect(list.notes[0]).toContain('a year of growing');
    nothing('hand:4:stele_rubbing');
    nothing('hand:4:iron_ore');
    const ask = nothing(`offer:4:${TEA}`).page!;
    expect(ask.notes[0]).toContain('One is given, and gone');
    same(press(ask, 'hand:').id, (g) => g.giveToChild(4, TEA));
    expect(press(answer(`offer:4:${TEA}`).page, 'hand:').can).toBe(false);
  });

  it('sets a grown child to a duty the clan has, and no other', () => {
    clan((s) => void (s.clan.towns = [{ id: NEAR, takenDay: DAY - 3 }]));
    expect(state().clan.children[0].bornDay).toBeLessThan(DAY - GROWN_AGE * DAYS_PER_YEAR);
    expect(ids(answer('child:3').page!).some((b) => b.startsWith('duties'))).toBe(false);
    ['duty:3:overseer', 'duty:1:overseer', 'duty:1:escort', 'duty:1:nonsense', 'duty:1:guard', `duty:1:guard:${FAR}`, 'duty:1:cultivate', 'duty:2:overseer'].forEach(nothing);
    const page = answer(press(answer('child:1').page, 'duties:').id).page!;
    expect(ids(page)).toEqual([`duty:1:guard:${NEAR}`, 'child:1']);
    same(press(page, 'duty:1:guard').id, (g) => g.setChildDuty(1, 'guard', NEAR));
    expect(words(answer(`town:${NEAR}`).page!)).toContain('Guarded by Wei Child1');
    same('duty:2:cultivate', (g) => g.setChildDuty(2, 'cultivate'));
    same('duty:1:overseer', (g) => g.setChildDuty(1, 'overseer'));
  });
});

describe('the clan', () => {
  it('is founded in the town they choose, with the family’s name, and says what it needs until then', () => {
    be();
    expect(words(answer('found:0').page!)).toContain('You need a child of your blood');
    nothing(`founded:${NEAR}`);
    be((s) => {
      s.clan.children = [child(1, 3)];
      s.spiritStones = 1;
    });
    expect(words(answer('found:0').page!)).toMatch(/You have a child of your blood[^]*You need [\d,.]+\w? spirit stones/);
    nothing(`founded:${NEAR}`);
    be((s) => void (s.clan.children = [child(1, 3)]));
    const cost = foundCost(state());
    const had = state().spiritStones;
    const page = nothing(press(answer('found:0').page, `seat:${NEAR}`).id).page!;
    expect(words(page)).toContain('Wei Clan');
    same(press(page, 'founded:').id, (g) => g.foundClan(NEAR, ''));
    expect(kept().clan).toMatchObject({ founded: true, name: 'Wei Clan', seat: NEAR });
    expect(state().spiritStones).toBe(had - cost);
    nothing(`founded:${SEAT}`);
  });

  it('moves its seat after asking, not with caravans on the road or an empty purse', () => {
    clan();
    const page = nothing(press(answer(press(answer('stand').page, 'move:').id).page, `moveTo:${NEAR}`).id).page!;
    same(press(page, 'moved:').id, (g) => g.moveClanSeat(NEAR));
    nothing(`moved:${SEAT}:${FAR}`);
    clan((s) => void (s.spiritStones = moveCost(s) - 1));
    expect(press(answer('stand').page, 'move:').can).toBe(false);
    nothing(`moved:${SEAT}:${NEAR}`);
    clan((s) => void (s.clan.caravans = [{ id: 1, to: NEAR, stake: 100, size: 'train', back: DAY + 9, escort: null }]));
    expect(press(answer('stand').page, 'move:').under).toContain('caravans are on the road');
    nothing(`moved:${SEAT}:${NEAR}`);
  });

  it('says what a clan of a life before gives', () => {
    clan((s) => {
      s.legacy.lives = 1;
      s.legacy.clanLine = { name: 'Wei Clan', seat: SEAT, tier: 3 };
    });
    expect(clanLineModifiers(state()).length).toBeGreaterThan(0);
    expect(words(answer('stand').page!)).toContain('raised it to a great clan');
  });
});

describe('the trading house', () => {
  it('sends one caravan for one press, at the website’s terms', () => {
    clan();
    const roads = answer(press(answer('house').page, 'to:').id).page!;
    const page = nothing(press(roads, `load:${FAR}`).id).page!;
    const terms = caravanTerms(state(), FAR, false);
    expect(page.text[0]).toContain(`${Math.round(terms.profit * 100)}%`);
    // Room for more than one, so only the number on the button stops a second.
    const s = state();
    s.clan.towns = [{ id: NEAR, takenDay: DAY, bought: true }];
    reopen(s);
    const had = state().spiritStones;
    const id = press(answer(`load:${FAR}:train:-:off`).page, 'send:').id;
    same(id, (g) => g.sendCaravan(FAR, 'train', null, false));
    expect(had - state().spiritStones).toBe(caravanStake(s, 'train'));
    expect(state().clan.caravans).toHaveLength(1);
    live(terms.days);
    expect(state().clan.caravans).toHaveLength(0);
    nothing(id);
  });

  it('takes a size, a rider and going again from the page', () => {
    clan();
    let page = answer(`load:${FAR}:train:-:off`).page!;
    page = nothing(press(page, `load:${FAR}:great`).id).page!;
    page = nothing(press(page, 'riders:').id).page!;
    expect(ids(page).filter((b) => b.startsWith('load:') && b.includes(':great:1:'))).toHaveLength(1);
    expect(ids(page).some((b) => b.includes(':great:2:'))).toBe(false);
    page = nothing(press(page, `load:${FAR}:great:1:off`).id).page!;
    page = nothing(press(page, `load:${FAR}:great:1:on`).id).page!;
    expect(words(page)).toContain('Wei Child1 rides along');
    expect(words(page)).toContain('Wei Child2 sees to it');
    same(press(page, 'send:').id, (g) => g.sendCaravan(FAR, 'great', 1, true));
    expect(state().clan.children[0].duty).toBe('escort');
    expect(press(answer('child:1').page, 'duties:').can).toBe(false);
    ['duty:1:cultivate', `send:2:${NEAR}:small:-:off`].forEach(nothing);
    expect(press(answer('house').page, 'to:').can).toBe(false);
    same('again:1:off', (g) => g.setCaravanAgain(1, false));
    same('again:1:on', (g) => g.setCaravanAgain(1, true));
  });

  it('sends none with a rider who is busy, without an overseer to send it again, or without the stones', () => {
    clan();
    [`send:1:${FAR}:train:2:off`, `send:1:${FAR}:train:3:off`, `send:1:${FAR}:train:99:off`, `send:1:${SEAT}:train:-:off`, `send:1:${FAR}:huge:-:off`, `send:1:nowhere:train:-:off`, `send:2:${FAR}:train:-:off`].forEach(nothing);
    clan((s) => {
      s.clan.children[1].duty = 'cultivate';
      s.clan.caravans = [{ id: 1, to: NEAR, stake: 100, size: 'train', back: DAY + 9, escort: null, again: true }];
      s.clan.nextCaravan = 2;
      s.clan.towns = [{ id: NEAR, takenDay: DAY, bought: true }];
    });
    expect(ids(answer('house').page!)).toEqual(['to:0', 'home']);
    ['again:1:off', `send:2:${FAR}:train:-:on`].forEach(nothing);
    clan((s) => void (s.spiritStones = 1));
    expect(press(answer(`load:${FAR}:train:-:off`).page, 'send:').can).toBe(false);
    nothing(`send:1:${FAR}:train:-:off`);
  });
});

describe('its towns', () => {
  it('shows what is held and rented, says where a war opens a gate, and presses nothing', () => {
    clan((s) => {
      war(s);
      s.clan.towns = [{ id: NEAR, takenDay: DAY - 3 }, { id: 'tidewatch', takenDay: DAY - 3, bought: true }];
      s.clan.leases = [{ id: 'willowmereVillage', untilDay: DAY + 12 }];
    });
    expect(townHolder(SEAT)).toBe('azureCloud');
    expect(open().buttons.find((b) => b.id === 'towns:0')!.under).toContain('can be stormed');
    const list = nothing('towns:0').page!;
    expect(ids(list).slice(0, 4)).toEqual([`town:${SEAT}`, `town:${NEAR}`, 'town:tidewatch', 'town:willowmereVillage']);
    expect(words(nothing(`town:${SEAT}`).page!)).toContain('two guards and its commander');
    expect(words(nothing(`town:${NEAR}`).page!)).toContain('may come for it');
    expect(words(nothing('town:tidewatch').page!)).toContain('no sect comes for it');
    expect(words(nothing('town:willowmereVillage').page!)).toContain('12 days');
    for (const b of ['rent', 'buy', 'deeds', 'storm', 'charge']) nothing(`${b}:${SEAT}`);
  });
});

describe('sealed for their blood', () => {
  it('seals once a life, after saying what is lost', () => {
    clan((s) => void (s.legacy.lives = 1));
    const page = answer('seal').page!;
    expect(page.buttons).toHaveLength(4);
    const ask = nothing(page.buttons[0].id).page!;
    expect(words(ask)).toContain('gone from this life');
    const id = press(ask, 'sealed:').id;
    expect(id).toBe('sealed:1:500000000');
    same(id, (g) => g.sealInheritance(500000000));
    expect(ids(answer('seal').page!)).toEqual(['home']);
    nothing('sealed:1:1000');
  });

  it('warns that what an earlier life sealed is sealed again with it, and reads the late purses back', () => {
    clan((s) => {
      s.legacy.lives = 2;
      s.legacy.inheritance = { recipes: [], sectLine: null, graves: [], sealed: { stones: 9e6, realm: 9, life: 1, released: 1e6 } };
      s.spiritStones = 3.3e27;
    });
    expect(words(answer('seal').page!)).toContain('8.0M spirit stones still sealed by life 1');
    const ask = nothing(answer('seal').page!.buttons[0].id).page!;
    expect(words(ask)).toContain('no longer open to you in this life');
    const id = press(ask, 'sealed:').id;
    same(id, (g) => g.sealInheritance(Number(id.split(':')[2])));
    clan();
    ['sealed:0:0', 'sealed:0:-5', 'sealed:0:NaN', 'sealed:0:Infinity', 'sealed:0:1.5', 'sealed:0:', 'sealed:0:0x10', 'sealed:3:1000', 'sealed:0:900000000', 'sealed'].forEach(nothing);
  });
});

describe('every page', () => {
  const states: [string, (s: GameState) => void, number][] = [
    ['a clan of the age', (s) => {
      war(s);
      s.legacy.lives = 1;
      s.legacy.clanLine = { name: '🏮 House of Wei', seat: SEAT, tier: 4 };
      s.clan.name = '🏮 House of Wei';
      s.clan.children = Array.from({ length: MAX_CHILDREN }, (_, i) => child(i + 1, 17 + i, { realm: 3, progress: 0.9995, duty: i === 1 ? 'overseer' : i === 2 ? 'escort' : i === 3 ? 'guard' : 'cultivate', guardTown: i === 3 ? NEAR : null, grade: i % 2 ? 'variant' : 'pseudo', elements: i % 2 ? ['metal'] : ['metal', 'wood', 'water', 'fire', 'earth'], trait: 'nobody' }));
      s.clan.towns = SETTLEMENTS.filter((t) => t.id !== SEAT).slice(0, 12).map((t, i) => ({ id: t.id, takenDay: DAY, bought: !townHolder(t.id) || i % 2 === 0 }));
      s.clan.leases = SETTLEMENTS.slice(-3).map((t) => ({ id: t.id, untilDay: DAY + 5 }));
      s.clan.caravans = SETTLEMENTS.slice(1, 1 + CARAVANS_MAX - 1).map((t, i) => ({ id: i + 1, to: t.id, stake: 5e12, size: 'great', back: DAY + 4 + i, escort: i ? null : 3, again: i === 1 }));
      s.clan.nextCaravan = CARAVANS_MAX;
      s.clan.caravansHome = 99;
      s.legacy.inheritance = { recipes: [], sectLine: null, graves: [], sealed: { stones: 9e6, realm: 9, life: 0, released: 0 } };
      s.spiritStones = 1e15;
      s.bank.stele_rubbing = 3;
    }, 80],
    ['a young family', (s) => {
      s.clan.founded = false;
      s.clan.children = [child(1, 0), child(2, 0.5, { named: false })];
    }, 25],
    ['a poor clan with a child on the way', (s) => {
      s.spiritStones = 0;
      s.clan.expecting = { dueDay: DAY + 1, partner: s.companions.partner! };
    }, 25],
  ];
  it.each(states)('fits, and says nothing broken: %s', (_name, change, least) => {
    clan(change);
    const acts = /^(raised|named|teach|time|hand|duty|founded|moved|again|send|sealed)(:|$)/;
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
    expect(seen.size).toBeGreaterThan(least);
    expect(touched(state())).toEqual(before);
    for (const [id, page] of seen) {
      expect(page.title, id).not.toBe('');
      expect(page.buttons.length, id).toBeLessThanOrEqual(12);
      expect(new Set(ids(page)).size, `${id}: ${ids(page).join(' ')}`).toBe(page.buttons.length);
      expect(ids(page).some((b) => b.startsWith('>')), id).toBe(false);
      expect(words(page), id).not.toMatch(/undefined|NaN|Infinity|∞|\[object|—|\p{Extended_Pictographic}/u);
    }
  });

  it('made-up and stale buttons change nothing', () => {
    clan();
    const bad = ['', ':', 'child', 'child:NaN', 'child:99', 'child:-1', 'name:1', 'named:1', 'named:99', 'teach:', 'teach:1.5', 'teach:99', 'time:NaN', 'hand:1', 'hand:1:', 'hand:1:toString', 'hand:1:__proto__', 'hand:99:' + TEA, 'offer:1:constructor', 'gifts:1:99999', 'duty:1', 'duty:99:cultivate', 'duty:1:guard:toString', 'duty:1:guard:__proto__', 'raised', 'raised:NaN', 'raised:0', 'found:0', 'seat:' + NEAR, 'founded:' + NEAR, 'move:NaN', 'moveTo:constructor', 'moveTo:' + SEAT, 'moved', `moved:${NEAR}:${FAR}`, `moved:${SEAT}:${SEAT}`, `moved:${SEAT}:toString`, 'again', 'again:1:on', 'again:NaN:on', 'to:999', 'load', 'load:toString:train:-:off', `load:${NEAR}:toString:-:off`, `riders:${NEAR}`, 'send', `send:NaN:${NEAR}:train:-:off`, `send:1:${NEAR}:train`, `send:1:${NEAR}:train:-:maybe`, `send:1:__proto__:train:-:off`, 'town:', 'town:toString', 'town:' + FAR, 'towns:NaN', 'sects:-4', 'sealing:NaN', 'sealing:1e99', 'constructor'];
    for (const b of bad) {
      const page = nothing(b).page;
      expect(page, b).toBeTruthy();
      expect(words(page!), b).not.toMatch(/undefined|NaN|Infinity/);
    }
  });
});
