import { describe, expect, it } from 'vitest';
import { ORIGINS, STORY_BEAT_BY_ID, STORY_BEATS, type OriginId } from '../data/story';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState } from './state';
import { choiceMade, currentBeat, fill, seenBeats, tickStory } from './systems/story';
import { collectSources } from './modifiers';

// The story (data/story.ts): the prologue, six origins and Act I.

/**
 * A new cultivator. `begun`: the opening tour is done and the first qi cycle drawn, as for anyone who
 * has started to play; the chapters that wait on play are held until then (systems/story.ts, due).
 */
function newGame(origin?: OriginId, begun = true): Game {
  const game = new Game(createInitialState(8, 0), 'test');
  game.createCharacter({ name: 'Lin Mo', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  if (origin) game.state.story.origin = origin;
  if (begun) {
    game.state.tutorial.opened = true;
    game.state.stats.cycles = 1;
  }
  return game;
}

/** Read everything on screen, choosing the first option of any choice. */
function readAll(game: Game): string[] {
  const read: string[] = [];
  for (let i = 0; i < 50; i++) {
    tickStory(game);
    const b = currentBeat(game.state);
    if (!b) break;
    read.push(b.id);
    answer(game, b.id);
    game.dismissStoryBeat();
  }
  return read;
}

/** Answer a choice on screen: `want` if it can be given, otherwise the first answer that can. */
function answer(game: Game, beatId: string, want?: string): void {
  const b = STORY_BEAT_BY_ID[beatId];
  if (!b.choices?.length || game.state.story.choices[beatId]) return;
  for (const id of [...(want ? [want] : []), ...b.choices.map((c) => c.id)]) if (game.chooseStory(id)) return;
}

describe('the story', () => {
  it('every origin is a thread of five, with two endings, and every beat it points to exists', () => {
    for (const o of ORIGINS) {
      // Its thread through Act I; its epilogue scene (Act IV) is the end of the whole story, not of it.
      const ids = STORY_BEATS.filter((b) => b.origin === o.id && b.act < 4).map((b) => b.id);
      expect(new Set(ids.map((id) => id.replace(/b$/, ''))).size, o.name).toBe(5);
      expect(ids, `${o.name} ends two ways`).toContain(`${o.id}_5b`);
    }
    for (const b of STORY_BEATS) {
      expect(b.lines.length, b.id).toBeGreaterThan(0);
      for (const a of b.after ?? []) expect(STORY_BEAT_BY_ID[a], `${b.id} waits for ${a}`).toBeTruthy();
      for (const l of b.lines) expect(l.text.replace(/\{name\}|\{sect\}|\{partner\}/g, ''), b.id).not.toMatch(/[{}]/);
      // A road names a real choice, and a choice that opens roads has one for the unasked.
      for (const c of b.if ?? []) {
        const at = STORY_BEAT_BY_ID[c.beat];
        expect(at?.choices?.map((x) => x.id), `${b.id} follows ${c.beat}`).toEqual(expect.arrayContaining(c.choice));
        expect(at.choices!.map((x) => x.id), `${c.beat} has a road for the unasked`).toContain(at.default);
      }
    }
  });

  it('each choice at an origin’s fourth beat leads to its own ending', () => {
    for (const o of ORIGINS) {
      const fourth = STORY_BEAT_BY_ID[`${o.id}_4`];
      const endings = fourth.choices!.map((c) => {
        const game = newGame(o.id);
        game.state.story.seen.push(...STORY_BEATS.filter((b) => b.origin === o.id && /_[1-4]$/.test(b.id)).map((b) => b.id), 'p0', 'a1_body');
        game.state.story.choices[fourth.id] = c.id;
        game.state.player.realm = 3;
        return readAll(game).find((id) => id.startsWith(`${o.id}_5`));
      });
      expect(new Set(endings).size, o.name).toBe(fourth.choices!.length);
    }
  });

  it('a choice never asked takes the road the story first had', () => {
    const game = newGame('burnedVillage');
    game.state.story.seen.push('p0', 'a1_body', 'burnedVillage_1', 'burnedVillage_2', 'burnedVillage_3', 'burnedVillage_4');
    game.state.player.realm = 3;
    expect(readAll(game)).toContain('burnedVillage_5');
  });

  it('who you tell about the rings decides who stands with you', () => {
    for (const [choice, next] of [['tell', 'a1_sect_wing'], ['keep', 'a1_pill_fox']] as const) {
      const game = newGame('debt');
      game.state.story.seen.push('a1_core');
      game.state.player.realm = 3;
      game.state.sect.id = 'azureCloud';
      tickStory(game);
      while (currentBeat(game.state) && currentBeat(game.state)!.id !== 'a1_who_to_tell') {
        const b = currentBeat(game.state)!;
        answer(game, b.id);
        game.dismissStoryBeat();
        tickStory(game);
      }
      expect(game.chooseStory(choice)).toBe(true);
      game.dismissStoryBeat();
      const read = readAll(game);
      expect(read, choice).toContain(next);
      expect(read, choice).not.toContain(next === 'a1_sect_wing' ? 'a1_pill_fox' : 'a1_sect_wing');
    }
  });

  it('a beat added to a stretch already climbed past is passed by, not opened late', () => {
    const game = newGame('debt');
    game.state.story.seen.push('a1_core');
    game.state.player.realm = 6;
    game.state.sect.id = 'azureCloud';
    const read = readAll(game);
    // An incidental scene is passed by; a decision that is the player's own is still asked (the story rework).
    expect(read).not.toContain('a2_kneel');
    expect(game.state.story.seen).toContain('a2_kneel');
    expect(read).toContain('a1_who_to_tell');
  });

  it('a new cultivator draws an origin and opens with the prologue, then their own opening', () => {
    const game = newGame('debt', false);
    expect(readAll(game)).toEqual(['p0', 'debt_1']);
    // The first breath is told after the first qi cycle, and never over the opening tour, which asks for
    // that very cycle: the story always comes first, and would cut the tour in half (an audit, 2026-11-19).
    game.state.stats.cycles = 1;
    expect(readAll(game)).toEqual([]);
    game.state.tutorial.opened = true;
    expect(readAll(game)).toEqual(['a1_body']);
  });

  it('a new realm tells its chapter before the origin’s beat for it', () => {
    const game = newGame('burnedVillage');
    readAll(game);
    game.state.player.realm = 1;
    expect(readAll(game)).toEqual(['a1_qi_refining', 'burnedVillage_2']);
  });

  it('a choice waits to be made, does what it says, and stays until its result is read', () => {
    const game = newGame('burnedVillage');
    readAll(game);
    game.state.player.realm = 1;
    readAll(game);
    game.state.map.visited.push('blackwindMarsh');
    readAll(game);
    game.state.player.realm = 2;
    tickStory(game);
    while (currentBeat(game.state)?.id !== 'burnedVillage_4') game.dismissStoryBeat();
    game.dismissStoryBeat();
    expect(currentBeat(game.state)?.id).toBe('burnedVillage_4');
    // Mercy is worth +10 karma, but heaven counts no higher than 100.
    game.state.player.karma = 95;
    expect(game.chooseStory('spare')).toBe(true);
    expect(game.state.player.karma).toBe(100);
    expect(currentBeat(game.state)?.id).toBe('burnedVillage_4');
    game.dismissStoryBeat();
    expect(game.state.story.choices.burnedVillage_4).toBe('spare');
  });

  it('a choice that costs stones cannot be made without them', () => {
    const game = newGame('debt');
    readAll(game);
    game.state.player.realm = 1;
    readAll(game);
    game.state.auction.lotsWon = 1;
    readAll(game);
    game.state.player.realm = 2;
    game.state.spiritStones = 10;
    for (let i = 0; i < 10 && currentBeat(game.state)?.id !== 'debt_4'; i++) {
      tickStory(game);
      if (currentBeat(game.state)?.id !== 'debt_4') game.dismissStoryBeat();
    }
    expect(game.chooseStory('buyOne')).toBe(false);
    expect(game.chooseStory('wait')).toBe(true);
  });

  it('the Core Formation chapter waits for the origin’s ending', () => {
    const game = newGame('prophecy');
    game.state.player.realm = 3;
    game.state.stats.opportunitiesResolved = 1;
    const read = readAll(game);
    const ending = read.findIndex((id) => id.startsWith('prophecy_5'));
    expect(ending).toBeGreaterThan(-1);
    expect(read.indexOf('a1_core')).toBeGreaterThan(ending);
  });

  it('a save from before the story gets an origin, and nothing it has climbed past is thrust at it', () => {
    const game = newGame();
    game.state.player.realm = 6;
    const raw = JSON.parse(serialize(game.state));
    delete raw.story;
    raw.version = 26;
    const loaded = Game.fromState(upgradeRaw(raw), 'test', game.state.lastUpdate);
    expect(loaded.state.story.origin).toBeTruthy();
    // Only the chapter of the realm it stands in (Void Refinement), and nothing from before it.
    expect(readAll(loaded)).toEqual(['a2_void']);
    expect(seenBeats(loaded.state).map((b) => b.id)).toContain('a1_core');
  });

  /** A cultivator at the start of Act II, Act I behind them, with `told` as their Act I choice. */
  function actTwo(told: 'tell' | 'keep'): Game {
    const game = newGame('debt');
    game.state.sect.id = 'azureCloud';
    game.state.story.seen = STORY_BEATS.filter((b) => b.act < 2).map((b) => b.id);
    game.state.story.queue = [];
    game.state.story.choices.a1_who_to_tell = told;
    return game;
  }

  /** Climb to a realm and stage, reading everything on the way and choosing as `choose` says. */
  function climb(game: Game, realm: number, stage: number, choose: Record<string, string> = {}): string[] {
    game.state.player.realm = realm;
    game.state.player.stage = stage;
    const read: string[] = [];
    for (let i = 0; i < 200; i++) {
      tickStory(game);
      const b = currentBeat(game.state);
      if (!b) break;
      read.push(b.id);
      answer(game, b.id, choose[b.id]);
      game.dismissStoryBeat();
    }
    return read;
  }

  it('Act II spreads through each realm, a stage at a time', () => {
    const game = actTwo('tell');
    expect(climb(game, 4, 0)).toEqual(['a2_kneel', 'a2_nascent']);
    expect(climb(game, 4, 1)).toEqual(['a2_su_journal', 'a2_journal_1']);
    expect(climb(game, 4, 2, { a2_wuhen_choice: 'help' })).toEqual(['a2_xue_wuhen', 'a2_wuhen_choice']);
  });

  it('helping Xue Wuhen is the spy road: into the Palace, and he stands with you in the war', () => {
    const game = actTwo('keep');
    const read = [...climb(game, 4, 3, { a2_wuhen_choice: 'help' }), ...climb(game, 5, 3), ...climb(game, 6, 0)];
    expect(read).toEqual(expect.arrayContaining(['a2_spy_palace', 'a2_spy_letters', 'a2_blood_moon', 'a2_journal_last', 'a2_void']));
    expect(read).not.toEqual(expect.arrayContaining(['a2_war_council']));
    expect(read.filter((id) => id.startsWith('a2_war') || id.startsWith('a2_blood_moon_'))).toEqual([]);
    // Kept the rings secret in Act I: the Pill Fox is a friend, not a merchant.
    expect(read).toContain('a2_fox_friend');
    expect(read).not.toContain('a2_fox_price');
  });

  it('telling the sect is the war road, and what you do in the orchard decides the war', () => {
    for (const [fate, war] of [['spare', 'a2_blood_moon_spared'], ['strike', 'a2_blood_moon_struck']] as const) {
      const game = actTwo('tell');
      const choose = { a2_wuhen_choice: 'sect', a2_wuhen_fate: fate, a2_fox_price: 'owe' };
      const read = [...climb(game, 4, 3, choose), ...climb(game, 5, 3, choose), ...climb(game, 6, 0, choose)];
      expect(read, fate).toEqual(expect.arrayContaining(['a2_war_council', 'a2_war_front', 'a2_wuhen_fate', war, 'a2_journal_last', 'a2_void']));
      expect(read, fate).not.toContain('a2_spy_palace');
      expect(read.filter((id) => id.startsWith('a2_blood_moon')), fate).toEqual([war]);
      // Told the sect in Act I: the Pill Fox names a price.
      expect(read, fate).toContain('a2_fox_price');
    }
  });

  it('a cultivator already high in the immortal ranks is still asked every decision that is theirs', () => {
    const game = actTwo('tell');
    const read = climb(game, 9, 0, { a2_wuhen_choice: 'sect', a2_wuhen_fate: 'strike', a3_gate_choice: 'kneel' });
    // The pivotal decisions wait, in order, however far the climb went before they were asked.
    const asked = read.filter((id) => STORY_BEAT_BY_ID[id].pivotal);
    expect(asked).toEqual(expect.arrayContaining(['a2_wuhen_choice', 'a2_convoy', 'a2_wuhen_fate', 'a3_linglong_choice', 'a3_gate_choice']));
    expect(asked.indexOf('a2_wuhen_choice')).toBeLessThan(asked.indexOf('a3_gate_choice'));
    expect(choiceMade(game.state, 'a2_wuhen_choice')).toBe('sect');
    expect(choiceMade(game.state, 'a2_wuhen_fate')).toBe('strike');
    expect(choiceMade(game.state, 'a3_gate_choice')).toBe('kneel');
    // Incidental scenes on the way are passed by, kept for the journal.
    expect(read).not.toContain('a2_kneel');
    expect(game.state.story.passed).toContain('a2_kneel');
    expect(read.at(-1)).toBe('a4_earth_court');
  });

  /** Through Act II to the end of Act III, choosing as `choose` says. */
  function throughActThree(told: 'tell' | 'keep', choose: Record<string, string>): string[] {
    const game = actTwo(told);
    // Stones enough for the Pill Fox's price, should a test choose to pay it.
    game.state.spiritStones = 100_000;
    const read: string[] = [];
    for (const [realm, stage] of [[4, 3], [5, 3], [6, 3], [7, 3], [8, 3]]) read.push(...climb(game, realm, stage, choose));
    return read;
  }

  it('at the Jade Gate, refusing forces it, told by what you did with Xiao Linglong', () => {
    for (const [xiao, force] of [['trust', 'a3_force_trusted'], ['deceive', 'a3_force_deceived']] as const) {
      const read = throughActThree('tell', { a3_linglong_choice: xiao, a3_gate_choice: 'refuse' });
      expect(read, xiao).toEqual(expect.arrayContaining(['a3_integration', 'a3_lin_tian', 'a3_ascension', 'a3_gathering', 'a3_bargain', 'a3_gate_choice', force]));
      expect(read.filter((id) => id.startsWith('a3_force') || id === 'a3_knelt'), xiao).toEqual([force]);
    }
  });

  it('kneeling at the Gate takes the Court road', () => {
    const read = throughActThree('tell', { a3_gate_choice: 'kneel' });
    expect(read).toContain('a3_knelt');
    expect(read.filter((id) => id.startsWith('a3_force'))).toEqual([]);
  });

  it('Xue Wuhen comes to the stair if he fought beside you or you spared him, and not if you killed him', () => {
    const spy = throughActThree('tell', { a2_wuhen_choice: 'help' });
    expect(spy).toContain('a3_wuhen_spy');
    const spared = throughActThree('tell', { a2_wuhen_choice: 'sect', a2_wuhen_fate: 'spare' });
    expect(spared).toContain('a3_wuhen_spared');
    const struck = throughActThree('tell', { a2_wuhen_choice: 'sect', a2_wuhen_fate: 'strike' });
    expect(struck.filter((id) => id.startsWith('a3_wuhen'))).toEqual([]);
  });

  it('the Pill Fox collects from whoever owes her, by either road', () => {
    expect(throughActThree('keep', {})).toContain('a3_fox_favour');
    expect(throughActThree('tell', { a2_fox_price: 'owe' })).toContain('a3_fox_favour');
    expect(throughActThree('tell', { a2_fox_price: 'pay' })).not.toContain('a3_fox_favour');
  });

  /** The whole climb from Nascent Soul to Dao Ancestor, choosing as `choose` says. */
  function wholeClimb(choose: Record<string, string>, prepare?: (game: Game) => void): { game: Game; read: string[] } {
    const game = actTwo('tell');
    game.state.spiritStones = 100_000;
    prepare?.(game);
    const read: string[] = [];
    for (let realm = 4; realm <= 17; realm++) for (let stage = 0; stage <= 3; stage++) read.push(...climb(game, realm, stage, { a2_fox_price: 'owe', ...choose }));
    return { game, read };
  }

  it('refusing at the Gate is the outlaw road, kneeling the Court road, through the immortal ranks', () => {
    const refused = wholeClimb({ a3_gate_choice: 'refuse' }).read;
    expect(refused).toEqual(expect.arrayContaining(['a4_earth', 'a4_wen', 'a4_anchor_one', 'a4_lin_sent']));
    expect(refused).not.toEqual(expect.arrayContaining(['a4_earth_court']));
    const knelt = wholeClimb({ a3_gate_choice: 'kneel' }).read;
    expect(knelt).toEqual(expect.arrayContaining(['a4_earth_court', 'a4_wen_court', 'a4_anchor_one_court', 'a4_lin_found']));
    expect(knelt.filter((id) => ['a4_earth', 'a4_wen', 'a4_anchor_one', 'a4_lin_sent'].includes(id))).toEqual([]);
    // Both roads come to the same end: the Kings, the Sovereign, Dao Ancestor.
    for (const read of [refused, knelt]) expect(read).toEqual(expect.arrayContaining(['a4_heaven', 'a4_true', 'a4_golden', 'a4_lord', 'a4_king', 'a4_venerate', 'a4_sovereign', 'a4_ninth', 'a4_ending']));
  });

  it('the Azure Dragon King’s throne, and Lin Tian’s fate, are each told by the choice made', () => {
    const refusedThrone = wholeClimb({ a4_dragon: 'refuse', a4_lin_choice: 'spare' }).read;
    expect(refusedThrone).toEqual(expect.arrayContaining(['a4_emperor', 'ep_lin']));
    expect(refusedThrone).not.toEqual(expect.arrayContaining(['a4_emperor_seat']));
    const tookSeat = wholeClimb({ a4_dragon: 'accept', a4_lin_choice: 'strike' }).read;
    expect(tookSeat).toEqual(expect.arrayContaining(['a4_emperor_seat', 'ep_lin_gone']));
    expect(tookSeat).not.toEqual(expect.arrayContaining(['a4_emperor', 'ep_lin']));
  });

  it('the Pill Fox’s letter reaches Wen Lixue, and Master Song is found only by those he taught', () => {
    const { read } = wholeClimb({});
    expect(read).toEqual(expect.arrayContaining(['a3_fox_favour', 'a4_letter', 'ep_fox', 'a4_kept']));
    expect(read).not.toContain('a4_song');
    const song = wholeClimb({}, (g) => (g.state.story.origin = 'lostMaster')).read;
    expect(song).toEqual(expect.arrayContaining(['a4_song', 'ep_lostMaster']));
    expect(song).not.toContain('a4_kept');
  });

  it('a Dao companion has a quiet hour before the end, by name', () => {
    expect(wholeClimb({}).read).not.toContain('a4_partner');
    const { game, read } = wholeClimb({}, (g) => (g.state.companions.partner = 'yunQingxuan'));
    expect(read).toContain('a4_partner');
    expect(fill(game.state, '{partner}')).toBe('Yun Qingxuan');
  });

  it('the end is remembered: the next life is born into the world it made, and is not told the story again', () => {
    for (const [end, opening, source] of [['open', 'w_open', 'Heaven left open'], ['throne', 'w_throne', 'Your own seal']] as const) {
      const { game, read } = wholeClimb({ a4_ending: end });
      expect(read, end).toContain(end === 'open' ? 'a4_end_open' : 'a4_end_throne');
      expect(game.state.legacy.seal, end).toBe(end);
      game.endLife();
      game.reincarnate();
      game.createCharacter({ name: 'After', gender: 'male', root: { grade: 'human', elements: [{ element: 'fire', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
      expect(game.state.story.world, end).toBe(end);
      expect(readAll(game), end).toEqual([opening]);
      expect(collectSources(game.state).map((x) => x.source), end).toContain(source);
      // The sealed world's story is not told in it, however high the new life climbs: only the world it
      // inherited, met in one playable scene of its own (the story rework).
      game.state.player.realm = 9;
      expect(readAll(game), end).toEqual([end === 'open' ? 'w_open_rival' : 'w_throne_warden']);
    }
  });

  it('a save from before the story could end gains no end, and keeps its place', () => {
    const game = newGame('debt');
    const raw = JSON.parse(serialize(game.state));
    raw.version = 66;
    delete raw.legacy.seal;
    delete raw.story.world;
    const up = upgradeRaw(raw);
    expect(up.legacy.seal).toBeNull();
    expect(up.story.world).toBeNull();
    expect(up.story.origin).toBe('debt');
  });

  it('can be put aside: nothing is lost, and it waits until taken up again (inirlan)', () => {
    const game = newGame('debt');
    expect(currentBeat(game.state)?.id).toBe('p0');
    game.setStoryAside(true);
    expect(game.state.story.aside).toBe(true);
    // Still queued, still the same beat: only not shown.
    game.state.player.realm = 1;
    tickStory(game);
    expect(currentBeat(game.state)?.id).toBe('p0');
    game.setStoryAside(false);
    expect(readAll(game).slice(0, 2)).toEqual(['p0', 'debt_1']);
    const raw = JSON.parse(serialize(game.state));
    raw.version = 68;
    delete raw.story.aside;
    expect(upgradeRaw(raw).story.aside).toBe(false);
  });

  it('a new life draws a new origin and starts from the prologue', () => {
    const game = newGame('stolenRoot');
    readAll(game);
    game.state.player.realm = 3;
    game.endLife();
    game.reincarnate();
    game.createCharacter({ name: 'Second', gender: 'male', root: { grade: 'human', elements: [{ element: 'fire', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    expect(game.state.story.seen).toEqual([]);
    expect(readAll(game)[0]).toBe('p0');
  });
});
