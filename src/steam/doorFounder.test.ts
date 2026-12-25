import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { heirsPress } from './doorFounder';
import * as steam from './engine';
import type { Came, Page } from './page';
import { itemName } from '../data/itemNames';
import { SECT_INHERITANCE_CONTRIBUTION, SECT_INHERITANCE_RANK, UPPER_SECTS } from '../data/sects';
import { SUPREME_ARTS, SUPREME_BY_ID } from '../data/supremeArts';
import { FOUNDER_TREASURES } from '../data/treasures';
import { UNLOCKS } from '../data/unlocks';
import { Game } from '../engine/game';
import { amount } from '../engine/numText';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { guardianOdds, TRIAL_RETRY_MS, trialPrice, trialQuestion } from '../engine/systems/supreme';
import { pct } from '../ui/format';

// The inheritance arts, on the three pages that hold them: the player's own arts, the hall of the sect they serve, and an old
// sect that submitted to the one they founded. Pressed as the client presses them, against the website's own calls.

const HEAD = 'luChangfeng'; // the Azure Cloud Sect's
const SAGE = 'battleSage', FOUNDER = 'sect_azureCloud';
type Where = [kind: string, id: string];
const ARTS: Where = ['self', 'arts'], ELDER: Where = ['elder', HEAD], OWN: Where = ['self', 'ownSect'], ALL: Where = ['self', 'all'];
const speak = (w: Where) => (JSON.parse(steam.speak(...w)) as Came).page!;
const answer = (w: Where, button: string) => JSON.parse(steam.answer(...w, button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');

function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
function born(change: (s: GameState) => void) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 9;
  s.player.stage = 7;
  s.action = null;
  s.story.aside = true;
  s.spiritStones = 1e12;
  s.player.daoHeart = 0;
  s.tutorial.announced = UNLOCKS.map((u) => u.key);
  change(s);
  reopen(s);
}
const change = (f: (s: GameState) => void) => { const s = state(); f(s); reopen(s); };
const member = (id: string, rank: number, more: (s: GameState) => void = () => {}) => born((s) => {
  s.sect = { ...s.sect, id, rank, contribution: 400_000, totalContribution: 400_000 };
  more(s);
});
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
const touched = (s: GameState) => ({ supreme: s.supreme, bank: s.bank, stones: s.spiritStones, sect: s.sect, own: s.ownSect, treasures: s.treasures, hp: s.player.hp, rng: s.rng });
/** The press does what the website's button does. */
function same(w: Where, button: string, act: (g: Game) => void): Came {
  const g = Game.fromState(state(), 'twin', Date.now());
  act(g);
  const want = touched(JSON.parse(JSON.stringify(g.state)) as GameState);
  expect(want, button).not.toEqual(touched(state()));
  const told = answer(w, button);
  expect(touched(state()), button).toEqual(want);
  return told;
}
function nothing(w: Where, button: string): Came {
  const before = touched(state());
  const told = answer(w, button);
  expect(touched(state()), button).toEqual(before);
  return told;
}
const twin = () => Game.fromState(state(), 'twin', Date.now());
/** A page of these fits: eight buttons, four paragraphs, nine hundred letters, a label of forty-two. */
function fits(p: Page) {
  expect(p.buttons.length, p.title).toBeLessThanOrEqual(8);
  expect(p.text.length + p.notes.length, p.title).toBeLessThanOrEqual(4);
  expect([...p.text, ...p.notes].join(' ').length, p.title).toBeLessThan(900);
  for (const b of p.buttons) expect(b.label.length, b.label).toBeLessThanOrEqual(42);
  expect(new Set(ids(p)).size, p.title).toBe(p.buttons.length);
  expect(words(p)).not.toMatch(/undefined|NaN|Infinity|\[object|—|\p{Extended_Pictographic}/u);
}
/** Every page of theirs from this one on, without a trial or a change of what is held. */
function walk(w: Where, from: string): Page[] {
  const seen = new Set<string>();
  const queue = [from];
  const pages: Page[] = [];
  while (queue.length) {
    const id = queue.shift()!;
    if (seen.has(id) || !/^heirs?\b|^heirGives\b/.test(id)) continue;
    seen.add(id);
    const page = nothing(w, id).page!;
    fits(page);
    pages.push(page);
    queue.push(...ids(page));
  }
  return pages;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
});
afterEach(() => vi.useRealTimers());

describe('the inheritances among their own arts', () => {
  it('has every one the website has, each on a page that fits', () => {
    for (const realm of [0, 5, 9, 17]) {
      born((s) => void (s.player.realm = realm));
      const pages = walk(ARTS, 'heirs');
      for (const a of SUPREME_ARTS) expect(pages.some((p) => p.title === a.name), a.id).toBe(true);
    }
  });

  it('is led to from the page of their arts', () => {
    born(() => {});
    const more = answer(ARTS, 'more').page!;
    expect(answer(ARTS, press(more, 'heirs').id).page!.title).toBe('Inheritances');
  });

  it('says what a trial asks and how it stands before the button, and takes the three steps as the website does, once each', () => {
    born((s) => { s.player.realm = 9; s.player.stage = 9; });
    const def = SUPREME_BY_ID[SAGE];
    const page = nothing(ARTS, `heir:${SAGE}`).page!;
    expect(words(page)).toContain(def.trial);
    expect(words(page)).toContain(pct(guardianOdds(twin(), SAGE)));
    const price = trialPrice(def);
    expect(words(page)).toContain(`${amount(price.stones)} spirit stones`);
    const face = press(page, 'heirTry:0:');
    expect(face).toMatchObject({ label: 'Face the guardian', can: true });
    const met = same(ARTS, face.id, (g) => g.attemptSupremeTrial(SAGE));
    expect(state().supreme.trials[SAGE].step).toBe(1);
    expect(met.toast).toContain('The guardian steps aside');
    nothing(ARTS, face.id);
    // The question: neither the Dao Heart nor the Dao yet.
    const q = trialQuestion(def);
    expect(words(met.page!)).toContain(`a Dao Heart of ${q.heart}, or a Dao understood to level ${q.daoLevel}`);
    expect(press(met.page, 'heirTry:1:')).toMatchObject({ can: false });
    nothing(ARTS, `heirTry:1:${SAGE}`);
    change((s) => void (s.player.daoHeart = 95));
    const asked = same(ARTS, `heirTry:1:${SAGE}`, (g) => g.attemptSupremeTrial(SAGE));
    // The price: short of the cores first.
    expect(press(asked.page, 'heirTry:2:').can).toBe(false);
    expect(words(asked.page!)).toContain(`${price.items[0].qty} ${itemName(price.items[0].itemId)}`);
    nothing(ARTS, `heirTry:2:${SAGE}`);
    change((s) => void (s.bank[price.items[0].itemId] = price.items[0].qty));
    const won = same(ARTS, `heirTry:2:${SAGE}`, (g) => g.attemptSupremeTrial(SAGE));
    expect(won.toast).toContain('is yours');
    expect(state().supreme).toMatchObject({ belted: SAGE, owned: { [SAGE]: { stage: 1, mastery: 0 } } });
    for (const step of [0, 1, 2, 3]) nothing(ARTS, `heirTry:${step}:${SAGE}`);
    expect(upgradeRaw(JSON.parse(steam.row('')), 'cloud').supreme.owned[SAGE]).toEqual({ stage: 1, mastery: 0 });
  });

  it('turns away whoever loses, for the hour the website keeps', () => {
    born((s) => { s.player.realm = 5; s.player.stage = 0; s.supreme.trials[SAGE] = { step: 0, lastFailAt: Date.now() - 1000 }; });
    const page = answer(ARTS, `heir:${SAGE}`).page!;
    expect(press(page, 'heirTry:0:').can).toBe(false);
    expect(words(page)).toContain('Come back within the hour');
    nothing(ARTS, `heirTry:0:${SAGE}`);
    vi.setSystemTime(Date.now() + TRIAL_RETRY_MS);
    expect(press(answer(ARTS, `heir:${SAGE}`).page, 'heirTry:0:').can).toBe(true);
  });

  it('shows what is held and what it has come to, and changes it', () => {
    born((s) => {
      s.supreme.owned = { [SAGE]: { stage: 2, mastery: 60 }, speedSage: { stage: 1, mastery: 0 } };
      s.supreme.belted = SAGE;
    });
    expect(press(speak(ARTS), 'heirs')).toMatchObject({ label: expect.stringContaining('Battle Sage Art') });
    const held = answer(ARTS, `heir:${SAGE}`).page!;
    fits(held);
    expect(words(held)).toContain('Taking Shape');
    expect(words(held)).toMatch(/60 of 390/);
    expect(ids(held).some((id) => id.startsWith('heirHold'))).toBe(false);
    const other = answer(ARTS, 'heir:speedSage').page!;
    expect(press(other, 'heirHold:').under).toContain('Battle Sage Art');
    same(ARTS, 'heirHold:speedSage', (g) => g.beltSupreme('speedSage'));
    nothing(ARTS, `heirDown:${SAGE}`); // it is not the one held any more
    same(ARTS, 'heirDown:speedSage', (g) => g.beltSupreme(null));
    expect(state().supreme.belted).toBeNull();
    nothing(ARTS, 'heirHold:threePureOnes');
  });

  it('is shut before its realm, says what a past life kept, and made-up buttons do nothing', () => {
    born((s) => void (s.player.realm = 4));
    const page = answer(ARTS, `heir:${SAGE}`).page!;
    expect(ids(page).some((id) => id.startsWith('heirTry'))).toBe(false);
    expect(words(page)).toContain('has not shown itself to you yet');
    const g = twin();
    g.state.legacy.perks.keeperOfLegacies = 1;
    g.state.legacy.marks = { keptArts: { powerSage: { stage: 3, mastery: 500 } } };
    expect(words(heirsPress(g, 'heir:powerSage')!.page!)).toContain('Sealed by Keeper of Legacies');
    for (const b of ['heir', 'heir:', 'heir:toString', 'heir:__proto__', 'heirs:x:9', 'heirs:sages:999', 'heirTry', `heirTry:0:${SAGE}`, `heirTry:x:${SAGE}`, 'heirTry:0:toString', 'heirHold:', `heirHold:${SAGE}`, 'heirDown:', 'heirGives:toString']) {
      const p = nothing(ARTS, b).page!;
      expect(p, b).toBeTruthy();
      expect(words(p), b).not.toMatch(/undefined|NaN/);
    }
  });
});

describe('a sect founder’s inheritance', () => {
  it('is with the elder of one’s own sect, for a Supreme Elder and above, at the website’s price in contribution', () => {
    member('azureCloud', SECT_INHERITANCE_RANK - 1);
    expect(answer(ELDER, press(answer(ELDER, 'rank').page, 'heir:').id).page!.title).toBe(SUPREME_BY_ID[FOUNDER].name);
    const shut = answer(ELDER, `heir:${FOUNDER}`).page!;
    expect(press(shut, 'heirTry:0:').can).toBe(false);
    expect(words(shut)).toContain('supreme elders and above');
    nothing(ELDER, `heirTry:0:${FOUNDER}`);
    const price = trialPrice(SUPREME_BY_ID[FOUNDER]);
    member('azureCloud', SECT_INHERITANCE_RANK, (s) => {
      s.player.daoHeart = 95;
      s.supreme.trials[FOUNDER] = { step: 2, lastFailAt: 0 };
      s.bank[price.items[0].itemId] = 99;
    });
    const page = answer(ELDER, press(speak(ELDER), 'heir:').id).page!;
    expect(words(page)).toContain(`${amount(SECT_INHERITANCE_CONTRIBUTION)} contribution`);
    const relic = FOUNDER_TREASURES.find((t) => t.founderOf === 'azureCloud')!;
    expect(same(ELDER, `heirTry:2:${FOUNDER}`, (g) => g.attemptSupremeTrial(FOUNDER)).toast).toContain(relic.name);
    expect(state().sect.contribution).toBe(400_000 - SECT_INHERITANCE_CONTRIBUTION);
    // An elder speaks for one founder, and for no sage.
    nothing(ELDER, `heirTry:0:${SAGE}`);
    expect(answer(ELDER, `heir:${SAGE}`).page!.title).not.toContain('Battle Sage');
  });

  it('is open through a sect that submitted, as its page says, and costs no contribution', () => {
    born((s) => {
      Object.assign(s.ownSect, { founded: true, name: 'Quiet Peak', alignment: 'neutral', specialty: 'sword', foundedAt: s.lastUpdate, submitted: ['azureCloud'], relations: {} });
      s.supreme.trials[FOUNDER] = { step: 2, lastFailAt: 0 };
      s.bank.beast_core_5 = 99;
    });
    const sect = answer(OWN, 'sect:azureCloud').page!;
    expect(words(sect)).toContain('founder’s trial');
    const page = answer(OWN, press(sect, 'heir:').id).page!;
    fits(page);
    expect(words(page)).not.toContain('contribution');
    expect(press(page, 'sect:azureCloud').label).toBe('Back');
    same(OWN, `heirTry:2:${FOUNDER}`, (g) => g.attemptSupremeTrial(FOUNDER));
    expect(state().supreme.owned[FOUNDER]).toBeTruthy();
    // No page of another old sect has its founder's.
    expect(ids(answer(OWN, 'sect:nineStar').page!).some((id) => id.startsWith('heir'))).toBe(false);
    expect(nothing(OWN, 'heirTry:0:sect_nineStar').page!.title).toBe('The six old sects');
  });
});

describe('a sect of the Upper Lands', () => {
  it('is reached from their own pages by a member the website brought, and only by one', () => {
    member(UPPER_SECTS[0].id, 6, (s) => {
      s.sect.missions = [{ uid: 900, type: 'deliver', target: 'spirit_grass', stat: null, qty: 5, base: 0, contribution: 60, stones: 40 }];
      s.bank.spirit_grass = 7;
      s.player.realm = 11;
    });
    const row = press(answer(ALL, 'part:house').page, 'above');
    const home = answer(ALL, row.id).page!;
    expect(words(home)).toContain(UPPER_SECTS[0].name);
    for (const want of ['above>missions', 'above>treasury', 'above>rank', 'above>heir:', 'above>leave']) press(home, want);
    const contribution = state().sect.contribution;
    expect(answer(ALL, 'above>claim:900').toast).toContain('Mission complete');
    expect(state().sect.contribution).toBeGreaterThan(contribution);
    const left = answer(ALL, press(answer(ALL, 'above>leave').page, 'above>gone').id).page!;
    expect(state().sect.id).toBeNull();
    // Nobody joins one from here.
    expect(left.buttons).toEqual([]);
    for (const b of ['above>ask', 'above>exam', 'above>join']) nothing(ALL, b);
    expect(ids(answer(ALL, 'part:house').page!)).not.toContain('above');
    member('azureCloud', 6);
    expect(ids(answer(ALL, 'part:house').page!)).not.toContain('above');
    expect(answer(ALL, 'above').page!.buttons).toEqual([]);
  });
});
