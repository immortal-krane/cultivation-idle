import { SEASON_HAND } from '../../data/rankedStart';
import { STORY_PLAYS, type FightPlay, type Stance } from '../../data/storyPlay';
import { KEEPSAKE_BY_ID } from '../../data/storyPlay';
import type { GameContext, GameState } from '../state';
import { playerDuelStats, simulateDuel, type DuelBlow, type DuelStats } from './rivals';

// Scenes you play (data/storyPlay.ts, roadmap stage 45, release 3): a story fight met with a stance,
// or a craft test at the fire. Either way the scene goes on; how it went is its result line, and a
// good showing earns the scene's keepsake.

/** What each stance does to your side of the bout. */
function withStance(you: DuelStats, stance: Stance | null): DuelStats {
  switch (stance) {
    case 'press':
      return { ...you, attack: you.attack * 1.15, evasion: you.evasion * 0.85 };
    case 'guard':
      return { ...you, maxHp: you.maxHp * 1.2, attack: you.attack * 0.95 };
    case 'feint':
      return { ...you, accuracy: you.accuracy * 1.15, critChance: you.critChance + 8 };
    default:
      return you;
  }
}

/** Reading the foe right is worth more than any stance on its own. */
export const RIGHT_READ = 1.2;

/** The bout: you in your stance against the story's foe, made as strong as you times the scene's strength. */
export function storyBout(you: DuelStats, play: FightPlay, stance: Stance | null): { you: DuelStats; foe: DuelStats } {
  let me = withStance(you, stance);
  if (stance === play.answer) me = { ...me, attack: me.attack * RIGHT_READ, maxHp: me.maxHp * RIGHT_READ };
  const foe: DuelStats = { ...you, attack: you.attack * play.strength, maxHp: you.maxHp * play.strength, element: null, presses: 0, mastered: [], mastery: 0 };
  return { you: me, foe };
}

/** The scene's play, if it has one and it has not been played in this life. */
export function pendingPlay(state: GameState, beatId: string) {
  const play = STORY_PLAYS[beatId];
  return play && !state.story.played[beatId] ? play : null;
}

export interface StoryFightResult {
  won: boolean;
  foe: string;
  blows: DuelBlow[];
}

function settle(g: GameContext, beatId: string, good: boolean): void {
  const s = g.state;
  const play = STORY_PLAYS[beatId];
  s.story.played[beatId] = good ? 'good' : 'poor';
  const k = good && play.keepsake ? KEEPSAKE_BY_ID[play.keepsake] : undefined;
  if (k) g.log(`${k.icon} A keepsake of the story: ${k.name}.`, 'loot');
  g.invalidate();
}

/** Fight the scene's foe in a stance (null: let it play itself out). Played once a life. */
export function playStoryFight(g: GameContext, beatId: string, stance: Stance | null): StoryFightResult | null {
  const play = pendingPlay(g.state, beatId);
  if (!play || play.kind !== 'fight') return null;
  const { you, foe } = storyBout(playerDuelStats(g), play, stance);
  const r = simulateDuel(g.state.rng, you, foe, g.state.player.luck, true);
  settle(g, beatId, r.won);
  return { won: r.won, foe: play.foe, blows: r.blows ?? [] };
}

/** A craft test's score, 0 to 1, from the fire game (world3d/handGames.ts). Played once a life. */
export function playStoryCraft(g: GameContext, beatId: string, score: number): boolean | null {
  const play = pendingPlay(g.state, beatId);
  if (!play || play.kind !== 'craft') return null;
  // In a season every hand is a good one, whatever the page says of it (data/rankedStart.ts).
  const good = (g.state.legacy.seasonal ? SEASON_HAND : score) >= play.need;
  settle(g, beatId, good);
  return good;
}

/** A scene moved on from before its play was played: it plays itself out, badly for a craft. */
export function autoPlay(g: GameContext, beatId: string): void {
  const play = pendingPlay(g.state, beatId);
  if (!play) return;
  if (play.kind === 'fight') playStoryFight(g, beatId, null);
  else settle(g, beatId, false);
}
