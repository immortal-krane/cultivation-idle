import { describe, expect, it } from 'vitest';
import { COMPANIONS } from '../data/companions';
import { eligibleCompanions } from './systems/companions';
import { ITEMS } from '../data/items';
import {
  CAST_NATURES,
  DRIFT_AT,
  FAVOUR_EVERY,
  FAVOUR_HELP_CHANCE,
  GLAD_CEILING,
  DISTANT_CEILING,
  JEALOUS_COOLDOWN_DAYS,
  HEART_WHOLE,
  NATURES,
  NATURE_BY_ID,
  OWN_AGAINST_HEART,
  REACT_EVERY_DAYS,
  SECT_PILL_RANKS,
  YOUR_NATURES,
  naturesClash,
} from '../data/natures';
import { TRAITS } from '../data/sectLife';
import { SECTS } from '../data/sects';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { collectSources } from './modifiers';
import { upgradeRaw } from './save';
import { createInitialState, type PersonalDiscipleState } from './state';
import { breakthroughChance } from './systems/cultivation';
import { gatheringSent } from './systems/discipleGathering';
import {
  bankFavour,
  deedOutlookLine,
  discipleKey,
  favoursOwed,
  libraryCost,
  natureOf,
  ownNatureBlocker,
  treasuryRank,
  asAutomaticAnswer,
  witness,
} from './systems/natures';

// People with a nature (roadmap stage 60, Release 1).

function newGame(nature?: string[]): Game {
  const game = new Game(createInitialState(7, 0), 'test');
  game.createCharacter({
    name: 'Nature',
    gender: 'female',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
    nature,
  });
  return game;
}

/** Bai Luoxue: Quiet and Just, a wanderer, so no rivalry has to warm first. */
const JUST = 'baiLuoxue';

function know(game: Game, id: string, affinity: number) {
  if (!game.state.companions.met.includes(id)) game.state.companions.met.push(id);
  game.state.companions.affinity[id] = affinity;
}

function laterDays(game: Game, days = REACT_EVERY_DAYS) {
  game.state.time.worldSec += days * DAY_REAL_SEC;
}

describe('natures: the data', () => {
  it('everyone in the cast has two traits that sit together', () => {
    for (const c of COMPANIONS) {
      const n = CAST_NATURES[c.id];
      expect(n, c.id).toBeDefined();
      expect(n.every((t) => NATURE_BY_ID[t]), c.id).toBe(true);
      expect(naturesClash(n[0], n[1]), c.id).toBe(false);
    }
  });

  it('every disciple trait of your own sect is a nature too', () => {
    for (const t of TRAITS) expect(NATURE_BY_ID[t.id], t.id).toBeDefined();
  });

  it('every nature minds something and is glad of something, and you can take most of them', () => {
    for (const n of NATURES) {
      expect(n.likes.length, n.id).toBeGreaterThan(0);
      expect(n.dislikes.length, n.id).toBeGreaterThan(0);
    }
    expect(YOUR_NATURES.length).toBeGreaterThanOrEqual(12);
  });
});

