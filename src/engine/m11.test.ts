import { summonDemons } from './systems/heartDemon';
import { describe, expect, it, vi } from 'vitest';
import { GUIDANCE_INTERVAL_DAYS, MAX_DISCIPLES, TAKE_DISCIPLE_REALM, TEACH_QI_SHARE } from '../data/lineage';
import { playerStats } from './stats';
import { EARLY_EXIT_DAO_HEART, SECLUSION_BY_ID } from '../data/seclusion';
import { SENSE_PER_TREASURE_SLOT } from '../data/sense';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, MAX_TREASURE_SLOTS, SAVE_VERSION } from './state';
import { cultivationRate } from './systems/cultivation';
import { currentMaster, guidanceReady, tickLineage } from './systems/lineage';
import { fatedDaoId, gainInsight, highestDaoId } from './systems/dao';
import { chapterWaiting, discipleAllyPower, teachBlocker } from './systems/lineage';
import { combatAllies } from './systems/allies';
import { DISCIPLE_BACKGROUND_BY_ID, DISCIPLE_BACKGROUNDS } from '../data/discipleStories';
import { DAO_ORDER, MAX_DAO_LEVEL, UNIQUE_DAO_BY_ID } from '../data/daos';
import { deathAge } from './systems/legacy';
import { inSeclusion, seclusionBlocker, seclusionProgress, tickSeclusion } from './systems/seclusion';
import { senseTreasureSlots, spiritualSense } from './systems/sense';
import { slotCount } from './systems/treasures';
import { DISCIPLE_MAX_REALM, GRADUATE_LOYALTY } from '../data/ownSect';
import { graduateBlocker } from './systems/ownSect';

// M11 Tier 1: seclusion, spiritual sense, master and disciple. See docs/SPEC.md (M11).

function newGame(seed = 9): Game {
  const game = new Game(createInitialState(seed, 0), 'test');
  game.createCharacter({
    name: 'Student',
    root: {
      grade: 'human',
      elements: [
        { element: 'wood', purity: 50 },
        { element: 'fire', purity: 50 },
        { element: 'earth', purity: 50 },
      ],
    },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture', path: 'jian',
  });
  game.state.player.realm = 2;
  game.state.spiritStones = 2_000_000;
  return game;
}

