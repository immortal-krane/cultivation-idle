import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import type { Came, Page } from './page';
import { MONSTERS } from '../data/combat';
import { CHAOS_AFTER } from '../data/deeperFights';
import { DUNGEON_BY_ID, DUNGEONS, VAULT_DUNGEONS } from '../data/dungeons';
import { LAMP_CLARITY, SAFE_POINT_EVERY, sealItemId, SECRET_REALM_BY_ID, SECRET_REALMS, TRAPS } from '../data/secretRealms';
import { SOUL_LAMP_RANK } from '../data/soul';
import { TRIALS } from '../data/trials';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { Game } from '../engine/game';
import { upgradeRaw } from '../engine/save';
import type { FloorEvent, GameState } from '../engine/state';
import { playerStats } from '../engine/stats';
import { floorChoices, realmSchedule } from '../engine/systems/secretRealm';
import { trialProgress } from '../engine/systems/trials';
import { chancePct } from '../ui/oddsText';

// Dungeons and secret realms, opened from the menu and pressed as the client presses them.

const HOUR = 3600_000;
const open = () => (JSON.parse(steam.speak('self', 'delve')) as Came).page!;
const answer = (button: string) => JSON.parse(steam.answer('self', 'delve', button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const kept = () => upgradeRaw(JSON.parse(steam.row('')), 'cloud');
const ids = (page: Page) => page.buttons.map((b) => b.id);
const words = (p: Page) => [p.title, p.sub, ...p.text, ...p.notes, ...p.buttons.flatMap((b) => [b.label, b.under])].join('\n');
const press = (page: Page | null, start: string) => {
  const b = page?.buttons.find((x) => x.id.startsWith(start));
  if (!b) throw new Error(`no button ${start} on ${page?.title}: ${page && ids(page).join(', ')}`);
  return b;
};
const twin = () => Game.fromState(state(), 'twin', Date.now());

function reopen(s: GameState) {
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
function change(how: (s: GameState) => void) {
  const s = state();
  how(s);
  reopen(s);
}
/** Someone of the Foundation realm, whole, with stones to spend. The Crimson Flame Grotto is open at this hour. */
function be(how: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  change((s) => {
    s.player.realm = 2;
    s.player.stage = 2;
    s.stats.cycles = 3;
    s.action = null;
    s.story.aside = true;
    s.spiritStones = 100_000;
    how(s);
  });
  change((s) => void (s.player.hp = playerStats(s, twin().mods()).maxHp));
}
/** The game's clock runs for so many seconds. */
function pass(sec: number) {
  for (let left = sec; left > 0; left -= 5) {
    vi.setSystemTime(Date.now() + Math.min(5, left) * 1000);
    steam.tick();
  }
}
/** Another hour of the day, with nothing lived through between. */
function hoursOn(h: number) {
  vi.setSystemTime(Date.now() + h * HOUR);
  change((s) => void (s.lastUpdate = Date.now()));
}
const touched = (s: GameState) => ({
  realms: s.secretRealms, dungeons: s.dungeonRecords, action: s.action, combat: s.combat, bank: s.bank, stones: s.spiritStones, player: s.player, heal: s.autoHeal, stats: s.stats,
  soul: s.soul, rivals: s.rivals, rng: s.rng, buffs: s.buffs, trials: s.trials, circulation: s.circulation,
});
/** The press does what the website's button does, and pressed again gives nothing more. */
function same(button: string, act: (g: Game) => void) {
  const g = twin();
  act(g);
  const want = touched(JSON.parse(JSON.stringify(g.state)) as GameState);
  const before = touched(state());
  const told = answer(button);
  expect(touched(state()), button).toEqual(want);
  expect(want, button).not.toEqual(before);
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
/** A run of the Grotto with this floor before them. */
function floor(event: Partial<FloorEvent> & Pick<FloorEvent, 'type'>, at = 2, how: (s: GameState) => void = () => {}) {
  be();
  answer(press(answer('realm:crimsonFlame').page, 'enter:').id);
  change((s) => {
    const run = s.secretRealms.run!;
    run.floor = at;
    run.event = { resolved: false, result: null, success: null, ...event };
    how(s);
  });
  return answer('run').page!;
}
const BEAST = SECRET_REALM_BY_ID.crimsonFlame.monsters[0];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  // A day with no festival on it.
  vi.setSystemTime(Date.parse('2026-11-25T10:05:00Z'));
});
afterEach(() => vi.useRealTimers());

describe('the first page', () => {
  it('says what opens it, and offers nothing before that', () => {
    be((s) => {
      s.player.realm = 0;
      s.player.stage = 0;
      s.stats.cycles = 0;
      s.tutorial.announced = s.tutorial.announced.filter((k) => k !== 'combat');
    });
    expect(open().notes).toEqual([`${UNLOCK_BY_KEY.combat.requirement} before you can go into either.`]);
    expect(open().buttons).toEqual([]);
    for (const b of ['dungeons:0', 'go:wolfDen:0:1', 'enter:witheredBone:0', 'mend:']) nothing(b);
  });

  it('says what they are in, what is open now and what opens next', () => {
    be();
    const page = open();
    expect(page.sub).toBe('You are in neither now');
    expect(press(page, 'realm:').id).toBe('realm:crimsonFlame');
    expect(press(page, 'realm:').under).toContain('Closes in 1h 25m');
    expect(page.notes[0]).toBe('Opens next: the Frozen Sky Palace, in 6h 55m.');
    expect(press(page, 'dungeons:').under).toMatch(/^\d+ you can go into now$/);
    answer(`go:wolfDen:${state().stats.dungeonRuns ?? 0}:1`);
    expect(open().sub).toBe('You are in the Wolf King’s Den');
    answer(press(answer('dungeon:wolfDen').page, 'in:').id);
    answer(press(answer('realm:crimsonFlame').page, 'enter:').id);
    expect(open().sub).toBe('You are inside the Crimson Flame Grotto');
    expect(ids(open())[0]).toBe('run');
    expect(press(open(), 'dungeons:').under).toBe('None you can go into now');
  });

  it('still says what opens next when the only realm of their cultivation is open now', () => {
    vi.setSystemTime(Date.parse('2026-11-25T01:30:00Z'));
    be((s) => void (s.player.realm = 6));
    expect(press(open(), 'realm:').id).toBe('realm:sunkenSutraLibrary');
    expect(open().notes[0]).toBe('Opens next: the Sunken Sutra Library, in 11h 30m.');
  });
});

describe('dungeons', () => {
  it('goes in for the runs asked for, pays once, and not twice from the same page', () => {
    for (const n of [1, 3, 0]) {
      be();
      const page = n === 1 ? nothing('dungeon:wolfDen').page! : nothing('runs:wolfDen').page!;
      expect(words(page)).toContain('Each run costs 50 spirit stones');
      const id = page.buttons.find((b) => b.id.startsWith('go:') && b.id.endsWith(`:${n}`))!.id;
      const told = same(id, (g) => g.startDungeon('wolfDen', n || undefined, {}));
      expect(told.page!.sub).toBe('Floor 1 of 5');
      expect(state().spiritStones).toBe(100_000 - 50);
      expect(kept().action).toMatchObject({ type: 'dungeon', dungeonId: 'wolfDen' });
      answer(press(told.page, 'out:').id);
      answer(press(answer('drop:wolfDen').page, 'dropped:').id);
      nothing(id);
    }
  });

  it('gives the website’s reasons why not, and goes in nowhere then', () => {
    const cases: [(s: GameState) => void, RegExp][] = [
      [(s) => void (s.spiritStones = 10), /costs 50 spirit stones/],
      [(s) => void (s.player.hp = 1), /at least half your vitality/],
      [(s) => void Object.assign(s.seclusion, { termId: 'year', endsAt: 1e12 }), /sealed/],
    ];
    for (const [how, why] of cases) {
      be();
      change(how);
      const page = answer('dungeon:wolfDen').page!;
      expect(press(page, 'go:').can).toBe(false);
      expect(press(page, 'go:').under).toMatch(why);
      nothing(press(page, 'go:').id);
      nothing(`go:wolfDen:${state().stats.dungeonRuns ?? 0}:5`);
    }
  });

  it('keeps the place left, finishes that run without a second entry, and lets it go only when asked twice', () => {
    be();
    let page = answer(`go:wolfDen:${state().stats.dungeonRuns ?? 0}:0`).page;
    same(press(page, 'last:').id, (g) => g.stopAfterThisRun());
    page = answer('in:wolfDen').page;
    expect(ids(page!).some((id) => id.startsWith('last:'))).toBe(false);
    same(press(page, 'out:').id, (g) => g.stopAction());
    expect(kept().dungeonRecords.wolfDen.paused).toMatchObject({ index: 0 });
    page = nothing('dungeon:wolfDen').page!;
    // The website shows no way in beside a kept place, and the engine would throw the place away.
    expect(ids(page).some((id) => id.startsWith('go:') || id.startsWith('runs:'))).toBe(false);
    nothing(`go:wolfDen:${state().stats.dungeonRuns}:1`);
    expect(open().buttons.some((b) => b.id === 'dungeon:wolfDen' && b.under.includes('floor 1 of 5'))).toBe(true);
    const stones = state().spiritStones;
    same(press(page, 'back:').id, (g) => g.resumeDungeon('wolfDen'));
    expect(state().spiritStones).toBe(stones);
    answer(press(answer('in:wolfDen').page, 'out:').id);
    const ask = nothing('drop:wolfDen').page!;
    expect(ask.text[0]).toContain('its entry is not given back');
    same(press(ask, 'dropped:').id, (g) => g.forgetDungeonRun('wolfDen'));
  });

  it('shows where the fight stands as the clock runs, and what the clear paid', () => {
    be((s) => {
      s.player.realm = 6;
      s.player.stage = 5;
    });
    answer(`go:wolfDen:${state().stats.dungeonRuns ?? 0}:1`);
    expect(answer('in:wolfDen').page!.text[0]).toMatch(/^You are fighting a Grey Wolf|^You are fighting an? /);
    const seen = new Set<string>();
    for (let i = 0; i < 60 && state().action?.type === 'dungeon'; i++) {
      seen.add(answer('in:wolfDen').page!.sub);
      pass(2);
    }
    expect(state().dungeonRecords.wolfDen.clears).toBe(1);
    expect(seen.size).toBeGreaterThan(1);
    const page = answer('in:wolfDen').page!;
    expect(page.title).toBe(DUNGEON_BY_ID.wolfDen.name);
    expect(page.text.join('\n')).toMatch(/Last time: Wolf King’s Den cleared in \d+s\. The chest holds [\d,]+ spirit stones/);
    expect(words(page)).toContain('You have had it.');
  });

  it('says who drove them out', () => {
    be();
    answer(`go:wolfDen:${state().stats.dungeonRuns ?? 0}:1`);
    change((s) => {
      s.player.hp = 1;
      s.combat!.enemyAttackTimer = 0;
      s.combat!.monsterId = 'theUndefeated';
      s.combat!.enemyHp = MONSTERS.theUndefeated.hp;
    });
    pass(30);
    expect(state().action?.type).not.toBe('dungeon');
    expect(answer('dungeon:wolfDen').page!.text.join('\n')).toContain('drives you out of the Wolf King’s Den');
  });

  it('goes in until the chest gives one more of a thing', () => {
    be((s) => void (s.bank.wolf_fang_charm = 2));
    const page = nothing('until:wolfDen').page!;
    expect(ids(nothing('until:wolfDen:1').page!)).not.toEqual(ids(page));
    const id = page.buttons.find((b) => b.id.endsWith(':wolf_fang_charm'))!.id;
    nothing(id.replace(/:3:wolf/, ':2:wolf'));
    nothing(id.replace('wolf_fang_charm', 'heaven_defying_fruit'));
    const told = same(id, (g) => g.startDungeon('wolfDen', undefined, { until: { itemId: 'wolf_fang_charm', qty: 3 } }));
    expect(words(told.page!)).toContain('You leave once you hold 3 Wolf King Fang Charm');
  });

  it('goes in with a number of runs, a drop and a reserve together, as the website does', () => {
    be((s) => { s.bank.wolf_fang_charm = 2; s.bank.minor_healing_pill = 30; s.autoHeal.itemId = 'minor_healing_pill'; });
    /** Press what starts so until its label says this. */
    const until = (page: Page, start: string, label: string): Page => {
      for (let i = 0; i < 12; i++) {
        const b = page.buttons.find((x) => x.label.startsWith(start))!;
        if (b.label.includes(label)) return page;
        page = nothing(b.id).page!;
      }
      throw new Error(`never ${label}`);
    };
    let page = nothing(press(answer('dungeon:wolfDen').page, 'plan:').id).page!;
    page = until(page, 'Runs', '5');
    page = until(page, 'Keep healing back', '10');
    const drops = nothing(press(page, 'stock:').id).page!;
    page = nothing(drops.buttons.find((b) => b.id.endsWith(':wolf_fang_charm'))!.id).page!;
    page = until(page, 'How many more', '5');
    expect(page.buttons.length).toBeLessThanOrEqual(8);
    expect(page.text.join(' ')).toMatch(/5 runs.*7 Wolf King Fang Charm.*10/);
    const go = press(page, 'planned:');
    nothing(go.id.replace(':7:', ':8:'));
    nothing(go.id.replace('planned:wolfDen:', 'planned:wolfDen:9'));
    const told = same(go.id, (g) => g.startDungeon('wolfDen', 5, { until: { itemId: 'wolf_fang_charm', qty: 7 }, keepHeal: 10 }));
    expect(words(told.page!)).toContain('You leave when your healing is down to 10');
    for (const b of ['plan:wolfDen', 'plan:wolfDen:7:0:0:', 'plan:toString:1:0:0:', 'stock:wolfDen:1:0:x', 'planned:wolfDen:0:-1:3:0:', 'planned:wolfDen']) expect(nothing(b).page).toBeTruthy();
  });

  it('opens a chaos after its clears and not before', () => {
    const cleared = (n: number) => be((s) => void (s.dungeonRecords.wolfDen = { clears: n, fastestSec: 40, firstClearClaimed: true }));
    cleared(CHAOS_AFTER - 1);
    expect(ids(answer('dungeon:wolfDen').page!)).not.toContain('chaos:wolfDen');
    nothing(`wild:wolfDen:${state().stats.dungeonRuns ?? 0}:1`);
    cleared(CHAOS_AFTER);
    const page = nothing(press(answer('dungeon:wolfDen').page, 'chaos:').id).page!;
    const told = same(press(page, 'wild:').id, (g) => g.startDungeon('wolfDen', undefined, { chaos: true }));
    expect(told.page!.title).toBe('The chaos of the Wolf King’s Den');
    expect(words(told.page!)).toContain('the ordinary one, with no cache');
  });

  it('shows a sealed vault with its key, and spends one key a run', () => {
    const vault = VAULT_DUNGEONS[0];
    be((s) => void (s.player.realm = 1));
    expect(ids(answer('dungeons:0').page!)).not.toContain(`dungeon:${vault.id}`);
    be();
    nothing(`go:${vault.id}:${state().stats.dungeonRuns ?? 0}:1`);
    change((s) => void (s.bank.sealed_key = 1));
    const page = answer(`dungeon:${vault.id}`).page!;
    expect(words(page)).toContain('Each run uses up a Sealed Key. You hold 1.');
    same(press(page, 'go:').id, (g) => g.startDungeon(vault.id, 1, {}));
    expect(state().bank.sealed_key ?? 0).toBe(0);
  });

  it('lists what the website lists: the near ones first, those below folded, the deeper ones counted', () => {
    be((s) => void (s.player.realm = 9));
    const near = answer('dungeons:0').page!;
    const below = answer('below-you:0').page!;
    expect(ids(near)).not.toContain('dungeon:wolfDen');
    expect(ids(below)).toContain('dungeon:wolfDen');
    const shown = [near, below].flatMap((p) => ids(p)).filter((id) => id.startsWith('dungeon:'));
    const deeper = Number(/^(\d+) more lie/.exec(near.notes.join('\n'))?.[1]);
    expect(shown.length + deeper).toBe(DUNGEONS.length);
  });
});

describe('secret realms', () => {
  it('admits them once an opening, and says what is not met', () => {
    be();
    const page = nothing('realm:crimsonFlame').page!;
    expect(page.sub).toContain('Open now. Closes in 1h 25m');
    nothing('look:crimsonFlame');
    nothing('gives:crimsonFlame');
    const id = press(page, 'enter:').id;
    nothing('enter:crimsonFlame:1');
    const told = same(id, (g) => g.enterSecretRealm('crimsonFlame'));
    expect(told.page!.sub).toMatch(/^Floor 1 of 12\. Closes in/);
    expect(kept().secretRealms.run).toMatchObject({ realmId: 'crimsonFlame', floor: 1 });
    change((s) => void (s.secretRealms.run = null));
    const again = answer('realm:crimsonFlame').page!;
    expect(press(again, 'enter:').can).toBe(false);
    expect(words(again)).toContain('You have entered it already this opening.');
    nothing(id);
    // Its next opening is another one: the old page's button is not its.
    hoursOn(8);
    expect(realmSchedule(SECRET_REALM_BY_ID.crimsonFlame, Date.now()).open).toBe(true);
    nothing(id);
    expect(press(answer('realm:crimsonFlame').page, 'enter:').can).toBe(true);
  });

  it('refuses one shut, one not of their realm, and one they are too hurt for', () => {
    be();
    expect(press(answer('realm:frozenSky').page, 'enter:').can).toBe(false);
    nothing(press(answer('realm:frozenSky').page, 'enter:').id);
    for (const r of SECRET_REALMS) if (r.id !== 'crimsonFlame') nothing(`enter:${r.id}:${realmSchedule(r, Date.now()).openingId}`);
    change((s) => void (s.player.hp = 1));
    const page = answer('realm:crimsonFlame').page!;
    expect(words(page)).toContain('At least 50% vitality');
    nothing(press(page, 'enter:').id);
  });

  it('keeps a dungeon’s place when they step into a realm', () => {
    be();
    answer(`go:wolfDen:${state().stats.dungeonRuns ?? 0}:0`);
    const page = answer('realm:crimsonFlame').page!;
    expect(words(page)).toContain('A dungeon keeps your place');
    same(press(page, 'enter:').id, (g) => g.enterSecretRealm('crimsonFlame'));
    expect(state().dungeonRecords.wolfDen.paused).toBeTruthy();
    expect(state().combat).toBeNull();
    nothing(`back:wolfDen:${state().stats.dungeonRuns}`);
    nothing(`go:salamanderTomb:${state().stats.dungeonRuns}:1`);
  });

  it('opens an outgrown realm with its seal, once a day', () => {
    const outgrown = 'witheredBone';
    be();
    expect(ids(answer('realms:0').page!)).not.toContain(`realm:${outgrown}`);
    nothing(`seal:${outgrown}`);
    change((s) => void (s.bank[sealItemId(outgrown)] = 1));
    expect(ids(answer('realms:0').page!)).toContain(`realm:${outgrown}`);
    same(press(answer(`realm:${outgrown}`).page, 'seal:').id, (g) => g.enterWithSeal(outgrown));
    change((s) => void (s.secretRealms.run = null));
    const page = answer(`realm:${outgrown}`).page!;
    expect(press(page, 'seal:')).toMatchObject({ can: false, under: 'Its seal has opened it once today already.' });
    nothing(`seal:${outgrown}`);
  });

  it('puts a festival’s realm first while it lasts, once a day, and lets nobody into it on another', () => {
    be();
    nothing('enter:fest_solstice_2:0');
    vi.setSystemTime(Date.parse('2026-12-24T10:05:00Z'));
    be();
    const b = press(open(), 'realm:fest_');
    expect(ids(open()).indexOf(b.id)).toBeLessThan(ids(open()).indexOf('realm:crimsonFlame'));
    const page = answer(b.id).page!;
    expect(words(page)).toContain('once a day while the festival lasts');
    same(press(page, 'enter:').id, (g) => g.enterSecretRealm(b.id.slice('realm:'.length)));
    change((s) => void (s.secretRealms.run = null));
    expect(press(answer(b.id).page, 'enter:').can).toBe(false);
  });

  const floors: [string, () => Page][] = [
    ['a beast', () => floor({ type: 'beast', monsterId: BEAST })],
    ['herbs', () => floor({ type: 'herbs' })],
    ['treasure', () => floor({ type: 'treasure' })],
    ['blades', () => floor({ type: 'trap', trap: 'blades' })],
    ['an illusion', () => floor({ type: 'trap', trap: 'illusion' })],
    ['a spring', () => floor({ type: 'spring' })],
    ['a stele', () => floor({ type: 'stele' }, 4)],
    ['a rival', () => floor({ type: 'rival', rivalId: 'guYan' })],
    ['the guardian', () => floor({ type: 'guardian', monsterId: SECRET_REALM_BY_ID.crimsonFlame.guardian }, 12)],
  ];
  it.each(floors)('settles a floor as the website does, once: %s', (_name, stand) => {
    const page = stand();
    const choices = floorChoices(twin()).filter((c) => c.id !== 'leave');
    expect(choices.length).toBeGreaterThan(0);
    for (const c of choices) {
      const now = stand();
      const b = now.buttons.find((x) => x.id.endsWith(`:${c.id}`))!;
      const theirs = floorChoices(twin()).find((x) => x.id === c.id)!;
      if (theirs.odds !== null && !theirs.guaranteed) expect(b.under).toContain(`${chancePct(theirs.odds)} chance`);
      const told = same(b.id, (g) => g.chooseFloor(c.id));
      const run = state().secretRealms.run;
      expect(told.page!.title).toBe(run ? 'Crimson Flame Grotto' : 'Out of the realm');
      if (run) expect(told.page!.text.join('\n')).toContain(run.event.result!.slice(0, 20));
    }
    expect(words(page)).not.toMatch(/undefined|NaN/);
  });

  it('takes only a choice the floor offers: a beast is not walked past for nothing', () => {
    const page = floor({ type: 'beast', monsterId: BEAST });
    const tag = press(page, 'floor:').id.split(':')[1];
    for (const c of ['skip', 'leave', 'deeper', 'rest', '', 'constructor']) nothing(`floor:${tag}:${c}`);
    nothing(`left:${tag}:leave`);
    nothing(`floor:${tag.replace('.2.', '.3.')}:fight`);
  });

  it('goes deeper one floor a press, and secures the bag on a safe floor', () => {
    let page = floor({ type: 'spring' }, SAFE_POINT_EVERY, (s) => void (s.secretRealms.run!.bag = { jade_ginseng: 3 }));
    expect(press(page, 'carry').under).toBe('1 find not secured');
    expect(answer('carry').page!.text).toEqual(['Not secured: 3 Jade Ginseng.', 'Secured: nothing.']);
    page = answer(press(page, 'floor:').id).page!;
    expect(answer('carry').page!.text).toEqual(['Not secured: nothing.', 'Secured: 3 Jade Ginseng.']);
    same(page.buttons.find((b) => b.id.endsWith(':deeper'))!.id, (g) => g.chooseFloor('deeper'));
    expect(state().secretRealms.run!.floor).toBe(SAFE_POINT_EVERY + 1);
  });

  it('asks before leaving, says what stays behind, and brings the haul out once', () => {
    const page = floor({ type: 'spring' }, 2, (s) => {
      Object.assign(s.secretRealms.run!, { bag: { jade_ginseng: 3 }, bagStones: 40 });
      s.bank.jade_ginseng = 1;
    });
    const settled = answer(press(page, 'floor:').id).page!;
    const ask = nothing(settled.buttons.find((b) => b.id.endsWith(':leave'))!.id).page!;
    expect(ask.title).toBe('Leave the realm');
    expect(words(ask)).toContain('floor 2 of 12');
    const id = press(ask, 'left:').id;
    const told = same(id, (g) => g.chooseFloor('leave'));
    expect(state().bank.jade_ginseng).toBe(4);
    expect(told.page!.title).toBe('Out of the realm');
    expect(told.page!.text.join('\n')).toContain('Haul: 40 spirit stones, 3× Jade Ginseng');
    expect(words(answer('realms:0').page!)).toContain('3× Jade Ginseng');
    expect(kept().bank.jade_ginseng).toBe(4);
  });

  it('sees down a passage by the lamp, paid once, and leads where it showed', () => {
    const none = { resolved: false, result: null, success: null };
    const fork = (clarity: number) => floor({ type: 'fork', routes: [{ type: 'spring', ...none }, { type: 'trap', trap: 'blades', ...none }], seen: [false, false] }, 2, (s) => {
      s.soul.rank = SOUL_LAMP_RANK;
      s.soul.clarity = clarity;
    });
    let page = fork(LAMP_CLARITY - 1);
    const dark = page.buttons.find((b) => b.id.endsWith(':lamp1'))!;
    expect(dark.can).toBe(false);
    nothing(dark.id);
    page = fork(LAMP_CLARITY * 3);
    expect(words(page)).not.toContain('scratches on the walls');
    page = same(page.buttons.find((b) => b.id.endsWith(':lamp1'))!.id, (g) => g.chooseFloor('lamp1')).page!;
    expect(words(page)).toContain('Scratches on the walls');
    answer(page.buttons.find((b) => b.id.endsWith(':take1'))!.id);
    page = answer(answer('run').page!.buttons.find((b) => b.id.endsWith(':deeper'))!.id).page!;
    expect(page.text[0]).toContain(TRAPS.blades.title);
  });

  it('puts them out when it closes, bag and all, and tells it on the next press', () => {
    const page = floor({ type: 'spring' }, 2, (s) => void (s.secretRealms.run!.bag = { jade_ginseng: 2 }));
    const at = state().secretRealms.run!.closesAt;
    vi.setSystemTime(at + 1000);
    change((s) => void (s.lastUpdate = at));
    pass(5);
    expect(state().secretRealms.run).toBeNull();
    const told = nothing(press(page, 'floor:').id).page!;
    expect(told.title).toBe('Out of the realm');
    expect(told.text.join('\n')).toContain('2× Jade Ginseng');
  });
});

describe('what both draw on', () => {
  it('chooses what heals them, and how soon, as the website does', () => {
    be((s) => {
      Object.assign(s.bank, { minor_healing_pill: 5, jade_ginseng: 5 });
      s.autoHeal.itemId = null;
    });
    const page = nothing('heal:0').page!;
    expect(ids(page)).not.toContain('mend:jade_ginseng');
    nothing('mend:jade_ginseng');
    same('mend:minor_healing_pill', (g) => g.setAutoHeal('minor_healing_pill', state().autoHeal.thresholdPct));
    const at = state().autoHeal.thresholdPct;
    same(press(answer('heal:0').page, 'below:').id, (g) => g.setAutoHeal('minor_healing_pill', at + 10));
    nothing('below:99');
    same('mend:', (g) => g.setAutoHeal(null, at + 10));
    expect(kept().autoHeal.itemId).toBeNull();
  });

  it('completes the trial of their realm once its three tasks are met', () => {
    be();
    expect(ids(open())).not.toContain('trial');
    be((s) => void (s.player.realm = 3));
    expect(open().buttons.find((b) => b.id === 'trial')!.label).toBe(TRIALS[0].name);
    expect(press(answer('trial').page, 'claim:').can).toBe(false);
    nothing('claim:3');
    change((s) => {
      s.skills.alchemy.xp = 1e9;
      Object.assign(s.abode.rooms, { beastPen: 5, spiritArray: 5 });
      Object.assign(s.natal, { itemId: 'azure_steel_sword', realm: 3 });
    });
    expect(trialProgress(state(), TRIALS[0]).map((t) => t.met)).toEqual([true, true, true]);
    same('claim:3', (g) => g.claimTrial(3));
    expect(state().trials.done).toEqual([3]);
  });
});

describe('every page', () => {
  const acts = /^(go|planned|wild|till|last|out|back|dropped|enter|seal|floor|left|mend|below|claim):/;
  function walk(): Map<string, Page> {
    const seen = new Map<string, Page>([['home', open()]]);
    const queue = ids(open());
    // Every number of runs with every reserve and every drop makes pages without end: some of them are enough.
    let plans = 0;
    while (queue.length && seen.size < 400) {
      const id = queue.shift()!;
      if (seen.has(id) || acts.test(id) || (/^(plan|stock):/.test(id) && ++plans > 60)) continue;
      const page = answer(id).page!;
      expect(page, id).toBeTruthy();
      seen.set(id, page);
      queue.push(...ids(page));
    }
    return seen;
  }
  const states: [string, number, () => void][] = [
    ['early', 25, () => be()],
    ['late, with everything in hand', 60, () => be((s) => {
      s.player.realm = 41;
      Object.assign(s.bank, { sealed_key: 9, minor_healing_pill: 5 });
      for (const r of SECRET_REALMS) s.bank[sealItemId(r.id)] = 1;
      for (const d of DUNGEONS) s.dungeonRecords[d.id] = { clears: 12, fastestSec: 33, firstClearClaimed: true, chaosClears: 1 };
      s.dungeonRecords.wolfDen.paused = { index: 2, hp: 40, elapsed: 9 };
    })],
    ['in a dungeon', 25, () => {
      be();
      answer(`go:wolfDen:${state().stats.dungeonRuns ?? 0}:5`);
    }],
    ['in a realm', 15, () => void floor({ type: 'beast', monsterId: BEAST }, 5, (s) => void (s.secretRealms.run!.bag = { jade_ginseng: 2 }))],
  ];
  it.each(states)('fits, and says nothing broken: %s', (_name, least, start) => {
    start();
    const before = touched(state());
    const seen = walk();
    expect(seen.size).toBeGreaterThan(least);
    expect(touched(state())).toEqual(before);
    for (const [id, page] of seen) {
      expect(page.title, id).not.toBe('');
      expect(page.buttons.length, id).toBeLessThanOrEqual(12);
      expect(page.text.length, id).toBeLessThanOrEqual(8);
      expect(new Set(ids(page)).size, `${id}: ${ids(page).join(' ')}`).toBe(page.buttons.length);
      expect(ids(page).some((b) => b.startsWith('>')), id).toBe(false);
      expect(words(page), id).not.toMatch(/undefined|NaN|Infinity|\[object|—|the The |\p{Extended_Pictographic}/u);
    }
  });

  it('made-up and stale buttons change nothing', () => {
    be();
    const bad = ['', ':', 'go', 'go:toString:0:1', 'go:wolfDen:NaN:1', 'go:wolfDen:0:7', 'go:wolfDen:0:-1', 'go:theNamelessOne:0:1', 'go:onToTheLastPage:0:1', 'wild:wolfDen:0:1', 'till:wolfDen:0:1:constructor', 'till:wolfDen:0:NaN:beast_core_1', 'back:wolfDen:0', 'dropped:wolfDen:0', 'drop:wolfDen', 'last:wolfDen:0', 'out:wolfDen:0', 'in:wolfDen', 'enter:constructor:0', 'enter:__proto__:0', 'enter:crimsonFlame:NaN', 'enter:ownRealm:0', 'seal:crimsonFlame', 'seal:toString', 'floor:x:fight', 'left:x:leave', 'run', 'carry', 'mend:constructor', 'mend:heaven_defying_fruit', 'below:NaN', 'below:0', 'claim:NaN', 'claim:3', 'trial', 'dungeons:NaN', 'dungeons:999999', 'realms:-1', 'heal:1e9', 'how:run'];
    for (const b of bad) {
      const page = nothing(b).page!;
      expect(page.title, b).not.toBe('');
      expect(words(page), b).not.toMatch(/undefined|NaN/);
    }
  });
});
