// The owner's five journeys (docs/world-plan/interactions.md), 95 steps, each done through the pages the Steam client opens and the
// buttons it shows, one cultivator to a journey. On foot: what is walked, gathered or hunted, which only the packed game can show.
// Missing: what cannot be done, and why. A step that stops working fails here by its number.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { beastXpForLevel, evolveCore } from '../../data/beasts';
import { ITEMS } from '../../data/items';
import type { GameState, SpiritRoot } from '../../engine/state';
import { xpForLevel } from '../../engine/xp';
import * as steam from '../engine';
import type { Came, Page } from '../page';
import { TASK_BY_ID } from '../tasks/list';
import { answer, before, later, nextDay, play, ready, reopen, setClock, state, type Seen } from '../tasks/playing';

const AZURE = 'azureFoothills:', TOMB = 'soulValley:tombOfElevenSwords', HEAD = 'luChangfeng';
const KEEPER = 'azureFoothills|stallholder|1', TEA = 'azureFoothills|teaMaster|1';
let last: Came;

// A birth is rolled, and a journey must not hang on the roll: the exam lets a Heavenly Root in as an Inner Disciple, and whoever's root suits
// water alone is born with the very manual that C goes to study. So each root is named here, and the rest of the birth falls the same every time.
const HUMAN: SpiritRoot = { grade: 'human', elements: [{ element: 'wood', purity: 60 }, { element: 'fire', purity: 60 }, { element: 'earth', purity: 60 }] };
const HEAVENLY: SpiritRoot = { grade: 'heavenly', elements: [{ element: 'wood', purity: 90 }] };
const WATER: SpiritRoot = { grade: 'earth', elements: [{ element: 'water', purity: 70 }, { element: 'metal', purity: 70 }] };
/** Somebody of this root in this land, with the manual the game offers them first. */
function open(land: string, realm: number, change: (s: GameState) => void, root = HUMAN): void {
  const dice = vi.spyOn(Math, 'random').mockReturnValue(0.5);
  try {
    steam.beginBirth(JSON.stringify({ fate: { root, physique: 'ordinaryBody', luck: 50 }, seed: 1, used: 0 }));
    const { manuals } = JSON.parse(steam.birthView()) as { manuals: { id: string }[] };
    expect(steam.createCultivator(JSON.stringify({ name: 'Wei Lan', gender: 'female', manual: manuals[0].id, path: 'jian', race: 'human' }))).toBe('');
  } finally { dice.mockRestore(); }
  const s = state();
  expect(s.player.root).toEqual(root);
  s.map.regionId = land;
  s.player.realm = realm;
  change(s);
  reopen(s);
}
const page = (): Page => { if (!last.page) throw new Error(`no page: ${last.toast || last.says}`); return last.page; };
/** Speak to somebody and press on, each button by the start of its label or its id. One that is shut stops the step. */
function go(kind: string, id: string, ...pressed: string[]): Came {
  last = JSON.parse(steam.speak(kind, id)) as Came;
  for (const p of pressed) {
    const b = page().buttons.find((x) => x.label.startsWith(p) || x.id.startsWith(p) || x.id.includes(`>${p}`));
    if (!b) throw new Error(`no "${p}" on "${page().title}": ${page().buttons.map((x) => `${x.id} = ${x.label}`).join(' | ')}`);
    if (!b.can) throw new Error(`"${b.label}" on "${page().title}" is shut: ${b.under}`);
    last = JSON.parse(steam.answer(kind, id, b.id)) as Came;
  }
  return last;
}
const spot = (id: string, ...p: string[]) => go('spot', `${AZURE}${id}@12`, ...p);
const self = (id: string, ...p: string[]) => go('self', id, ...p);
const elder = (...p: string[]) => go('elder', HEAD, ...p);
const change = (f: (s: GameState) => void) => { const s = state(); f(s); reopen(s); };
const told = (text: RegExp | string) => expect([last.toast, last.says, ...(last.page ? [last.page.title, last.page.sub, ...last.page.text, ...last.page.notes, ...last.page.buttons.flatMap((b) => [b.label, b.under])] : [])].join('\n')).toMatch(text);
const task = (id: string) => { play(TASK_BY_ID.get(id)!, 0, { pages: [], words: [] } satisfies Seen); };

