import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as steam from './engine';
import { HOME, homeOf, STAGE_WORDS, type Came, type Near } from './folk';
import { steamWords } from './words';
import { LANDMARKS, SECRET_BY_ID, SECRETS } from '../data/explore';
import { HIDDEN_PLACES } from '../data/hiddenPlaces';
import { HUNTING_GROUNDS } from '../data/hunt';
import { ITEMS } from '../data/items';
import { REGION_MAP_BY_ID } from '../data/map';
import { RIVALS } from '../data/rivals';
import { ELDERS } from '../data/sectElders';
import { TERROR_BY_REGION } from '../data/terrors';
import { WANDERERS } from '../data/wanderers';
import { SETTLEMENT_BY_REGION } from '../data/settlements';
import { walkDay } from '../engine/systems/known';
import { wandererToday } from '../engine/systems/roads';
import { upgradeRaw } from '../engine/save';
import { SAVE_VERSION, type GameState } from '../engine/state';
import { CAST_LINES, TOWN_LINES } from '../world3d/talk';
import { WANDERER_HOME } from '../world3d/people';

// The people, landmarks and secrets of the Steam world, as the client asks for them: text in, text out.

interface Who { kind: string; id: string; role?: string; woman?: boolean; from: number; until: number }
const folk = (land: string) => JSON.parse(steam.folk(land)) as { land: string; people: Who[]; traveller: string };
const near = (kind: string, id: string) => JSON.parse(steam.beside(kind, id)) as Near;
const reach = (kind: string, id: string) => JSON.parse(steam.reach(kind, id) || 'null') as Came | null;
const speak = (kind: string, id: string) => JSON.parse(steam.speak(kind, id)) as Came;
const answer = (kind: string, id: string, button: string) => JSON.parse(steam.answer(kind, id, button)) as Came;
const state = () => JSON.parse(steam.stateJson()) as GameState;
const LANDS = Object.keys(TOWN_LINES); // the Mortal World's sixteen

function open(change: (s: GameState) => void = () => {}) {
  steam.beginBirth('');
  const birth = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
  steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: birth.manuals[0].id, path: 'jian', race: 'human' }));
  const s = state();
  change(s);
  steam.open(JSON.stringify(s));
  while (steam.catchUp(1000) < 1);
}
/** The first day a land has a traveller out (or has none). */
function day(land: string, some: boolean, s: GameState): number {
  for (let d = 1; d < 500; d++) if (!!wandererToday(s, land, d) === some) return d;
  throw new Error('no such day');
}

