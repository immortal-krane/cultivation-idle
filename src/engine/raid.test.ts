import { describe, expect, it } from 'vitest';
import { FOUND_COST, RAID_FIGHT_SEC, RAID_HELD_IN_PERSON_LOYALTY, raidIntervalDays, raidParty } from '../data/ownSect';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { ELDER_BY_ID } from '../data/sectElders';
import { SECT_BY_ID } from '../data/sects';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION, type IncomingRaid } from './state';
import { computeReputation, raidLeft, sectDefence, tickOwnSect } from './systems/ownSect';
import { raiderDef, raidSecondsLeft } from './systems/raid';
import { playerStats } from './stats';
import { STRIKE_SEC } from '../data/hunt';

// A raid met at the gate in person (Roadmap stage 3; docs/SPEC.md, "Your sect, in person: raids").

function newGame(seed = 42): Game {
  const game = new Game(createInitialState(seed, 0), 'test');
  game.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }, { element: 'earth', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  return game;
}

/** A founded sect with `guarding` of its twenty on the gate and the formation at `formation`. */
function sect(guarding: number, formation: number): Game {
  const game = newGame();
  game.state.player.realm = 5;
  game.state.spiritStones = FOUND_COST;
  game.foundOwnSect('Gate Test', 'neutral', 'sword');
  const sect = game.state.ownSect;
  sect.halls = { discipleHall: 5, scripturePavilion: 5, alchemyHall: 5, treasureVault: 5, spiritVein: 5, guardianFormation: formation };
  sect.disciples = Array.from({ length: 20 }, (_, i) => ({
    uid: i + 1,
    name: `Guard ${i}`,
    gender: 'male' as const,
    grade: 'human' as const,
    realm: 5,
    progress: 0,
    loyalty: 60,
    duty: i < guarding ? ('guarding' as const) : ('gathering' as const),
    joinedAt: 0,
    // A nature that changes nothing, so the gate's sums are the plain ones.
    trait: 'quiet',
    story: [],
    away: null,
    bond: null,
  }));
  sect.reputation = computeReputation(game.state);
  return game;
}

/** Brings the next raid round to today, and lets today happen. */
function today(game: Game, daysOwed = 1): void {
  const s = game.state;
  s.time.worldSec = 100 * DAY_REAL_SEC + 10;
  s.ownSect.incomeDay = 100 - daysOwed;
  s.ownSect.raidDays = raidIntervalDays(s.ownSect.reputation) - 1;
  tickOwnSect(game, 0);
}

const held = (g: Game) => g.state.ownSect.raidsWon + g.state.ownSect.raidsLost;

/** Puts a raid of exactly this strength on the road. */
function onRoad(game: Game, attack: number): IncomingRaid {
  today(game);
  const raid = game.state.ownSect.raid!;
  raid.attack = attack;
  return raid;
}

describe('a raid on the road', () => {
  it('is seen coming today, and left alone meets the gate when it arrives', () => {
    const game = sect(6, 5);
    today(game);
    const raid = game.state.ownSect.raid!;
    expect(raid).not.toBeNull();
    expect(raid.party).toBe(raidParty(game.state.ownSect.reputation));
    expect(held(game)).toBe(0);
    expect(raidSecondsLeft(game.state)).toBeCloseTo(DAY_REAL_SEC, 0);

    // Not yet...
    game.state.time.worldSec = raid.dueAt - 1;
    tickOwnSect(game, 0);
    expect(game.state.ownSect.raid).not.toBeNull();
    // ...and now it is at the gate, which meets it as it always has.
    game.state.time.worldSec = raid.dueAt;
    tickOwnSect(game, 0);
    expect(game.state.ownSect.raid).toBeNull();
    expect(held(game)).toBe(1);
    expect(game.state.ownSect.lastRaid?.text).toMatch(/turned back at the gate/);
  });

  it('on a day already past (away, catching up) has come and gone', () => {
    const game = sect(6, 5);
    today(game, 2);
    expect(held(game)).toBe(1);
    expect(game.state.ownSect.raid).toBeNull();
  });

  it('sealed in, there is no going to meet it: the gate meets it at once', () => {
    const game = sect(6, 5);
    game.state.seclusion.termId = 'short';
    today(game);
    expect(game.state.ownSect.raid).toBeNull();
    expect(held(game)).toBe(1);
  });
});

