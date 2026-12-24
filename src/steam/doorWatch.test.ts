import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MONSTERS } from '../data/combat';
import { invasionForce } from '../data/invasions';
import { TERROR_BY_REGION, TERROR_LAIR } from '../data/terrors';
import { upgradeRaw } from '../engine/save';
import { freshRenown, type GameState } from '../engine/state';
import { coronationCost } from '../engine/systems/arcs';
import { townBuyPrice, townRentPrice } from '../engine/systems/clan';
import { blackLots, heroOffer } from '../engine/systems/renown';
import * as steam from './engine';
import type { Came, Page } from './page';

// What a guard tells of the watch, pressed as the client presses it, past the request board.

const NOW = Date.parse('2026-12-24T10:00:00Z');
const H = 3_600_000;
const LAND = 'azureFoothills';
const TOWN = 'cloudrest';
let guard = `${LAND}|guard|5`;
const answer = (button: string) => JSON.parse(steam.answer('towns', guard, button)) as Came;
/** A press on the watch's own pages: the dispatcher's prefix is put on, as it is on the buttons the client is sent. */
const watch = (button: string) => answer(`watch>${button}`);
const board = () => (JSON.parse(steam.speak('towns', guard)) as Came).page!;
const home = () => watch('').page!;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const kept = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud');

