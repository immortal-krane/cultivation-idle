import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import { BEAST_SPECIES, SPECIES_BY_EGG } from '../data/beasts';
import { ITEMS } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import { spotYield } from '../engine/systems/explore';
import type { GameState } from '../engine/state';
import { xpForLevel } from '../engine/xp';

// What is done at the places of the Steam world, as the client asks for it: text in, text out.

const START = Date.parse('2026-12-15T10:00:00Z');
type Site = [string, string, string];
const KNOLL: Site = ['seatKnoll', 'seat', ''];
const LAKE: Site = ['seatLake', 'seat', ''];
const GRASS: Site = ['spot_azureFoothills_0', 'herb', 'gather_spirit_grass'];
const WOOD: Site = ['spot_azureFoothills_2', 'wood', 'cut_spirit_wood'];
const BANK: Site = ['fish_azureFoothills_0', 'fish', 'stream'];
const FURNACE: Site = ['bench_alchemy', 'bench', 'alchemy'];
const FORGE: Site = ['bench_forging', 'bench', 'forging'];

interface Told {
  busy: boolean; paused: boolean; open: boolean; needs: string; press: string; title: string; note: string; page: string; got: string; bare: boolean;
}
const told = (s: Site) => JSON.parse(steam.place(...s)) as Told;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const view = () => JSON.parse(steam.view()) as { doing: string; cultivating: boolean; place: { at: string; doing: string; got: string; paused: string; ended: string; bare: string[] } };
const page = (which: string) => JSON.parse(steam.panel(which) || 'null') as Record<string, never> & { which: string; can: boolean; why: string; risk: string; live: Record<string, string>; recipes: { id: string; to: string; open: boolean }[]; kinds: { id: string; name: string; on: boolean }[]; use: { id: string; can: boolean; text: string }[]; after: string; needs: { met: boolean }[]; fires: { id: string; on: boolean }[] };
const pass = (sec: number) => {
  for (let i = 0; i < sec * 4; i++) {
    vi.setSystemTime(Date.now() + 250);
    steam.tick();
  }
};

/** A new cultivator, changed as the test needs, opened again from their save. */
function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  change(s);
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
/** Far enough that every craft is open: Core Formation's door, with the herbs for a good many pills. */
const grown = (s: GameState) => {
  s.player.realm = 2;
  s.player.stage = 3;
  s.stats.cycles = 50;
  s.tutorial.announced = [...new Set([...s.tutorial.announced, 'skill:herbGathering', 'skill:mining', 'skill:woodcutting', 'skill:alchemy', 'skill:forging', 'skill:fishing', 'skill:cuisine'])];
  for (const k of ['herbGathering', 'mining', 'woodcutting', 'alchemy', 'forging', 'fishing', 'cuisine'] as const) s.skills[k].xp = xpForLevel(47);
};

const DESK: Site = ['desk_talismans_1_2', 'bench', 'talismans'];
const YARD: Site = ['bench_beastTaming', 'bench', 'beastTaming'];
const ALTAR: Site = ['bench_divination', 'bench', 'divination'];
const CRAFTS = ['talismans', 'formations', 'enchanting', 'puppetry', 'beastTaming', 'divination'] as const;
/** At the late stage of Core Formation, where all of these have opened. */
const formed = (s: GameState) => {
  grown(s);
  s.player.realm = 3;
  for (const k of CRAFTS) {
    s.skills[k].xp = xpForLevel(47);
    s.tutorial.announced.push(`skill:${k}`);
  }
};
/** The page of one list by its name, every page of it. */
const listed = (at: Site, kind: string) => {
  const first = page(told(at).page);
  const out: { id: string; to: string; open: boolean; line: string }[] = [];
  for (let to = first.kinds.find((k) => k.name === kind)!.id; to; ) {
    const p = page(to);
    out.push(...p.recipes.map((r) => ({ ...r, line: p.live[r.id] })));
    to = p.after;
  }
  return out;
};