describe('natures: deeds heard', () => {
  it('a Just friend minds a cruel deed, says so and keeps why', () => {
    const game = newGame();
    know(game, JUST, 50);
    witness(game, 'cruel', 'Robbed the merchants');
    expect(game.state.companions.affinity[JUST]).toBeLessThan(50);
    expect(game.state.natures.notes[JUST].at(-1)?.text).toContain('Robbed the merchants');
    expect(game.state.log.some((l) => l.text.includes('Bai Luoxue minds it'))).toBe(true);
  });

  it('minding a deed never sours a rival below nothing', () => {
    const game = newGame();
    know(game, JUST, 50);
    game.state.rivals[JUST] = { relation: 2 } as never;
    witness(game, 'cruel', 'One');
    expect(game.state.rivals[JUST].relation).toBe(0);
    laterDays(game);
    witness(game, 'cruel', 'Two');
    expect(game.state.rivals[JUST].relation).toBe(0);
    game.state.rivals[JUST].relation = -40;
    laterDays(game);
    witness(game, 'cruel', 'Three');
    expect(game.state.rivals[JUST].relation).toBe(-40);
  });

  it('an automatic answer says so in the Chronicle', () => {
    const game = newGame();
    know(game, JUST, 50);
    asAutomaticAnswer(() => witness(game, 'cruel', "Answered Wen Li's challenge"));
    expect(game.state.log.some((l) => l.text.includes("Answered Wen Li's challenge (automatic): Bai Luoxue minds it"))).toBe(true);
  });

  it('a deed done to others warms a friend up to just short of Devoted, never into it', () => {
    const game = newGame();
    know(game, JUST, GLAD_CEILING - 1);
    witness(game, 'kind', 'Fed the village');
    expect(game.state.companions.affinity[JUST]).toBe(GLAD_CEILING);
    laterDays(game);
    witness(game, 'kind', 'Fed it again');
    expect(game.state.companions.affinity[JUST]).toBe(GLAD_CEILING);
    // Already Devoted by what you did together: a glad deed takes nothing away.
    know(game, JUST, 90);
    laterDays(game);
    witness(game, 'kind', 'And again');
    expect(game.state.companions.affinity[JUST]).toBe(90);
  });

  it('a kind of deed moves a person once in a while, not every time', () => {
    const game = newGame();
    know(game, JUST, 50);
    witness(game, 'cruel', 'One');
    const after = game.state.companions.affinity[JUST];
    witness(game, 'cruel', 'Two');
    expect(game.state.companions.affinity[JUST]).toBe(after);
    laterDays(game);
    witness(game, 'cruel', 'Three');
    expect(game.state.companions.affinity[JUST]).toBeLessThan(after);
  });

  it('says before you choose who will mind it', () => {
    const game = newGame(['merciful', 'patient']);
    know(game, JUST, 50);
    const line = deedOutlookLine(game.state, 'cruel')!;
    expect(line).toContain('Bai Luoxue will mind it');
    expect(line).toContain('against your nature');
    expect(deedOutlookLine(game.state, 'trade')).toBeNull();
  });

  it('a disciple of your sect is a nature on the same list', () => {
    const game = newGame();
    game.state.ownSect.disciples.push({ uid: 1, name: 'Wen', trait: 'cheerful', loyalty: 50, away: null } as never);
    expect(natureOf(game.state, 's:1')[0].id).toBe('cheerful');
    witness(game, 'cruel', 'A cruel deed');
    expect(game.state.ownSect.disciples[0].loyalty).toBeLessThan(50);
  });
});

describe('natures: your own', () => {
  it('two different traits that do not pull against each other', () => {
    expect(ownNatureBlocker(['just'])).not.toBeNull();
    expect(ownNatureBlocker(['just', 'just'])).not.toBeNull();
    expect(ownNatureBlocker(['just', 'wicked'])).not.toBeNull();
    expect(ownNatureBlocker(['steady', 'just'])).not.toBeNull();
    expect(ownNatureBlocker(['just', 'brave'])).toBeNull();
  });

  it('chosen at creation, or later once', () => {
    expect(newGame(['just', 'brave']).state.natures.own).toEqual(['just', 'brave']);
    const game = newGame();
    expect(game.state.natures.own).toBeNull();
    expect(game.chooseOwnNature(['curious', 'cheerful'])).toBe(true);
    expect(game.chooseOwnNature(['just', 'brave'])).toBe(false);
  });

  it('a deed against it shakes your Dao Heart, and enough of them wear the trait away', () => {
    const game = newGame(['merciful', 'patient']);
    game.state.player.daoHeart = 50;
    witness(game, 'ruthless', 'Broke a rival');
    expect(game.state.player.daoHeart).toBe(50 - OWN_AGAINST_HEART);
    for (let i = 1; i < DRIFT_AT; i++) {
      laterDays(game);
      witness(game, 'ruthless', 'Broke a rival');
    }
    expect(game.state.natures.own).not.toContain('merciful');
    expect(game.state.natures.own).toContain('patient');
    expect(game.state.natures.own).toContain('ruthless');
  });
});

describe('natures: hearts won and favours owed', () => {
  it('pleasing deeds at full affinity win a heart wholly, and its gift lasts', () => {
    const game = newGame();
    know(game, JUST, 100);
    for (let i = 0; i < HEART_WHOLE; i++) {
      witness(game, 'kind', 'A kindness');
      laterDays(game);
    }
    expect(game.state.natures.wholly).toContain(JUST);
    game.invalidate();
    expect(collectSources(game.state).some((x) => x.source.includes('won wholly'))).toBe(true);
  });

  it('gifts and time at a full bond bank favours, three at most', () => {
    const game = newGame();
    know(game, JUST, 99);
    bankFavour(game, JUST);
    expect(game.state.natures.owed[JUST]).toBeUndefined();
    know(game, JUST, 100);
    for (let i = 0; i < FAVOUR_EVERY * 5; i++) bankFavour(game, JUST);
    expect(favoursOwed(game.state, JUST)).toBe(3);
  });

  it('a favour of stones pays, and a favour of help comes to one breakthrough', () => {
    const game = newGame();
    know(game, JUST, 100);
    for (let i = 0; i < FAVOUR_EVERY * 2; i++) bankFavour(game, JUST);
    const stones = game.state.spiritStones;
    expect(game.callFavourOf(JUST, 'gift')).toBe(true);
    expect(game.state.spiritStones).toBeGreaterThan(stones);
    expect(game.callFavourOf(JUST, 'help')).toBe(true);
    const part = breakthroughChance(game, []).parts.find((x) => x.label.includes('came to help'));
    expect(part?.value).toBe(FAVOUR_HELP_CHANCE);
    expect(favoursOwed(game.state, JUST)).toBe(0);
    expect(game.callFavourOf(JUST, 'insight')).toBe(false);
  });
});