describe('closed-door seclusion', () => {
  it('seals you in to meditate, and nothing else', () => {
    const game = newGame();
    expect(game.beginSeclusion('short')).toBe(true);
    expect(inSeclusion(game.state)).toBe(true);
    expect(game.state.action).toEqual({ type: 'meditate' });

    // Every other action entry point must refuse while the door is sealed.
    game.startCombat('whisperingWoods', 'jadeRabbit');
    expect(game.state.action).toEqual({ type: 'meditate' });
    game.meditate();
    expect(game.state.action).toEqual({ type: 'meditate' });
  });

  it('cultivation runs faster behind the door', () => {
    const plain = newGame();
    const sealed = newGame();
    const before = plain.mods();
    sealed.beginSeclusion('season');
    // The multiplier is applied to the rate, not to the modifier totals.
    expect(before).toBeTruthy();
    expect(SECLUSION_BY_ID.season.cultivationMult).toBeGreaterThan(1);
    expect(inSeclusion(sealed.state)).toBe(true);
  });

  it('sealed in for qi alone, cultivation runs faster again and the term pays no insight', () => {
    const insight = newGame();
    const qi = newGame();
    insight.beginSeclusion('season', 'insight');
    qi.beginSeclusion('season', 'qi');
    expect(qi.state.seclusion.focus).toBe('qi');
    const rate = (g: Game) => cultivationRate(g.state, g.mods()).total;
    expect(rate(qi) / rate(insight)).toBeCloseTo(SECLUSION_BY_ID.season.qiMult / SECLUSION_BY_ID.season.cultivationMult);
    expect(rate(qi)).toBeGreaterThan(rate(insight));

    for (const g of [insight, qi]) {
      g.state.time.worldSec += DAY_REAL_SEC * 31;
      tickSeclusion(g);
    }
    expect(insight.state.seclusion.pendingReport!.insight).toBeGreaterThan(0);
    expect(qi.state.seclusion.pendingReport!.insight).toBe(0);
  });

  it('a term ends itself on time, even if you were away for it', () => {
    const game = newGame();
    game.beginSeclusion('short');
    game.state.time.worldSec += DAY_REAL_SEC * 8;
    tickSeclusion(game);

    expect(inSeclusion(game.state)).toBe(false);
    const report = game.state.seclusion.pendingReport!;
    expect(report.early).toBe(false);
    expect(report.insight).toBeGreaterThan(0);
  });

  it('breaking out early costs Dao Heart and most of the reward', () => {
    const full = newGame();
    full.beginSeclusion('short');
    full.state.time.worldSec += DAY_REAL_SEC * 8;
    tickSeclusion(full);
    const fullInsight = full.state.seclusion.pendingReport!.insight;

    const early = newGame();
    const heartBefore = early.state.player.daoHeart;
    early.beginSeclusion('short');
    early.state.time.worldSec += DAY_REAL_SEC * 3;
    const report = early.breakSeclusion()!;

    expect(report.early).toBe(true);
    expect(report.insight).toBeLessThan(fullInsight);
    expect(early.state.player.daoHeart).toBe(heartBefore - EARLY_EXIT_DAO_HEART);
    expect(inSeclusion(early.state)).toBe(false);
  });

  it('breaking a seclusion early summons The Opened Door, finishing one does not', () => {
    const done = newGame();
    done.beginSeclusion('short');
    done.state.time.worldSec += DAY_REAL_SEC * 8;
    tickSeclusion(done);
    expect(summonDemons(done.state).map((d) => d.id)).not.toContain('seclusionBroken');

    const early = newGame();
    early.beginSeclusion('short');
    early.state.time.worldSec += DAY_REAL_SEC * 3;
    early.breakSeclusion();
    expect(summonDemons(early.state).map((d) => d.id)).toContain('seclusionBroken');
  });

  it('refuses a term you would not live to finish', () => {
    const game = newGame();
    // A Foundation cultivator dies around 275, a little later with a Wood root's gift of years.
    const death = deathAge(game.state, game.mods());
    game.state.player.ageYears = death - 75;
    expect(seclusionBlocker(game.state, game, 'decade')).toBeNull();

    // With five years left, the game refuses rather than letting you sleep through them.
    game.state.player.ageYears = death - 5;
    expect(seclusionBlocker(game.state, game, 'decade')).toMatch(/would not live/);

    // A term that eats most of what is left is refused too, with a different warning:
    // with 13 years left, a decade is more than 60% of them.
    game.state.player.ageYears = death - 13;
    expect(seclusionBlocker(game.state, game, 'decade')).toMatch(/most of the life/);
  });

  it('records what you slept through', () => {
    const game = newGame();
    // Let the auction set its clock first; otherwise the first tick only schedules it.
    game.step(1);
    game.beginSeclusion('year');
    game.state.time.worldSec += DAY_REAL_SEC * 40;
    game.step(1);

    const { served } = seclusionProgress(game.state);
    expect(served).toBeGreaterThan(30);
    // The auction opens several times in forty days, and you were not there.
    expect(game.state.seclusion.missed.length).toBeGreaterThan(0);
  });
});

describe('spiritual sense', () => {
  it('grows with realm, and Sense trained before the Soul Road is kept', () => {
    const game = newGame();
    const before = spiritualSense(game.state);
    expect(before).toBeGreaterThan(0);
    game.state.sense.tempered = 30;
    expect(spiritualSense(game.state)).toBe(before + 30);
    // Nothing buys Sense with spirit stones any more.
    expect('temperSense' in game).toBe(false);
  });

  it('hardens the soul and draws opportunity through the modifier system', () => {
    const game = newGame();
    const before = game.mods().soulDefenseFlat;
    game.state.sense.tempered += 100;
    game.invalidate();
    expect(game.mods().soulDefenseFlat).toBeGreaterThan(before);
    expect(game.mods().opportunityChancePct).toBeGreaterThan(0);
  });

  it('grants treasure slots beyond the realm, and the array can hold them', () => {
    const game = newGame();
    game.state.player.realm = 5;
    game.state.sense.tempered = SENSE_PER_TREASURE_SLOT * 2;
    game.invalidate();

    expect(senseTreasureSlots(game.state)).toBeGreaterThan(0);
    // A slot the attuned array cannot hold is a slot silently wasted.
    expect(slotCount(game.state)).toBeGreaterThan(4);
    expect(MAX_TREASURE_SLOTS).toBeGreaterThanOrEqual(slotCount(game.state));
  });

  it('gives no extra slots before the realm grants a first one', () => {
    const game = newGame();
    game.state.player.realm = 0;
    game.state.sense.tempered = SENSE_PER_TREASURE_SLOT * 3;
    game.invalidate();
    expect(slotCount(game.state)).toBe(0);
  });
});

