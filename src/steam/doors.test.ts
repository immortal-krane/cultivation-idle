import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Near, Page } from './page';
import { ITEMS } from '../data/items';
import { MORTAL_SECTS, SECT_BY_ID } from '../data/sects';
import { ELDERS } from '../data/sectElders';
import { REGION_MAP_BY_ID } from '../data/map';
import { marketStock, SETTLEMENT_BY_ID, SETTLEMENTS } from '../data/settlements';
import { doctorFee } from '../data/aroundFights';
import { UNLOCKS } from '../data/unlocks';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { boardFor } from '../engine/systems/wilds';
import { leavingCosts, nextRankOpens } from '../engine/systems/foundationsClanSect';
import { deedOutlookLine, takes } from '../engine/systems/natures';
import { CAST_NATURES, NATURE_BY_ID } from '../data/natures';
import { COMPANIONS } from '../data/companions';

// The doors of the Steam world: a counter, a kitchen, a teahouse, the request board and a sect's hall, pressed as the client
// presses them. Text in, text out; the state is read only to see what a press did.

const near = (kind: string, id: string) => JSON.parse(steam.beside(kind, id)) as Near;
const speak = (kind: string, id: string) => JSON.parse(steam.speak(kind, id)) as Came;
const answer = (kind: string, id: string, button: string) => JSON.parse(steam.answer(kind, id, button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const KEEPER = 'azureFoothills|stallholder|3';
const GUARD = 'azureFoothills|guard|1';
const HEAD = 'luChangfeng'; // the Azure Cloud Sect's

function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 1;
  s.player.stage = 7;
  s.spiritStones = 5000;
  change(s);
  reopen(s);
}
function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page?.buttons.map((x) => x.id).join(', ')}`);
  return b;
};
/** Every page a door can show without buying, giving up or joining anything, walked to the end. */
function walk(kind: string, id: string, first: Page): Page[] {
  const pages: Page[] = [first];
  const seen = new Set<string>();
  const queue = [...first.buttons];
  while (queue.length) {
    const b = queue.shift()!;
    if (seen.has(b.id) || !b.can || /^(take|part|junkAll|doctor|order|listen|forget|hand|accept|drop|join|gone|claim|abandon|newBoard|reroll|claimAll|promote|stand|heirTry|heirHold|heirDown)\b|^hidden>(wait|duel|sweep|cut|risk|fight|buy|step|dare)/.test(b.id)) continue;
    seen.add(b.id);
    const page = answer(kind, id, b.id).page!;
    pages.push(page);
    queue.push(...page.buttons);
  }
  return pages;
}

describe('the doors of the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('sells goods over a counter at the market’s price, and buys them back at theirs', () => {
    open();
    expect(near('towns', KEEPER)).toMatchObject({ line: 'Trade with them', under: '', key: true });
    const home = speak('towns', KEEPER).page!;
    expect(home.text[0]).toMatch(/^“.+”$/);
    const kinds = answer('towns', KEEPER, press(home, 'buy').id).page!;
    const shelf = answer('towns', KEEPER, press(kinds, 'buy:').id).page!;
    const goods = answer('towns', KEEPER, press(shelf, 'goods:').id).page!;
    const ten = press(goods, 'take:10:');
    const item = ten.id.split(':').slice(4).join(':');
    const price = marketStock(SETTLEMENT_BY_ID.cloudrest).find((e) => e.itemId === item)!.price;
    const before = state();
    const bought = answer('towns', KEEPER, ten.id);
    expect(bought.toast).toContain(`10× ${ITEMS[item].name}`);
    expect(state().bank[item]).toBe((before.bank[item] ?? 0) + 10);
    expect(state().spiritStones).toBe(before.spiritStones - price * 10);
    expect(steam.takeWantsSave()).toBe(true);
    // Sold again, from what they carry, for what the market pays.
    const sold = answer('towns', KEEPER, `part:10:All:0:${item}`);
    expect(sold.toast).toContain('You sell 10×');
    expect(state().bank[item] ?? 0).toBe(before.bank[item] ?? 0);
    expect(state().spiritStones).toBe(before.spiritStones - price * 10 + ITEMS[item].sellPrice * 10);
  });

  it('sells nothing that cannot be paid for, and nothing off the shelves', () => {
    open((s) => (s.spiritStones = 0));
    const before = state().bank;
    answer('towns', KEEPER, 'take:1:All:0:spirit_grass');
    answer('towns', KEEPER, 'take:1:All:0:no_such_thing');
    answer('towns', KEEPER, 'take:-5:All:0:spirit_grass');
    answer('towns', KEEPER, 'part:1:All:0:no_such_thing');
    answer('towns', KEEPER, 'part:NaN:All:0:spirit_grass');
    expect(state().bank).toEqual(before);
    expect(state().spiritStones).toBe(0);
  });

  it('asks for the journey before it trades: a stallholder over the border sells nothing', () => {
    open();
    const marsh = 'blackwindMarsh|stallholder|3';
    expect(near('towns', marsh).under).toContain('You have not made the journey');
    expect(speak('towns', marsh)).toMatchObject({ page: null, says: expect.stringMatching(/^“.+”$/) });
    const before = state();
    expect(answer('towns', marsh, 'take:1:All:0:spirit_grass')).toMatchObject({ page: null, toast: expect.stringContaining('You have not made the journey') });
    expect(state().bank).toEqual(before.bank);
  });

  it('opens with the website’s own pages: no trade before Qi Refining, no sect before its page', () => {
    open((s) => {
      s.player.realm = 0;
      s.player.stage = 0;
    });
    expect(near('towns', KEEPER).under).toContain('before the town deals with you');
    expect(speak('towns', KEEPER).page).toBeNull();
    expect(near('elder', HEAD).under).toContain('before a sect will hear you');
    expect(answer('elder', HEAD, 'join').toast).toContain('before a sect will hear you');
    expect(state().sect.id).toBeNull();
  });

  it('knows a keeper by their counter, whatever they look like, and leaves everybody else to talk', () => {
    open();
    expect(near('towns', 'azureFoothills|farmer|5|keep').line).toBe('Trade with them');
    for (const look of ['farmer', 'porter', 'oldMan', 'discipleMale']) expect(near('towns', `azureFoothills|${look}|5`).line).toBe('Speak');
    expect(near('towns', 'azureFoothills|teaMaster|5').line).toBe('Sit down for tea');
    expect(near('towns', 'azureFoothills|host|5').line).toBe('Ask what the kitchen has');
    expect(near('towns', 'azureFoothills|scholar|5').line).toBe('Ask about the craft unions');
    expect(near('towns', 'azureFoothills|merchant|5').line).toBe('Ask what the caravans brought');
    expect(near('towns', 'azureFoothills|monk|5').line).toBe('Ask about the festivals');
    expect(near('towns', 'redDust|auctioneer|5').line).toBe('Ask what goes under the hammer');
    // No market in the engine's Valley: whoever keeps a stall there only talks.
    expect(near('towns', 'soulValley|stallholder|5').line).toBe('Speak');
  });

  it('sends for the doctor when they are hurt, once and for the website’s fee', () => {
    open((s) => s.buffs.push({ id: 'poisoned', name: 'Poisoned', kind: 'injury', modifiers: [], remainingSec: 5000 }));
    const home = speak('towns', KEEPER).page!;
    const before = state().spiritStones;
    const after = answer('towns', KEEPER, press(home, 'doctor').id);
    expect(state().buffs.some((b) => b.id === 'poisoned')).toBe(false);
    expect(before - state().spiritStones).toBe(doctorFee(1));
    expect(after.page!.buttons.some((b) => b.id === 'doctor')).toBe(false);
  });

  it('is asked at the counter where a thing is found, and comes back to the counter', () => {
    open();
    const ask = answer('towns', KEEPER, press(speak('towns', KEEPER).page, 'ask').id).page!;
    expect(ask.title).toBe('Ask where something is found');
    const ores = answer('towns', KEEPER, press(ask, 'ask:of:azureFoothills:ore').id).page!;
    const told = answer('towns', KEEPER, press(ores, 'ask:it:').id).page!;
    expect(told.title).toBe(ITEMS.copper_ore.name);
    expect(told.text[0]).toMatch(/^“.+”$/);
    expect(answer('towns', KEEPER, press(ask, 'home').id).page!.title).toBe('The market');
    // Nobody but the market's keeper is asked.
    expect(answer('towns', GUARD, 'ask').page!.title).toBe('The request board');
  });

  it('serves tea and one rumour a day', () => {
    open();
    const tea = 'azureFoothills|teaMaster|2';
    const home = speak('towns', tea).page!;
    const cup = answer('towns', tea, press(home, 'tea:').id).page!;
    const drunk = answer('towns', tea, press(cup, 'order:').id);
    expect(drunk.toast).toContain('You sit a while over');
    expect(drunk.page!.notes.join(' ')).toContain('is still with you');
    const heard = answer('towns', tea, 'listen');
    expect(state().wilds!.rumours).toHaveLength(1);
    expect(press(heard.page, 'listen')).toMatchObject({ can: false });
    answer('towns', tea, 'listen');
    expect(state().wilds!.rumours).toHaveLength(1);
    expect(answer('towns', tea, press(heard.page, 'forget:').id).page!.buttons.some((b) => b.id.startsWith('forget'))).toBe(false);
  });

  it('hears from the tea master what the land hides, does there what their own page does, and comes back to the tea', () => {
    open((s) => { s.player.realm = 8; });
    const tea = 'azureFoothills|teaMaster|2';
    const told = answer('towns', tea, press(speak('towns', tea).page!, 'hidden>').id).page!;
    const own = speak('self', 'hidden').page!;
    expect([told.title, told.text]).toEqual([own.title, own.text]);
    expect(told.buttons.map((b) => b.id)).toEqual([...own.buttons.map((b) => `hidden>${b.id}`), 'home']);
    const stones = answer('towns', tea, 'hidden>stones').page!;
    expect(stones.title).toBe(answer('self', 'hidden', 'stones').page!.title);
    expect(answer('towns', tea, 'hidden>home').page!.title).toBe(told.title);
    expect(press(answer('towns', tea, 'home').page!, 'hidden>').label).toBe('Ask what this land hides');
    expect(speak('towns', KEEPER).page!.buttons.some((b) => b.id.startsWith('hidden'))).toBe(false);
  });

  it('takes a request from the board, pays it once when the goods are handed over, and keeps it through a save', () => {
    open();
    const wants = boardFor(state(), 'cloudrest').find((r) => r.kind === 'deliver')!;
    const home = speak('towns', GUARD).page!;
    expect(home.title).toBe('The request board');
    const taken = answer('towns', GUARD, `accept:${wants.id}`).page!;
    expect(press(taken, `hand:${wants.id}`)).toMatchObject({ can: false, under: expect.stringContaining(`of ${wants.qty}`) });
    // Written as the account keeps it, and opened again by the website's own reader.
    const kept = upgradeRaw(JSON.parse(steam.row('')), 'cloud');
    expect(kept.wilds!.requests.map((r) => r.id)).toEqual([wants.id]);
    kept.bank[wants.target] = wants.qty;
    reopen(kept);
    const before = state().spiritStones;
    const paid = answer('towns', GUARD, `hand:${wants.id}`);
    expect(paid.toast).toContain('Request done');
    expect(state().spiritStones).toBe(before + wants.pay);
    answer('towns', GUARD, `hand:${wants.id}`);
    answer('towns', GUARD, `accept:${wants.id}`);
    expect(state().spiritStones).toBe(before + wants.pay);
    expect(state().wilds!.requests).toHaveLength(0);
  });

  it('asks the board’s guard what threatens the town, after a press on the board too, and comes back to it', () => {
    open();
    const board = speak('towns', GUARD).page!;
    const taken = answer('towns', GUARD, press(board, 'accept:').id).page!;
    for (const page of [board, taken]) {
      const watch = answer('towns', GUARD, press(page, 'watch>').id).page!;
      expect(watch.sub).toBe('What the watch knows');
      const deeper = answer('towns', GUARD, press(watch, 'watch>prowl').id).page!;
      const again = answer('towns', GUARD, press(deeper, 'watch>home').id).page!;
      expect(again).toEqual(watch);
      const back = answer('towns', GUARD, press(again, 'home').id).page!;
      expect(back.title).toBe('The request board');
      expect(back.buttons.some((b) => b.id === 'watch>')).toBe(true);
    }
  });

  it('takes a disciple in by the exam, asked twice, and only by the sect’s own rules', () => {
    open((s) => (s.player.karma = 0));
    const home = speak('elder', HEAD).page!;
    const ask = answer('elder', HEAD, press(home, 'ask').id).page!;
    expect(ask.title).toBe(SECT_BY_ID.azureCloud.name);
    const exam = answer('elder', HEAD, press(ask, 'exam').id).page!;
    expect(state().sect.id).toBeNull();
    const joined = answer('elder', HEAD, press(exam, 'join').id);
    expect(joined.toast).toContain('You pass the entrance exam');
    expect(state().sect.id).toBe('azureCloud');
    expect(joined.page!.buttons.map((b) => b.id)).toEqual(['missions', 'treasury', 'rank', 'pavilion', 'bouts', 'leave']);
    // Karma too low for a righteous sect, and one sect at a time.
    open((s) => (s.player.karma = -90));
    expect(press(answer('elder', HEAD, 'ask').page, 'exam').can).toBe(false);
    answer('elder', HEAD, 'join');
    expect(state().sect.id).toBeNull();
  });

  /** A disciple of the Azure Cloud Sect, joined through its door, then changed. */
  function disciple(change: (s: GameState) => void) {
    open((s) => (s.player.karma = 0));
    answer('elder', HEAD, 'join');
    const s = state();
    change(s);
    reopen(s);
  }

  it('claims a finished mission once, and counts a delivery’s goods', () => {
    disciple((s) => {
      s.sect.missions[0] = { uid: 900, type: 'deliver', target: 'spirit_grass', stat: null, qty: 5, base: 0, contribution: 60, stones: 40 };
      s.bank.spirit_grass = 7;
    });
    const page = answer('elder', HEAD, 'mission:900').page!;
    const before = state();
    const claimed = answer('elder', HEAD, press(page, 'claim').id);
    expect(claimed.toast).toContain('Mission complete');
    expect(state().bank.spirit_grass).toBe(2);
    expect(state().spiritStones).toBe(before.spiritStones + 40);
    expect(state().sect.contribution).toBeGreaterThanOrEqual(before.sect.contribution + 60);
    const after = state();
    answer('elder', HEAD, 'claim:900');
    expect(state().spiritStones).toBe(after.spiritStones);
  });

  it('claims every finished mission that only pays at one press, and leaves the deliveries to be handed over', () => {
    const paid = { type: 'cultivate' as const, target: '', stat: null, qty: 0, base: 0, contribution: 60, stones: 40 };
    disciple((s) => {
      s.sect.missions = [{ ...paid, uid: 900 }, { ...paid, uid: 901 }, { uid: 902, type: 'deliver', target: 'spirit_grass', stat: null, qty: 5, base: 0, contribution: 60, stones: 40 }];
      s.bank.spirit_grass = 7;
    });
    const before = state();
    const board = answer('elder', HEAD, 'missions').page!;
    expect(press(board, 'claimAll').label).toBe('Claim the 2 finished missions');
    const told = answer('elder', HEAD, 'claimAll');
    expect(state().spiritStones).toBe(before.spiritStones + 80);
    expect(state().bank.spirit_grass).toBe(7);
    expect(told.page!.buttons.map((b) => b.id)).toContain('mission:902');
    expect(told.page!.buttons.map((b) => b.id)).not.toContain('claimAll');
    answer('elder', HEAD, 'claimAll');
    expect(state().spiritStones).toBe(before.spiritStones + 80);
  });

  it('says what the next rank opens, and gives as many of a thing as their contribution pays for', () => {
    disciple((s) => {
      s.sect.rank = 1;
      s.sect.contribution = 60 * 37 + 5;
    });
    const opens = nextRankOpens(state())!;
    expect(opens.length).toBeGreaterThan(0);
    for (const x of opens) expect(answer('elder', HEAD, 'rank').page!.notes.join(' ')).toContain(x.replaceAll("'", '’'));
    const goods = answer('elder', HEAD, 'goods:All:0:base_consolidation_pill').page!;
    expect(goods.buttons.map((b) => b.id.split(':')[1])).toEqual(expect.arrayContaining(['1', '5', '10', '37']));
    answer('elder', HEAD, press(goods, 'take:37:').id);
    expect(state().bank.base_consolidation_pill).toBe(37);
    expect(state().sect.contribution).toBe(5);
  });

  it('exchanges contribution in the treasury within their rank, and raises them when it is earned', () => {
    disciple((s) => {
      s.sect.rank = 0;
      s.sect.contribution = 250;
      s.sect.totalContribution = 250;
    });
    const took = answer('elder', HEAD, 'take:1:All:0:base_consolidation_pill');
    expect(state().bank.base_consolidation_pill).toBe(1);
    expect(state().sect.contribution).toBe(190);
    expect(took.page!.title).toBe(ITEMS.base_consolidation_pill.name);
    answer('elder', HEAD, 'take:1:All:0:core_condensing_pill');
    expect(state().bank.core_condensing_pill).toBeUndefined();
    const rank = answer('elder', HEAD, 'rank').page!;
    expect(answer('elder', HEAD, press(rank, 'promote').id).toast).toContain('Outer Disciple');
    expect(state().sect.rank).toBe(1);
  });

  it('lets a disciple go only after asking, and shuts the gate behind them', () => {
    disciple(() => {});
    const leave = answer('elder', HEAD, 'leave').page!;
    for (const cost of leavingCosts(state())) expect(leave.text.join(' ')).toContain(cost.replaceAll("'", '’'));
    expect(state().sect.id).toBe('azureCloud');
    const said = [...leave.text, ...leave.notes].join(' ');
    for (const cost of leavingCosts(state())) expect(said).toContain(cost.replaceAll("'", '’'));
    const gone = answer('elder', HEAD, press(leave, 'gone').id);
    expect(state().sect.id).toBeNull();
    expect(gone.page!.notes.join(' ')).toContain('do not open to you again');
    expect(press(answer('elder', HEAD, 'ask').page, 'exam').can).toBe(false);
  });

  it('says who will mind a betrayal before it is done, and nothing of it when they leave with a blessing', () => {
    const minds = COMPANIONS.map((c) => c.id).find((id) => takes((CAST_NATURES[id] ?? []).map((n) => NATURE_BY_ID[n]), 'betray') < 0)!;
    const known = (s: GameState) => { s.companions.met = [...s.companions.met, minds]; s.companions.affinity[minds] = 100; };
    disciple(known);
    const line = deedOutlookLine(state(), 'betray');
    expect(line).toBeTruthy();
    expect(answer('elder', HEAD, 'leave').page!.notes.join(' ')).toContain(line!);
    disciple((s) => { known(s); s.player.realm = 12; });
    const blessed = answer('elder', HEAD, 'leave').page!;
    expect(blessed.text.join(' ')).toContain('blessing');
    expect(blessed.notes.join(' ')).not.toContain(line!);
  });

  it('lists their own pages in three parts, those that are open and the next to open, and each leads to its page and back', () => {
    const own = (b: string) => answer('self', 'all', b).page!;
    open((s) => { s.player.realm = 0; s.player.stage = 1; });
    const few = speak('self', 'all').page!;
    expect(few.buttons.length).toBeLessThanOrEqual(3);
    for (const b of few.buttons) expect(own(b.id).notes.length, b.id).toBeLessThanOrEqual(1);
    open((s) => { s.player.realm = 8; s.tutorial.announced = UNLOCKS.map((u) => u.key); });
    const parts = speak('self', 'all').page!.buttons;
    expect(parts.map((b) => b.id)).toEqual(['part:self', 'part:house', 'part:road']);
    const titles = new Map<string, string>();
    for (const part of parts) {
      const page = own(part.id);
      expect(page.buttons.length).toBeLessThanOrEqual(12);
      expect(page.buttons.at(-1)!.id).toBe('all');
      for (const b of page.buttons.slice(0, -1)) {
        const opened = own(b.id);
        expect(titles.has(b.id), b.id).toBe(false);
        titles.set(b.id, opened.title);
        for (const x of opened.buttons) expect(x.id.startsWith(`${b.id}>`), x.id).toBe(true);
        expect(opened.title).toBe(speak('self', b.id).page!.title);
      }
    }
    expect([...titles.keys()]).toEqual(['deeds', 'bag', 'arts', 'body', 'soul', 'sit', 'treasure', 'read', 'home', 'people', 'line', 'beast', 'gu', 'clan', 'ownSect', 'delve', 'fight', 'boss', 'hidden']);
    expect(own('all').title).toBe('What is yours');
    for (const bad of ['part:', 'part:constructor', 'part:toString', 'constructor', 'gone>x', '']) expect(() => answer('self', 'all', bad), bad).not.toThrow();
  });

  const check = (pages: Page[]) => {
    for (const p of pages) {
      expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
      expect(new Set(p.buttons.map((b) => b.id)).size, p.title).toBe(p.buttons.length);
      const said = [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
      expect(said).not.toMatch(/undefined|NaN|\[object|\p{Extended_Pictographic}/u);
    }
  };
  it('has a page for every town that fits the screen and says everything in letters', () => {
    for (const town of SETTLEMENTS.filter((t) => (REGION_MAP_BY_ID[t.regionId]?.realmReq ?? 99) <= 8)) {
      open((s) => {
        s.player.realm = 8;
        s.map.regionId = town.regionId;
        s.spiritStones = 1e9;
        for (const id of Object.keys(ITEMS).slice(0, 60)) s.bank[id] = 12;
      });
      for (const look of ['stallholder', 'teaMaster', 'host', 'guard']) {
        const id = `${town.regionId}|${look}|0`;
        const page = speak('towns', id).page;
        const pages = page ? walk('towns', id, page) : [];
        if (page) check(pages);
        // The name of a thing is the whole of its button, and what it costs stands under it: 42 letters fit.
        if (page) expect(pages.flatMap((p) => p.buttons.filter((b) => b.label.length > 42).map((b) => `${p.title}: ${b.label}`))).toEqual([]);
        if (!page) expect(town.venues).not.toContain(look === 'teaMaster' ? 'teahouse' : look === 'host' ? 'restaurant' : 'market');
      }
    }
  }, 60_000);

  it('has a page for every old sect that fits the screen and says everything in letters', () => {
    for (const sect of MORTAL_SECTS) {
      open((s) => {
        s.player.karma = sect.karmaMax !== undefined ? -50 : 50;
        s.map.regionId = Object.keys(REGION_MAP_BY_ID).find((r) => REGION_MAP_BY_ID[r].heldBy === sect.id)!;
        s.player.realm = 8;
      });
      const elder = ELDERS.find((e) => e.sect === sect.id)!.id;
      check(walk('elder', elder, speak('elder', elder).page!));
      answer('elder', elder, 'join');
      expect(state().sect.id, sect.name).toBe(sect.id);
      check(walk('elder', elder, speak('elder', elder).page!));
    }
  }, 60_000);
});