describe('what is done at the places of the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(START);
  });
  afterEach(() => vi.useRealTimers());

  it('a seat: settling cultivates, walking away pauses it, and settling again goes on from the same part of the cycle', () => {
    open();
    expect(told(KNOLL)).toMatchObject({ busy: false, open: true, press: 'Settle and cultivate' });
    expect(steam.work(...KNOLL, '')).toBe('');
    pass(4.5);
    expect(told(KNOLL)).toMatchObject({ busy: true, title: 'Cultivating' });
    const before = state();
    expect(before.circulation.lapProgress).toBeGreaterThan(0);
    expect(steam.leave()).toContain('Cultivating is paused.');
    pass(60);
    const away = state();
    expect(away.action).toBeNull();
    expect(away.stats.cycles ?? 0, 'no cycle turns while it is paused').toBe(before.stats.cycles ?? 0);
    expect(view().place).toMatchObject({ at: '', paused: 'Cultivating' });
    expect(told(KNOLL)).toMatchObject({ paused: true, press: 'Settle, and go on to cultivate' });
    expect(steam.work(...KNOLL, '')).toBe('');
    expect(state().circulation.lapProgress).toBeCloseTo(away.circulation.lapProgress);
    pass(30);
    expect(state().stats.cycles).toBeGreaterThan(before.stats.cycles ?? 0);
  });

  it('a seat takes up the same Dao again, and another seat does as well', () => {
    open((s) => {
      grown(s);
      s.tutorial.announced.push('dao');
    });
    steam.contemplate('sword');
    const dao = state().action;
    expect(dao?.type).toBe('contemplate');
    steam.work(...KNOLL, '');
    expect(state().action).toEqual(dao);
    steam.leave();
    expect(state().action).toBeNull();
    expect(steam.work(...LAKE, '')).toBe('');
    expect(state().action).toMatchObject(dao!);
  });

  it('work chosen in the menu while something is laid down lets go of it, and is not stopped by walking', () => {
    open();
    steam.work(...KNOLL, '');
    steam.leave();
    steam.cultivate();
    expect(view().place.paused).toBe('');
    expect(steam.leave()).toBe('');
    expect(view().cultivating).toBe(true);
  });

  it('a herb: shut until the engine opens it, then the hand takes the website’s find, the work goes on, and the spot is bare for three days', () => {
    open();
    expect(told(GRASS)).toMatchObject({ open: false });
    expect(told(GRASS).needs).toContain('Herb Gathering opens');
    expect(steam.work(...GRASS, '')).not.toBe('');
    open(grown);
    const had = state().bank.spirit_grass ?? 0;
    expect(told(GRASS)).toMatchObject({ open: true, press: 'Gather Spirit Grass', bare: false });
    expect(steam.work(...GRASS, '')).toBe('');
    const first = (state().bank.spirit_grass ?? 0) - had;
    expect(first).toBeGreaterThanOrEqual(spotYield('gather_spirit_grass'));
    expect(state().stats.spotsGathered).toBe(1);
    pass(20);
    expect((state().bank.spirit_grass ?? 0) - had).toBeGreaterThan(first);
    expect(told(GRASS)).toMatchObject({ busy: true, bare: true, title: 'Gathering Spirit Grass' });
    expect(told(GRASS).got).toMatch(/\d+ Spirit Grass.*experience/);
    expect(view().place.bare).toEqual(['azureFoothills:0']);
    expect(steam.leave()).toContain('You carry away');
    steam.work(...GRASS, '');
    expect(state().stats.spotsGathered, 'one find, however often one comes back to it').toBe(1);
    steam.leave();
    pass(3 * 240);
    expect(view().place.bare).toEqual([]);
  });

  it('a spot of another land gives the work and no find, for the website has them elsewhere', () => {
    open(grown);
    const there: Site = ['spot_willowmere_0', 'herb', 'gather_spirit_grass'];
    expect(steam.work(...there, '')).toBe('');
    expect(state().stats.spotsGathered ?? 0).toBe(0);
    expect(view().place.bare).toEqual(['willowmere:0']);
    expect(steam.takeSaid()).toBe('');
    expect(state().log.some((l) => l.text.includes('not there'))).toBe(false);
  });

  it('a tree above one’s level says what it asks', () => {
    open((s) => {
      grown(s);
      s.skills.woodcutting.xp = 0;
    });
    expect(told(WOOD).open).toBe(true);
    expect(told(['spot_azureFoothills_11', 'wood', 'cut_cloud_pine']).needs).toContain('Woodcutting level');
    expect(steam.work('spot_azureFoothills_11', 'wood', 'cut_cloud_pine', '')).not.toBe('');
  });

  it('a batch half done when one walks away is half done when one comes back', () => {
    open(grown);
    steam.work(...WOOD, '');
    pass(1.5);
    const at = (state().action as { progressSec: number }).progressSec;
    expect(at).toBeGreaterThan(0.5);
    steam.leave();
    pass(30);
    expect(told(WOOD).press).toBe('Go on cutting Spirit Wood');
    steam.work(...WOOD, '');
    expect((state().action as { progressSec: number }).progressSec).toBeCloseTo(at);
  });

  it('a bank: casts for its own water, the bait spent, the catch in the basket, and why it ends', () => {
    open((s) => {
      grown(s);
      s.bank.bait_worms = 3;
    });
    expect(told(BANK)).toMatchObject({ press: 'Fish here' });
    const list = page(told(BANK).page);
    expect(list.recipes.map((r) => r.id)).toContain('fish_stream_bait_worms');
    expect(list.recipes.every((r) => r.id.startsWith('fish_stream_'))).toBe(true);
    expect(steam.work(...BANK, 'fish_lake_bait_worms'), 'not another water').not.toBe('');
    expect(steam.work(...BANK, 'fish_stream_bait_worms')).toBe('');
    pass(11);
    expect(told(BANK)).toMatchObject({ busy: true, title: 'Fishing with Spirit Worms' });
    expect(told(BANK).got).toMatch(/Minnow|Carp/);
    pass(20);
    expect(view().place).toMatchObject({ at: '', ended: expect.stringContaining('Missing Spirit Worms') });
    expect(told(BANK).page, 'and the bait can be chosen again').not.toBe('');
    expect(steam.work(...BANK, 'fish_stream_bait_worms')).toContain('Missing Spirit Worms');
    expect(state().action?.type, 'the engine goes back to cultivating by itself').toBe('meditate');
  });

  it('the furnace: a healing pill and a storm ward brewed and taken, the engine’s own rolls, and a fierce fire spoils some', () => {
    open((s) => {
      grown(s);
      Object.assign(s.bank, { spirit_grass: 400, dew_lotus: 200, thunderwood_bark: 30, thunder_crystal: 20, beast_core_2: 10 });
    });
    const list = page(told(FURNACE).page);
    expect(list.recipes.map((r) => r.id)).toContain('brew_minor_healing');
    expect(list.recipes.map((r) => r.id)).toContain('brew_thunder_warding');
    const one = list.recipes.find((r) => r.id === 'brew_thunder_warding')!.to;
    expect(page(one)).toMatchObject({ can: true, needs: [{ met: true }, { met: true }, { met: true }], use: [] });
    expect(steam.work(...FURNACE, 'brew_thunder_warding')).toBe('');
    pass(13);
    const pills = page(one);
    expect(pills.live.now).toContain('Thunder-Warding Pill');
    expect(pills.use.length).toBeGreaterThan(0);
    steam.use(pills.use[0].id);
    expect(state().buffs.some((b) => b.name.includes('Thunder')), 'taken').toBe(true);

    steam.heat('fierce');
    expect(page(one).risk).toContain('15%');
    expect(steam.work(...FURNACE, 'brew_minor_healing')).toBe('');
    pass(400);
    const s = state();
    expect(s.stats.ruinedBatches ?? 0).toBeGreaterThan(0);
    expect(told(FURNACE).got).toMatch(/Healing.*spoiled/);
    expect(steam.leave()).toContain('Making Minor Healing Pill is paused.');
    expect(told(FURNACE)).toMatchObject({ paused: true, page: '', press: 'Go on: making Minor Healing Pill' });
    expect(steam.work(...FURNACE, '')).toBe('');
    expect(state().action).toMatchObject({ actionId: 'brew_minor_healing' });
  }, 30_000);

  it('a locked recipe says what opens it and cannot be begun; every list page fits its eight', () => {
    open(grown);
    const first = page(told(FORGE).page);
    let n = 0;
    for (const k of first.kinds)
      for (let to = k.id; to; n++) {
        const p = page(to);
        expect(p.recipes.length).toBeLessThanOrEqual(8);
        for (const r of p.recipes) if (!r.open) expect(p.live[r.id]).toContain('Needs ');
        to = p.after;
      }
    expect(n).toBeGreaterThan(10);
    const far = page('craft|bench_alchemy|bench|alchemy|one|brew_supreme_vitality');
    expect(far).toMatchObject({ can: false });
    expect(far.why).toContain('Alchemy level 55');
    expect(steam.work(...FURNACE, 'brew_supreme_vitality')).not.toBe('');
    expect(steam.work(...FURNACE, 'forge_iron_hammer'), 'not the forge’s work').not.toBe('');
  });

  it('what is laid down is never in the save, and a cultivator opened afterwards is at nobody’s place', () => {
    open(grown);
    steam.work(...WOOD, '');
    steam.leave();
    const row = JSON.parse(steam.row('')) as GameState;
    expect(row.action, 'closed with work laid down, they go back to cultivating').toEqual({ type: 'meditate' });
    const plain = Object.keys(JSON.parse(steam.row('')));
    steam.open(JSON.stringify(row));
    while (steam.catchUp(1000) < 1);
    expect(view().place).toMatchObject({ at: '', paused: '' });
    expect(Object.keys(state()).sort()).toEqual(plain.filter((k) => k in state()).sort());
  });

  it('every gathering spot of every land has an action the engine knows', async () => {
    const { GATHER_BY_REGION, SPOTS_PER_REGION, spotAction } = await import('../data/explore');
    open(grown);
    for (const region of Object.keys(GATHER_BY_REGION))
      for (let i = 0; i < SPOTS_PER_REGION; i++) {
        const look = spotAction(region, i)!;
        expect(SKILL_ACTIONS[look]).toBeDefined();
        expect(told([`spot_${region}_${i}`, 'herb', look]).press, look).not.toBe('');
      }
  });

  it('the stars are read on a star terrace beyond the Foothills, with the same recipes', () => {
    open(formed);
    const terrace: Site = ['bench_divination_nsTerrace', 'bench', 'divination'];
    expect(told(ALTAR).title).toBe('The Heaven-Worship Altar');
    expect(told(terrace).title).toBe('The star terrace');
    expect(page(told(terrace).page)).toMatchObject({ title: 'The star terrace' });
    expect(page(told(terrace).page).recipes.map((r) => r.id)).toEqual(page(told(ALTAR).page).recipes.map((r) => r.id));
  }, 30_000);

  it('the six other crafts say what opens them, then have their page; farming is done at beds of its own, not a bench', () => {
    open();
    for (const k of CRAFTS) {
      expect(told([`bench_${k}`, 'bench', k]), k).toMatchObject({ open: false, page: '' });
      expect(told([`bench_${k}`, 'bench', k]).needs, k).toContain('opens: Reach ');
      expect(steam.work(`bench_${k}`, 'bench', k, ''), k).not.toBe('');
    }
    open(formed);
    for (const k of CRAFTS) {
      const t = told([`bench_${k}`, 'bench', k]);
      expect(t, k).toMatchObject({ open: true, needs: '' });
      for (const kind of page(t.page).kinds) for (const r of listed([`bench_${k}`, 'bench', k], kind.name)) expect(page(r.to), `${k} ${r.id}`).toMatchObject({ title: expect.any(String) });
    }
    expect(told(['bench_farming', 'bench', 'farming'])).toMatchObject({ open: false, needs: '', page: '' });
  }, 30_000);

  it('the talisman desk: a warding talisman for the storm is written, and kept for it; a fighting one goes on the belt', () => {
    open((s) => {
      formed(s);
      Object.assign(s.bank, { cloud_paper: 40, spirit_ink: 60, thunderwood_bark: 40, fireball_talisman: 3 });
    });
    const one = `craft|${DESK[0]}|bench|talismans|one|ins_lightning_ward`;
    expect(page(one)).toMatchObject({ can: true, start: 'Begin' });
    expect(page(one).risk).toBe('No batch is spoiled at this pace.');
    expect(steam.work(...DESK, 'ins_lightning_ward')).toBe('');
    pass(12);
    const held = state().bank.lightning_warding_talisman;
    expect(held).toBeGreaterThan(0);
    expect(told(DESK)).toMatchObject({ busy: true, title: 'Making Lightning Warding Talisman' });
    expect(page(one).use).toMatchObject([{ id: 'lightning_warding_talisman', can: false }]);
    steam.use('lightning_warding_talisman');
    expect(state().bank.lightning_warding_talisman, 'pressing it spends nothing').toBe(held);
    steam.use('fireball_talisman');
    expect(state().talismanBelt).toEqual(['fireball_talisman', null, null]);
    expect(state().bank.fireball_talisman, 'the belt only points at it').toBe(3);
    expect(steam.leave()).toContain('Making Lightning Warding Talisman is paused.');
  });

  it('a glyph is set in an empty socket, over a lesser one of its kind, and never over another kind', () => {
    open((s) => {
      formed(s);
      Object.assign(s.bank, { glyph_keen_1: 1, glyph_keen_2: 2, glyph_eye_1: 1 });
      const third = Object.values(ITEMS).find((i) => i.glyph?.slot === 'weapon' && !['keen', 'eye'].includes(i.glyph.kind) && i.glyph.grade === 1)!;
      s.bank[third.id] = 1;
    });
    steam.use('glyph_keen_1');
    steam.use('glyph_eye_1');
    expect(state().enchantments.weapon).toEqual(['glyph_keen_1', 'glyph_eye_1']);
    const other = Object.keys(state().bank).find((id) => ITEMS[id]?.glyph && !id.startsWith('glyph_keen'))!;
    steam.use(other);
    expect(state().bank[other], 'both sockets hold another kind').toBe(1);
    expect(page('craft|desk|bench|enchanting|one|ench_keen_2').use).toMatchObject([{ id: 'glyph_keen_2', can: true, text: expect.stringContaining('which is lost') }]);
    steam.use('glyph_keen_2');
    expect(state().enchantments.weapon).toEqual(['glyph_keen_2', 'glyph_eye_1']);
    steam.use('glyph_keen_2');
    expect(state().bank.glyph_keen_2, 'not over one as good').toBe(1);
  });

  it('an array is laid out where the abode has room, and a puppet says what it waits for', () => {
    open((s) => {
      formed(s);
      Object.assign(s.bank, { disc_lesserGathering: 2, puppet_woodenGatherer: 1, puppet_bronzeGuardian: 1 });
    });
    const one = 'craft|desk|bench|formations|one|arr_lesser_gathering';
    const room = page(one).use[0].can;
    steam.use('disc_lesserGathering');
    expect(state().formations.slots.filter(Boolean)).toHaveLength(room ? 1 : 0);
    const before = state().bank;
    steam.use('puppet_woodenGatherer');
    expect(state().bank.puppet_woodenGatherer).toBe(before.puppet_woodenGatherer);
    expect(page('craft|b|bench|puppetry|one|pup_bronze_guardian').use[0]).toMatchObject({ can: false, text: expect.stringContaining('Puppet Workshop') });
  });

  it('the altar: the stars are read without end, a mansion attuned and a reading cast at the website’s price, once a day', () => {
    open((s) => {
      formed(s);
      Object.assign(s.bank, { fate_thread: 5000, star_fragment: 5 });
    });
    expect(listed(ALTAR, 'The sky').find((r) => r.id === 'div_azure_dragon')!.line).toMatch(/^One every/);
    expect(steam.work(...ALTAR, 'div_azure_dragon')).toBe('');
    pass(10);
    expect(told(ALTAR).title).toBe('Reading the Azure Dragon');
    expect(told(ALTAR).got).toContain('Fate Thread');
    const before = state().bank.fate_thread;
    steam.use('mansion:horn');
    expect(state().divination.mansions.horn).toBe(1);
    expect(state().bank.fate_thread).toBe(before - 20);
    const reading = 'craft|bench_divination|bench|divination|one|reading:fortunateHunt';
    expect(page(reading)).toMatchObject({ start: '', use: [{ can: true }] });
    steam.use('reading:fortunateHunt');
    expect(state().buffs.some((b) => b.id === 'fortunateHunt')).toBe(true);
    expect(page(reading).live.now).toContain('The Hunter’s Star');
    expect(page(reading).use[0]).toMatchObject({ can: false, text: expect.stringContaining('today already') });
    const paid = state().bank.fate_thread;
    steam.use('reading:fortunateHunt');
    steam.use('reading:fatedMeeting');
    expect(state().bank.fate_thread, 'neither again, nor for what Steam cannot answer').toBe(paid);
    expect(steam.work(...ALTAR, 'reading:fortunateHunt'), 'not work to begin').not.toBe('');
    expect(steam.panel('craft|bench_alchemy|bench|alchemy|one|reading:fortunateHunt'), 'nor at another place').toBe('');
  });

  it('the beast yard: feed is mixed, an egg settled in a nest, a beast fed and taken along', () => {
    open((s) => {
      formed(s);
      Object.assign(s.bank, { spirit_grass: 60, spirit_rice: 30 });
      s.bank[Object.keys(SPECIES_BY_EGG).find((e) => SPECIES_BY_EGG[e].tamingLevel <= 20 && !SPECIES_BY_EGG[e].bindableBy)!] = 2;
      s.abode.rooms.beastPen = 1;
      s.beasts.owned.push({ uid: 7, species: BEAST_SPECIES[0].id, xp: 0, bound: 0 });
      s.beasts.nextUid = 8;
    });
    expect(steam.work(...YARD, 'mix_beast_feed')).toBe('');
    pass(20);
    expect(state().bank.beast_feed).toBeGreaterThan(0);
    const egg = listed(YARD, 'Eggs')[0];
    expect(page(egg.to).use).toMatchObject([{ id: egg.id, can: true }]);
    steam.use(egg.id);
    expect(state().beasts.incubators[0]).toMatchObject({ eggItem: egg.id.slice(4) });
    expect(listed(YARD, 'Eggs')[0].line).toContain('In a warm nest');
    const beast = listed(YARD, 'Your beasts')[0];
    const feed = page(beast.to).use[0];
    expect(feed.id.startsWith('feed:7:')).toBe(true);
    steam.use(feed.id);
    expect(state().beasts.owned[0].xp).toBeGreaterThan(0);
    steam.use('beside:7');
    expect(state().beasts.companions[0]).toBe(7);
    expect(page(beast.to).live['usehome:7']).toBe('Let it rest');
    steam.use('home:7');
    expect(state().beasts.companions[0]).toBeNull();
  });
});