describe('natures: your sect, and holding back', () => {
  it('a sect library sells its own books for less to its disciples', () => {
    const entry = SECTS[0].library[0];
    expect(libraryCost(entry)).toBeLessThan(entry.cost);
  });

  it('the pill your next breakthrough takes comes in reach sooner', () => {
    const game = newGame();
    const pills = Object.values(ITEMS).filter((i) => i.pill?.breakthroughBonus && i.pill.breakthroughRealm !== undefined);
    const pill = pills[0];
    game.state.player.realm = pill.pill!.breakthroughRealm! - 1;
    expect(treasuryRank(game.state, { itemId: pill.id, cost: 1, rank: 4 })).toBe(4 - SECT_PILL_RANKS);
    game.state.player.realm = pill.pill!.breakthroughRealm!;
    expect(treasuryRank(game.state, { itemId: pill.id, cost: 1, rank: 4 })).toBe(4);
  });

  it('a disciple held back stays home from the Gathering', () => {
    const game = newGame();
    const d = (uid: number) => ({ uid, name: `D${uid}`, closeness: 0, progress: 0.5, grade: 'human' }) as PersonalDiscipleState;
    game.state.lineage.disciples.push(d(1), d(2));
    game.holdBack(discipleKey(2), true);
    expect(gatheringSent(game.state).map((x) => x.uid)).toEqual([1]);
    game.holdBack(discipleKey(2), false);
    expect(gatheringSent(game.state).length).toBe(2);
  });
});

describe('natures: saves', () => {
  it('an older save gains an empty natures record', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, unknown>;
    delete raw.natures;
    raw.version = 149;
    const up = upgradeRaw(raw as never) as { natures: { own: unknown; held: unknown[] } };
    expect(up.natures.own).toBeNull();
    expect(up.natures.held).toEqual([]);
  });
});

describe('keeping your distance, and the Jealous Heart', () => {
  const JEALOUS = { stage: 'partner' as const, jealousy: true };
  const withPartner = () => {
    const game = newGame();
    const s = game.state;
    s.companions.partner = COMPANIONS[0].id;
    s.companions.bond = 100;
    s.companions.affinity[COMPANIONS[1].id] = 70;
    return game;
  };

  it('keep my distance stops gladness at Close, and off it warms as before', () => {
    const game = newGame();
    know(game, JUST, 58);
    game.setDistance(JUST, true);
    witness(game, 'kind', 'Fed the village');
    expect(game.state.companions.affinity[JUST]).toBe(DISTANT_CEILING);
    laterDays(game);
    witness(game, 'kind', 'Fed it again');
    expect(game.state.companions.affinity[JUST]).toBe(DISTANT_CEILING);
    game.setDistance(JUST, false);
    laterDays(game);
    witness(game, 'kind', 'Fed it once more');
    expect(game.state.companions.affinity[JUST]).toBeGreaterThan(DISTANT_CEILING);
  });

  it('a Jealous Heart does not come at top bond or a heart won wholly, and waits after one', () => {
    const game = withPartner();
    const s = game.state;
    expect(eligibleCompanions(s, JEALOUS)).toHaveLength(1);
    s.companions.jealousDay = Math.floor(s.time.worldSec / DAY_REAL_SEC);
    expect(eligibleCompanions(s, JEALOUS)).toHaveLength(0);
    s.time.worldSec += JEALOUS_COOLDOWN_DAYS * DAY_REAL_SEC;
    expect(eligibleCompanions(s, JEALOUS)).toHaveLength(1);
    s.natures!.wholly.push(s.companions.partner!);
    expect(eligibleCompanions(s, JEALOUS)).toHaveLength(0);
    s.natures!.wholly = [];
    s.companions.bond = 100000;
    expect(eligibleCompanions(s, JEALOUS)).toHaveLength(0);
  });

  it('an older save reads with no one kept at a distance', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    raw.version = 167;
    delete raw.sum;
    const up = upgradeRaw(raw as never) as { companions: { distant?: string[] } };
    expect(up.companions.distant ?? []).toEqual([]);
  });
});