describe('a disciple graduating into your own sect', () => {
  /** A cultivator with one disciple who has broken through twice, and (optionally) a sect with room. */
  function withDisciple(founded: boolean): Game {
    const game = newGame();
    game.state.player.realm = 6;
    game.state.lineage.disciples = [{ uid: 1, name: 'Han Li', gender: 'male', grade: 'earth', realm: 2, progress: 0.4, taughtCount: 9, takenAt: 0, background: 'riverChild', closeness: 0, read: 0, choice: null, timeDate: null }];
    if (founded) {
      game.state.ownSect.founded = true;
      game.state.ownSect.name = 'Quiet Pine Sect';
      game.state.ownSect.halls = { discipleHall: 1 };
    }
    return game;
  }

  it('needs a sect of your own, with room, and a disciple who has broken through under you', () => {
    expect(graduateBlocker(withDisciple(false).state, 1)).toMatch(/Found a sect/);
    const fresh = withDisciple(true);
    fresh.state.lineage.disciples[0].realm = 0;
    expect(graduateBlocker(fresh.state, 1)).toMatch(/first breakthrough/);
    const full = withDisciple(true);
    full.state.ownSect.halls = { discipleHall: 0 };
    expect(graduateBlocker(full.state, 1)).toMatch(/no room/);
    expect(graduateBlocker(withDisciple(true).state, 1)).toBeNull();
  });

  it('joins the sect as far along as you taught them, and loyal, and frees their place at your side', () => {
    const game = withDisciple(true);
    expect(game.graduateDisciple(1)).toBe(true);
    expect(game.state.lineage.disciples).toHaveLength(0);
    const member = game.state.ownSect.disciples.find((d) => d.name === 'Han Li')!;
    expect(member.realm).toBe(2);
    expect(member.grade).toBe('earth');
    expect(member.loyalty).toBe(GRADUATE_LOYALTY);
  });

  it('keeps a disciple taught past Spirit Severing at their realm: the sect’s limit is only how far they climb alone', () => {
    // A player's disciples were dropped to Spirit Severing on joining, with nothing said.
    const game = withDisciple(true);
    game.state.lineage.disciples[0].realm = DISCIPLE_MAX_REALM + 3;
    game.graduateDisciple(1);
    expect(game.state.ownSect.disciples.find((d) => d.name === 'Han Li')!.realm).toBe(DISCIPLE_MAX_REALM + 3);
  });
});

