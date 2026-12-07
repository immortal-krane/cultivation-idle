import { describe, expect, it } from 'vitest';
import { STORY_BEAT_BY_ID, STORY_BEATS, type OriginId } from '../data/story';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState } from './state';
import { beatLines, beatView, choiceLabel, choiceMade, currentBeat, decisionState, learnedOf, liveView, markRead, pastView, tickStory } from './systems/story';
import { bonds } from './systems/travellers';

// The story rework (docs/STORY-AUTHORING.md): reproductions of the reported defects, then the
// Blood Moon branches. Each case names the defect it pins down.

function newGame(origin: OriginId = 'burnedVillage'): Game {
  const game = new Game(createInitialState(8, 0), 'test');
  game.createCharacter({ name: 'Lin Mo', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  game.state.story.origin = origin;
  game.state.tutorial.opened = true;
  game.state.stats.cycles = 1;
  return game;
}

/** Read what is on screen; `pick` answers a choice beat (by id) or takes its first choice. */
function readAll(game: Game, pick: Record<string, string> = {}): string[] {
  const read: string[] = [];
  for (let i = 0; i < 80; i++) {
    tickStory(game);
    const b = currentBeat(game.state);
    if (!b) break;
    read.push(b.id);
    if (b.choices?.length && !game.state.story.choices[b.id]) {
      const want = pick[b.id];
      if (want ? !game.chooseStory(want) : !b.choices.some((c) => game.chooseStory(c.id))) throw new Error(`could not choose ${want ?? 'any'} at ${b.id}`);
    }
    game.dismissStoryBeat();
  }
  return read;
}

/** Climb a realm at a time (each stage too), reading as you go. */
function climb(game: Game, to: number, pick: Record<string, string> = {}): string[] {
  const read: string[] = [];
  for (let r = game.state.player.realm; r <= to; r++) {
    for (let st = 0; st < 4; st++) {
      game.state.player.realm = r;
      game.state.player.stage = st;
      read.push(...readAll(game, pick));
    }
  }
  return read;
}

/** Everything of Act I told, for a cultivator in a sect who has done a bit of everything. */
function throughActOne(game: Game, pick: Record<string, string> = {}): void {
  game.state.sect.id = 'azureCloud';
  game.state.map.visited.push('blackwindMarsh');
  game.state.auction.lotsWon = 1;
  game.state.stats.opportunitiesResolved = 1;
  game.state.heartDemon.trials = 1;
  game.state.skills.alchemy.xp = 10;
  climb(game, 3, pick);
}

describe('the story rework: reproductions', () => {
  it('a pivotal choice outrun offline is held for the player, not answered for them', () => {
    const game = newGame('debt');
    throughActOne(game);
    expect(game.state.story.seen).toContain('a1_core');
    // Offline: the realm jumps from Core Formation to Spirit Severing between two story ticks.
    game.state.player.realm = 5;
    game.state.player.stage = 2;
    tickStory(game);
    // Before the fix the Wuhen choice was counted seen with the war road taken silently.
    expect(game.state.story.choices.a2_wuhen_choice).toBeUndefined();
    expect(choiceMade(game.state, 'a2_wuhen_choice')).toBeNull();
    expect(game.state.story.queue).toContain('a2_xue_wuhen');
    // Its dependent scenes wait for it; the incidental ones in between can be passed by.
    expect(game.state.story.seen).not.toContain('a2_war_council');
    const read = readAll(game, { a2_wuhen_choice: 'help' });
    expect(read).toEqual(expect.arrayContaining(['a2_xue_wuhen', 'a2_wuhen_choice', 'a2_spy_palace']));
    expect(game.state.story.choices.a2_wuhen_choice).toBe('help');
  });

  it('a decision put aside with Later survives realm jumps and a reload', () => {
    const game = newGame('prophecy');
    throughActOne(game);
    game.state.player.realm = 4;
    game.state.player.stage = 2;
    // Read up to the question, then put it aside.
    for (let i = 0; i < 20 && currentBeat(game.state)?.id !== 'a2_wuhen_choice'; i++) {
      tickStory(game);
      if (currentBeat(game.state)?.id === 'a2_wuhen_choice') break;
      game.dismissStoryBeat();
    }
    expect(currentBeat(game.state)?.id).toBe('a2_wuhen_choice');
    game.setStoryAside(true);
    for (const r of [5, 6, 7]) {
      game.state.player.realm = r;
      game.state.player.stage = 3;
      tickStory(game);
    }
    const reloaded = new Game(JSON.parse(JSON.stringify(game.state)), 'test');
    expect(currentBeat(reloaded.state)?.id).toBe('a2_wuhen_choice');
    expect(reloaded.state.story.choices.a2_wuhen_choice).toBeUndefined();
    reloaded.setStoryAside(false);
    expect(reloaded.chooseStory('sect')).toBe(true);
  });

  it('the Core Formation clue is reachable without an auction, a sect or Alchemy', () => {
    for (const origin of ['debt', 'lostMaster', 'dyingSibling'] as OriginId[]) {
      const game = newGame(origin);
      // No sect, no auction won, no Alchemy: only the climb, a marsh visit, a trial and an opportunity.
      game.state.map.visited.push('blackwindMarsh');
      game.state.stats.opportunitiesResolved = 1;
      game.state.heartDemon.trials = 1;
      climb(game, 4);
      expect(game.state.story.seen, origin).toContain('a1_core');
      expect(game.state.story.seen, origin).toContain('a2_kneel');
    }
  });

  it('Lan’s pills are counted from the bank, shown, and charged once', () => {
    const at = (pills: number) => {
      const game = newGame('dyingSibling');
      game.state.story.seen.push('dyingSibling_1', 'dyingSibling_2', 'dyingSibling_3');
      game.state.player.realm = 2;
      game.state.bank = {};
      if (pills) game.state.bank.minor_healing_pill = pills;
      tickStory(game);
      while (currentBeat(game.state) && currentBeat(game.state)!.id !== 'dyingSibling_4') game.dismissStoryBeat();
      return game;
    };
    const healId = 'minor_healing_pill';
    expect(at(0).chooseStory('pills')).toBe(false);
    expect(at(3).chooseStory('pills')).toBe(false);
    const exact = at(5);
    expect(exact.chooseStory('pills')).toBe(true);
    expect(exact.state.bank[healId] ?? 0).toBe(0);
    expect(exact.chooseStory('pills')).toBe(false);
    const more = at(9);
    expect(more.chooseStory('pills')).toBe(true);
    expect(more.state.bank[healId]).toBe(4);
  });

  it('a cultivator who knelt is never told they forced the Gate', () => {
    const knelt = STORY_BEATS.filter((b) => (b.if ?? []).some((c) => c.beat === 'a3_linglong_choice') && !(b.if ?? []).some((c) => c.beat === 'a3_gate_choice' && c.choice.includes('refuse')));
    for (const b of knelt) for (const l of b.lines) expect(l.text, b.id).not.toMatch(/forced the Gate|forced it/);
    expect(STORY_BEAT_BY_ID.ep_linglong_sold).toBeTruthy();
  });
});

/** What a told scene says to this cultivator, as one string. */
function told(game: Game, beatId: string): string {
  return beatLines(beatView(game.state, beatId), STORY_BEAT_BY_ID[beatId]).map((l) => l.text).join(' ');
}

/** A cultivator through Act I in `sect` (null: none), then the Blood Moon war as `pick` says. */
function bloodMoon(pick: Record<string, string>, sect: string | null = 'azureCloud', origin: OriginId = 'debt'): { game: Game; read: string[] } {
  const game = newGame(origin);
  throughActOne(game, { a1_who_to_tell: 'tell', ...pick });
  game.state.sect.id = sect;
  const read = climb(game, 6, { a2_fox_price: 'owe', ...pick });
  return { game, read };
}

describe('the story rework: the Blood Moon, three intents', () => {
  it('helping Xue Wuhen from inside: the Palace, the letters, and he opens the archive himself', () => {
    const { game, read } = bloodMoon({ a2_wuhen_choice: 'help', a2_convoy: 'wounded' });
    expect(read).toEqual(expect.arrayContaining(['a2_spy_palace', 'a2_convoy', 'a2_spy_letters', 'a2_reckoning']));
    expect(read.filter((id) => ['a2_war_council', 'a2_warn_palace', 'a2_wuhen_fate', 'a2_warn_war'].includes(id))).toEqual([]);
    expect(told(game, 'a2_reckoning')).toContain('Xue Wuhen opens the archive for them himself');
  });

  it('taking it to the coalition: the war council, the orchard, and spare and strike are never both', () => {
    for (const fate of ['spare', 'strike'] as const) {
      const { read } = bloodMoon({ a2_wuhen_choice: 'sect', a2_convoy: 'wounded', a2_wuhen_fate: fate });
      expect(read, fate).toEqual(expect.arrayContaining(['a2_war_council', 'a2_convoy', 'a2_wuhen_fate', 'a2_reckoning']));
      expect(read.filter((id) => id.startsWith('a2_blood_moon')), fate).toEqual([fate === 'spare' ? 'a2_blood_moon_spared' : 'a2_blood_moon_struck']);
      expect(read, fate).not.toContain('a2_warn_palace');
    }
  });

  it('warning the Palace Master: his order-house, the Red Tower, and a war the coalition remembers', () => {
    const { game, read } = bloodMoon({ a2_wuhen_choice: 'warn', a2_convoy: 'courier', a2_warn_war: 'free' });
    expect(read).toEqual(expect.arrayContaining(['a2_warn_palace', 'a2_convoy', 'a2_warn_war', 'a2_blood_moon_warned', 'a2_reckoning']));
    expect(read.filter((id) => ['a2_war_council', 'a2_spy_palace', 'a2_wuhen_fate'].includes(id))).toEqual([]);
    expect(game.state.story.choices.a2_wuhen_choice).toBe('warn');
    expect(learnedOf(liveView(game.state), 'a2_wuhen_choice').join(' ')).toContain('warned the Palace Master');
    // Freed from the Red Tower, Xue Wuhen stands with you at the Gate.
    climb(game, 8, { a3_linglong_choice: 'trust', a3_gate_choice: 'refuse' });
    expect(game.state.story.seen).toContain('a3_wuhen_freed');
  });

  it('the convoy is remembered: the same war, two saves, a different witness and a different mercy', () => {
    const held = bloodMoon({ a2_wuhen_choice: 'sect', a2_convoy: 'wounded', a2_wuhen_fate: 'spare' }).game;
    const taken = bloodMoon({ a2_wuhen_choice: 'sect', a2_convoy: 'courier', a2_wuhen_fate: 'spare' }).game;
    // Immediately: who lived at the ford.
    expect(held.state.story.choices.a2_convoy).toBe('wounded');
    // Later, something to act on: how mercy can be offered in the orchard.
    const fate = STORY_BEAT_BY_ID.a2_wuhen_fate;
    const spare = fate.choices!.find((c) => c.id === 'spare')!;
    expect(choiceLabel(beatView(held.state, 'a2_wuhen_fate'), spare)).toContain('scribe');
    expect(choiceLabel(beatView(taken.state, 'a2_wuhen_fate'), spare)).toContain('order');
    // At the reckoning: the evidence on the table, and the journal says why.
    expect(told(held, 'a2_reckoning')).toContain('Tang Wei leads them');
    expect(told(taken, 'a2_reckoning')).toContain('There is no Tang Wei');
    expect(learnedOf(liveView(held.state), 'a2_convoy').join(' ')).toContain('Tang Wei lived');
    expect(learnedOf(liveView(taken.state), 'a2_convoy').join(' ')).toContain('did not survive');
  });

  it('a Palace disciple is asked as one, and reports to their own master', () => {
    const { game, read } = bloodMoon({ a2_wuhen_choice: 'warn', a2_convoy: 'wounded', a2_warn_war: 'stay' }, 'bloodMoon');
    expect(read).toContain('a2_wuhen_choice');
    const warn = STORY_BEAT_BY_ID.a2_wuhen_choice.choices!.find((c) => c.id === 'warn')!;
    expect(choiceLabel(beatView(game.state, 'a2_wuhen_choice'), warn)).toContain('your Palace Master');
  });

  it('a cultivator with no sect is still asked who to tell, and meets the coalition through friends', () => {
    const game = newGame('debt');
    climb(game, 3, { a1_who_to_tell: 'tell' });
    expect(game.state.sect.id).toBeNull();
    expect(game.state.story.choices.a1_who_to_tell).toBe('tell');
    expect(told(game, 'a1_who_to_tell')).toContain('You have no sect to ask');
  });
});

describe('the story rework: the Gate, the end, and the lives after', () => {
  it('Xiao Linglong’s trust or deceit is told on both sides of the Gate', () => {
    const lines: Record<string, string> = {};
    for (const xiao of ['trust', 'deceive'] as const) for (const gate of ['refuse', 'kneel'] as const) {
      const { game } = bloodMoon({ a2_wuhen_choice: 'sect', a2_convoy: 'wounded', a2_wuhen_fate: 'spare' });
      const read = climb(game, 9, { a3_linglong_choice: xiao, a3_gate_choice: gate });
      const scene = gate === 'kneel' ? 'a3_knelt' : xiao === 'trust' ? 'a3_force_trusted' : 'a3_force_deceived';
      expect(read, `${xiao} ${gate}`).toContain(scene);
      lines[`${xiao} ${gate}`] = told(game, scene);
    }
    expect(lines['trust kneel']).not.toBe(lines['deceive kneel']);
    for (const [k, text] of Object.entries(lines)) if (k.endsWith('kneel')) expect(text, k).not.toMatch(/forced/);
  });

  it('an answer already given is never taken again, and pays nothing twice', () => {
    const game = newGame('burnedVillage');
    game.state.story.seen.push('burnedVillage_1', 'burnedVillage_2', 'burnedVillage_3');
    game.state.player.realm = 2;
    tickStory(game);
    while (currentBeat(game.state) && currentBeat(game.state)!.id !== 'burnedVillage_4') game.dismissStoryBeat();
    const choice = STORY_BEAT_BY_ID.burnedVillage_4.choices![0].id;
    expect(game.chooseStory(choice)).toBe(true);
    const karma = game.state.player.karma;
    expect(game.chooseStory(choice)).toBe(false);
    expect(game.state.player.karma).toBe(karma);
  });

  it('a past life’s scene is read with that life’s name and sect, not the new one’s', () => {
    const { game } = bloodMoon({ a2_wuhen_choice: 'help', a2_convoy: 'wounded' });
    game.endLife();
    game.reincarnate();
    game.createCharacter({ name: 'Su Yan', gender: 'male', root: { grade: 'human', elements: [{ element: 'fire', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    const life = game.state.legacy.pastLives.at(-1)!;
    const view = pastView(life, 'a2_reckoning');
    expect(view.name).toBe('Lin Mo');
    expect(view.sect).toBe('azureCloud');
    expect(view.choices.a2_wuhen_choice).toBe('help');
    expect(beatLines(view, STORY_BEAT_BY_ID.a2_reckoning).map((l) => l.text).join(' ')).toContain('Xue Wuhen opens the archive');
    // The new life has none of it.
    expect(game.state.story.choices.a2_wuhen_choice).toBeUndefined();
  });

  it('a save from before the rework loads with its scenes unrecorded, and keeps its answers', () => {
    const game = newGame('debt');
    throughActOne(game, { a1_who_to_tell: 'keep' });
    const raw = JSON.parse(serialize(game.state));
    raw.version = 164;
    delete raw.story.at;
    const up = upgradeRaw(raw);
    expect(up.story.at).toEqual({});
    expect(up.story.choices.a1_who_to_tell).toBe('keep');
    // Chosen, taken for them, waiting, or not reached: each told apart.
    expect(decisionState(up, 'a1_who_to_tell')).toBe('chosen');
    expect(decisionState(up, 'a4_ending')).toBe('unreached');
  });

  it('a scene an older save climbed past unread is never recalled as if it had been lived', () => {
    const game = newGame('debt');
    const s = game.state;
    // An older save: the convoy was written after this cultivator had passed it, so it was passed by.
    s.story.seen = STORY_BEATS.filter((b) => b.act < 2).map((b) => b.id).concat(['a2_xue_wuhen', 'a2_wuhen_choice', 'a2_war_council', 'a2_convoy', 'a2_war_front', 'a2_wuhen_fate', 'a2_blood_moon_spared', 'a2_reckoning']);
    s.story.passed = ['a2_convoy'];
    s.story.choices.a2_wuhen_choice = 'sect';
    expect(told(game, 'a2_reckoning')).not.toContain('Tang Wei');
    expect(bonds(s).map((b) => b.def.beat)).not.toContain('a2_convoy');
    // Read from the journal, it counts as lived from then on.
    markRead(s, 'a2_convoy');
    expect(told(game, 'a2_reckoning')).toContain('Tang Wei leads them');
  });

  it('the last heart demon waits to be answered from the cultivator’s own deeds, however far they climbed', () => {
    const game = newGame('debt');
    game.state.story.seen.push('a4_emperor');
    game.state.story.choices.a2_warn_war = 'free';
    game.state.story.seen.push('a2_warn_war');
    game.state.player.realm = 17;
    const read = readAll(game, { a4_mirror: 'mercy' });
    expect(read).toContain('a4_mirror');
    expect(game.state.story.choices.a4_mirror).toBe('mercy');
  });

  it('a decision written into a stretch an older save already went past is left behind, not asked late', () => {
    const game = newGame('debt');
    // An older save: the war told and its orchard decided (taken for them), the convoy never written then.
    game.state.story.seen = STORY_BEATS.filter((b) => b.act < 2).map((b) => b.id).concat(['a2_kneel', 'a2_nascent', 'a2_su_journal', 'a2_journal_1', 'a2_war_begins', 'a2_xue_wuhen', 'a2_wuhen_choice', 'a2_war_council', 'a2_war_front', 'a2_wuhen_fate']);
    game.state.player.realm = 5;
    game.state.player.stage = 2;
    tickStory(game);
    expect(game.state.story.queue).not.toContain('a2_convoy');
    expect(game.state.story.passed).toContain('a2_convoy');
    expect(decisionState(game.state, 'a2_wuhen_choice')).toBe('inferred');
  });
});
