import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ARENA_PURSE_PER_ROUND, ARENA_REALM_PRICE } from '../data/arena';
import { COMPANION_BY_ID } from '../data/companions';
import { ITEMS } from '../data/items';
import { relationLabel, RIVALS } from '../data/rivals';
import { WAR_BATTLES_PER_DAY } from '../data/sectWar';
import { BROKEN_DAYS, STAKE_BY_ID } from '../data/stele';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { UPPER_CHALLENGES_PER_DAY, UPPER_NAMES } from '../data/upperSlab';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { CHALLENGE_REALMS } from '../engine/systems/challenges';
import { openPrize } from '../engine/systems/openTournament';
import { betLimit, playerRank, REFUSE_KARMA, REFUSE_RELATION, wagerAgainst } from '../engine/systems/stele';
import * as steam from './engine';
import type { Came, Page } from './page';

// The martial stage, pressed as the client presses it: text in, text out; the state is read only to see what a press did.

const DAY = 86_400_000;
const home = () => (JSON.parse(steam.speak('self', 'fight')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'fight', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const kept = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud');
const ids = (p: Page | null) => p!.buttons.map((b) => b.id);
const said = (p: Page | null) => [p!.title, p!.sub, ...p!.text, ...p!.notes, ...p!.buttons.flatMap((b) => [b.label, b.under])].join('\n');
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page?.buttons.map((x) => x.id).join(', ')}`);
  return b;
};
const go = (page: Page | null, start: string) => answer(press(page, start).id);

function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
/** A cultivator of Core Formation with the stage open, then changed. */
function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 3;
  s.player.stage = 3;
  s.stats.cycles = 3;
  s.action = null;
  s.spiritStones = 1e7;
  change(s);
  reopen(s);
  // The first tick writes the stele's order, and the next draws the rivals' card.
  for (let i = 0; i < 3; i++) {
    vi.setSystemTime(Date.now() + 1500);
    steam.tick();
  }
  const t = state();
  t.action = null;
  reopen(t);
}
/** Everything a press here could change. */
const held = () => {
  const s = state();
  return { stele: s.stele, upper: s.upperSlab, rivals: s.rivals, stones: s.spiritStones, karma: s.player.karma, bank: s.bank, arena: s.arena, challenges: s.challenges, war: s.sectWar, cultivation: s.player.cultivation, standing: s.standing, gifts: s.companions.giftDate, buffs: s.buffs.map((b) => b.id) };
};
const RIVAL = 'guYan';
const FIGHTS = /^(fight|fightAll|answer|always|climb|enter|ring|face|faceAll|battle|bet|unbet|give)(:|$)/;
/** Every page that can be reached without doing anything, walked to the end. */
function walk(): Page[] {
  const pages = [home()];
  const seen = new Set<string>();
  const queue = [...pages[0].buttons];
  while (queue.length) {
    const b = queue.shift()!;
    if (seen.has(b.id) || !b.can || FIGHTS.test(b.id)) continue;
    seen.add(b.id);
    const page = answer(b.id).page!;
    pages.push(page);
    queue.push(...page.buttons);
  }
  return pages;
}
function check(pages: Page[]) {
  for (const p of pages) {
    expect(p.title, JSON.stringify(p)).not.toBe('');
    expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
    expect(p.text.length, p.title).toBeLessThanOrEqual(8);
    expect(new Set(ids(p)).size, p.title).toBe(p.buttons.length);
    expect(ids(p).some((id) => id.startsWith('>')), p.title).toBe(false);
    expect(said(p)).not.toMatch(/undefined|NaN|null|\[object|—|\p{Extended_Pictographic}/u);
  }
}

describe('the martial stage in the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('opens with the website’s own page, and nobody fights before it', () => {
    open((s) => {
      s.player.realm = 0;
      s.player.stage = 0;
      s.tutorial.announced = [];
    });
    const page = home();
    expect(page.buttons).toEqual([]);
    expect(page.notes).toHaveLength(1);
    expect(page.notes[0]).toMatch(new RegExp(`^(${UNLOCK_BY_KEY.sect.requirement}|${UNLOCK_BY_KEY.martial.requirement}|${UNLOCK_BY_KEY.combat.requirement}) before`));
    const before = held();
    for (const id of [`fight:${RIVAL}:nothing:0`, 'fightAll:nothing:12', 'face:0', 'enter']) expect(answer(id).page!.buttons).toEqual([]);
    expect(held()).toEqual(before);
  });

  it('fights a friendly bout only after asking, tells it, and not twice in ten days', () => {
    open();
    const first = home();
    expect(first.text.join(' ')).toContain('told, not played by hand');
    expect(ids(first).some((id) => id === 'upper' && press(first, 'upper').can)).toBe(false);
    go(first, 'slab:');
    const before = held();
    const ask = go(answer(`rival:${RIVAL}`).page, `ask:${RIVAL}:nothing`).page;
    expect(ask!.text.join(' ')).toContain('A friendly bout');
    expect(press(ask, 'fight:').under).toBe('The bout is told, not played');
    expect(held()).toEqual(before);
    const done = go(ask, 'fight:');
    const after = held();
    const won = after.rivals[RIVAL].wins === 1;
    expect(after.rivals[RIVAL].wins + after.rivals[RIVAL].losses).toBe(1);
    expect(done.page!.title).toBe(won ? 'You win' : 'Gu Yan wins');
    expect(done.page!.notes[0]).toMatch(/^It took \d+ blows in \d+ seconds/);
    expect(after.rivals[RIVAL].relation).toBe(before.rivals[RIVAL].relation + 3);
    expect(after.karma).toBe(before.karma);
    expect(after.stones).toBe(before.stones);
    // Nothing of it goes into the world to be fought by hand.
    expect(state().combat).toBeNull();
    expect(state().action).toBeNull();
    answer(`fight:${RIVAL}:nothing:0`);
    expect(held()).toEqual(after);
    const rival = answer(`rival:${RIVAL}`).page!;
    expect(ids(rival).some((id) => id.startsWith('ask:'))).toBe(false);
    expect(rival.notes.join(' ')).toContain('will not take the field against you for 10 more days');
    expect(kept().rivals[RIVAL]).toEqual(after.rivals[RIVAL]);
    expect(kept().stele.order).toEqual(after.stele.order);
  });

  it('stakes stones and blood on the engine’s terms, won or lost, and never on terms that were not on the page', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 12 && seen.size < 4; seed++) {
      for (const [stake, rival] of [['stones', RIVAL], ['setback', RIVAL], ['stones', 'linTian'], ['setback', 'linTian']] as const) {
        open((s) => {
          s.rng.seed = seed * 7919;
          s.player.cultivation = 1000;
        });
        const before = held();
        const wager = wagerAgainst(state(), rival);
        const ask = answer(`ask:${rival}:${stake}`).page!;
        expect(ask.notes.join(' ')).toContain(`${Math.abs(STAKE_BY_ID[stake].karma)} karma`);
        if (stake === 'stones') {
          expect(wager).toBeGreaterThan(0);
          answer(`fight:${rival}:stones:${wager - 1}`);
          answer(`fight:${rival}:stones:`);
          expect(held()).toEqual(before);
        } else expect(ask.text.join(' ')).toContain('you lose 12% of your cultivation');
        go(ask, 'fight:');
        const after = held();
        const won = after.rivals[rival].wins === 1;
        seen.add(`${stake} ${won}`);
        expect(after.karma).toBe(before.karma + STAKE_BY_ID[stake].karma);
        if (stake === 'stones') expect(after.stones).toBe(before.stones + (won ? wager : -wager));
        else if (won) expect(after.rivals[rival].brokenUntilDay).toBe(after.rivals[rival].lastDuelDay + BROKEN_DAYS);
        else {
          expect(after.cultivation).toBeCloseTo(before.cultivation * 0.88, 0);
          expect(after.buffs).toContain('duelInjury');
        }
      }
    }
    expect([...seen].sort()).toEqual(['setback false', 'setback true', 'stones false', 'stones true']);
  }, 120_000);

  it('refuses the stage in a mask, for stones they do not have, and while they are busy, with the reason', () => {
    open((s) => (s.spiritStones = 0));
    expect(press(answer(`rival:${RIVAL}`).page, `ask:${RIVAL}:stones`)).toMatchObject({ can: false, under: expect.stringContaining('You cannot cover the wager') });
    let before = held();
    answer(`fight:${RIVAL}:stones:${wagerAgainst(state(), RIVAL)}`);
    expect(held()).toEqual(before);
    open((s) => (s.renown.mask = { name: 'The Grey Heron', on: true, exposed: false, lands: {}, relations: null } as unknown as GameState['renown']['mask']));
    expect(home().notes.join(' ')).toContain('fights under true names');
    before = held();
    for (const id of [`fight:${RIVAL}:nothing:0`, 'fightAll:nothing:12', 'enter']) answer(id);
    expect(held()).toEqual(before);
  });

  it('challenges them all, weakest first, and stops at the first loss', () => {
    open();
    const all = go(answer('slab:0').page, 'all').page;
    const ask = go(all, 'askAll:nothing').page;
    const before = held();
    const id = press(ask, 'fightAll:nothing').id;
    expect(id).toBe(`fightAll:nothing:${RIVALS.length}`);
    const done = answer(id).page!;
    const after = held();
    const fought = RIVALS.filter((r) => after.rivals[r.id].lastDuelDay !== before.rivals[r.id].lastDuelDay);
    const lost = fought.filter((r) => after.rivals[r.id].losses === 1);
    expect(lost.length).toBeLessThanOrEqual(1);
    expect(fought.length === RIVALS.length || lost.length === 1).toBe(true);
    expect(done.title).toBe(lost.length ? `${lost[0].name} stops you` : 'Nobody beat you');
    expect(done.notes.join(' ')).toContain(`You stand at ${playerRank(state())} on the stele`);
    check([done]);
    answer(id);
    expect(held()).toEqual(after);
  });

  it('answers a challenge against their name as the website does, after asking, and once', () => {
    const challenged = (stake: 'stones' | 'setback' | 'nothing', relation = 0) => open((s) => {
      s.stele.pending = { rivalId: RIVAL, stake, atDay: 0 };
      s.rivals[RIVAL].relation = relation;
      s.player.karma = 50;
    });
    // A friend's bout: a friendly answer is not offered in its place.
    challenged('nothing');
    const page = go(home(), 'pending').page!;
    expect(ids(page)).toEqual(['reply:accept', 'reply:refuse', 'home']);
    const start = held();
    answer(`answer:friendly:${RIVAL}:0:nothing`);
    answer(`answer:accept:${RIVAL}:1:nothing`);
    answer('answer:accept');
    expect(held()).toEqual(start);
    const refuse = go(page, 'reply:refuse').page!;
    expect(refuse.notes.join(' ')).toContain(`lose ${-REFUSE_RELATION} favour with them and ${-REFUSE_KARMA} karma`);
    expect(held()).toEqual(start);
    const id = press(refuse, 'answer:refuse').id;
    answer(id);
    const after = held();
    expect(after.stele.pending).toBeNull();
    expect(after.stele.refused).toBe(1);
    expect(after.karma).toBe(50 + REFUSE_KARMA);
    expect(after.rivals[RIVAL].relation).toBe(REFUSE_RELATION);
    answer(id);
    expect(held()).toEqual(after);

    // Blood: a Sworn Enemy's. Either answer, and the friendly one takes nothing.
    expect(relationLabel(-80).name).toBe('Sworn Enemy');
    challenged('setback', -80);
    const blood = answer('pending').page!;
    expect(ids(blood)).toEqual(['reply:friendly', 'reply:accept', 'reply:refuse', 'home']);
    expect(answer('reply:accept').page!.text.join(' ')).toContain('Life and death');
    const friendly = go(go(blood, 'reply:friendly').page, 'answer:friendly');
    expect(friendly.page!.sub).toBe('Your bout with Gu Yan');
    expect(held().stele).toMatchObject({ pending: null, answered: 1 });
    expect(held().buffs).not.toContain('duelInjury');
    expect(held().rivals[RIVAL].brokenUntilDay).toBe(-1);
    expect(kept().stele.answered).toBe(1);

    // A wager they cannot cover is fought as a friendly bout, and says so first.
    challenged('stones');
    const poor = state();
    poor.spiritStones = 0;
    reopen(poor);
    expect(answer('pending').page!.notes.join(' ')).toContain('it would be a friendly bout');
    go(answer('reply:accept').page, 'answer:accept');
    expect(held().stele.answered).toBe(1);
    expect(held().stones).toBe(0);
  });

  it('keeps a standing answer, and lets it go again', () => {
    open();
    answer(press(go(home(), 'rules').page, 'always:on').id);
    answer('always:on');
    expect(kept().standing.stele).toBe('accept');
    answer(press(answer('rules').page, 'always:off').id);
    expect(state().standing.stele).toBeUndefined();
  });

  it('sends one gift a day to a rival, asked first', () => {
    const herb = Object.keys(ITEMS).find((x) => ITEMS[x].category === 'herb' && !COMPANION_BY_ID[RIVAL].loves.includes(x) && !COMPANION_BY_ID[RIVAL].dislikes.includes('herb'))!;
    open((s) => (s.bank = { [herb]: 3 }));
    const list = go(answer(`rival:${RIVAL}`).page, 'gifts:').page;
    const before = held();
    const ask = go(list, `gift:${RIVAL}:${herb}`).page;
    expect(held()).toEqual(before);
    const id = press(ask, 'give:').id;
    expect(answer(id).toast).toContain('Gu Yan');
    const after = held();
    expect(after.bank[herb]).toBe(2);
    expect(after.rivals[RIVAL].relation).toBeGreaterThan(before.rivals[RIVAL].relation);
    answer(id);
    expect(held()).toEqual(after);
    expect(press(answer(`rival:${RIVAL}`).page, 'gifts:')).toMatchObject({ can: false, under: 'Already gave a gift today' });
  });

  it('climbs the Upper Slab one name at a time, three a day', () => {
    open((s) => (s.player.realm = 5));
    const slab = go(home(), 'upper').page!;
    expect(slab.sub).toContain(`Place ${UPPER_NAMES.length + 1} of ${UPPER_NAMES.length + 1}`);
    const names = slab.buttons.filter((b) => b.id.startsWith('name:'));
    expect(names).toHaveLength(3);
    answer(`climb:${UPPER_NAMES[0].id}:${UPPER_NAMES.length}`);
    expect(state().upperSlab.fought).toEqual([]);
    const id = press(answer(names[0].id).page, 'climb:').id;
    const done = answer(id).page!;
    const after = held();
    expect(after.upper.wins + after.upper.losses).toBe(1);
    expect(done.title === 'You win').toBe(after.upper.wins === 1);
    expect(after.upper.place).toBe(UPPER_NAMES.length - after.upper.wins);
    answer(id);
    expect(held()).toEqual(after);
    for (let i = 0; i < 6; i++) {
      const next = answer('upper').page!.buttons.find((b) => b.id.startsWith('name:') && b.can);
      if (!next) break;
      answer(press(answer(next.id).page, 'climb:').id);
    }
    expect(state().upperSlab.fought.length).toBeLessThanOrEqual(UPPER_CHALLENGES_PER_DAY);
    expect(answer('upper').page!.buttons.filter((b) => b.id.startsWith('name:') && b.can)).toEqual([]);
    expect(kept().upperSlab).toEqual(state().upperSlab);
  });

  it('enters the Open Tournament once a week and the Arena’s trials once a day, for the engine’s purse', () => {
    open();
    const ask = go(go(home(), 'trials').page, 'open').page;
    let before = held();
    const report = go(ask, 'enter').page!;
    const wins = report.text.filter((t) => t.includes('you beat')).length;
    expect(held().stones).toBe(before.stones + openPrize(state(), wins));
    expect(report.title === 'Champion').toBe(wins === 3);
    let after = held();
    expect(ids(answer('enter').page)).not.toContain('enter');
    expect(held()).toEqual(after);

    before = held();
    const ward = go(answer('arena').page, 'trial:ward').page!;
    expect(ids(ward)).toEqual(['ring:ward:guard', 'ring:ward:press', 'arena']);
    answer('ring:ward');
    answer('ring:ward:sideways');
    expect(held()).toEqual(before);
    const told = go(ward, 'ring:ward:guard').page!;
    const rounds = told.title === 'All rounds won' ? 3 : Number(told.title[0]);
    expect(held().stones).toBe(before.stones + Math.round(ARENA_PURSE_PER_ROUND * rounds * ARENA_REALM_PRICE ** 3));
    go(answer('trial:gauntlet').page, 'ring:gauntlet');
    after = held();
    expect(after.arena!.tried).toEqual(['ward', 'gauntlet']);
    for (const id of ['ring:ward:guard', 'ring:ward:press', 'ring:gauntlet']) answer(id);
    expect(held()).toEqual(after);
    expect(state().combat).toBeNull();
    expect(kept().arena).toEqual(state().arena);
    // Tomorrow the Arena takes them again, and the tournament does not.
    const s = state();
    vi.setSystemTime(Date.now() + DAY);
    s.lastUpdate = Date.now();
    s.action = null;
    reopen(s);
    steam.tick();
    expect(answer('arena').page!.buttons.filter((b) => b.can && b.id.startsWith('trial:'))).toHaveLength(2);
  });

  it('faces the elites they have reached once a day each, and none past the website’s list', () => {
    open((s) => (s.challenges = {}));
    const list = go(answer('trials').page, 'proving').page!;
    expect(ids(list)).toContain('faceAll:4');
    answer('face:4');
    answer('face:-1');
    answer('face:');
    expect(state().challenges ?? {}).toEqual({});
    go(answer('elite:0').page, 'face:0');
    const once = held();
    const won = once.challenges![0].cleared === 1;
    expect(answer('elite:0').page!.notes.join(' ')).toContain('Faced today');
    answer('face:0');
    answer('faceAll:4');
    expect(held()).toEqual(once);
    expect(won).toBe(once.challenges![0].cleared > 0);
    const all = go(answer('proving:0').page, 'faceAll:3').page!;
    expect(all.title).toMatch(/^\d of 3 overcome$/);
    expect(all.text.length).toBeGreaterThanOrEqual(3);
    const after = held();
    answer('faceAll:3');
    expect(held()).toEqual(after);
    expect(kept().challenges).toEqual(after.challenges);
    // Realms past the last elite.
    open((s) => {
      s.player.realm = CHALLENGE_REALMS + 3;
      s.challenges = {};
    });
    answer(`face:${CHALLENGE_REALMS + 1}`);
    expect(state().challenges ?? {}).toEqual({});
  });

  it('fights the sect’s war five times a day, each battle once', () => {
    open((s) => (s.sect.id = 'azureCloud'));
    expect(state().sect.id).toBe('azureCloud');
    const before = held();
    let page = go(answer('trials').page, 'war').page;
    expect(said(page)).toContain('20% of your vitality');
    for (let i = 0; i < WAR_BATTLES_PER_DAY; i++) {
      const id = press(page, 'battle:').id;
      expect(id).toBe(`battle:${i}`);
      const done = answer(id);
      expect(done.toast).toContain('merit');
      answer(id);
      expect(state().sectWar.battles).toBe(i + 1);
      page = done.page;
    }
    const after = held();
    expect(after.war.totalMerit).toBeGreaterThan(before.war.totalMerit);
    for (let i = 0; i <= WAR_BATTLES_PER_DAY; i++) answer(`battle:${i}`);
    expect(held()).toEqual(after);
    open();
    expect(ids(answer('trials').page)).not.toContain('war');
    answer('battle:0');
    expect(state().sectWar.battles).toBe(0);
  });

  it('backs a fighter for no more than the engine takes, and gives the stake back once', () => {
    open();
    const bets = go(home(), 'bets').page!;
    const bout = go(bets, 'bout:').page!;
    const back = go(bout, 'back:').page!;
    const before = held();
    const [, a, b, on] = press(back, 'bet:').id.split(':');
    const most = betLimit(state());
    expect(press(back, 'bet:').id).toBe(`bet:${a}:${b}:${on}:${most}`);
    for (const sum of [String(most + 1), 'NaN', '', '-5', '0', 'Infinity', '1e99']) answer(`bet:${a}:${b}:${on}:${sum}`);
    answer(`bet:${a}:${b}:${RIVALS.find((r) => r.id !== a && r.id !== b)!.id}:10`);
    answer('bet:linTian:toString:linTian:10');
    expect(held()).toEqual(before);
    const id = press(back, 'bet:').id;
    const down = answer(id);
    expect(down.toast).toContain('You stake');
    const after = held();
    expect(after.stones).toBe(before.stones - most);
    expect(after.stele.bet).toMatchObject({ a, b, on, stones: most });
    answer(id);
    expect(held()).toEqual(after);
    expect(kept().stele.bet).toEqual(after.stele.bet);
    const take = press(down.page, 'unbet:').id;
    answer('unbet:x|y|z');
    expect(held()).toEqual(after);
    expect(answer(take).toast).toContain('back with you');
    answer(take);
    expect(held().stones).toBe(before.stones);
  });

  it('does nothing for a press it never offered', () => {
    open();
    const before = held();
    const odd = ['', 'x', 'rival', 'rival:constructor', 'rival:you', 'ask::', `ask:${RIVAL}:toString`, `fight:${RIVAL}:constructor:0`, 'fight:you:nothing:0', 'fight:__proto__:nothing:0', 'fightAll:nothing:NaN', 'fightAll:toString:12', 'askAll:x', 'slab:NaN', 'slab:-4', 'slab:99999', 'weigh:x', 'gifts:x', `gifts:${RIVAL}:Nothing:0`, `gift:${RIVAL}:constructor`, `give:${RIVAL}:no_such`, `give:${RIVAL}:`, 'give::', 'pending', 'reply:accept', 'answer:accept:', 'always', 'always:maybe', 'upper', 'names:0', 'name:toString', 'climb:moXiaoyao:30', 'trial:x', 'ring:constructor', 'elite:x', 'face:1.5', 'war', 'battle:', 'bout:a:b', 'back:a:b:c', 'unbet'];
    for (const id of odd) check([answer(id).page!]);
    expect(held()).toEqual(before);
  });

  it('has pages that fit the screen and say everything in letters, early and late', () => {
    const items = Object.keys(ITEMS);
    for (const [realm, least] of [[1, 60], [5, 80], [20, 80]]) {
      open((s) => {
        s.player.realm = realm;
        s.player.stage = 6;
        s.spiritStones = 1e30;
        s.sect.id = 'azureCloud';
        s.stele.pending = { rivalId: RIVAL, stake: 'setback', atDay: 0 };
        for (const r of RIVALS) s.rivals[r.id].relation = -80;
        s.bank = Object.fromEntries(items.filter((_, i) => i % 400 === 7).map((id) => [id, 2]));
      });
      const pages = walk();
      expect(pages.length, String(realm)).toBeGreaterThan(least);
      for (const title of ['Wagers', 'The stele', 'Tournaments and trials', 'Life and death', 'The Proving Grounds', 'Your sect’s war']) expect(pages.some((p) => [p.title, p.sub].includes(title)), title).toBe(true);
      expect(pages.some((p) => p.title.startsWith('Back '))).toBe(true);
      check(pages);
    }
  }, 300_000);
});