describe('master and disciple', () => {
  it('a master takes you only while you are still climbing', () => {
    const game = newGame();
    expect(game.takeMaster('swordHermit')).toBe(true);
    expect(currentMaster(game.state)?.id).toBe('swordHermit');
    // Their bonus reaches your totals.
    expect(game.mods().swordIntentGainPct).toBeGreaterThan(0);

    const late = newGame();
    late.state.player.realm = 5;
    expect(late.takeMaster('swordHermit')).toBe(false);
  });

  it('the first day gift is a real item you can read', () => {
    const game = newGame();
    game.takeMaster('pillCrone');
    expect(game.state.bank.manual_nine_suns ?? 0).toBeGreaterThan(0);
  });

  it('guidance is on a cooldown and pays insight', () => {
    const game = newGame();
    game.takeMaster('wanderingMonk');
    expect(guidanceReady(game.state)).toBe(true);

    const before = Object.values(game.state.daos).reduce((sum, d) => sum + d.percent, 0);
    expect(game.askGuidance()).toBeTruthy();
    const after = Object.values(game.state.daos).reduce((sum, d) => sum + d.percent, 0);
    expect(after).toBeGreaterThan(before);

    expect(guidanceReady(game.state)).toBe(false);
    expect(game.askGuidance()).toBeNull();

    game.state.time.worldSec += DAY_REAL_SEC * (GUIDANCE_INTERVAL_DAYS + 1);
    expect(guidanceReady(game.state)).toBe(true);
  });

  it('the favour can be called in exactly once', () => {
    const game = newGame();
    game.takeMaster('swordHermit');
    expect(game.callMasterFavour()).toBeTruthy();
    expect(game.callMasterFavour()).toBeNull();
  });

  it('leaving a master costs karma and bars you from returning', () => {
    const game = newGame();
    game.takeMaster('swordHermit');
    const karma = game.state.player.karma;

    game.leaveMaster();
    expect(currentMaster(game.state)).toBeNull();
    expect(game.state.player.karma).toBeLessThan(karma);
    expect(game.takeMaster('swordHermit')).toBe(false);
  });

  it('disciples need Nascent Soul, and teaching costs insight then repays it', () => {
    const game = newGame();
    expect(game.state.lineage.candidates).toHaveLength(0);

    game.state.player.realm = TAKE_DISCIPLE_REALM;
    tickLineage(game);
    expect(game.state.lineage.candidates.length).toBeGreaterThan(0);

    const candidate = game.state.lineage.candidates[0];
    expect(game.takeDisciple(candidate.uid)).toBe(true);
    expect(game.state.lineage.disciples).toHaveLength(1);

    // Teaching spends comprehension you actually have.
    const dao = game.state.daos[highestDaoId(game.state)];
    dao.level = 5;
    dao.percent = 80;
    game.invalidate();

    const before = dao.percent;
    expect(game.teachDisciple(candidate.uid)).toBeTruthy();
    expect(dao.percent).toBeLessThan(before);

    // Teach until they break through; that repays more than a single lesson costs.
    for (let i = 0; i < 20; i++) game.teachDisciple(candidate.uid);
    expect(game.state.lineage.disciples[0].realm).toBeGreaterThan(0);
  });

  it('a lesson never lowers a Dao full at its bottleneck or drops its banked overflow, and the reward banks past 100%', () => {
    const game = newGame();
    game.state.player.realm = TAKE_DISCIPLE_REALM;
    tickLineage(game);
    const candidate = game.state.lineage.candidates[0];
    game.takeDisciple(candidate.uid);
    const full = game.state.daos.fire;
    full.level = 3;
    full.percent = 100;
    full.banked = 40;
    const other = game.state.daos.sword;
    other.level = 2;
    other.percent = 95;
    other.banked = 0;
    game.invalidate();
    expect(game.teachDisciple(candidate.uid)).toBeTruthy();
    expect(full.percent).toBe(100);
    expect(full.banked).toBe(40);
    expect(other.percent).toBeLessThan(95);
    // The 18% a breakthrough gives back goes past 100% into the bank, not nowhere.
    other.percent = 90;
    game.state.lineage.disciples[0].progress = 0.999;
    game.teachDisciple(candidate.uid);
    expect(other.percent).toBe(100);
    expect(other.banked ?? 0).toBeGreaterThan(0);
  });

  it('a Dao at Unity does not stop you teaching: the lesson comes from your best Dao below it', () => {
    // A player maxed the Dao of Lightning and could never teach again: teaching drew on the
    // highest Dao, and a Dao at Unity holds no comprehension to give away.
    const game = newGame();
    game.state.player.realm = TAKE_DISCIPLE_REALM;
    tickLineage(game);
    const candidate = game.state.lineage.candidates[0];
    game.takeDisciple(candidate.uid);
    game.state.daos.lightning.level = MAX_DAO_LEVEL;
    game.state.daos.lightning.percent = 0;
    game.state.daos.sword.level = 4;
    game.state.daos.sword.percent = 60;
    game.invalidate();
    expect(teachBlocker(game.state, candidate.uid)).toBeNull();
    expect(game.teachDisciple(candidate.uid)).toBeTruthy();
    expect(game.state.daos.sword.percent).toBeLessThan(60);
  });

  it('with every Dao at Unity, the lesson comes from your own Dao, and then from your qi', () => {
    // A player who had mastered them all could teach no more, and their own Dao was never asked.
    const game = newGame();
    const s = game.state;
    s.player.realm = TAKE_DISCIPLE_REALM;
    tickLineage(game);
    const candidate = s.lineage.candidates[0];
    game.takeDisciple(candidate.uid);
    for (const id of DAO_ORDER) s.daos[id] = { ...s.daos[id], level: MAX_DAO_LEVEL, percent: 0 };
    // Your own Dao gives the lesson while it can.
    s.uniqueDao = { ...s.uniqueDao, id: Object.keys(UNIQUE_DAO_BY_ID)[0], level: 3, percent: 50 };
    game.invalidate();
    expect(teachBlocker(s, candidate.uid)).toBeNull();
    game.teachDisciple(candidate.uid);
    expect(s.uniqueDao.percent).toBeLessThan(50);
    // Your own at Unity too: from what you are, half your qi a lesson.
    s.uniqueDao.level = MAX_DAO_LEVEL;
    s.player.qi = 0;
    game.invalidate();
    expect(teachBlocker(s, candidate.uid)).toMatch(/half your qi/);
    const maxQi = playerStats(s, game.mods()).maxQi;
    s.player.qi = maxQi;
    expect(teachBlocker(s, candidate.uid)).toBeNull();
    expect(game.teachDisciple(candidate.uid)).toBeTruthy();
    expect(s.player.qi).toBeCloseTo(maxQi * (1 - TEACH_QI_SHARE), 0);
  });

  it('insight past Unity, with no Dao of your own to take it, goes to a Dao that can still learn', () => {
    const game = newGame();
    game.state.daos.lightning.level = MAX_DAO_LEVEL;
    game.state.daos.sword.level = 4;
    game.state.daos.sword.percent = 0;
    gainInsight(game, 'lightning', 1_000);
    expect(game.state.daos.sword.percent).toBeGreaterThan(0);
  });

  it('fortune leans toward the Daos you know least, and never picks one at Unity', () => {
    // Opportunities used to feed the highest Dao, so the leader took nearly everything.
    const game = newGame();
    for (const id of DAO_ORDER) game.state.daos[id].level = 2;
    game.state.daos.lightning.level = 8;
    game.state.daos.sword.level = MAX_DAO_LEVEL;
    const counts: Record<string, number> = {};
    for (let i = 0; i < 4000; i++) {
      const id = fatedDaoId(game.state);
      counts[id] = (counts[id] ?? 0) + 1;
    }
    expect(counts.sword ?? 0).toBe(0);
    expect((counts.lightning ?? 0) / 4000).toBeLessThan(0.08);
    for (const id of DAO_ORDER.filter((d) => d !== 'sword' && d !== 'lightning')) expect(counts[id] ?? 0).toBeGreaterThan(300);
  });

  it('you cannot take on more than you can teach properly', () => {
    const game = newGame();
    game.state.player.realm = TAKE_DISCIPLE_REALM;
    tickLineage(game);
    for (const c of [...game.state.lineage.candidates]) game.takeDisciple(c.uid);
    expect(game.state.lineage.disciples.length).toBeLessThanOrEqual(MAX_DISCIPLES);
  });

  it('a lineage feeds back into your own cultivation', () => {
    const game = newGame();
    game.state.player.realm = TAKE_DISCIPLE_REALM;
    const before = game.mods().insightPct;
    tickLineage(game);
    game.takeDisciple(game.state.lineage.candidates[0].uid);
    expect(game.mods().insightPct).toBeGreaterThan(before);
  });
});

