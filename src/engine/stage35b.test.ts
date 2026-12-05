import { describe, expect, it } from 'vitest';
import { HABITS, habitOf, SHELL_EVERY_SEC, TIDE_EVERY_SEC } from '../data/bossHabits';
import { MONSTERS, REGIONS, realmLords } from '../data/combat';
import { ACHIEVEMENTS } from '../data/achievements';
import { ITEMS } from '../data/items';
import { DAO_TRIAL_REALM, DAO_TRIALS } from '../data/daoTrials';
import { newSimGame } from './balance/sim';
import { serialize, upgradeRaw } from './save';
import { playerStats } from './stats';
import { daoTrialBlocker, judgeDaoTrial, startDaoTrial, trialFoe } from './systems/daoTrials';
import { endLife, rebirthState } from './systems/legacy';

// Roadmap stage 35, release 2: boss habits and the Dao trials.

describe('boss habits', () => {
  it('every boss and lord has one, and no ordinary beast does', () => {
    for (const m of Object.values(MONSTERS)) expect(!!habitOf(m), m.id).toBe(!!m.boss);
    const seen = new Set(Object.values(MONSTERS).map((m) => habitOf(m)).filter(Boolean));
    expect([...seen].sort()).toEqual(Object.keys(HABITS).sort());
  });

  function fighting(habit: keyof typeof HABITS) {
    const g = newSimGame(4);
    const s = g.state;
    const lord = Object.values(MONSTERS).find((m) => habitOf(m) === habit && REGIONS.some((r) => r.monsters.includes(m.id)))!;
    s.player.realm = lord.realm;
    g.invalidate();
    // Strong enough to stand there, not to end it at once.
    s.buffs.push({ id: 't', name: 't', kind: 'pill', remainingSec: 1e9, modifiers: [{ key: 'maxHpMorePct', value: 1e6 }] });
    g.invalidate();
    s.player.hp = playerStats(s, g.mods()).maxHp;
    g.startCombat(REGIONS.find((r) => r.monsters.includes(lord.id))!.id, lord.id);
    s.player.loadout = [null, null, null, null];
    return { g, s, lord };
  }

  it('a venom tide rises, never alone kills, and a healing pill washes it out', () => {
    const { g, s } = fighting('venomTide');
    g.simulate(TIDE_EVERY_SEC * 3 + 1, 0.25);
    expect(s.combat?.habit?.stacks).toBeGreaterThanOrEqual(2);
    s.player.hp = 0.5;
    g.simulate(1, 0.25);
    // The drain alone leaves you where it found you below 1, never lower.
    expect(s.player.hp).toBeGreaterThan(0);
    s.combat!.habit!.stacks = 3;
    const pill = Object.keys(s.bank).find((id) => id.includes('pill') && s.bank[id] > 0) ?? s.autoHeal.itemId;
    if (pill) {
      s.bank[pill] = (s.bank[pill] ?? 0) + 1;
      g.usePill(pill);
      expect(s.combat?.habit?.stacks ?? 0).toBe(0);
    }
  });

  it('healing counts only once it is taken: none held changes nothing; a dish washes venom but keeps Thrift, a pill breaks it', () => {
    const { g, s } = fighting('venomTide');
    const pill = Object.values(ITEMS).find((i) => i.pill?.heal && !i.pill.breakthroughBonus)!.id;
    const dish = Object.values(ITEMS).find((i) => i.food?.heal)!.id;
    g.simulate(TIDE_EVERY_SEC + 1, 0.25);
    s.combat!.trial = { id: 'thrift', sec: 0, landed: 0, qiSpent: 0, qiBudget: 1e9, healed: false };
    s.combat!.habit!.stacks = 3;
    s.player.hp = 10;
    for (const id of [pill, dish]) {
      s.bank[id] = 0;
      g.usePill(id);
      expect(s.player.hp).toBe(10);
      expect(s.combat!.habit!.stacks).toBe(3);
      expect(s.combat!.trial!.healed).toBe(false);
    }
    s.bank[dish] = 2;
    g.usePill(dish);
    expect(s.combat!.habit!.stacks).toBe(0);
    expect(s.combat!.trial!.healed).toBe(false);
    s.combat!.habit!.stacks = 2;
    g.eatUntilFull(dish);
    expect(s.combat!.habit!.stacks).toBe(0);
    expect(s.combat!.trial!.healed).toBe(false);
    s.bank[pill] = 1;
    s.player.hp = 10;
    g.usePill(pill);
    expect(s.combat!.trial!.healed).toBe(true);
  });

  it('eating until full says how far it got and why it stopped', () => {
    const { g, s } = fighting('stoneShell');
    const dish = Object.values(ITEMS).find((i) => i.food?.heal)!.id;
    const lines = () => s.log.slice(-1)[0].text;
    s.bank[dish] = 0;
    s.player.hp = 1;
    expect(g.eatUntilFull(dish)).toBe(0);
    expect(lines()).toMatch(/no .* left to eat\. Vitality 1 of/);
    s.bank[dish] = 1;
    expect(g.eatUntilFull(dish)).toBe(1);
    expect(lines()).toMatch(/the last you had: vitality 1 → \d+ of \d+\. Not yet full/);
    s.player.hp = playerStats(s, g.mods()).maxHp;
    s.bank[dish] = 3;
    expect(g.eatUntilFull(dish)).toBe(0);
    expect(lines()).toMatch(/already at full vitality/);
  });

  it('a stone shell hardens on its beat, and a stun cracks it', () => {
    const { g, s } = fighting('stoneShell');
    g.simulate(SHELL_EVERY_SEC + 0.5, 0.25);
    expect(s.combat?.effects.shellSec ?? 0).toBeGreaterThan(0);
    s.combat!.enemyStunSec = 2;
    g.simulate(0.5, 0.25);
    expect(s.combat?.effects.shellSec ?? 0).toBe(0);
  });

  it('a last stand strikes faster below 30%', () => {
    const { g, s, lord } = fighting('lastStand');
    s.combat!.enemyHp = lord.hp * 0.2;
    s.combat!.enemyAttackTimer = 0;
    g.simulate(0.25, 0.25);
    expect(s.combat!.enemyAttackTimer).toBeLessThan(lord.attackIntervalSec / 1.4);
  });
});

