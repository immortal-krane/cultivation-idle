import { describe, expect, it } from 'vitest';
import { STORY_BEAT_BY_ID } from '../data/story';
import { KEEPSAKES, KEEPSAKE_BY_ID, STANCES, STORY_PLAYS, type FightPlay } from '../data/storyPlay';
import { Game } from './game';
import { collectSources } from './modifiers';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { playerDuelStats, simulateDuel } from './systems/rivals';
import { currentBeat, otherRoadOpen, roadFrom } from './systems/story';
import { pendingPlay, playStoryCraft, playStoryFight, storyBout } from './systems/storyPlay';
import { keepsakes } from './systems/travellers';

// Roadmap stage 45, release 3: scenes you play, and the keepsakes only the story gives.

function newGame(): Game {
  const game = new Game(createInitialState(8, 0), 'test');
  game.createCharacter({ name: 'Lin Mo', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
  return game;
}

/** Put a beat on screen, as if its moment had come. */
function onScreen(g: Game, beatId: string): void {
  g.state.story.queue = [beatId];
  g.state.story.aside = false;
}

describe('scenes you play', () => {
  it('every play sits on a real beat, inside its lines, and every keepsake it names exists', () => {
    for (const [id, p] of Object.entries(STORY_PLAYS)) {
      const b = STORY_BEAT_BY_ID[id];
      expect(b, id).toBeTruthy();
      expect(p.at, id).toBeLessThanOrEqual(b.lines.length);
      if (p.keepsake) expect(KEEPSAKE_BY_ID[p.keepsake], id).toBeTruthy();
    }
    for (const k of KEEPSAKES) for (const m of k.modifiers) expect(Math.abs(m.value), k.id).toBeLessThanOrEqual(3);
  });

  it('reading the foe right usually wins, and letting it play out usually does not', () => {
    const g = newGame();
    const you = playerDuelStats(g);
    for (const [id, p] of Object.entries(STORY_PLAYS).filter((e): e is [string, FightPlay] => e[1].kind === 'fight')) {
      const rate = (stance: (typeof STANCES)[number]['id'] | null) => {
        const rng = { seed: 7 };
        const { you: me, foe } = storyBout(you, p, stance);
        let won = 0;
        for (let i = 0; i < 400; i++) if (simulateDuel(rng, me, foe, 50).won) won++;
        return won / 400;
      };
      expect(rate(p.answer), `${id}: the right read`).toBeGreaterThan(0.6);
      expect(rate(null), `${id}: no read at all`).toBeLessThan(0.45);
    }
  });

  it('a fight is played once, gives its keepsake for a win, and the scene goes on either way', () => {
    const g = newGame();
    onScreen(g, 'a2_war_front');
    const r = g.playStoryFight('guard');
    expect(r?.foe).toBe('Xue Wuhen');
    expect(r?.blows.length).toBeGreaterThan(0);
    expect(g.state.story.played.a2_war_front).toBe(r!.won ? 'good' : 'poor');
    expect(keepsakes(g.state).some((k) => k.id === 'redTassel')).toBe(r!.won);
    expect(g.playStoryFight('press')).toBeNull();
    g.dismissStoryBeat();
    expect(currentBeat(g.state)).toBeNull();
    expect(g.state.story.seen).toContain('a2_war_front');
  });

  it('a craft test is good at or above its mark, and its keepsake helps', () => {
    const g = newGame();
    expect(playStoryCraft(g, 'a1_pill_fox', 0.59)).toBe(false);
    const g2 = newGame();
    expect(playStoryCraft(g2, 'a1_pill_fox', 0.6)).toBe(true);
    expect(collectSources(g2.state).some((x) => x.source === KEEPSAKE_BY_ID.brassScale.name)).toBe(true);
  });

  it('moving on before playing plays it out, so a scene never blocks the story', () => {
    const g = newGame();
    onScreen(g, 'dyingSibling_5');
    expect(pendingPlay(g.state, 'dyingSibling_5')).toBeTruthy();
    g.dismissStoryBeat();
    expect(g.state.story.played.dyingSibling_5).toBe('poor');
    expect(g.state.story.seen).toContain('dyingSibling_5');
    // A fight that is not a story fight is not played here.
    expect(playStoryFight(g, 'p0', 'press')).toBeNull();
  });

  it('a choice can give a keepsake too', () => {
    const g = newGame();
    g.state.story.seen.push('a2_fox_price');
    g.state.story.choices.a2_fox_price = 'pay';
    expect(keepsakes(g.state).map((k) => k.id)).toEqual(['paidReceipt']);
  });

  it('the other road opens once the realm is behind you, and shows the scenes the other choice leads to', () => {
    const g = newGame();
    const s = g.state;
    const b = STORY_BEAT_BY_ID.a2_wuhen_choice;
    s.story.seen.push(b.id);
    s.story.choices[b.id] = 'sect';
    s.player.realm = 4;
    expect(otherRoadOpen(s, b)).toBe(false);
    s.player.realm = 5;
    expect(otherRoadOpen(s, b)).toBe(true);
    const road = roadFrom(s, b.id, 'help');
    expect(road.length).toBeGreaterThan(0);
    for (const x of road) expect(x.if?.some((c) => c.beat === b.id && c.choice.includes('help')), x.id).toBe(true);
    // Reading it is a memory: the choice made stands.
    expect(s.story.choices[b.id]).toBe('sect');
  });

  it('an older save loads with no scene played', () => {
    const raw = JSON.parse(JSON.stringify(newGame().state));
    raw.version = 121;
    delete raw.story.played;
    expect(upgradeRaw(raw).story.played).toEqual({});
  });
});