describe('a raid met at the gate', () => {
  it('are matched to you: a party is a few minutes of your own strikes, and their blows are worth stepping out of', () => {
    for (const realm of [4, 7, 11, 16]) {
      const game = sect(0, 0);
      game.state.player.realm = realm;
      game.state.player.hp = playerStats(game.state, game.mods()).maxHp;
      const raid = onRoad(game, 500);
      game.meetRaid();
      // Strike every raider until they fall, counting strikes, as the hand fight does.
      let strikes = 0;
      for (let i = 0; i < raid.party; i++) {
        let hp = raiderDef(game, raid, i).hp;
        while (hp > 0 && strikes < 5000) {
          hp -= game.raidStrike(i)?.amount ?? 0;
          strikes++;
        }
      }
      const seconds = strikes * STRIKE_SEC;
      expect(seconds, `realm ${realm}`).toBeGreaterThan(60);
      expect(seconds, `realm ${realm}`).toBeLessThan(RAID_FIGHT_SEC * 0.75);
      // A blow of theirs: a few hundredths of you, the leader's more.
      const max = playerStats(game.state, game.mods()).maxHp;
      let taken = 0;
      let lead = 0;
      for (let k = 0; k < 200; k++) {
        game.state.player.hp = max;
        taken += game.raidStruck(0)?.amount ?? 0;
        game.state.player.hp = max;
        lead += game.raidStruck(raid.party - 1)?.amount ?? 0;
      }
      expect(taken / 200 / max, `realm ${realm}`).toBeGreaterThan(0.008);
      expect(taken / 200 / max, `realm ${realm}`).toBeLessThan(0.04);
      expect(lead / 200).toBeGreaterThan(taken / 200);
      expect(raiderDef(game, raid, raid.party - 1).name).toMatch(/^Elder /);
    }
  });

  it('every one cut down takes its share off the raid, so a gate too weak for it all can hold the rest', () => {
    const game = sect(0, 1);
    const gate = sectDefence(game.state);
    // A raid half again stronger than the gate: it would break it.
    const raid = onRoad(game, gate * 1.5);
    expect(game.meetRaid()).toBe(true);
    expect(raid.endsAt).toBe(game.state.time.worldSec + RAID_FIGHT_SEC);
    const loyalty = game.state.ownSect.disciples[0].loyalty;
    // Cut down half and more: what is left is under the gate.
    const need = Math.ceil(raid.party * 0.5);
    for (let i = 0; i < need; i++) expect(game.raidCut(i)).not.toBeNull();
    expect(raidLeft(raid)).toBeLessThan(gate);
    // The same raider cannot fall twice.
    expect(game.raidCut(0)).toBeNull();
    game.leaveRaid();
    expect(game.state.ownSect.raid).toBeNull();
    expect(game.state.ownSect.raidsWon).toBe(1);
    expect(game.state.ownSect.lastRaid?.text).toMatch(new RegExp(`cut down ${need} of ${raid.party}`));
    // They saw their sect master at the gate.
    expect(game.state.ownSect.disciples[0].loyalty).toBe(Math.min(100, loyalty + RAID_HELD_IN_PERSON_LOYALTY));
  });

  it('cut them all down and the raid is over, whatever the gate', () => {
    const game = sect(0, 0);
    const raid = onRoad(game, 10_000);
    game.meetRaid();
    const stones = game.state.spiritStones;
    for (let i = 0; i < raid.party; i++) game.raidCut(i);
    expect(game.state.ownSect.raid).toBeNull();
    expect(game.state.ownSect.raidsWon).toBe(1);
    expect(game.state.ownSect.lastRaid?.text).toMatch(/every one of them/);
    expect(game.state.spiritStones).toBeGreaterThan(stones);
  });

  it('left alone at the gate, what is left of it meets the gate; nobody cut down is the raid in full', () => {
    const game = sect(0, 0);
    onRoad(game, 10_000);
    game.meetRaid();
    game.leaveRaid();
    expect(game.state.ownSect.raidsLost).toBe(1);
    expect(game.state.ownSect.lastRaid?.text).toMatch(/cut down 0 of .*The rest break through/);
  });

  it('driven back from the gate, the gate meets the rest without you', () => {
    const game = sect(0, 0);
    const raid = onRoad(game, 10_000);
    game.meetRaid();
    game.state.player.hp = 1;
    let fell = false;
    for (let k = 0; k < 200 && !fell; k++) fell = !!game.raidStruck(raid.party - 1)?.fell;
    expect(fell).toBe(true);
    expect(game.state.player.hp).toBe(1);
    expect(game.state.ownSect.raid).toBeNull();
    expect(held(game)).toBe(1);
    // Nothing left to strike.
    expect(game.raidStrike(0)).toBeNull();
  });

  it('runs out of time: the fight ends and the gate settles it, even with the game closed', () => {
    const game = sect(6, 5);
    const raid = onRoad(game, 100);
    game.meetRaid();
    game.raidCut(0);
    // Met, it no longer waits on when it was due, only on the fight's time.
    game.state.time.worldSec = raid.dueAt + 1;
    tickOwnSect(game, 0);
    expect(game.state.ownSect.raid).not.toBeNull();
    game.state.time.worldSec = raid.endsAt!;
    tickOwnSect(game, 0);
    expect(game.state.ownSect.raid).toBeNull();
    expect(game.state.ownSect.lastRaid?.text).toMatch(/cut down 1 of/);
  });

  it('strikes and is struck by the party only while the fight is on', () => {
    const game = sect(0, 0);
    onRoad(game, 500);
    expect(game.raidStrike(0)).toBeNull();
    game.meetRaid();
    expect(game.raidStrike(0)).not.toBeNull();
    expect(game.raidStrike(99)).toBeNull();
  });
});

describe('save migration to version 31', () => {
  it('a version 30 save has no raid on the road', () => {
    const game = newGame();
    const raw = JSON.parse(serialize(game.state));
    delete raw.ownSect.raid;
    raw.version = 30;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.ownSect.raid).toBeNull();
  });
});

describe('who leads a raid', () => {
  it('is an elder of the sect that sent it', () => {
    for (let seed = 1; seed < 8; seed++) {
      const game = sect(6, 5);
      game.state.rng.seed = seed;
      today(game);
      const raid = game.state.ownSect.raid!;
      const leader = ELDER_BY_ID[raid.leader!];
      expect(leader.role).toBe('elder');
      expect(SECT_BY_ID[leader.sect].name).toBe(raid.from);
    }
  });
});