describe('the Dao trials', () => {
  it('each has its title among the achievements', () => {
    for (const t of DAO_TRIALS) expect(ACHIEVEMENTS.find((a) => a.id === `daoTrial_${t.id}`)?.title).toBe(t.title);
  });

  it('open at Core Formation, against a lord of your realm or the nearest below', () => {
    const g = newSimGame(2);
    g.state.player.realm = DAO_TRIAL_REALM - 1;
    expect(daoTrialBlocker(g, 'stillness')).toMatch(/open at/);
    for (let r = DAO_TRIAL_REALM; r < 42; r++) {
      const foe = trialFoe(r)!;
      expect(foe.boss).toBe(true);
      expect(foe.realm).toBeLessThanOrEqual(r);
      if (realmLords(r).length) expect(foe.realm).toBe(r);
    }
  });

  it('a passed trial is judged at the kill, gives its bonus, and lasts through rebirth', () => {
    const g = newSimGame(2);
    const s = g.state;
    s.player.realm = 5;
    g.invalidate();
    s.player.hp = playerStats(s, g.mods()).maxHp;
    const before = playerStats(s, g.mods()).maxHp;
    expect(startDaoTrial(g, 'unbroken')).toBe(true);
    judgeDaoTrial(g, MONSTERS[s.combat!.monsterId]);
    expect(s.legacy.daoTrials).toContain('unbroken');
    expect(s.combat).toBeNull();
    g.invalidate();
    expect(playerStats(s, g.mods()).maxHp).toBeGreaterThan(before);
    endLife(g, 'voluntary');
    expect(rebirthState(s)!.legacy.daoTrials).toContain('unbroken');
  });

  it('a broken rule is not passed', () => {
    const g = newSimGame(2);
    const s = g.state;
    s.player.realm = 5;
    g.invalidate();
    s.player.hp = playerStats(s, g.mods()).maxHp;
    startDaoTrial(g, 'swiftness');
    s.combat!.trial!.sec = 10_000;
    judgeDaoTrial(g, MONSTERS[s.combat!.monsterId]);
    expect(s.legacy.daoTrials).not.toContain('swiftness');
  });

  it('a save from before has none passed', () => {
    const raw = JSON.parse(serialize(newSimGame(3).state));
    raw.version = 108;
    delete raw.legacy.daoTrials;
    expect(upgradeRaw(raw).legacy.daoTrials).toEqual([]);
  });
});