/** A run that is timed or counted: taken up, every mark reached, and its best kept. */
const run = (id: string) => {
  const t = TASK_BY_ID.get(id)!, at = ready(t);
  answer(at, 'begin');
  for (const p of t.parts) if (p.is === 'marks') for (const m of p.marks) { if (m.after) later(m.after + 1); answer(at, `did:${m.id}`); }
  expect(state().kept.world.courses[id]?.runs).toBe(1);
};

const FOOT = 'on foot';
type Step = [name: string, does: (() => void) | typeof FOOT | `missing: ${string}`];
const count = { done: 0, foot: 0, missing: 0 };
function journey(name: string, begin: () => void, steps: Step[]): void {
  for (const [, does] of steps) count[typeof does !== 'string' ? 'done' : does === FOOT ? 'foot' : 'missing']++;
  it(name, () => {
    begin();
    const faults: string[] = [];
    steps.forEach(([what, does], i) => {
      if (typeof does === 'string') return;
      try { does(); } catch (e) { faults.push(`${i + 1}. ${what}: ${(e as Error).message.slice(0, 900)}`); }
    });
    expect(faults).toEqual([]);
  }, 60_000);
}

beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); setClock(); });
afterEach(() => { vi.useRealTimers(); });

describe('the five journeys', () => {
  let pill = '';
  journey('A. alchemy, 25 steps', () => open('azureFoothills', 3, (s) => { s.spiritStones = 1e8; s.stats.cycles = 99; s.bank.talisman_paper = 9; s.bank.spirit_ink = 3; s.skills.herbGathering.xp = s.skills.alchemy.xp = xpForLevel(20); s.tutorial.announced.push('skill:alchemy' as never); }), [
    ['Enter town', FOOT],
    ['Pharmacy', () => { spot('townCloudrest.qin'); told('Trade with them'); }],
    ['Talk', () => { spot('townCloudrest.qin', 'ask:where'); told(/grass/i); }],
    ['Buy herbs', () => { const had = state().bank.spirit_grass ?? 0; go('towns', KEEPER, 'buy', 'Herbs', 'Spirit Grass', 'take:10'); expect(state().bank.spirit_grass).toBe(had + 10); }],
    ['Ask about a rare ingredient', () => { go('towns', KEEPER, 'ask', 'Ores', 'Spirit Jade'); }],
    ['Learn where it grows', () => { go('towns', KEEPER, 'ask', 'Ores', 'Spirit Jade'); told(/It lies in/); }],
    ['Go to the forest', FOOT],
    ['Gather', FOOT],
    ['Return', FOOT],
    ['Library', () => { spot('azureShelves.tan', 'Go in to the books', 'Choose a floor'); }],
    ['Read a recipe', () => { self('read', 'The crafts', 'book:'); }],
    ['Copy it', () => { spot('azureShelves.tan', 'Go in to the books', 'Choose a floor', 'floor:0', 'book:', 'copy:'); expect(state().kept.world.shelf.copied).toHaveLength(1); }],
    ['Alchemy hall', FOOT],
    ['Rent a furnace', 'missing: the furnace is free; hiring one waits for the owner (finish/WORDS.md, furnaceForHire)'],
    ['Refine', FOOT],
    ['Sell pills', () => { const stones = state().spiritStones; go('towns', KEEPER, 'sell', 'Minor Healing Pill', 'part:'); expect(state().spiritStones).toBeGreaterThan(stones); }],
    ['Return to the sect', () => { elder('ask', 'exam', 'join'); expect(state().sect.id).toBe('azureCloud'); }],
    ['Accept a mission needing those pills', () => {
      change((s) => { s.sect.contribution = 1e5; });
      const wanted = () => state().sect.missions.find((m) => ITEMS[m.target]?.pill && !m.perilous);
      for (let i = 0; i < 200 && !wanted(); i++) { elder('missions', 'newBoard'); if (page().buttons.some((b) => b.id === 'reroll')) elder('missions', 'newBoard', 'reroll'); }
      pill = String(wanted()?.uid ?? '');
      elder('missions', `mission:${pill}`);
      told('Deliver');
    }],
    ['Hand in', () => { const m = state().sect.missions.find((x) => String(x.uid) === pill)!; change((s) => { s.bank[m.target] = m.qty; }); elder('missions', `mission:${pill}`, 'claim:'); expect(state().bank[m.target] ?? 0).toBe(0); }],
    ['Earn contribution', () => { expect(state().sect.contribution).toBeGreaterThan(0); told(/contribution/); }],
    ['Exchange for a library floor', () => { elder('pavilion', 'pavilion:open'); expect(state().sect.pavilionFloor).toBe(2); }],
    ['Study a technique', () => { const had = state().player.learnedTechniques.length; elder('pavilion', 'Floor 1', 'Arts', 'pavilion:read', 'pavilion:study'); expect(state().player.learnedTechniques.length).toBe(had + 1); }],
    ['Practise', () => { const belt = JSON.stringify(state().player.loadout); self('arts', 'slot:0', 'known:0', 'Falling Star Arc', 'put:'); expect(JSON.stringify(state().player.loadout)).not.toBe(belt); }],
    ['Own quarters', () => { self('home', 'go'); }],
    ['Seclusion', () => { self('sit', 'door', 'Cultivate qi', 'A short retreat', 'seal:'); }],
  ]);

  journey('B. exploration, 20 steps', () => open('azureFoothills', 3, (s) => { s.spiritStones = 1e8; for (const i of ['pressed_paper', 'pine_resin', 'beeswax', 'spirit_ink', 'talisman_paper', 'xuan_sheet', 'spirit_thread', 'spirit_grass_extract', 'twisted_rope']) s.bank[i] = 20; }), [
    ['Tea house', () => { go('towns', TEA, 'tea:', 'order:'); }],
    ['Rumour', () => { go('towns', TEA, 'listen'); expect(last.toast).not.toBe(''); }],
    ['Library', () => { spot('azureShelves.tan', 'Go in to the books'); }],
    ['Old travel journal', () => { self('read', 'Travel', 'book:'); expect(page().text.join().length).toBeGreaterThan(100); }],
    ['Approximate location', () => { go('towns', KEEPER, 'ask', 'Landmarks', 'ask:'); }],
    ['Mountains', FOOT],
    ['Ancient stair', FOOT],
    ['Hidden formation', () => { spot('eighthPeaksFooting.middle'); }],
    ['It needs formation knowledge', () => { expect(TASK_BY_ID.get(`${AZURE}eighthPeaksFooting.ring`)!.when!.done).toHaveLength(2); go('task', `${AZURE}eighthPeaksFooting.ring@12`); expect(page().buttons.some((b) => b.id === 'begin' && b.can)).toBe(false); }],
    ['Formation master', () => { spot('eighthPeaksFooting.jiang', 'ask:what'); }],
    ['Learn', () => { for (const t of ['stories', 'awake', 'twelve']) task(`${AZURE}eighthPeaksFooting.${t}`); expect(state().kept.world.topics).toContain(`${AZURE}eighthPeaksFooting.ring`); }],
    ['Return', FOOT],
    ['Enter', () => { task(`${AZURE}eighthPeaksFooting.ring`); }],
    ['Investigate', () => { for (const t of before(TASK_BY_ID.get(`${AZURE}eighthPeaksFooting.inside`)!)) if (!state().known.steps[t]) task(t); task(`${AZURE}eighthPeaksFooting.inside`); }],
    ['Damaged manuscript', () => { spot('azureShelves.tan', 'Go in to the books', 'Look for a kind of book', 'kind:history', 'A Count of the Peaks'); told(/mend/i); }],
    ['Restorer', () => { told('Mend it'); }],
    ['Restore', () => { spot('azureShelves.tan', 'Go in to the books', 'Look for a kind of book', 'kind:history', 'A Count of the Peaks', 'mend:'); expect(state().kept.world.shelf.mended).toHaveLength(1); }],
    ['Study', () => { spot('azureShelves.tan', 'Go in to the books', 'Look for a kind of book', 'kind:history', 'A Count of the Peaks', 'study:'); expect(state().kept.world.shelf.at?.book).toBe(`${AZURE}azureShelves.peaks`); }],
    ['A new opportunity', () => { spot('eighthPeaksFooting.ruan', 'ask:cook'); }],
    ['Come back later', () => { nextDay(4); spot('eighthPeaksFooting.tao'); }],
  ]);

  journey('C. a sect, 20 steps', () => open('azureFoothills', 3, (s) => { s.spiritStones = 1e8; s.stats.cycles = 99; }), [
    ['Find a sect', FOOT],
    ['Gate', FOOT],
    ['Gatekeeper', () => { spot('azureGate.ning', 'ask:how'); }],
    ['Requirements', () => { elder('ask'); told('Met: Realm'); }],
    ['Assessment', () => { elder('ask', 'exam'); }],
    ['Outer disciple', () => { elder('ask', 'exam', 'join'); told(/Servant|Outer Disciple/); }],
    ['Quarters', () => { spot('azureGate.wan'); told(/sleep|bed|night/i); }],
    ['Lecture', () => { task(`${AZURE}azureInner.question`); }],
    ['Scripture pavilion', () => { elder('pavilion', 'Floor 1'); }],
    ['Manual', () => { change((s) => { s.sect.contribution = 1e5; }); elder('pavilion', 'Floor 1', 'Manuals', 'Flowing River Sutra', 'pavilion:study'); expect(state().player.learnedManuals).toContain('flowingRiverSutra'); }],
    ['Duties', () => { elder('missions', 'mission:'); }],
    ['Gather', FOOT],
    ['Train', () => { run(`${AZURE}azureTrial.posts`); }],
    ['Competition', () => { elder('bouts', 'bouts:ask:outer', 'bouts:fight'); told(/Outer Tournament/); }],
    ['Contribution', () => {
      const wanted = () => state().sect.missions.find((x) => x.type === 'deliver' && !x.perilous);
      for (let i = 0; i < 200 && !wanted(); i++) { elder('missions', 'newBoard'); if (page().buttons.some((b) => b.id === 'reroll')) elder('missions', 'newBoard', 'reroll'); }
      const m = wanted()!, had = state().sect.contribution;
      change((s) => { s.bank[m.target] = m.qty; });
      elder('missions', `mission:${m.uid}`, 'claim:');
      expect(state().sect.contribution).toBeGreaterThan(had);
    }],
    ['Elder', () => { elder(); expect(page().text.join().length).toBeGreaterThan(5); }],
    ['Promotion', () => { change((s) => { s.sect.totalContribution = 1e7; s.player.realm = 5; }); const had = state().sect.rank; elder('rank', 'promote'); expect(state().sect.rank).toBe(had + 1); }],
    ['Inner disciple', () => { while (state().sect.rank < 2) elder('rank', 'promote'); elder(); told('Inner Disciple'); }],
    ['Residence', 'missing: no rooms by rank in a sect; the bed in the guest house is everybody’s'],
    ['Core privileges', () => { elder('rank', 'promote'); expect(state().sect.rank).toBe(3); elder('treasury', 'Gear'); told('contribution'); }],
  ]);

  journey('D. the sword, 15 steps', () => open('azureFoothills', 4, (s) => { s.spiritStones = 1e8; s.stats.cycles = 99; }), [
    ['Rumour', () => { go('towns', TEA, 'hear'); }],
    ['Sword sect', FOOT],
    ['Instructor', () => { spot('azureSword.qi', 'ask:bouts'); }],
    ['Practise', () => { run(`${AZURE}azureTrial.posts`); }],
    ['Manual', () => { elder('ask', 'exam', 'join'); change((s) => { s.sect.contribution = 1e5; s.sect.rank = 2; }); elder('pavilion', 'pavilion:own', 'Martial Scroll', 'pavilion:take'); expect(state().bank.tech_sword_crescent).toBe(1); }],
    ['Spar', () => { spot('azureSword.qi', 'Ask who is free for a bout', 'face:0', 'way:'); expect(Object.keys(state().kept.world.rungs)).toHaveLength(1); }],
    ['Sword cliff', FOOT],
    ['Meditate', () => { spot('azureSword.stone', 'work:'); }],
    ['Graveyard', FOOT],
    ['Permission', () => { change((s) => { s.map.regionId = 'soulValley'; }); go('spot', `${TOMB}.keeper@12`); }],
    ['Recognition', () => { task(`${TOMB}.hold`); go('spot', `${TOMB}.keeper@12`, 'ask:inherit'); }],
    ['Trial', () => { go('spot', `${TOMB}.keeper@12`, 'work:0', 'face:0', 'way:'); }],
    ['Damaged sword', 'missing: a broken sword is looked at in the forge (azureCrafts.why), and none becomes theirs'],
    ['Restore', 'missing: as above; what one wears can be tempered in the bag'],
    ['Master it', () => { self('arts', 'All the arts you know'); }],
  ]);

  journey('E. beasts, 15 steps', () => open('azureFoothills', 4, (s) => { s.spiritStones = 1e8; s.stats.cycles = 99; s.bank.egg_jadeRabbit = 1; s.bank.beast_core_1 = 2000; for (const i of ['spirit_wood', 'spirit_copper_ore', 'copper_ore', 'spirit_copper']) s.bank[i] = 500; }), [
    ['Market', () => { go('towns', KEEPER, 'buy'); }],
    ['Learn', () => { self('read', 'Herbs and beasts', 'book:'); }],
    ['Supplies', () => { go('towns', KEEPER, 'buy', 'buy:', 'goods:', 'take:1:'); }],
    ['Territory', FOOT],
    ['Egg', FOOT],
    ['Specialist', () => { go('towns', KEEPER, 'ask'); }],
    ['Nursery', () => { self('home', 'room:beastPen', 'build:'); expect(state().abode.rooms.beastPen).toBe(1); }],
    ['Hatch', FOOT],
    ['Bloodline', () => { change((s) => { s.beasts.owned = [{ uid: 1, species: 'jadeRabbit', xp: beastXpForLevel(42), bound: 0, purity: 40 }, { uid: 2, species: 'jadeRabbit', xp: 0, bound: 0, purity: 40 }]; s.beasts.nextUid = 3; s.skills.beastTaming.xp = xpForLevel(45); }); self('beast', 'list', 'beast:1', 'blood:'); }],
    ['Library research', () => { self('read', 'Herbs and beasts', 'book:', 'page:'); }],
    ['Materials', FOOT],
    ['Feed', () => { self('beast', 'list', 'beast:1', 'foods:'); }],
    ['Train', () => { self('beast', 'list', 'beast:1', 'Take it with you'); expect(state().beasts.companions).toContain(1); }],
    ['Purity', () => { const was = state().beasts.owned[0].purity!; expect(was).toBe(40); self('beast', 'list', 'beast:1', 'foods:', 'food:1:beast_core_1', 'feed:'); expect(state().beasts.owned[0].purity).toBeGreaterThan(was); }],
    ['Evolve', () => { change((s) => { s.beasts.owned[0].purity = 70; s.bank[evolveCore(1)] = 2000; }); self('beast', 'list', 'beast:1', 'evolve:', 'evolved:'); expect(state().beasts.owned[0].form).toBe(1); }],
  ]);

  it('C, the other way: a Heavenly Root is told so, and is let in as Inner Disciple at once', () => {
    open('azureFoothills', 3, () => {}, HEAVENLY);
    elder('ask');
    told('Your spirit root would enter as Inner Disciple');
    elder('ask', 'exam', 'join');
    told('are accepted as an Inner Disciple');
    expect(state().sect).toMatchObject({ id: 'azureCloud', rank: 2 });
    elder();
    told(/^Inner Disciple\./m);
    elder('rank');
    expect(page().title).toBe('Inner Disciple');
    // They still have to earn the next one, and it is the one above.
    expect(page().buttons.find((b) => b.id === 'promote')).toMatchObject({ label: 'Ask to be raised to Core Disciple', can: false });
    change((s) => { s.sect.totalContribution = 1e7; });
    elder('rank', 'promote');
    expect(state().sect.rank).toBe(3);
  });

  it('C, the other way: whoever was born with the manual finds it studied, and is not asked to pay for it', () => {
    open('azureFoothills', 3, () => {}, WATER);
    expect(state().player.learnedManuals).toContain('flowingRiverSutra');
    elder('ask', 'exam', 'join');
    change((s) => { s.sect.contribution = 1e5; });
    elder('pavilion', 'Floor 1', 'Manuals', 'Flowing River Sutra');
    told('You have studied this.');
    expect(page().buttons.some((b) => b.id.startsWith('pavilion:study'))).toBe(false);
    expect(state().sect.contribution).toBe(1e5);
  });

  it('come to 95 steps, and are counted as they are', () => { expect(count).toEqual({ done: 72, foot: 19, missing: 4 }); });
});
