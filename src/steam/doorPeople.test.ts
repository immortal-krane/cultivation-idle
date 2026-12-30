import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { ASK_AFFINITY, ASK_LAPSE_AFFINITY } from '../data/companionAsks';
import { BREAKUP_DAO_HEART, COMPANION_BY_ID, COMPANIONS } from '../data/companions';
import { MAX_FRIEND_BONUSES } from '../data/friendship';
import { ITEM_LIST, ITEMS } from '../data/items';
import { REGION_MAP_BY_ID } from '../data/map';
import { DAY_REAL_SEC } from '../data/time';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { giftPoints, giftTaste, vowCost } from '../engine/systems/companions';
import { tradeOffer } from '../engine/systems/friendship';

// Those they know, pressed as the client presses them. Wei Lan is a woman: a man may take the vow with her, a woman may be a
// friend and sworn sister.

const home = () => (JSON.parse(steam.speak('self', 'people')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'people', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
/** What a press may move, to show that one that is not allowed moved nothing. */
const held = () => {
  const s = state();
  return JSON.stringify([s.companions, s.circle, s.natures, s.bank, s.spiritStones, s.player.daoHeart, Object.values(s.rivals).map((r) => r.relation)]);
};

const HIM = 'fengXiao';
const HER = 'huaLian';
const RIVAL = COMPANIONS.find((c) => c.kind === 'rival' && c.gender === 'male')!.id;
const LOVED = COMPANION_BY_ID[HIM].loves[0];
const HATED = ITEM_LIST.find((x) => !x.baseId && giftTaste(COMPANION_BY_ID[HIM], x.id) === 'disliked')!.id;

function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 3;
  s.player.stage = 3;
  s.stats.cycles = 3;
  s.bank = {};
  s.companions.met = [HIM, HER];
  change(s);
  reopen(s);
}
function reopen(s: GameState) {
  s.lastUpdate = Date.now();
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
/** The same cultivator tomorrow, without the engine playing the day out. */
function tomorrow(change: (s: GameState) => void = () => {}) {
  vi.setSystemTime(Date.now() + 86_400_000);
  const s = state();
  change(s);
  reopen(s);
}
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
const offers = (page: Page | null, start: string) => page!.buttons.some((b) => b.id.startsWith(start));

const ACTS = /^(answer|decline|time|give|swap|call|comfort|swear|hour|far|first|marry|dual|setOut|break):/;
/** Every page that can be shown without doing anything, walked to the end. */
function walk(first: Page): Page[] {
  const pages: Page[] = [first];
  const seen = new Set<string>();
  const queue = [...first.buttons];
  while (queue.length) {
    const b = queue.shift()!;
    if (seen.has(b.id) || !b.can || ACTS.test(b.id)) continue;
    seen.add(b.id);
    const page = answer(b.id).page!;
    pages.push(page);
    queue.push(...page.buttons);
  }
  return pages;
}
const check = (pages: Page[]) => {
  for (const p of pages) {
    expect(p.title).not.toBe('');
    expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
    expect(new Set(ids(p)).size, p.title).toBe(p.buttons.length);
    expect(words(p)).not.toMatch(/undefined|NaN|Infinity|\[object|—|\{|\p{Extended_Pictographic}/u);
    expect(p.notes.length, p.title).toBeLessThanOrEqual(9);
  }
};

describe('those who walk with them in the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('opens with the website’s own page, and does nothing before it', () => {
    open((s) => {
      s.player.realm = 1;
      s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'companions');
    });
    const page = home();
    expect(page.buttons).toEqual([]);
    expect(page.notes).toHaveLength(1);
    expect(page.notes[0]).toContain(UNLOCK_BY_KEY.companions.requirement);
    const before = held();
    for (const id of [`time:${HIM}`, `far:${HIM}:on`, `one:${HIM}`]) expect(answer(id).page!.buttons).toEqual([]);
    expect(held()).toBe(before);
  });

  it('shows who they know in two lists, the closest first, and only hints of those they have not met', () => {
    open((s) => {
      s.companions.affinity = { [HIM]: 42, [HER]: 61, [RIVAL]: 12 };
    });
    const page = home();
    expect(page.notes.join(' ')).toContain('Feng Xiao, 42 of 80');
    const kin = answer(press(page, 'list:kin').id).page!;
    expect(ids(kin)[0]).toBe(`one:${HIM}`);
    expect(ids(kin)[1]).toBe(`one:${RIVAL}`);
    expect(ids(kin)).not.toContain(`one:${HER}`);
    expect(ids(answer(press(page, 'list:friends').id).page!)[0]).toBe(`one:${HER}`);
    const strangers = COMPANIONS.filter((c) => c.kind === 'wanderer' && c.gender === 'male' && c.id !== HIM);
    const hidden = answer(press(page, 'unmet').id).page!;
    expect(words(hidden)).toContain(strangers[0].meetHint);
    for (const c of strangers) {
      expect(words(hidden)).not.toContain(c.name);
      expect(answer(`one:${c.id}`).page!.title).toBe(page.title);
    }
  });

  it('lets a rival who is still cold take a gift, and nothing more, as beside them in the world', () => {
    const PRIZED = COMPANION_BY_ID[RIVAL].loves[0];
    open((s) => (s.bank = { [PRIZED]: 2 }));
    const page = answer(`one:${RIVAL}`).page!;
    expect(page.notes.join(' ')).toContain('Your rivalry must warm to Friendly');
    expect(page.buttons.map((b) => b.id.split(':')[0])).toEqual(['gifts', 'about', 'list']);
    const was = state().rivals[RIVAL].relation;
    answer(`time:${RIVAL}`);
    expect(state().rivals[RIVAL].relation).toBe(was);
    const give = press(answer(`gift:${RIVAL}:0:${PRIZED}`).page, 'give:').id;
    answer(give);
    const mended = state().rivals[RIVAL].relation;
    expect(mended).toBeGreaterThan(was);
    answer(give);
    expect(state().rivals[RIVAL].relation).toBe(mended);
    expect(state().bank[PRIZED]).toBe(1);
  });

  it('spends time and gives one gift a day, for what the website gives, and never a second', () => {
    open((s) => {
      s.companions.affinity = { [HIM]: 30 };
      s.bank = { [LOVED]: 5 };
    });
    const timed = answer(press(answer(`one:${HIM}`).page, 'time:').id);
    const warmer = state().companions.affinity[HIM];
    expect(warmer).toBeGreaterThan(30);
    expect(timed.toast).toContain('affinity with Feng Xiao');
    expect(press(timed.page, 'time:').can).toBe(false);
    answer(`time:${HIM}`);
    expect(state().companions.affinity[HIM]).toBe(warmer);

    const gifts = answer(press(timed.page, 'gifts:').id).page!;
    expect(gifts.notes.join(' ')).toContain(ITEMS[LOVED].name);
    const gift = answer(press(gifts, `gift:${HIM}`).id).page!;
    expect(gift.sub).toBe('Loved');
    expect(gift.buttons.map((b) => b.label).slice(0, 3)).toEqual(['Give one', 'Give 3', 'Give 5']);
    const given = answer(press(gift, `give:${HIM}:3:`).id);
    expect(state().bank[LOVED]).toBe(2);
    const after = state().companions.affinity[HIM];
    expect(after).toBeCloseTo(warmer + Math.round(giftPoints(COMPANION_BY_ID[HIM], LOVED) * (1 + Math.log2(3))), 6);
    expect(press(given.page, 'gifts:').can).toBe(false);
    answer(`give:${HIM}:1:${LOVED}`);
    expect(state().bank[LOVED]).toBe(2);
    expect(state().companions.affinity[HIM]).toBe(after);
    const kept = upgradeRaw(JSON.parse(steam.row('')), 'cloud');
    expect(kept.companions.affinity[HIM]).toBe(after);
    tomorrow();
    expect(press(answer(`one:${HIM}`).page, 'gifts:').can).toBe(true);
  });

  it('keeps their tastes a mystery until they are Acquainted, and warns of what they dislike after', () => {
    open((s) => (s.bank = { [HATED]: 1, [LOVED]: 1 }));
    const before = answer(`gifts:${HIM}`).page!;
    expect(before.notes.join(' ')).toContain('a mystery');
    expect(before.buttons.every((b) => b.under === '')).toBe(true);
    expect(answer(`gift:${HIM}:0:${HATED}`).page!.sub).toBe('');
    open((s) => {
      s.bank = { [HATED]: 1, [LOVED]: 1 };
      s.companions.affinity = { [HIM]: 25 };
    });
    expect(answer(`gifts:${HIM}`).page!.buttons.map((b) => b.under).slice(0, 2)).toEqual(['loved', 'disliked']);
  });

  it('gives every shelf of a full ring, each thing once in reach', () => {
    open((s) => {
      s.companions.affinity = { [HIM]: 25 };
      s.bank = Object.fromEntries(ITEM_LIST.filter((x) => !x.baseId).map((x) => [x.id, 2]));
    });
    const pages = walk(answer(`gifts:${HIM}`).page!);
    check(pages);
    const shown = new Set(pages.flatMap((p) => p.buttons).filter((b) => b.id.startsWith('gift:')).map((b) => b.id.split(':').slice(3).join(':')));
    expect(Object.keys(state().bank).filter((id) => !shown.has(id))).toEqual([]);
  }, 300_000);

  it('trades with a friend once a week, on the terms it named', () => {
    open((s) => {
      s.companions.affinity = { [HIM]: 45 };
      s.bank = { [LOVED]: 3 };
    });
    const offer = tradeOffer(state(), HIM)!;
    const page = answer(press(answer(`one:${HIM}`).page, 'trade:').id).page!;
    expect(page.text.join(' ')).toContain(ITEMS[offer.gives.itemId].name);
    const swap = press(page, 'swap:').id;
    // Terms that were never offered.
    answer(`swap:${HIM}:${offer.wants}:manual_nine_suns_x`);
    expect(state().bank).toEqual({ [LOVED]: 3 });
    answer(swap);
    expect(state().bank).toEqual({ [LOVED]: 2, [offer.gives.itemId]: offer.gives.qty });
    answer(swap);
    answer(answer(`trade:${HIM}`).page!.buttons[0].id);
    expect(state().bank[LOVED]).toBe(2);
    expect(press(answer(`trade:${HIM}`).page, 'swap:').can).toBe(false);
  });

  it('answers what is asked once, and tells them no for what the website takes', () => {
    const ask = (s: GameState) => {
      s.companions.affinity = { [HER]: 70 };
      s.companions.ask = { id: HER, kind: 'gift', itemId: LOVED, qty: 2, monsterId: null, regionId: null, since: 0, untilDay: Math.floor(s.time.worldSec / DAY_REAL_SEC) + 3, text: 'Hua Lian asks for two of them.' };
    };
    open(ask);
    const shut = answer(press(home(), 'ask').id).page!;
    expect(press(shut, 'answer:').can).toBe(false);
    expect(shut.notes.join(' ')).toContain(`You need 2 ${ITEMS[LOVED].name}`);
    const before = held();
    answer(press(shut, 'answer:').id);
    answer('answer:huaLian:1');
    answer('decline:fengXiao:3');
    expect(held()).toBe(before);
    open((s) => {
      ask(s);
      s.bank = { [LOVED]: 5 };
    });
    const yes = press(answer('ask').page, 'answer:').id;
    expect(answer(yes).toast).not.toBe('');
    answer(yes);
    expect(state().bank[LOVED]).toBe(3);
    expect(state().companions.affinity[HER]).toBe(70 + ASK_AFFINITY);
    open(ask);
    const no = press(answer('ask').page, 'decline:').id;
    answer(no);
    answer(no);
    expect(state().companions.ask).toBeNull();
    expect(state().companions.affinity[HER]).toBe(70 - ASK_LAPSE_AFFINITY);
  });

  it('swears the Dao vow only after asking, for its price, and breaks it only after asking', () => {
    open((s) => {
      s.companions.affinity = { [HIM]: 85, [HER]: 85 };
      s.spiritStones = 1;
    });
    expect(offers(answer(`one:${HER}`).page, 'vow:')).toBe(false);
    const poor = answer(press(answer(`one:${HIM}`).page, 'vow:').id).page!;
    expect(poor.notes.join('\n')).toMatch(/Not met: .*spirit stones for the ceremony/);
    expect(press(poor, 'propose:').can).toBe(false);
    const before = held();
    for (const id of [`marry:${HIM}`, `marry:${HER}`, `propose:${HIM}`, `break:${HIM}`, `part:${HIM}`, `dual:${HIM}:off`]) answer(id);
    expect(held()).toBe(before);

    const rich = state();
    rich.spiritStones = vowCost(rich) + 7;
    rich.player.daoHeart = 50;
    reopen(rich);
    const sure = answer(press(answer(`vow:${HIM}`).page, 'propose:').id).page!;
    expect(state().companions.partner).toBeNull();
    const sworn = answer(press(sure, 'marry:').id);
    expect(sworn.toast).toContain('swear the Dao vow');
    expect(state().companions.partner).toBe(HIM);
    expect(state().spiritStones).toBe(7);
    answer(`marry:${HIM}`);
    expect(state().stats.daoVows).toBe(1);
    expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud').companions.partner).toBe(HIM);

    // Their bond, together and alone.
    const bond = answer(press(sworn.page, 'bond:').id).page!;
    answer(press(bond, 'dual:').id);
    expect(state().companions.dualCultivation).toBe(false);
    answer(press(bond, 'dual:').id);
    expect(state().companions.dualCultivation).toBe(false);
    check(walk(home()));

    const part = answer(press(answer(`about:${HIM}`).page, 'part:').id).page!;
    expect(part.notes.join(' ')).toContain(`${BREAKUP_DAO_HEART} Dao Heart`);
    expect(state().companions.partner).toBe(HIM);
    const heart = state().player.daoHeart;
    const broken = press(part, 'break:').id;
    answer(broken);
    answer(broken);
    expect(state().companions).toMatchObject({ partner: null, exes: [HIM] });
    expect(state().player.daoHeart).toBe(heart - BREAKUP_DAO_HEART);
    const ex = answer(`one:${HIM}`).page!;
    expect(ex.notes.join(' ')).toContain('will not forgive a broken vow');
    expect(ex.buttons.map((b) => b.id.split(':')[0])).toEqual(['about', 'list']);
  });

  it('goes out with a Dao companion to a land they know, once until home and rested', () => {
    open((s) => {
      s.companions.affinity = { [HIM]: 90 };
      s.companions.partner = HIM;
      s.map.visited = ['azureFoothills', 'blackwindMarsh'];
    });
    const page = answer(press(answer(`one:${HIM}`).page, 'outing:').id).page!;
    expect(page.buttons.filter((b) => b.id.startsWith('setOut:'))).toHaveLength(2);
    const far = Object.values(REGION_MAP_BY_ID).find((r) => r.realmReq > 6)!.id;
    for (const id of [`setOut:${HIM}:${far}`, `setOut:${HIM}:toString`, `setOut:${HER}:blackwindMarsh`]) answer(id);
    expect(state().companions.outing).toBeNull();
    answer(press(page, `setOut:${HIM}:blackwindMarsh`).id);
    const out = state().companions.outing;
    expect(out?.regionId).toBe('blackwindMarsh');
    answer(`setOut:${HIM}:azureFoothills`);
    expect(state().companions.outing).toEqual(out);
    expect(answer(`outing:${HIM}:0`).page!.text.join(' ')).toContain('home in');
  });

  it('calls in one favour a press, and sends comfort and swears kin once', () => {
    open((s) => {
      s.companions.affinity = { [HER]: 100 };
      s.natures.owed = { [HER]: 7 };
      s.circle.comfort = { id: HER, untilDay: Math.floor(s.time.worldSec / DAY_REAL_SEC) + 5 };
    });
    expect(home().buttons[0].label).toBe('Hua Lian is in mourning');
    const page = answer(`one:${HER}`).page!;
    const comfort = press(page, 'comfort:').id;
    answer(comfort);
    expect(state().circle.comfort).toBeNull();
    expect(answer(comfort).toast).toBe('');

    const favours = answer(press(page, 'favours:').id).page!;
    expect(favours.sub).toContain('2 of 3');
    const gift = press(favours, `call:${HER}:gift`).id;
    const had = state().spiritStones;
    answer(gift);
    const got = state().spiritStones;
    expect(got).toBeGreaterThan(had);
    answer(gift);
    answer(`call:${HER}:toString:1`);
    expect(state().spiritStones).toBe(got);
    expect(state().natures.owed[HER]).toBe(4);

    const kin = answer(press(answer(`one:${HER}`).page, 'kin:').id).page!;
    expect(kin.title).toContain('sworn sisters');
    expect(state().circle.sworn).toEqual([]);
    const swear = press(kin, 'swear:').id;
    answer(swear);
    answer(swear);
    answer(`swear:${HIM}`);
    expect(state().circle.sworn).toEqual([HER]);
    expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud').circle.sworn).toEqual([HER]);
    const stones = state().spiritStones;
    const hour = answer(press(answer(`idle:${HER}`).page, 'hour:').id);
    expect(hour.toast).toContain('Hua Lian');
    expect(state().spiritStones).toBe(stones);
  });

  it('switches distance and whose bonus counts one way at a time, and only where the website offers it', () => {
    const women = COMPANIONS.filter((c) => c.gender === 'female' && c.kind === 'wanderer').slice(0, MAX_FRIEND_BONUSES + 1).map((c) => c.id);
    open((s) => {
      s.companions.met = [HIM, ...women];
      s.companions.affinity = Object.fromEntries(women.map((id) => [id, 65]));
    });
    answer(`far:${HIM}:on`);
    answer(`first:${HIM}:on`);
    expect(state().companions.distant ?? []).toEqual([]);
    expect(state().companions.bonusPick).toEqual([]);
    const about = answer(`about:${women[3]}`).page!;
    const far = press(about, 'far:').id;
    const first = press(about, 'first:').id;
    for (const id of [far, far, first, first]) answer(id);
    expect(state().companions.distant).toEqual([women[3]]);
    expect(state().companions.bonusPick).toEqual([women[3]]);
    expect(answer(`about:${women[3]}`).page!.notes.join(' ')).toContain('Lends you');
    answer(press(answer(`about:${women[3]}`).page, 'far:').id);
    expect(state().companions.distant).toEqual([]);
  });

  it('takes no made-up press', () => {
    open((s) => {
      s.companions.affinity = { [HIM]: 50 };
      s.bank = { [LOVED]: 3 };
    });
    const before = held();
    for (const id of ['', 'nonsense', 'one:', 'one:toString', 'one:constructor', 'time:nobody', `time:${RIVAL}`, 'list:toString:0', 'list:kin:NaN', `gifts:${HIM}:-1`, `give:${HIM}:0:${LOVED}`, `give:${HIM}:NaN:${LOVED}`, `give:${HIM}:21:${LOVED}`, `give:${HIM}:4:${LOVED}`, `give:${HIM}:1:toString`, `give:${HIM}:1:`, `gift:${HIM}:0:__proto__`, `call:${HIM}:gift:0`, `swear:${HIM}`, `comfort:${HIM}`, `hour:${HIM}:clouds`, `perks:${HIM}:0`, 'answer:x:1', 'decline::']) {
      expect(answer(id).page, id).not.toBeNull();
    }
    expect(held()).toBe(before);
  });

  it('has pages that fit the screen and say everything in letters, with few friends or with everyone', () => {
    open();
    const few = walk(home());
    check(few);
    expect(few.length).toBeGreaterThan(20);
    open((s) => {
      s.player.realm = 8;
      s.spiritStones = 1e12;
      s.companions.met = COMPANIONS.filter((c) => c.kind === 'wanderer').map((c) => c.id);
      s.companions.affinity = Object.fromEntries(COMPANIONS.map((c, i) => [c.id, i % 3 ? 100 : 63.5]));
      for (const r of Object.values(s.rivals)) r.relation = 72.4;
      s.natures.owed = Object.fromEntries(COMPANIONS.map((c) => [c.id, 6]));
      s.circle.loan = { id: HER, stones: 500, day: 0, mindedDay: 0 };
      s.circle.comfort = { id: HER, untilDay: 1e6 };
      s.circle.news[HER] = [{ day: 1, text: 'Hua Lian has news.' }];
      s.cast.deeds[HER] = [{ day: 1, text: 'Hua Lian did something.', feat: true }];
      s.bank = { [LOVED]: 3, [HATED]: 1 };
      s.map.visited = Object.keys(REGION_MAP_BY_ID);
    });
    const all = walk(home());
    check(all);
    // Each of them has a page of their own, and one about them.
    expect(all.length).toBeGreaterThan(COMPANIONS.length * 3);
    open((s) => {
      s.player.realm = 8;
      s.companions.partner = RIVAL;
      s.companions.bond = 2500;
      s.companions.affinity = { [RIVAL]: 100 };
      s.map.visited = Object.keys(REGION_MAP_BY_ID);
    });
    const sworn = walk(home());
    check(sworn);
    expect(sworn.some((p) => p.title === 'Bond perks')).toBe(true);
  }, 300_000);
});
