import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TECHNIQUES } from '../data/combat';
import { DISCIPLINE_BY_ID } from '../data/disciplines';
import { itemName } from '../data/itemNames';
import { PAVILION_FLOORS, pavilionRankRequired, pavilionStock, pavilionUpgradeCost } from '../data/pavilion';
import { SECT_BY_ID, SECT_RANKS } from '../data/sects';
import { upgradeRaw } from '../engine/save';
import type { GameState } from '../engine/state';
import { shopCost } from '../engine/systems/sect';
import * as steam from './engine';
import type { Came, Page } from './page';

// A sect's Scripture Pavilion and its tournaments, pressed as the client presses them, through an elder of the Azure Cloud Sect.

const HEAD = 'luChangfeng';
const DAY = 86_400_000;
const answer = (button: string) => JSON.parse(steam.answer('elder', HEAD, button)) as Came;
const home = () => (JSON.parse(steam.speak('elder', HEAD)) as Came).page!;
const state = () => JSON.parse(steam.stateJson()) as GameState;

function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
/** A disciple of the Azure Cloud Sect, joined through its door, then changed. */
function disciple(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const made = state();
  made.player.realm = 1;
  made.player.stage = 7;
  made.player.karma = 0;
  reopen(made);
  answer('join');
  const s = state();
  expect(s.sect.id).toBe('azureCloud');
  change(s);
  reopen(s);
}
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page?.buttons.map((x) => x.id).join(', ')}`);
  return b;
};
/** What these presses may change. */
const held = () => {
  const s = state();
  return { sect: s.sect, stones: s.spiritStones, bank: s.bank, manuals: s.player.learnedManuals, arts: s.player.learnedTechniques };
};
const kept = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud');

describe('the pavilion and the tournaments of a sect in the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-24T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('opens the next floor for its price and rank, one floor a press', () => {
    const price = pavilionUpgradeCost(1);
    disciple((s) => {
      s.sect.rank = 4;
      s.sect.contribution = price + pavilionUpgradeCost(2);
    });
    expect(press(home(), 'pavilion').under).toContain('Floor 1 of 9');
    const page = answer('pavilion').page!;
    const opened = answer(press(page, 'pavilion:open').id);
    expect(opened.toast).toContain('second floor');
    expect(state().sect).toMatchObject({ pavilionFloor: 2, contribution: pavilionUpgradeCost(2) });
    expect(press(opened.page, 'pavilion:open').id).toBe('pavilion:open:3');
    // The old page's button again: not a floor more.
    answer('pavilion:open:2');
    expect(state().sect).toMatchObject({ pavilionFloor: 2, contribution: pavilionUpgradeCost(2) });
    expect(kept().sect.pavilionFloor).toBe(2);
  });

  it('keeps a floor sealed without the contribution or the rank, and says which rank', () => {
    disciple((s) => {
      s.sect.rank = 0;
      s.sect.contribution = pavilionUpgradeCost(1) - 1;
    });
    const before = held();
    expect(press(answer('pavilion').page, 'pavilion:open').can).toBe(false);
    answer('pavilion:open:2');
    expect(held()).toEqual(before);
    disciple((s) => {
      s.sect.rank = 0;
      s.sect.pavilionFloor = 2;
      s.sect.contribution = 1e9;
    });
    expect(pavilionRankRequired(3)).toBeGreaterThan(0);
    const sealed = press(answer('pavilion').page, 'pavilion:open');
    expect(sealed).toMatchObject({ can: false, under: `${SECT_RANKS[pavilionRankRequired(3)].name} to unseal` });
    answer(sealed.id);
    expect(state().sect.pavilionFloor).toBe(2);
  });

  it('teaches an art and a manual off the shelves, each once and for the pavilion’s price', () => {
    disciple((s) => {
      s.sect.contribution = 5000;
      s.player.learnedTechniques = s.player.learnedTechniques.filter((id) => TECHNIQUES[id].innate);
    });
    const floor = answer(press(answer('pavilion').page, 'pavilion:floor:1').id).page!;
    for (const kind of ['technique', 'manual'] as const) {
      const shelf = answer(press(floor, `pavilion:shelf:1:${kind}`).id).page!;
      const known = kind === 'manual' ? state().player.learnedManuals : state().player.learnedTechniques;
      const e = pavilionStock().find((x) => x.floor === 1 && x.kind === kind && !known.includes(x.id) && shelf.buttons.some((b) => b.id.endsWith(x.key)))!;
      const read = answer(press(shelf, `pavilion:read:1:${kind}:0:${e.key}`).id).page!;
      expect(read.sub).toBe(`${e.cost} contribution`);
      expect(read.notes.join(' ')).not.toContain('under Techniques');
      const before = state().sect.contribution;
      const study = press(read, 'pavilion:study');
      const studied = answer(study.id);
      expect(studied.toast).toContain(`You study ${e.name}`);
      expect(studied.page!.buttons.some((b) => b.id.startsWith('pavilion:study'))).toBe(false);
      expect(state().sect.contribution).toBe(before - e.cost);
      const after = held();
      expect(kind === 'manual' ? after.manuals : after.arts).toEqual([...known, e.id]);
      answer(study.id);
      expect(held()).toEqual(after);
      const saved = kept().player;
      expect(kind === 'manual' ? saved.learnedManuals : saved.learnedTechniques).toContain(e.id);
    }
  });

  it('teaches nothing from a floor above theirs, nothing unpaid for, and no art to the Self-Taught', () => {
    const art = pavilionStock().find((e) => e.floor === 1 && e.id === 'cloudPiercingThrust')!;
    const above = pavilionStock().find((e) => e.floor === 5)!;
    const without = (s: GameState) => (s.player.learnedTechniques = s.player.learnedTechniques.filter((id) => id !== art.id));
    disciple((s) => {
      s.sect.contribution = 1e6;
      without(s);
    });
    let before = held();
    for (const bad of [`pavilion:study:5:all:0:${above.key}`, `pavilion:read:5:all:0:${above.key}`, 'pavilion:study:1:all:0:manual:none', 'pavilion:study', 'pavilion:shelf:99:x:NaN', 'pavilion:floor:-1', 'pavilion:take:0:base_consolidation_pill', 'pavilion:nonsense'])
      expect(answer(bad).page, bad).not.toBeNull();
    expect(held()).toEqual(before);
    disciple((s) => {
      s.sect.contribution = art.cost - 1;
      without(s);
    });
    before = held();
    expect(press(answer(`pavilion:read:1:technique:0:${art.key}`).page, 'pavilion:study').can).toBe(false);
    answer(`pavilion:study:1:technique:0:${art.key}`);
    expect(held()).toEqual(before);
    disciple((s) => {
      s.sect.contribution = 1e6;
      s.legacy.discipline = 'selfTaught';
      without(s);
    });
    before = held();
    expect(press(answer(`pavilion:read:1:technique:0:${art.key}`).page, 'pavilion:study')).toMatchObject({ can: false, under: DISCIPLINE_BY_ID.selfTaught.refusal });
    expect(answer(`pavilion:study:1:technique:0:${art.key}`).toast).toBe(DISCIPLINE_BY_ID.selfTaught.refusal);
    expect(held()).toEqual(before);
  });

  it('exchanges for the sect’s own teachings at a disciple’s price, within their rank', () => {
    const { library } = SECT_BY_ID.azureCloud;
    const open = library.find((e) => e.itemId === 'tech_sword_crescent')!;
    const late = library.find((e) => e.itemId === 'tech_ten_thousand')!;
    disciple((s) => {
      s.sect.rank = open.rank;
      s.sect.contribution = shopCost('library', open) + 1;
    });
    const own = answer(press(answer('pavilion').page, 'pavilion:own').id).page!;
    const book = answer(press(own, `pavilion:book:0:${open.itemId}`).id).page!;
    const took = answer(press(book, 'pavilion:take').id);
    expect(took.toast).toContain('You exchange');
    expect(state().bank[open.itemId]).toBe(1);
    expect(state().sect.contribution).toBe(1);
    expect(kept().bank[open.itemId]).toBe(1);
    const before = held();
    expect(press(took.page, 'pavilion:take').can).toBe(false);
    answer(`pavilion:take:0:${open.itemId}`);
    expect(held()).toEqual(before);
    disciple((s) => {
      s.sect.rank = open.rank;
      s.sect.contribution = 1e9;
    });
    expect(answer(`pavilion:book:0:${late.itemId}`).page!.buttons.map((b) => b.id)).toEqual(['pavilion:own:0']);
    answer(`pavilion:take:0:${late.itemId}`);
    expect(state().bank[late.itemId]).toBeUndefined();
  });

  it('fights the Outer Tournament once a day, asked first, and tells it bout by bout and once', () => {
    disciple();
    let champion = false;
    for (let day = 0; day < 40 && !champion; day++) {
      const s = state();
      // The next day, with nothing lived through in between.
      vi.setSystemTime(Date.now() + DAY);
      s.lastUpdate = Date.now();
      // From the second day they are far ahead of every rival, so that one day is a champion's.
      if (day) {
        s.player.realm = 4;
        for (const r of Object.values(s.rivals)) r.setback = 5;
      }
      reopen(s);
      const page = answer(press(home(), 'bouts').id).page!;
      const before = held();
      const ask = answer(press(page, 'bouts:ask:outer').id).page!;
      expect(ask.text.join(' ')).toContain('Enter the Outer Tournament?');
      expect(held()).toEqual(before);
      const fight = press(ask, 'bouts:fight:outer');
      const told = answer(fight.id);
      const after = held();
      expect(told.page!.text).toHaveLength(3);
      for (const line of told.page!.text) expect(line).toMatch(/^Round \d: .+\. (Victory|Defeat) in \d+s, you at \d+% vitality and they at \d+%\.$/);
      const won = told.page!.text.filter((l) => l.includes('Victory')).length;
      expect(told.page!.sub).toBe(`${won} of 3 bouts won`);
      expect(told.page!.notes[0]).toBe(`You won ${(after.sect.contribution - before.sect.contribution).toLocaleString()} contribution and ${(after.stones - before.stones).toLocaleString()} spirit stones.`);
      expect(told.toast).not.toContain('Outer Tournament:');
      champion = won === 3;
      expect(told.page!.notes.some((n) => n.startsWith('Champion!'))).toBe(champion);
      if (champion) {
        const prize = Object.keys(after.bank).find((id) => after.bank[id] > (before.bank[id] ?? 0))!;
        expect(told.page!.notes[1]).toContain(itemName(prize));
      } else expect(after.bank).toEqual(before.bank);
      // Again the same day: refused in the website's words, and the report is not told twice.
      const again = answer(fight.id);
      expect(again.toast).toBe('Fought today. The next opens tomorrow.');
      expect(again.page!.title).toBe('The tournaments');
      expect(press(again.page, 'bouts:ask:outer')).toMatchObject({ can: false, under: 'Fought today. The next opens tomorrow.' });
      expect(held()).toEqual(after);
      expect(kept().sect.tournamentDate).toBe(after.sect.tournamentDate);
    }
    expect(champion).toBe(true);
  });

  it('opens the Inner and Elder tournaments by rank, with an elder’s test at the end of the Elder', () => {
    disciple((s) => (s.sect.rank = 0));
    const before = held();
    const page = answer('bouts').page!;
    expect(press(page, 'bouts:ask:inner')).toMatchObject({ can: false, under: expect.stringContaining('Opens to') });
    for (const bad of ['bouts:fight:inner', 'bouts:fight:elder', 'bouts:fight:constructor', 'bouts:fight', 'bouts:ask:none']) expect(answer(bad).page!.title).toBe('The tournaments');
    expect(held()).toEqual(before);
    disciple((s) => (s.sect.rank = 3));
    expect(answer('bouts:fight:inner').page!.text).toHaveLength(4);
    expect(press(answer('bouts').page, 'bouts:ask:inner').under).toBe('Fought this week. The next opens on Monday.');
    const elder = answer('bouts:fight:elder').page!;
    expect(elder.text).toHaveLength(5);
    expect(elder.text[4]).toMatch(/^The test: Elder .+/);
    expect(press(answer('bouts').page, 'bouts:ask:elder').under).toBe('Fought this month. The next opens on the first.');
  });

  it('keeps the tournaments shut until the Martial Stage is, and says what opens it', () => {
    disciple((s) => {
      s.tutorial.announced = [...s.tutorial.announced.filter((p) => p !== 'martial'), 'sect'];
      s.player.stage = 2;
    });
    const page = answer('bouts').page!;
    expect(page.buttons.map((b) => b.id)).toEqual(['home']);
    expect(page.notes.join(' ')).toMatch(/^Reach .+ before the tournaments are open to you\.$/);
    const before = held();
    answer('bouts:fight:outer');
    expect(held()).toEqual(before);
  });

  it('fits every page on the screen and says everything in letters', () => {
    for (const floor of [1, 5, PAVILION_FLOORS]) {
      disciple((s) => {
        s.sect.rank = 4;
        s.sect.pavilionFloor = floor;
        s.sect.contribution = 1e9;
      });
      const pages: Page[] = [];
      const seen = new Set<string>();
      const queue = home().buttons.filter((b) => /^(pavilion|bouts)/.test(b.id));
      expect(queue.map((b) => b.id)).toEqual(['pavilion', 'bouts']);
      while (queue.length) {
        const b = queue.shift()!;
        if (seen.has(b.id) || !b.can || /^home$|^(pavilion:(open|study|take)|bouts:fight)\b/.test(b.id)) continue;
        seen.add(b.id);
        const page = answer(b.id).page!;
        pages.push(page);
        queue.push(...page.buttons);
      }
      pages.push(answer('bouts:fight:elder').page!);
      // Every scripture of the floors they have, and every teaching, can be come to by pressing.
      for (const e of pavilionStock()) expect([...seen].some((id) => id.startsWith('pavilion:read') && id.endsWith(e.key)), e.key).toBe(e.floor <= floor);
      for (const e of SECT_BY_ID.azureCloud.library) expect([...seen].some((id) => id.startsWith('pavilion:book') && id.endsWith(e.itemId)), e.itemId).toBe(true);
      for (const p of pages) {
        expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
        expect(new Set(p.buttons.map((b) => b.id)).size, p.title).toBe(p.buttons.length);
        const said = [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
        expect(said).not.toMatch(/undefined|NaN|\[object|\p{Extended_Pictographic}|—/u);
      }
    }
  }, 60_000);
});
