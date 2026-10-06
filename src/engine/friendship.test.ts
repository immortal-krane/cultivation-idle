import { describe, expect, it } from 'vitest';
import { COMPANIONS } from '../data/companions';
import { CLOSE_FRIEND_AFFINITY, FRIEND_AFFINITY, FRIEND_GIFT, MAX_FRIEND_BONUSES, TRADE_EVERY_DAYS } from '../data/friendship';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { collectSources } from './modifiers';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { bonusFriends, friendTier, tradeBlocker, tradeOffer } from './systems/friendship';

// Friendships beyond the Dao vow (data/friendship.ts). A player found that once they had a
// partner, getting on well with everyone else did nothing.

function newGame(): Game {
  const game = new Game(createInitialState(5, 0), 'test');
  game.createCharacter({
    name: 'Friend',
    gender: 'male',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return game;
}

/** A wanderer, so no rivalry has to warm first. */
const wanderer = COMPANIONS.find((c) => c.kind === 'wanderer')!;

function befriend(game: Game, id: string, affinity: number) {
  if (!game.state.companions.met.includes(id)) game.state.companions.met.push(id);
  game.state.companions.affinity[id] = affinity;
  game.invalidate();
}

describe('friendship', () => {
  it('a friend at the Close rung, a close friend at Kindred Spirit, and never your partner', () => {
    const game = newGame();
    befriend(game, wanderer.id, FRIEND_AFFINITY - 1);
    expect(friendTier(game.state, wanderer.id)).toBe('none');
    befriend(game, wanderer.id, FRIEND_AFFINITY);
    expect(friendTier(game.state, wanderer.id)).toBe('friend');
    befriend(game, wanderer.id, CLOSE_FRIEND_AFFINITY);
    expect(friendTier(game.state, wanderer.id)).toBe('close');
    game.state.companions.partner = wanderer.id;
    expect(friendTier(game.state, wanderer.id)).toBe('none');
  });

  it('close friends lend their path’s bonus, the closest few only', () => {
    const game = newGame();
    const wanderers = COMPANIONS.filter((c) => c.kind === 'wanderer').slice(0, MAX_FRIEND_BONUSES + 1);
    wanderers.forEach((c, i) => befriend(game, c.id, 90 - i));
    const lending = bonusFriends(game.state);
    expect(lending).toHaveLength(MAX_FRIEND_BONUSES);
    expect(lending.map((c) => c.id)).not.toContain(wanderers[MAX_FRIEND_BONUSES].id);
    const sources = collectSources(game.state).filter((x) => x.source.startsWith('Friendship with'));
    expect(sources).toHaveLength(MAX_FRIEND_BONUSES);
    expect(sources[0].modifiers).toEqual(FRIEND_GIFT[lending[0].path]);
  });

  it('a friend trades something of their path for something they treasure, once a week', () => {
    const game = newGame();
    befriend(game, wanderer.id, FRIEND_AFFINITY);
    const offer = tradeOffer(game.state, wanderer.id)!;
    expect(wanderer.loves).toContain(offer.wants);
    expect(tradeBlocker(game.state, wanderer.id)).toMatch(/you have none/);

    game.state.bank[offer.wants] = 2;
    expect(tradeBlocker(game.state, wanderer.id)).toBeNull();
    expect(game.tradeWithFriend(wanderer.id)).toBe(true);
    expect(game.state.bank[offer.gives.itemId]).toBeGreaterThanOrEqual(offer.gives.qty);
    expect(game.state.bank[offer.wants]).toBe(1);
    expect(game.state.companions.affinity[wanderer.id]).toBeGreaterThan(FRIEND_AFFINITY);

    // Not again until the week is out.
    expect(tradeBlocker(game.state, wanderer.id)).toMatch(/will trade again/);
    game.state.time.worldSec += TRADE_EVERY_DAYS * DAY_REAL_SEC;
    expect(tradeBlocker(game.state, wanderer.id)).toBeNull();
  });

  it('a stranger does not trade', () => {
    const game = newGame();
    befriend(game, wanderer.id, 10);
    expect(tradeOffer(game.state, wanderer.id)).toBeNull();
    expect(game.tradeWithFriend(wanderer.id)).toBe(false);
  });

  it('every one of the cast has something to ask for, and something to give', () => {
    const game = newGame();
    for (const c of COMPANIONS) {
      befriend(game, c.id, CLOSE_FRIEND_AFFINITY);
      if (game.state.rivals[c.id]) game.state.rivals[c.id].relation = 100;
      const offer = tradeOffer(game.state, c.id);
      expect(offer, `${c.name} offers nothing`).toBeTruthy();
    }
  });
});

describe('save migration to version 24', () => {
  it('a version 23 save loads with no trades made', () => {
    const raw = JSON.parse(serialize(newGame().state));
    delete raw.companions.tradeDay;
    raw.version = 23;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.companions.tradeDay).toEqual({});
  });
});

describe('save migration to version 25', () => {
  it('a version 24 save loads with nothing marked as junk', () => {
    const raw = JSON.parse(serialize(newGame().state));
    delete raw.junk;
    raw.version = 24;
    expect(upgradeRaw(raw).junk).toEqual([]);
  });
});
