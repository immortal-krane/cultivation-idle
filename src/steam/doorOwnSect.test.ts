import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { bandCoreTier, eliteCandidates, NEWCOMER_DAYS } from '../engine/systems/ownSect';
import { coreId } from '../data/beastCores';
import { DISBAND_WAIT_DAYS, FOUND_COST, HALLS, hallUpgradeInputs, sectBand, SPECIALTY_BY_ID } from '../data/ownSect';
import { REGION_MAP_BY_ID } from '../data/map';
import { MORTAL_SECTS } from '../data/sects';
import { DAY_REAL_SEC } from '../data/time';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { VEINS } from '../data/veins';
import { Game } from '../engine/game';
import { upgradeRaw } from '../engine/save';
import type { CarryState, DiscipleState, GameState, InheritedSect, SectRelation } from '../engine/state';
import { nurtureItems } from '../engine/systems/nurture';
import { ownShelves } from '../engine/systems/ownSect';

// The sect they founded, opened from the menu and pressed as the client presses it.

const open = () => (JSON.parse(steam.speak('self', 'ownSect')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'ownSect', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const kept = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud');
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
const DAY = 100;

function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const NAMES = ['Li Yun', 'Wang Xue', 'Chen Lan', 'Ma Shan', 'Zhou Hai', 'Song Ming'];
const disciple = (uid: number, more: Partial<DiscipleState> = {}): DiscipleState => ({
  uid, name: NAMES[(uid - 1) % NAMES.length], gender: uid % 2 ? 'female' : 'male', grade: 'human', realm: 2, progress: 0.3, loyalty: 60, duty: 'gathering', joinedAt: 0, trait: 'brave',
  story: [{ day: DAY - 3, text: 'Came up the mountain and asked to be taken in.', say: 'I am still learning where everything is kept, Sect Master.' }], away: null, bond: null, ...more,
});
const stands = (more: Partial<SectRelation>): SectRelation => ({ regard: 0, pact: null, giftDay: -1, strikeDay: -1, wins: 0, ...more });

function born(change: (s: GameState) => void) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 5;
  s.player.stage = 1;
  s.action = null;
  s.story.aside = true;
  s.spiritStones = 1e9;
  s.time.worldSec = DAY * DAY_REAL_SEC + 5;
  s.veins.lastDay = DAY;
  s.veins.lastReclaimDay = DAY;
  change(s);
  reopen(s);
}
/** The master of a sect six days from its next raid, with three disciples at home. */
const lead = (change: (s: GameState) => void = () => {}) => born((s) => {
  Object.assign(s.ownSect, {
    founded: true, name: 'Quiet Peak', alignment: 'neutral', specialty: 'sword', foundedAt: s.lastUpdate, incomeDay: DAY, reputation: 700, halls: { discipleHall: 4, treasureVault: 1 },
    disciples: [disciple(1), disciple(2), disciple(3, { duty: 'guarding' })], nextDiscipleUid: 4, outer: [1, 0, 0], log: [{ at: 1, text: 'Quiet Peak is founded. The mountain has a name.' }],
  });
  for (const h of HALLS) for (const i of hallUpgradeInputs(h, 3)) s.bank[i.itemId] = 500;
  change(s);
});
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
const touched = (s: GameState) => ({
  sect: s.ownSect, veins: s.veins, bank: s.bank, stones: s.spiritStones, lineage: s.lineage, karma: s.player.karma, daos: s.daos, natures: s.natures, stats: s.stats, mask: s.renown.mask, line: s.legacy.carry, rng: s.rng,
});
/** What the website's button leaves behind, pressed on a copy of the same cultivator. */
function website(act: (g: Game) => void) {
  const g = Game.fromState(state(), 'twin', Date.now());
  act(g);
  return touched(JSON.parse(JSON.stringify(g.state)) as GameState);
}
/** The press does what the website's button does, and pressed again gives nothing more. */
function same(button: string, act: (g: Game) => void) {
  const want = website(act);
  expect(want, button).not.toEqual(touched(state()));
  const told = answer(button);
  expect(touched(state()), button).toEqual(want);
  answer(button);
  expect(touched(state()), `${button}, again`).toEqual(want);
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

describe('founding one', () => {
  it('says what it asks while the page is shut, and offers nothing', () => {
    born((s) => {
      s.player.realm = 1;
      s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'ownSect');
    });
    expect(open().notes[0]).toContain(UNLOCK_BY_KEY.ownSect.requirement);
    expect(open().buttons).toEqual([]);
    ['raised:sword:neutral', 'inherited', 'folk', 'unmask'].forEach(nothing);
  });

  it('founds one under the name of its specialty, after asking', () => {
    born(() => {});
    const spec = nothing(press(open(), 'spec:pill').id).page!;
    const ask = nothing(press(spec, 'found:pill:righteous').id).page!;
    expect(words(ask)).toContain(SPECIALTY_BY_ID.pill.name);
    expect(words(ask)).toContain('50,000 spirit stones');
    const before = state().spiritStones;
    const page = same(press(ask, 'raised:').id, (g) => g.foundOwnSect(SPECIALTY_BY_ID.pill.name, 'righteous', 'pill')).page!;
    expect(before - state().spiritStones).toBe(FOUND_COST);
    expect(page.title).toBe(SPECIALTY_BY_ID.pill.name);
    expect(kept().ownSect).toMatchObject({ founded: true, alignment: 'righteous', specialty: 'pill' });
  });

  it('will not found one without the stones, in another sect, or with a made-up nature', () => {
    born((s) => void (s.spiritStones = FOUND_COST - 1));
    expect(press(nothing('found:sword:neutral').page, 'raised:').can).toBe(false);
    nothing('raised:sword:neutral');
    born((s) => void (s.sect.id = 'azureCloud'));
    expect(words(open())).toContain('Leave your current sect first');
    nothing('raised:sword:neutral');
    born(() => {});
    ['raised:sword:kind', 'raised:toString:neutral', 'raised:sword', 'inherited', 'inherit'].forEach(nothing);
  });

  it('takes up the sect a past life died leading, once', () => {
    const sectLine: InheritedSect = { name: 'Old Pine', alignment: 'neutral', specialty: 'body', halls: { discipleHall: 3 }, grounds: 1, conquered: 0, outer: [1, 0, 0], submitted: [], reputation: 300, relations: {}, taken: false };
    born((s) => {
      s.legacy.perks.nameOnGate = 1;
      s.legacy.carry = { life: {}, picks: {}, active: { imp: { sectLine } } } as CarryState;
    });
    const page = nothing(press(open(), 'inherit').id).page!;
    same(press(page, 'inherited').id, (g) => g.inheritOwnSect());
    expect(state().ownSect.name).toBe('Old Pine');
  });

  it('is shut behind a mask, and opens when it is taken off', () => {
    lead((s) => void (s.renown.mask = { name: 'Grey Fox', on: true, exposed: false, relations: null } as unknown as GameState['renown']['mask']));
    expect(words(open())).toContain('Grey Fox');
    expect(ids(open())).toEqual(['unmask']);
    ['raise:treasureVault:1', 'set:1:guarding', 'gift:azureCloud', `disbanded:${state().ownSect.foundedAt}`].forEach(nothing);
    same('unmask', (g) => g.wearMask(false));
    expect(open().title).toBe('Quiet Peak');
  });
});

describe('what waits for them', () => {
  it('collects what the sect earned, once, and can have it sent on', () => {
    lead((s) => void (s.ownSect.pending = { stones: 1234, items: { spirit_jade: 5 } }));
    const told = same(press(open(), 'collect').id, (g) => g.collectSectIncome());
    expect(told.toast).toContain('1,234 spirit stones');
    expect(ids(open())).not.toContain('collect');
    expect(kept().ownSect.pending).toEqual({ stones: 0, items: {} });
    const s = state();
    s.ownSect.pending.stones = 50;
    reopen(s);
    same(press(answer('stores').page, 'auto:on').id, (g) => g.setSectAutoCollect(true));
    same(press(answer('stores').page, 'auto:off').id, (g) => g.setSectAutoCollect(false));
  });

  it('answers what a disciple asks, and an answer they cannot give changes nothing', () => {
    lead((s) => {
      s.ownSect.request = { kind: 'cores', uid: 1, other: null, itemId: 'beast_core_2', qty: 3, topic: 0, expiresDay: DAY + 4 };
      s.bank.beast_core_2 = 0;
    });
    const page = answer(press(open(), 'ask').id).page!;
    expect(page.buttons[0].can).toBe(false);
    nothing(page.buttons[0].id);
    nothing(`reply:cores.1.${DAY + 9}:1`);
    nothing(`reply:cores.1.${DAY + 4}:7`);
    const told = same(page.buttons[1].id, (g) => g.answerSectRequest(1));
    expect(told.toast).toContain('Li Yun');
    expect(state().ownSect.request).toBeNull();
  });

  it('gives the founder’s first order', () => {
    lead((s) => s.ownSect.disciples.forEach((d) => (d.duty = 'cultivating')));
    const step = press(open(), 'order:');
    nothing('order:1:guarding');
    const [, uid, duty] = step.id.split(':');
    same(step.id, (g) => g.setDiscipleDuty(Number(uid), duty as 'gathering'));
  });

  it('tells of a raid on the road, and what the last one took', () => {
    lead((s) => {
      s.ownSect.raid = { from: 'Azure Cloud Sword Sect', leader: null, attack: 420, party: 6, realm: 5, dueAt: s.time.worldSec + 200, endsAt: null, cut: [] };
      s.ownSect.lastRaid = { at: 1, won: false, text: 'The gate is broken. 40 spirit stones are carried off.' };
    });
    expect(open().text[0]).toContain('6 raiders from the Azure Cloud Sword Sect are on the road');
    expect(open().text[0]).toContain('420');
    expect(words(answer('gate').page!)).toContain('The gate is broken');
  });

  it('disbands only after saying what is lost', () => {
    lead((s) => void (s.veins.held.coldPine = 'you'));
    const page = nothing(press(answer('more').page, 'disband').id).page!;
    expect(words(page)).toContain('every disciple');
    expect(words(page)).toContain('1 spirit vein');
    nothing('disbanded:1');
    same(press(page, 'disbanded:').id, (g) => g.disbandSect());
    expect(words(open())).toContain(`${DISBAND_WAIT_DAYS} more days`);
    nothing('raised:sword:neutral');
    expect(kept().ownSect.founded).toBe(false);
  });
});

describe('halls, grounds and shelves', () => {
  it('raises a hall a level at a press, and never from an old page', () => {
    lead();
    const page = answer(press(answer('halls').page, 'hall:treasureVault').id).page!;
    same(press(page, 'raise:treasureVault:1').id, (g) => g.upgradeSectHall('treasureVault'));
    expect(kept().ownSect.halls.treasureVault).toBe(2);
    same('raise:forgeHall:0', (g) => g.upgradeSectHall('forgeHall'));
    const s = state();
    s.spiritStones = 5;
    reopen(s);
    expect(press(answer('hall:treasureVault').page, 'raise:').can).toBe(false);
    nothing('raise:treasureVault:2');
  });

  it('expands the grounds once a press', () => {
    lead();
    same(press(answer('grounds').page, 'expand:0').id, (g) => g.expandSectGrounds());
    expect(words(answer('halls').page!)).toContain('level 6');
  });

  it('chooses what the herders bring, and nothing above the garden’s own', () => {
    lead((s) => void (s.ownSect.halls.beastGarden = 1));
    const top = bandCoreTier(sectBand(2));
    expect(ids(answer('herd').page!)).toContain(`herded:${top}`);
    same(`herded:${top - 1}`, (g) => g.setHerdCore(top - 1));
    expect(answer('herd').page!.notes[0]).not.toContain(coreId(top));
    nothing(`herded:${top + 1}`);
    same(`herded:${top}`, (g) => g.setHerdCore(null));
  });

  it('sells what its halls stock, and nothing from a level they have not', () => {
    lead();
    const kinds = answer('shelves').page!;
    const seen = (kinds.buttons[0].id.startsWith('goods:') ? kinds : answer(kinds.buttons[0].id).page!).buttons.filter((b) => b.id.startsWith('goods:'));
    expect(seen.length).toBeGreaterThan(0);
    const page = answer(seen[0].id).page!;
    const one = press(page, 'buy:').id;
    const item = one.split(':').slice(4).join(':');
    const want = website((g) => g.buyFromOwnShelf(item, 1));
    answer(one);
    expect(touched(state())).toEqual(want);
    expect(state().bank[item]).toBeGreaterThan(0);
    nothing(one.replace(':1:', ':2:'));
    nothing('buy:All:0:1:toString');
    nothing('buy:Nonsense:0:1:qi_pill');
    const s = state();
    s.ownSect.halls.treasureVault = 0;
    s.ownSect.halls.scripturePavilion = 0;
    reopen(s);
    nothing(one);
  });
});

describe('disciples', () => {
  it('sets a duty, and holds one back', () => {
    lead();
    const page = answer(press(answer('list:all:joined:0').page, 'one:2').id).page!;
    expect(ids(page)).toContain('list:all:joined:0');
    same(press(answer(press(page, 'duty:').id).page, 'set:2:alchemy').id, (g) => g.setDiscipleDuty(2, 'alchemy'));
    nothing('set:2:sleeping');
    same('hold:2:on', (g) => g.holdBack('s:2', true));
    same('hold:2:off', (g) => g.holdBack('s:2', false));
    expect(kept().ownSect.disciples[1].duty).toBe('alchemy');
  });

  it('gives one gift a day, and nothing that is locked in the ring', () => {
    const item = 'foundation_establishment_pill';
    lead((s) => void (s.bank[item] = 3));
    expect(nurtureItems(state())).toContain(item);
    same(press(answer(press(answer('gifts:1:0').page, `offer:1:${item}`).id).page, 'hand:').id, (g) => g.giveToDisciple(1, item));
    expect(state().bank[item]).toBe(2);
    const s = state();
    s.locked = [...s.locked, item];
    reopen(s);
    nothing(`hand:2:${item}`);
  });

  it('sends a newcomer home or expels one, and says which it is', () => {
    lead((s) => {
      s.ownSect.disciples[0].joinedAt = s.lastUpdate - 1000;
      s.ownSect.disciples[1].joinedAt = s.lastUpdate - NEWCOMER_DAYS * DAY_REAL_SEC * 1000 - 1;
    });
    const home = nothing(press(answer('one:1').page, 'expel:').id).page!;
    expect(home.title).toContain('home');
    nothing('gone:1:old');
    nothing('gone:2:new');
    same(press(home, 'gone:').id, (g) => g.expelSectDisciple(1));
    expect(state().ownSect.disciples[0].loyalty).toBe(60);
    const out = nothing('expel:2').page!;
    expect(words(out)).toContain('everyone’s loyalty falls');
    same(press(out, 'gone:').id, (g) => g.expelSectDisciple(2));
    expect(state().ownSect.disciples[0].loyalty).toBe(56);
  });

  it('takes a loyal one as their own, after asking', () => {
    lead((s) => void (s.ownSect.disciples[0].loyalty = 90));
    nothing('owned:2');
    const page = nothing(press(answer('one:1').page, 'own:').id).page!;
    same(press(page, 'owned:').id, (g) => g.promoteSectDisciple(1));
    expect(kept().lineage.disciples.map((d) => d.name)).toContain('Li Yun');
  });

  it('feasts them once, and fights the tournament once', () => {
    lead((s) => s.ownSect.disciples.push(disciple(4), disciple(5)));
    same(press(answer('folk').page, 'feast').id, (g) => g.holdBanquet());
    const page = nothing(press(answer('folk').page, 'tourney').id).page!;
    const told = same(press(page, 'ring').id, (g) => g.holdSectTournament());
    expect(told.page!.title).toMatch(/^Champion: /);
    expect(told.page!.text.at(-1)).toMatch(/^Final: .+ beat .+\.$/);
  });

  it('opens and closes the gate, and asks for better roots', () => {
    lead();
    same(press(answer('gate').page, 'newcomers:off').id, (g) => g.setSectGate(false));
    same('newcomers:on', (g) => g.setSectGate(true));
    same(press(answer('roots').page, 'root:earth').id, (g) => g.setGateRoot('earth'));
    nothing('root:golden');
    same('root:any', (g) => g.setGateRoot(null));
  });
});

describe('errands', () => {
  const been = (s: GameState) => void (s.map.visited = ['azureFoothills', 'blackwindMarsh', 'emberWastes']);
  it('sends one where they have been, says what it leaves at the gate, and goes again', () => {
    lead(been);
    const kinds = answer('errands:3').page!;
    const places = answer(press(kinds, 'places:3:').id).page!;
    const trip = answer(press(places, 'trip:3:').id).page!;
    expect(words(trip)).toContain('off the gate');
    const go = press(trip, 'go:3:');
    expect(go.can).toBe(true);
    const [, , kind, region] = go.id.split(':');
    same(go.id, (g) => g.sendOnErrand(3, kind as 'hunt', region));
    expect(state().ownSect.disciples[2].away).toMatchObject({ kind, regionId: region });
    same(press(answer('errands:3').page, 'repeat:3:on').id, (g) => g.setErrandRepeat(3, true));
    expect(kept().ownSect.disciples[2].errand).toMatchObject({ repeat: true });
    nothing('go:1:hunt:nowhere');
    nothing('go:1:leave:' + region);
  });

  it('sends several, as many as the sect can spare', () => {
    lead((s) => {
      been(s);
      s.natures.held = ['s:2'];
    });
    const first = answer(press(answer('folk').page, 'several:').id).page!;
    expect(answer('everyone').page!.sub).toBe('2 chosen');
    const two = answer(press(answer(press(first, 'several:0:1').id).page, 'several:0:1.2').id).page!;
    const all = answer(press(two, 'several:0:1.2.3').id).page!;
    const trip = answer(press(answer(press(answer(press(all, 'errands:').id).page, 'places:').id).page, 'trip:').id).page!;
    expect(words(trip)).toContain('can spare 2 at once');
    expect(words(trip)).toContain('Sends 2 disciples');
    expect(words(trip)).toContain('1 of them could not go');
    const go = press(trip, 'go:').id;
    const [, , kind, region] = go.split(':');
    const told = same(go, (g) => g.sendSeveralOnErrand([1, 2, 3], kind as 'hunt', region));
    expect(told.toast).toContain('2 sent; Chen Lan could not go on it');
  });
});

describe('the old sects', () => {
  const [A, B] = MORTAL_SECTS.map((x) => x.id);
  it('sends a gift, makes an alliance and ends it after asking', () => {
    lead((s) => void (s.ownSect.relations[A] = stands({ regard: 58 })));
    nothing(`ally:${A}`);
    same(press(answer(`sect:${A}`).page, 'gift:').id, (g) => g.sendSectGift(A));
    same(press(answer(`sect:${A}`).page, 'ally:').id, (g) => g.proposeAlliance(A));
    expect(open().buttons.find((b) => b.id === 'sects')!.under).toContain('Allied with');
    nothing(`declared:${A}`);
    same(press(nothing(press(answer(`sect:${A}`).page, 'end:').id).page, 'ended:').id, (g) => g.endAlliance(A));
  });

  it('declares war after asking, strikes once in its days, and buys peace', () => {
    lead();
    nothing(`struck:${B}`);
    same(press(nothing(press(answer(`sect:${B}`).page, 'war:').id).page, 'declared:').id, (g) => g.declareWar(B));
    nothing(`declared:${A}`);
    const told = same(press(nothing(press(answer(`sect:${B}`).page, 'strike:').id).page, 'struck:').id, (g) => g.strikeAtSect(B));
    expect(told.page!.text[0]).toMatch(/^You(r)? strike/);
    same(press(nothing(press(answer(`sect:${B}`).page, 'peace:').id).page, 'paid:').id, (g) => g.makePeace(B));
    expect(kept().ownSect.relations[B].pact).toBeNull();
  });

  it.each(['tribute', 'disciples', 'vein', 'submit'] as const)('names one term of peace: %s', (term) => {
    lead((s) => void (s.ownSect.relations[A] = stands({ suing: true, regard: -20 })));
    expect(answer(`sect:${A}`).page!.buttons.filter((b) => b.id.startsWith('term:'))).toHaveLength(4);
    const page = nothing(press(answer(`sect:${A}`).page, `term:${A}:${term}`).id).page!;
    same(press(page, 'named:').id, (g) => g.takePeaceTerms(A, term));
    nothing(`named:${A}:tribute`);
  });

  it('promises the founder’s trial for a sect’s submission, now that there is a page for one', () => {
    lead((s) => void (s.ownSect.relations[A] = stands({ suing: true, regard: -20 })));
    const term = words(answer(`term:${A}:submit`).page!);
    lead((s) => void (s.ownSect.submitted = [A]));
    for (const said of [term, words(answer(`sect:${A}`).page!)]) {
      expect(said).toContain('founder’s trial, library and gear');
    }
  });

  it('calls one elite a month from a sect that submitted, and only the one shown', () => {
    lead((s) => void (s.ownSect.submitted = [A]));
    const who = eliteCandidates(state(), A)[1];
    nothing(`elite:${A}:1:Nobody`);
    nothing(`elite:${B}:0:${eliteCandidates(state(), B)[0].name}`);
    same(press(answer(press(answer(`sect:${A}`).page, 'elites:').id).page, `elite:${A}:1`).id, (g) => g.takeElite(A, 1));
    expect(state().ownSect.disciples.at(-1)!.name).toBe(who.name);
    nothing(`elite:${A}:0:${eliteCandidates(state(), A)[0].name}`);
  });
});

describe('veins and the lower realms', () => {
  it('assaults a vein after showing the odds and the cost, once a page', () => {
    lead((s) => void (s.ownSect.halls.guardianFormation = 5));
    const page = nothing(press(answer(press(answer('veins').page, 'vein:coldPine').id).page, 'assault:').id).page!;
    expect(words(page)).toContain('costs karma');
    const told = same(press(page, 'seize:').id, (g) => g.assaultVein('coldPine'));
    expect(told.page!.text).toHaveLength(1);
    nothing('seize:coldPine:0.99');
  });

  it('will not assault what the sect cannot field enough for, nor its own', () => {
    lead((s) => void (s.veins.held.coldPine = 'you'));
    expect(words(answer('vein:bloodPool').page!)).toContain('cannot field enough');
    expect(ids(answer('vein:bloodPool').page!)).toEqual(['veins']);
    const key = `${Math.round(state().player.karma)}.${state().ownSect.disciples.length}`;
    nothing(`seize:bloodPool:${key}`);
    nothing(`seize:coldPine:${key}`);
  });

  it('marches on the next lower realm once in its days', () => {
    lead((s) => void (s.ownSect.outer = [50, 5, 1]));
    expect(ids(answer('realms').page!)).toEqual(['home']);
    nothing('marched:0');
    lead((s) => {
      s.player.realm = 14;
      s.ownSect.outer = [50, 5, 1];
      s.ownSect.submitted = [MORTAL_SECTS[0].id];
    });
    const page = nothing(press(answer('realms').page, 'march').id).page!;
    const told = same(press(page, 'marched:').id, (g) => g.marchOnLowerRealm());
    expect(told.page!.text[0]).toContain('did not come home');
  });
});

describe('the shelves', () => {
  it('show everything the halls could stock, with the level it waits for, and give as many as they can pay for', () => {
    lead((s) => void (s.spiritStones = 1_000_003));
    const all = ownShelves(state()).filter((e) => (state().ownSect.halls[e.hall] ?? 0) + 1 < e.level);
    expect(all.length).toBeGreaterThan(8);
    const seen = new Map<string, string>();
    let page = nothing(press(answer('shelves').page, 'shelf:Later:').id).page!;
    for (let i = 0; i < 30; i++) {
      for (const b of page.buttons.filter((x) => x.id.startsWith('goods:'))) seen.set(b.id.split(':').slice(3).join(':'), b.label);
      const more = page.buttons.find((b) => b.label.startsWith('More'));
      if (!more) break;
      page = nothing(more.id).page!;
    }
    expect([...seen.keys()].sort()).toEqual([...new Set(all.map((e) => e.itemId))].sort());
    const one = all[0];
    expect(seen.get(one.itemId)).toContain(`level ${one.level}`);
    const goods = nothing(`goods:Later:0:${one.itemId}`).page!;
    expect(words(goods)).toContain(`stocks it from level ${one.level}`);
    expect(ids(goods).some((id) => id.startsWith('buy:'))).toBe(false);
    nothing(`buy:Later:0:1:${one.itemId}`);
    const now = ownShelves(state()).filter((e) => e.level <= (state().ownSect.halls[e.hall] ?? 0)).sort((a, b) => a.price - b.price)[0];
    const most = Math.floor(1_000_003 / now.price);
    const buy = press(nothing(`goods:All:0:${now.itemId}`).page, `buy:All:0:${most}:`);
    same(buy.id, (g) => g.buyFromOwnShelf(now.itemId, most));
  });
});

describe('every page', () => {
  const states: [string, (s: GameState) => void][] = [
    ['a young sect', (s) => void Object.assign(s.ownSect, { disciples: [], halls: { discipleHall: 1 }, reputation: 60, log: [] })],
    ['three disciples', () => {}],
    ['a great sect with everything going on', (s) => {
      s.player.realm = 14;
      s.map.visited = Object.keys(REGION_MAP_BY_ID);
      s.bank.foundation_establishment_pill = 9;
      Object.assign(s.ownSect, {
        name: '🏯 Quiet Peak', grounds: 5, reputation: 9000, halls: Object.fromEntries(HALLS.map((h, i) => [h.id, i === 3 ? 10 : 6])), nextDiscipleUid: 60, submitted: MORTAL_SECTS.slice(0, 2).map((x) => x.id), conquered: 40, outer: [120, 40, 9],
        pending: { stones: 9e14, items: Object.fromEntries(Object.keys(s.bank).slice(0, 12).map((k) => [k, 7])) }, log: Array.from({ length: 40 }, (_, i) => ({ at: i, text: `🍶 Something happened, ${i}.` })),
        relations: { [MORTAL_SECTS[1].id]: stands({ suing: true }), [MORTAL_SECTS[2].id]: stands({ pact: 'war', wins: 2 }), [MORTAL_SECTS[3].id]: stands({ pact: 'ally', regard: 80 }) },
        raid: { from: MORTAL_SECTS[2].name, leader: null, attack: 900, party: 8, realm: 14, dueAt: s.time.worldSec + 90, endsAt: null, cut: [] },
        request: { kind: 'quarrel', uid: 1, other: 2, itemId: null, qty: 0, topic: 1, expiresDay: DAY + 1 },
        disciples: Array.from({ length: 34 }, (_, i) => disciple(i + 1, {
          duty: (['gathering', 'guarding', 'alchemy', 'cultivating', 'tending', 'herding', 'smithing'] as const)[i % 7], loyalty: (i * 11) % 100, realm: i % 12, bond: i < 2 ? { uid: 2 - i, kind: 'sworn' } : null,
          away: i % 9 === 4 ? { kind: 'hunt', regionId: 'azureFoothills', untilDay: DAY + 2 } : i % 9 === 7 ? { kind: 'leave', regionId: null, untilDay: DAY + 1 } : null, errand: i % 3 ? null : { kind: 'hunt', regionId: 'azureFoothills', repeat: i % 2 === 0 },
        })),
      });
      s.veins.held.coldPine = 'you';
    }],
  ];
  it.each(states)('fits, and says nothing broken: %s', (name, change) => {
    lead(change);
    const acts = /^(raised|inherited|unmask|reply|order|collect|auto|disbanded|raise|expand|herded|buy|feast|ring|newcomers|root|set|hand|hold|owned|gone|repeat|go|gift|ally|ended|declared|struck|paid|named|elite|seize|marched|heirTry|heirHold|heirDown)(:|$)/;
    const before = touched(state());
    const seen = new Map<string, Page>([['home', open()]]);
    const queue = ids(open());
    // Which disciples are ticked to go makes pages without end: a few of them are enough.
    let ticks = 0;
    while (queue.length && seen.size < 420) {
      const id = queue.shift()!;
      if (seen.has(id) || acts.test(id) || (id.startsWith('several:') && ++ticks > 25)) continue;
      const page = answer(id).page!;
      expect(page, id).toBeTruthy();
      seen.set(id, page);
      queue.push(...ids(page));
    }
    expect(seen.size, name).toBeGreaterThan(name === 'a young sect' ? 40 : 90);
    for (const want of ['folk', 'halls', 'gate', 'sects', 'veins', 'realms', 'shelves', 'more', 'stores', 'told:0', 'disband', 'roots']) expect(seen.has(want), want).toBe(true);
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
    lead();
    const bad = [
      '', ':', 'unmask', 'raised:sword:neutral', 'inherited', 'reply', 'reply::0', 'reply:x:0', 'order', 'order:1:gathering', 'order:NaN:guarding', 'collect', 'auto', 'auto:off', 'disbanded', 'disbanded:0', 'raise', 'raise:treasureVault', 'raise:treasureVault:0',
      'raise:treasureVault:9', 'raise:toString:0', 'raise:__proto__:0', 'expand', 'expand:1', 'expand:NaN', 'herded:1', 'buy', 'buy:All:0:NaN:spirit_jade', 'buy:All:0:-1:spirit_jade', 'buy:All:0:1e9:spirit_jade', 'ring', 'newcomers', 'newcomers:on', 'root', 'set:1',
      'set:99:guarding', 'set:1:gathering', 'set:1:constructor', 'hand:1', 'hand:1:spirit_jade', 'hand:1:toString', 'hold:1', 'hold:1:off', 'owned:1', 'gone:1', 'gone:1:new', 'gone:99:old', 'repeat:1:on', 'go', 'go:1', 'go:1:hunt', 'go:1.2:hunt:', 'go:99:hunt:azureFoothills',
      'gift', 'gift:severedSky', 'gift:toString', 'ally:azureCloud', 'ended:azureCloud', 'struck:azureCloud', 'paid:azureCloud', 'named:azureCloud:tribute', 'named:azureCloud:nothing', 'elite:azureCloud:0:x', 'seize', 'seize:coldPine', 'seize:coldPine:x', 'seize:toString:0.3', 'marched', 'marched:0',
      'list:toString:constructor:NaN', 'list:all:joined:9999', 'one:NaN', 'told:99999', 'several:9:1.1.x.99', 'places:1:hunt:77', 'shelf:toString:0', 'vein:__proto__',
    ];
    for (const b of bad) {
      const page = nothing(b).page;
      expect(page, b).toBeTruthy();
      expect(words(page!), b).not.toMatch(/undefined|NaN/);
    }
    expect(VEINS.length + 1).toBeLessThanOrEqual(12);
  });
});