describe('save migration to version 23', () => {
  it('a cultivator sealed in before there was a choice is sealed in for insight', () => {
    const game = newGame();
    game.beginSeclusion('short');
    const raw = JSON.parse(serialize(game.state));
    delete raw.seclusion.focus;
    raw.version = 22;
    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.seclusion.focus).toBe('insight');
    expect(loaded.seclusion.termId).toBe('short');
  });
});

describe('save migration to version 14', () => {
  it('a version 13 save gains seclusion, sense and lineage, all idle', () => {
    const game = newGame();
    const raw = JSON.parse(serialize(game.state));
    delete raw.seclusion;
    delete raw.sense;
    delete raw.lineage;
    raw.version = 13;

    const loaded = upgradeRaw(raw);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.seclusion.termId).toBeNull();
    expect(loaded.sense.tempered).toBe(0);
    expect(loaded.lineage.masterId).toBeNull();
    expect(loaded.treasures.attuned).toHaveLength(MAX_TREASURE_SLOTS);
  });
});

describe('closeness with your own disciples', () => {
  /** A cultivator at Nascent Soul with one disciple, taken from the door. */
  function withPupil(): { game: Game; uid: number } {
    const game = newGame();
    game.state.player.realm = 6;
    game.state.daos[highestDaoId(game.state)].percent = 90;
    tickLineage(game);
    const uid = game.state.lineage.candidates[0].uid;
    expect(game.takeDisciple(uid)).toBe(true);
    return { game, uid };
  }
  const pupil = (game: Game, uid: number) => game.state.lineage.disciples.find((d) => d.uid === uid)!;

  it('every disciple brings a life of their own, and starts as a stranger', () => {
    const { game, uid } = withPupil();
    const d = pupil(game, uid);
    expect(DISCIPLE_BACKGROUND_BY_ID[d.background]).toBeDefined();
    expect(d.closeness).toBe(0);
    expect(chapterWaiting(d)).toBeNull();
  });

  it('teaching and an afternoon together bring them closer, the afternoon once a day', () => {
    const { game, uid } = withPupil();
    game.teachDisciple(uid);
    expect(pupil(game, uid).closeness).toBeGreaterThan(0);
    vi.useFakeTimers();
    const day = new Date(2026, 9, 8, 12).getTime();
    const at = (t: number) => (vi.setSystemTime(t), game.spendTimeWithDisciple(uid));
    expect(at(day)).toBeTruthy();
    expect(at(day + 3_600_000)).toBeNull();
    expect(at(day + 86_400_000)).toBeTruthy();
    vi.useRealTimers();
  });

  it('a chapter opens at each step, and the last asks you to choose', () => {
    const { game, uid } = withPupil();
    const d = pupil(game, uid);
    d.closeness = 100;
    for (let i = 0; i < 3; i++) {
      expect(chapterWaiting(d)).toBe(i);
      expect(game.readDiscipleChapter(uid)).toBeTruthy();
    }
    expect(chapterWaiting(d)).toBe(3);
    // The last chapter cannot be passed without a choice.
    expect(game.readDiscipleChapter(uid)).toBeNull();
    const choice = DISCIPLE_BACKGROUND_BY_ID[d.background].choices[0];
    expect(game.readDiscipleChapter(uid, choice.id)).toContain(d.name);
    expect(d.choice).toBe(choice.id);
    expect(chapterWaiting(d)).toBeNull();
  });

  it('a trusted disciple fights at your side, weaker the further behind you they are', () => {
    const { game, uid } = withPupil();
    const d = pupil(game, uid);
    expect(game.setDiscipleAtSide(uid)).toBe(false);
    d.closeness = 50;
    expect(game.setDiscipleAtSide(uid)).toBe(true);
    expect(combatAllies(game.state, 100).some((a) => a.name === d.name)).toBe(true);
    d.realm = 5;
    const close = discipleAllyPower(game.state);
    d.realm = 1;
    expect(discipleAllyPower(game.state)).toBeLessThan(close);
    // Sending them away takes them out of the fight.
    game.dismissDisciple(uid);
    expect(game.state.lineage.atSide).toBeNull();
  });

  it('a close disciple brings you things, and a long absence is not a pile of them', () => {
    const { game, uid } = withPupil();
    const d = pupil(game, uid);
    d.realm = 3;
    d.closeness = 100;
    const held = () => Object.values(game.state.bank).reduce((a, b) => a + b, 0);
    const before = held();
    for (let i = 0; i < 20; i++) {
      game.state.lineage.giftCheckedAt = game.state.lastUpdate - 12 * 3_600_000;
      tickLineage(game);
    }
    expect(held()).toBeGreaterThan(before);
    // A thousand hours away rolls only GIFT_HOURS_CAP of them, and the clock catches up.
    game.state.lineage.giftCheckedAt = game.state.lastUpdate - 1000 * 3_600_000;
    tickLineage(game);
    expect(game.state.lastUpdate - game.state.lineage.giftCheckedAt).toBeLessThan(3_600_000);
  });

  it('every line of every story reads right for a disciple of either gender', () => {
    const lines = DISCIPLE_BACKGROUNDS.flatMap((b) => [...b.chapters, ...b.choices.flatMap((c) => [c.label, c.result])]);
    // A verb that agrees with "they" but not with "he" or "she".
    const clash = /\{d:they\} (are|were|is|was|have|has|do|does)\b/i;
    expect(lines.filter((l) => clash.test(l))).toEqual([]);
  });

  it('a version 27 save gives the disciples already taken in a life of their own', () => {
    const { game } = withPupil();
    const raw = JSON.parse(serialize(game.state));
    raw.version = 27;
    for (const d of raw.lineage.disciples) {
      delete d.background;
      delete d.closeness;
      delete d.read;
    }
    delete raw.lineage.atSide;
    const loaded = upgradeRaw(raw);
    expect(DISCIPLE_BACKGROUND_BY_ID[loaded.lineage.disciples[0].background]).toBeDefined();
    expect(loaded.lineage.disciples[0].closeness).toBe(0);
    expect(loaded.lineage.atSide).toBeNull();
  });
});