function open(change: (s: GameState) => void = () => {}, land = LAND) {
  guard = `${land}|guard|5`;
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  s.player.realm = 1;
  s.player.stage = 7;
  s.spiritStones = 5000;
  s.player.hp = 1e9;
  s.map.regionId = land;
  s.tutorial.announced = [...s.tutorial.announced, 'world', 'combat'];
  s.invasion.nextAt = NOW + 9 * H;
  s.renown = freshRenown();
  change(s);
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
const besieged = (s: GameState, townId = TOWN, regionId = LAND) => {
  s.invasion.active = { kind: 'beasts', townId, regionId, force: invasionForce(regionId), startedAt: NOW, endsAt: NOW + 2 * H };
};
const clanned = (s: GameState) => {
  s.tutorial.announced = [...s.tutorial.announced, 'clan'];
  s.clan = { ...s.clan, founded: true, name: 'The Wei Clan', day: 0 };
};
const button = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(`watch>${start}`));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page?.buttons.map((x) => x.id).join(', ')}`);
  return b;
};
const has = (page: Page | null, start: string) => !!page?.buttons.some((x) => x.id.startsWith(`watch>${start}`));
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
/** All that these presses may change. */
const held = () => {
  const s = state();
  return { action: s.action, stones: s.spiritStones, bank: s.bank, invasion: s.invasion, renown: s.renown, arcs: s.arcs, clan: s.clan, hp: s.player.hp };
};

describe('the town watch in the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
  });
  afterEach(() => vi.useRealTimers());

  it('lets no siege come to somebody born here until they have asked the watch, and then lets it come', () => {
    const born = (s: GameState) => {
      s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'combat' && k !== 'world');
      s.invasion.nextAt = 0;
      s.stats.cycles = 3; // the website opens its Combat page at the third
    };
    const later = (hours: number) => {
      vi.setSystemTime(Date.now() + hours * H);
      steam.tick();
      return state().invasion;
    };
    open(born);
    expect(later(200)).toMatchObject({ nextAt: 0, active: null });
    const watch = answer('watch>').page!;
    expect(watch.notes.join(' ')).toContain('Ask any guard who keeps a board to hold the gate.');
    expect(kept().tutorial.announced).toEqual(expect.arrayContaining(['combat', 'world']));
    const { nextAt } = later(0.01);
    expect(nextAt).toBeGreaterThan(Date.now());
    later((nextAt - Date.now()) / H - 0.1);
    expect(later(0.2).active).not.toBeNull();
    // The call to arms names somebody who is there, and no page of the website's.
    const call = (JSON.parse(steam.view()) as { log: { text: string }[] }).log.map((l) => l.text).find((l) => l.includes('or the town falls'))!;
    expect(call).toContain('Ask a guard who keeps a board to let you hold the gate, within 3 hours');
    expect(call).not.toContain('page');
    // Asked before fighting is open to them, the watch only answers.
    open((s) => {
      born(s);
      s.player.realm = 0;
      s.player.stage = 1;
      s.stats.cycles = 0;
      s.tutorial.announced.push('world');
    });
    answer('watch>');
    expect(state().tutorial.announced).not.toContain('combat');
  }, 30_000); // more than 200 hours are played through

  it('says there is no siege when there is none, and offers no gate', () => {
    open();
    expect(board().buttons.some((b) => b.id === 'watch>')).toBe(true);
    const page = home();
    expect(page.text.join(' ')).toContain('No siege');
    expect(has(page, 'gate')).toBe(false);
    const before = held();
    expect(watch('defend').toast).toBe('No town is besieged.');
    expect(held()).toEqual(before);
  });

  it('tells of a host on its way, and of a town that fell', () => {
    open((s) => {
      s.invasion.coming = { kind: 'demons', townId: TOWN, from: 'willowmere' };
      s.invasion.nextAt = NOW + H;
      s.invasion.fallen = { [TOWN]: NOW + 5 * H };
    });
    const said = home().text.join(' ');
    expect(said).toMatch(/A demon incursion gathers in .+, marching on Cloudrest Town\. It reaches the gate in about 1 h/);
    expect(said).toContain('shut for 5h 0m more');
  });

  it('sends them out to the gate, once, and it is kept', () => {
    open((s) => besieged(s));
    const page = watch('gate').page!;
    expect(page.sub).toBe('2h 0m before it falls');
    const force = state().invasion.active!.force;
    expect(words(page)).toContain(MONSTERS[force[force.length - 1]].name);
    const out = answer(button(page, 'defend').id);
    expect(state().action).toEqual({ type: 'invasion', index: 0 });
    expect(out.toast).toContain('You go out to meet');
    expect(has(out.page, 'defend')).toBe(false);
    expect(out.page!.text[0]).toContain(`1 of ${force.length}`);
    const before = held();
    expect(watch('defend').toast).toBe('You are already at the gate.');
    expect(held()).toEqual(before);
    expect(kept().invasion.active?.townId).toBe(TOWN);
  });

  it('keeps the hurt and the sealed from the gate, and says why', () => {
    open((s) => {
      besieged(s, 'reedmoor', 'willowmere');
      s.player.hp = 1;
    });
    expect(home().text.join(' ')).toContain('Reedmoor Landing');
    let before = held();
    expect(button(watch('gate').page, 'defend')).toMatchObject({ can: false, under: expect.stringContaining('half your vitality') });
    watch('defend');
    expect(held()).toEqual(before);
    open((s) => {
      besieged(s);
      s.seclusion = { ...s.seclusion, termId: 'week', startedDay: 0, startedWorldSec: 0 };
    });
    before = held();
    expect(watch('defend').toast).toContain('sealed');
    expect(held()).toEqual(before);
  });

  it('posts a puppet from the ring as warden, and calls it home', () => {
    open((s) => {
      s.bank = { puppet_bronzeGuardian: 1, puppet_bladePuppet: 1 };
      besieged(s);
    });
    answer(button(watch('warden:0').page, 'post:puppet_bronzeGuardian').id);
    expect(held()).toMatchObject({ bank: { puppet_bladePuppet: 1 }, invasion: { guard: 'puppet_bronzeGuardian' } });
    expect(state().bank.puppet_bronzeGuardian ?? 0).toBe(0);
    watch('post:puppet_bronzeGuardian');
    watch('post:spirit_grass');
    watch('post:toString');
    expect(state().invasion.guard).toBe('puppet_bronzeGuardian');
    expect(words(watch('warden:0').page!)).toContain('Now: Bronze Guardian Puppet');
    watch('post:puppet_bladePuppet');
    expect(state().bank).toEqual({ puppet_bronzeGuardian: 1 });
    expect(kept().invasion.guard).toBe('puppet_bladePuppet');
    watch('recall');
    watch('recall');
    expect(held()).toMatchObject({ bank: { puppet_bronzeGuardian: 1, puppet_bladePuppet: 1 }, invasion: { guard: null } });
  });

  it('knows the land’s terror only as far as it is tracked, and never fights it from here', () => {
    const lair = TERROR_BY_REGION[LAND].lair;
    open();
    expect(words(watch('prowl').page!)).not.toContain(lair);
    open((s) => {
      s.wilds.terrors = { [LAND]: { tracks: TERROR_LAIR } };
    });
    const page = watch('prowl').page!;
    expect(words(page)).toContain(lair);
    expect(words(page)).toContain('Its habit');
    expect(page.notes.length).toBeGreaterThan(2);
    expect(page.buttons.map((b) => b.id)).toEqual(['watch>home']);
  });

  it('gives a hero one request, takes it back when done, and pays once', () => {
    open((s) => {
      s.renown.lands = { [LAND]: { fame: 70, infamy: 0 } };
    });
    const offer = heroOffer(state())!;
    const page = watch('name').page!;
    expect(page.title).toBe('Here you are Famed');
    expect(words(page)).toContain('10% off');
    answer(button(page, 'take').id);
    watch('take');
    expect(state().renown.hero).toMatchObject({ monsterId: offer.monsterId, qty: offer.qty });
    expect(kept().renown.hero?.monsterId).toBe(offer.monsterId);
    let before = held();
    expect(button(watch('name').page, 'hand').can).toBe(false);
    watch('hand');
    expect(held()).toEqual(before);
    const s = state();
    s.stats[`kill_${offer.monsterId}`] = offer.qty;
    steam.open(JSON.stringify(s));
    while (steam.catchUp(1000) < 1);
    watch('hand');
    expect(state().spiritStones).toBe(5000 + offer.stones);
    before = held();
    watch('hand');
    expect(held()).toEqual(before);
  });

  it('asks before a request is given up', () => {
    open((s) => {
      s.renown.lands = { [LAND]: { fame: 70, infamy: 0 } };
    });
    watch('take');
    const ask = watch('giveUp').page!;
    expect(state().renown.hero).not.toBeNull();
    answer(button(ask, 'drop').id);
    expect(state().renown.hero).toBeNull();
  });

  it('sells the notorious a lot off the black stall, once', () => {
    open((s) => {
      s.renown.lands = { [LAND]: { fame: 0, infamy: 80 } };
    });
    expect(words(watch('name').page!)).toContain('shut their doors');
    const lot = blackLots(state())[0];
    const row = button(watch('stall').page, `lot:${lot.id}`);
    answer(row.id);
    expect(state().spiritStones).toBe(5000 - lot.price);
    expect(state().bank[lot.itemId]).toBeGreaterThanOrEqual(lot.qty);
    const before = held();
    answer(row.id);
    watch('lot:0:nowhere:9');
    expect(held()).toEqual(before);
    open();
    expect(has(watch('name').page, 'stall')).toBe(false);
  });

  it('meets a nemesis who is back, after the odds are shown, and only once', () => {
    open((s) => {
      s.renown.nemesis = { name: 'Shen Du', why: 'whom you wronged', backDay: 999, heard: true, waitingSec: null };
    });
    let before = held();
    watch('meet');
    expect(held()).toEqual(before);
    open((s) => {
      s.renown.nemesis = { name: 'Shen Du', why: 'whom you wronged', backDay: 0, heard: true, waitingSec: s.time.worldSec };
    });
    expect(button(home(), 'name').under).toBe('Shen Du waits for you');
    const ask = watch('nemesis').page!;
    expect(ask.notes[0]).toMatch(/^Your odds: \d+(\.\d)?%\.$/);
    expect(state().renown.nemesis).not.toBeNull();
    expect(answer(button(ask, 'meet').id).toast).toContain('Shen Du');
    expect(state().renown.nemesis).toBeNull();
    before = held();
    watch('meet');
    expect(held()).toEqual(before);
  });

  it('puts a mask on and off, and has none to offer who never made one', () => {
    open();
    expect(has(watch('name').page, 'mask')).toBe(false);
    watch('wear:on');
    expect(state().renown.mask).toBeNull();
    open((s) => {
      s.renown.mask = { name: 'Grey Crane', on: false, lands: {}, exposed: false, relations: { affinity: {}, rivals: {} } as never };
    });
    answer(button(watch('mask').page, 'wear:on').id);
    watch('wear:on');
    expect(state().renown.mask?.on).toBe(true);
    answer(button(watch('mask').page, 'wear:off').id);
    expect(state().renown.mask?.on).toBe(false);
  });

  it('rents and buys the town for a founded clan, each once and for the engine’s price', () => {
    open((s) => {
      s.spiritStones = 1e9;
    });
    let before = held();
    for (const id of ['rent', 'buy', 'deeds', 'storm', 'charge']) watch(id);
    expect(held()).toEqual(before);
    open((s) => {
      clanned(s);
      s.spiritStones = 1e9;
    });
    const rent = townRentPrice(state(), TOWN);
    const price = townBuyPrice(state(), TOWN);
    answer(button(watch('town').page, 'rent').id);
    watch('rent');
    expect(held()).toMatchObject({ stones: 1e9 - rent, clan: { leases: [{ id: TOWN }] } });
    const ask = answer(button(watch('town').page, 'buy').id).page!;
    expect(state().clan.towns).toEqual([]);
    answer(button(ask, 'deeds').id);
    expect(held()).toMatchObject({ stones: 1e9 - rent - price, clan: { leases: [], towns: [{ id: TOWN, bought: true }] } });
    before = held();
    watch('deeds');
    watch('rent');
    expect(held()).toEqual(before);
    expect(kept().clan.towns[0].id).toBe(TOWN);
    expect(watch('town').page!.buttons.map((b) => b.id)).toEqual(['watch>home']);
  });

  it('storms the gate only at war with the sect that holds it, and once a day', () => {
    open(clanned);
    expect(has(watch('town').page, 'storm')).toBe(false);
    watch('charge');
    expect(state().clan.tryDay).toEqual({});
    open((s) => {
      clanned(s);
      s.ownSect.founded = true;
      s.ownSect.relations = { azureCloud: { regard: -50, pact: 'war', giftDay: -1, strikeDay: -1, wins: 0 } };
    });
    const ask = answer(button(watch('town').page, 'storm').id).page!;
    expect(ask.notes).toHaveLength(4);
    expect(state().clan.tryDay).toEqual({});
    const came = answer(button(ask, 'charge').id);
    expect(came.toast).toContain('Cloudrest Town');
    expect(Object.keys(state().clan.tryDay)).toEqual([TOWN]);
    const before = held();
    watch('charge');
    expect(held()).toEqual(before);
  });

  it('takes a throne in its capital for the crown’s price, answers a pretender, and sets it down', () => {
    open();
    expect(button(home(), 'crown').under).toContain('King Wen the Cautious');
    expect(has(watch('crown').page, 'claim')).toBe(false);
    let before = held();
    for (const id of ['claim', 'crownMe', 'answer', 'fight', 'order:on', 'leave', 'abdicate']) watch(id);
    expect(held()).toEqual(before);

    open((s) => {
      s.player.realm = 3;
      s.spiritStones = 1e9;
    }, 'redDust');
    const cost = coronationCost(state());
    const ask = answer(button(watch('crown').page, 'claim').id).page!;
    expect(ask.notes[0]).toMatch(/about \d+%/);
    expect(state().spiritStones).toBe(1e9);
    answer(button(ask, 'crownMe').id);
    expect(state().spiritStones).toBeLessThanOrEqual(1e9 - cost);

    open((s) => {
      s.arcs.throne = { kingdomId: 'qinghe', sinceDay: 0, taxDay: 0 };
      s.arcs.pretender = { untilDay: 9 };
      s.arcs.nextPretenderDay = -1;
    });
    const page = watch('crown').page!;
    expect(has(page, 'leave')).toBe(false);
    watch('abdicate');
    expect(state().arcs.throne).not.toBeNull();
    answer(button(page, 'order:on').id);
    expect(state().arcs.answerAway).toBe(true);
    answer(button(answer(button(page, 'answer').id).page, 'fight').id);
    expect(state().arcs.pretender).toBeNull();
    before = held();
    watch('fight');
    expect(held()).toEqual(before);

    open((s) => {
      s.arcs.throne = { kingdomId: 'qinghe', sinceDay: 0, taxDay: 0 };
      s.arcs.nextPretenderDay = 40;
    });
    const leave = answer(button(watch('crown').page, 'leave').id).page!;
    expect(state().arcs.throne).not.toBeNull();
    answer(button(leave, 'abdicate').id);
    expect(state().arcs.throne).toBeNull();
    expect(kept().arcs.throne).toBeNull();
  });

  it('takes any made-up button for the first page, and changes nothing', () => {
    open((s) => besieged(s));
    const before = held();
    for (const id of ['', 'nonsense', 'warden:NaN', 'warden:-1', 'warden:99999', 'post:', 'post:__proto__', 'recall', 'lot:', 'wear:maybe', 'order:', 'constructor', 'take', 'hand', 'drop', 'meet']) {
      expect(watch(id).page, id).not.toBeNull();
    }
    expect(held()).toEqual(before);
  });

  it('fits every page on the screen and says everything in letters', () => {
    const pages: Page[] = [];
    const walk = () => {
      const seen = new Set<string>();
      const queue = [...home().buttons];
      pages.push(home());
      while (queue.length) {
        const b = queue.shift()!;
        if (seen.has(b.id) || /^watch>(defend|post|recall|take|hand|drop|lot|meet|wear|rent|deeds|charge|crownMe|fight|order|abdicate)\b/.test(b.id)) continue;
        seen.add(b.id);
        const page = answer(b.id).page!;
        pages.push(page);
        queue.push(...page.buttons);
      }
      return seen.size;
    };
    open();
    expect(walk()).toBeGreaterThan(3);
    // Everything at once.
    open((s) => {
      besieged(s);
      clanned(s);
      s.bank = { puppet_bronzeGuardian: 1, puppet_bladePuppet: 1 };
      s.ownSect.founded = true;
      s.ownSect.relations = { azureCloud: { regard: -50, pact: 'war', giftDay: -1, strikeDay: -1, wins: 0 } };
      s.spiritStones = 1e9;
      s.wilds.terrors = { [LAND]: { tracks: TERROR_LAIR } };
      s.arcs.throne = { kingdomId: 'qinghe', sinceDay: 0, taxDay: 0 };
      s.arcs.pretender = { untilDay: 9 };
      s.renown = {
        ...freshRenown(), lands: { [LAND]: { fame: 70, infamy: 80 }, willowmere: { fame: 12, infamy: 3 } },
        nemesis: { name: 'Shen Du', why: 'whom you wronged', backDay: 0, heard: true, waitingSec: s.time.worldSec },
        mask: { name: 'Grey Crane', on: false, lands: {}, exposed: false, relations: { affinity: {}, rivals: {} } as never },
        rumour: { regionId: LAND, by: 'moQingyu', lost: 5, answers: ['kind'], text: 'They say you ran.' },
        hero: { regionId: LAND, monsterId: invasionForce(LAND)[0], qty: 5, since: 0 },
      };
    });
    expect(walk()).toBeGreaterThan(14);
    for (const p of pages) {
      expect(p.title).not.toBe('');
      expect(p.buttons.length, p.title).toBeLessThanOrEqual(12);
      expect(new Set(p.buttons.map((b) => b.id)).size, p.title).toBe(p.buttons.length);
      expect(words(p)).not.toMatch(/undefined|NaN|\[object|\p{Extended_Pictographic}|—/u);
    }
  }, 60_000);
});