describe('the people, landmarks and secrets of the Steam world', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-17T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('holds the same homes and words as the website', () => {
    expect(HOME).toEqual(WANDERER_HOME);
    const ui = readFileSync('src/ui/Wilds.tsx', 'utf8');
    for (const words of Object.values(STAGE_WORDS)) expect(ui).toContain(words);
  });

  it('has everybody of the cast and every elder of the six old sects in one land, and a word from each', () => {
    open();
    const all = LANDS.flatMap((l) => folk(l).people.map((p) => ({ ...p, land: l })));
    expect(all.filter((p) => p.kind === 'cast').map((p) => p.id).sort()).toEqual([...Object.keys(WANDERER_HOME), ...RIVALS.map((r) => r.id)].sort());
    const old = ELDERS.filter((e) => LANDS.some((l) => REGION_MAP_BY_ID[l].heldBy === e.sect)).map((e) => e.id);
    expect(old).toHaveLength(18);
    expect(all.filter((p) => p.kind === 'elder').map((p) => p.id).sort()).toEqual(old.sort());
    for (const p of all) if (p.kind === 'cast') expect(homeOf(p.id)).toBe(p.land);
    for (const id of old) expect(speak('elder', id).says).toMatch(/^“.+”$/);
  });

  it('tells how the towns of a land are today: a festival, an enemy at the gate, a fallen town, who knows them, and the day', () => {
    const towns = (land: string) => { const { feast, siege, fallen, known, day: d } = JSON.parse(steam.folk(land)); return { feast, siege, fallen, known, day: d }; };
    const now = Date.now(), azure = SETTLEMENT_BY_REGION.azureFoothills.id, marsh = SETTLEMENT_BY_REGION.blackwindMarsh.id;
    vi.setSystemTime(Date.parse('2026-11-15T12:00:00Z'));
    open();
    const quiet = { feast: '', siege: false, fallen: false, known: [], day: walkDay(state()) };
    for (const land of LANDS) expect(towns(land)).toEqual(quiet);
    vi.setSystemTime(Date.parse('2026-12-19T12:00:00Z'));
    expect(towns('azureFoothills')).toEqual({ ...quiet, feast: 'solstice' });
    vi.setSystemTime(now);
    open((s) => {
      s.invasion.active = { kind: 'beasts', townId: azure, regionId: 'azureFoothills', force: ['jadeRabbit'], startedAt: now, endsAt: now + 3_600_000 };
      s.invasion.fallen[marsh] = now + 3_600_000;
      s.known.people = { 'azureFoothills:room.farming.homes': { met: 3, day: 1 }, 'azureFoothills:room.fishing.homes': { met: 2, day: 1 }, 'blackwindMarsh:room.town.homes': { met: 9, day: 1 }, yunQingxuan: { met: 9, day: 1 } };
    });
    expect(towns('azureFoothills')).toMatchObject({ siege: true, fallen: false, known: ['farming'] });
    expect(towns('blackwindMarsh')).toMatchObject({ siege: false, fallen: true, known: ['town'] });
    vi.setSystemTime(now + 3_600_001);
    expect(towns('blackwindMarsh').fallen).toBe(false);
  });

  it('has the same sect in each land as the Unity client, whose disciples live by it', () => {
    const cs = readFileSync('unity/AscendantDaoSteam/Assets/Scripts/Core/SectDay.cs', 'utf8');
    const held = Object.values(REGION_MAP_BY_ID).filter((r) => r.heldBy).map((r) => `${r.id} ${r.heldBy}`);
    expect([...cs.matchAll(/case "(\w+)": return "(\w+)";/g)].map((m) => `${m[1]} ${m[2]}`).sort()).toEqual(held.sort());
    for (const h of held) expect(cs).toContain(`case "${h.split(' ')[1]}": return new SectRule(`);
  });

  it('finds a landmark by walking onto it, once, only in the land the save counts them in, and lets it be read again', () => {
    open();
    expect(reach('landmark', 'frozenSage')).toBeNull();
    expect(near('landmark', 'frozenSage')).toMatchObject({ key: false, under: expect.stringContaining('The road there would kill you') });
    const told = reach('landmark', 'patriarchPine')!;
    const def = LANDMARKS.find((l) => l.id === 'patriarchPine')!;
    expect(told.toast).toContain(def.lore);
    expect(steam.takeWantsSave()).toBe(true);
    expect(reach('landmark', 'patriarchPine')).toBeNull();
    expect(state().walk.landmarks).toEqual(['patriarchPine']);
    expect(near('landmark', 'patriarchPine')).toMatchObject({ key: true, done: true });
    expect(speak('landmark', 'patriarchPine').page!.text).toEqual([def.lore]);
  });

  it('finds a landmark walked to over a border, for what it gives at home, and leaves the land the save counts them in as it was', () => {
    const def = LANDMARKS.find((l) => l.id === 'frozenSage')!;
    open((s) => void (s.player.realm = REGION_MAP_BY_ID[def.regionId].realmReq));
    const before = state();
    expect(before.map.regionId).not.toBe(def.regionId);
    expect(near('landmark', def.id)).toMatchObject({ line: def.name, under: '', key: false, done: false });
    expect(reach('landmark', def.id)!.toast).toContain(def.lore);
    expect(steam.takeWantsSave()).toBe(true);
    expect(reach('landmark', def.id)).toBeNull();
    const after = state();
    expect(after.map).toEqual(before.map);
    expect(after.walk.landmarks).toEqual([def.id]);
    expect(near('landmark', def.id)).toMatchObject({ key: true, done: true });

    // The same find by the same cultivator (each birth rolls its own talents) had they made the journey: the same save, but for the land they are in.
    steam.open(JSON.stringify({ ...before, map: { ...before.map, regionId: def.regionId } }));
    while (steam.catchUp(1000) < 1);
    expect(reach('landmark', def.id)!.toast).toContain(def.lore);
    const went = state();
    expect(after.walk).toEqual(went.walk);
    expect(after.daos[def.dao]).toEqual(went.daos[def.dao]);
    expect(after.stats.landmarksFound).toBe(went.stats.landmarksFound);
  });

  it('keeps such a find through the row the website reads, adding no key to the save', () => {
    const def = LANDMARKS.find((l) => l.id === 'frozenSage')!;
    open((s) => void (s.player.realm = REGION_MAP_BY_ID[def.regionId].realmReq));
    const keys = Object.keys(state()).sort();
    reach('landmark', def.id);
    expect(Object.keys(state()).sort()).toEqual(keys);
    const read = upgradeRaw(JSON.parse(steam.row('')), 'cloud');
    expect(read.version).toBe(SAVE_VERSION);
    expect(read.walk.landmarks).toEqual([def.id]);
    expect(read.map.regionId).toBe(state().map.regionId);
  });

  it('counts only places over a border: a secret and a hunt there still ask for the journey, and nothing counts on the road', () => {
    const def = LANDMARKS.find((l) => l.id === 'frozenSage')!;
    const able = (s: GameState) => void (s.player.realm = REGION_MAP_BY_ID[def.regionId].realmReq);
    open(able);
    reach('landmark', def.id);
    const secret = SECRETS.find((x) => x.regionId === def.regionId)!;
    expect(near('secret', secret.id)).toMatchObject({ key: false, under: expect.stringContaining('You have not made the journey') });
    expect(speak('secret', secret.id).toast).toBe('');
    const hunt = HUNTING_GROUNDS.find((x) => x.regionId === def.regionId)!;
    expect((JSON.parse(steam.ground(hunt.id)) as { refused: string }).refused).toContain('You have not made the journey');
    open((s) => {
      able(s);
      s.map.travellingTo = 'willowmere';
      s.map.arrivesOnDay = 1e9;
    });
    expect(near('landmark', def.id).under).toBe('You are on the road.');
    expect(reach('landmark', def.id)).toBeNull();
    expect(state().walk.landmarks).toEqual([]);
  });

  it('finds a hidden place over a border once a map has marked it, and not before', () => {
    const p = HIDDEN_PLACES.find((x) => x.regionId !== 'azureFoothills')!;
    const able = (s: GameState) => void (s.player.realm = REGION_MAP_BY_ID[p.regionId].realmReq);
    open(able);
    expect(near('hidden', p.id).line).toBe('');
    expect(reach('hidden', p.id)).toBeNull();
    open((s) => {
      able(s);
      s.roads.revealed.push(p.id);
    });
    const map = state().map;
    expect(reach('hidden', p.id)!.toast).toContain(p.lore);
    expect(reach('hidden', p.id)).toBeNull();
    expect(state().roads.found).toEqual([p.id]);
    expect(state().map).toEqual(map);
  });

  it('opens a secret once, for exactly what the website pays', () => {
    open();
    const def = SECRET_BY_ID.azureCairn;
    const before = state();
    expect(near('secret', 'azureCairn')).toMatchObject({ line: 'Search the cairn', key: true });
    expect(speak('secret', 'azureCairn').toast).toContain(def.found);
    const after = state();
    expect(after.spiritStones - before.spiritStones).toBe(def.spiritStones);
    for (const it of def.items) expect((after.bank[it.itemId] ?? 0) - (before.bank[it.itemId] ?? 0)).toBe(it.qty);
    expect(near('secret', 'azureCairn')).toMatchObject({ line: '', key: false, done: true });
    speak('secret', 'azureCairn');
    expect(state().spiritStones).toBe(after.spiritStones);
  });

  it('gives nothing for a secret in a land the save does not count them in', () => {
    open();
    const other = SECRETS.find((x) => x.regionId === 'soulValley')!;
    const before = state().spiritStones;
    expect(near('secret', other.id).key).toBe(false);
    expect(speak('secret', other.id).toast).toBe('');
    expect(state().spiritStones).toBe(before);
    expect(state().walk.secrets).toEqual([]);
  });

  it('says nothing of a hidden place until a map has marked it, then finds it once', () => {
    const p = HIDDEN_PLACES.find((x) => x.regionId === 'azureFoothills')!;
    open();
    expect(near('hidden', p.id).line).toBe('');
    expect(reach('hidden', p.id)).toBeNull();
    open((s) => void s.roads.revealed.push(p.id));
    expect(near('hidden', p.id).line).toBe(p.name);
    expect(reach('hidden', p.id)!.toast).toContain(p.lore);
    expect(reach('hidden', p.id)).toBeNull();
    expect(state().roads.found).toEqual([p.id]);
  });

  it('tells a lair by how far its terror is tracked, and starts no fight', () => {
    const t = TERROR_BY_REGION.azureFoothills;
    open();
    expect(near('lair', 'terror_azureFoothills').line).toBe(t.name);
    expect(near('lair', 'terror_azureFoothills').there).toBe(false);
    expect(speak('lair', 'terror_azureFoothills').page!.text).toEqual([t.tale, STAGE_WORDS.rumoured]);
    open((s) => {
      s.wilds!.terrors.azureFoothills = { tracks: 45, slain: true };
    });
    expect(near('lair', 'terror_azureFoothills').there).toBe(false);
    open((s) => {
      s.wilds!.terrors.azureFoothills = { tracks: 45 };
    });
    expect(near('lair', 'terror_azureFoothills').there).toBe(true);
    const doing = state().action;
    const page = speak('lair', 'terror_azureFoothills').page!;
    expect(page.text[1]).toBe(STAGE_WORDS.lair);
    expect(page.notes.join(' ')).toContain(t.lair);
    expect(page.buttons).toEqual([]);
    expect(state().action).toEqual(doing);
  });

  it('meets a wanderer in person: their scene, the introduction, then a line of their own', () => {
    open();
    expect(near('cast', 'huaLian').line).not.toContain('Hua Lian');
    const first = speak('cast', 'huaLian').page!;
    expect(first.buttons.map((b) => b.id)).toEqual(['introduce']);
    expect(first.text[0]).toContain('rope is fraying');
    const then = answer('cast', 'huaLian', 'introduce');
    expect(state().companions.met).toEqual(['huaLian']);
    expect(state().companions.affinity.huaLian).toBe(8);
    expect(CAST_LINES.huaLian.map((l) => `“${l}”`)).toContain(then.page!.text[0]);
    answer('cast', 'huaLian', 'introduce');
    expect(state().companions.affinity.huaLian).toBe(8);
    expect(near('cast', 'huaLian').line).toContain('Hua Lian');
  });

  it('meets nobody in a land the save does not count them in', () => {
    open();
    expect(near('cast', 'shenYue').key).toBe(false);
    expect(speak('cast', 'shenYue').page).toBeNull();
    answer('cast', 'shenYue', 'introduce');
    expect(state().companions.met).toEqual([]);
  });

  it('spends time and gives a gift by the website’s rules, once a day each', () => {
    const gift = Object.keys(ITEMS).find((x) => ITEMS[x].category === 'herb')!;
    open((s) => {
      s.companions.met.push('huaLian');
      s.tutorial.announced.push('companions');
      s.player.realm = 2;
      s.bank[gift] = 5;
    });
    const page = speak('cast', 'huaLian').page!;
    expect(page.buttons.map((b) => b.id)).toEqual(['time', 'gifts']);
    const after = answer('cast', 'huaLian', 'time');
    expect(after.toast).toContain('affinity with Hua Lian');
    expect(after.page!.buttons[0].can).toBe(false);
    expect(answer('cast', 'huaLian', 'gifts').page!.buttons.map((b) => b.id)).toContain(`give:${gift}`);
    const had = state().bank[gift];
    const given = answer('cast', 'huaLian', `give:${gift}`);
    expect(state().bank[gift]).toBe(had - 1);
    expect(given.page!.buttons[1].can).toBe(false);
    answer('cast', 'huaLian', `give:${gift}`);
    expect(state().bank[gift]).toBe(had - 1);
  });

  it('puts the day’s traveller before them, waits while they walk away, and is answered once', () => {
    let d = 0;
    open((s) => {
      d = day('azureFoothills', true, s);
      s.time.worldSec = d * 240 + 5;
    });
    const who = folk('azureFoothills').traveller;
    const def = WANDERERS.find((w) => w.id === who)!;
    expect(near('traveller', 'azureFoothills')).toMatchObject({ line: 'Speak with the traveller', key: true });
    const page = speak('traveller', 'azureFoothills').page!;
    expect(page.title).toBe(def.title);
    expect(page.text).toEqual([def.text]);
    expect(page.buttons.map((b) => b.id)).toEqual(def.choices.map((c) => c.id));
    // Walked away, and back: the same one, nothing met twice.
    expect(folk('azureFoothills').traveller).toBe(who);
    speak('traveller', 'azureFoothills');
    expect(state().opportunities.inbox).toHaveLength(1);
    const free = def.choices.find((c) => !c.cost)!;
    expect(answer('traveller', 'azureFoothills', free.id).toast).toContain(free.success.text);
    expect(state().opportunities.inbox).toHaveLength(0);
    expect(folk('azureFoothills').traveller).toBe('');
    expect(near('traveller', 'azureFoothills').line).toBe('');
    expect(speak('traveller', 'azureFoothills').page).toBeNull();
  });

  it('has nobody on the road on a day without one', () => {
    open((s) => {
      s.time.worldSec = day('azureFoothills', false, s) * 240 + 5;
    });
    expect(folk('azureFoothills').traveller).toBe('');
  });

  it('the townsfolk of every land talk of it, and hint at its secrets', () => {
    open();
    for (const land of LANDS) {
      const heard = new Set(Array.from({ length: 40 }, (_, i) => speak('towns', `${land}|farmer|${i}`).says));
      for (const l of TOWN_LINES[land]) expect(heard).toContain(`“${steamWords(l)}”`);
      for (const x of SECRETS.filter((q) => q.regionId === land)) expect(heard).toContain(`“${steamWords(x.hint)}”`);
    }
    expect(speak('towns', 'azureFoothills|guard|0').says).toContain('“');
  });

  it('names and words come without pictures, and nothing is added to the save', () => {
    open();
    const before = Object.keys(state()).sort();
    speak('secret', 'azureUrn');
    reach('landmark', 'swordTestingStone');
    const said = answer('cast', 'yunQingxuan', 'introduce');
    expect(said.toast).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(Object.keys(state()).sort()).toEqual(before);
    expect(JSON.parse(steam.row('')).version).toBe(SAVE_VERSION);
  });
});
