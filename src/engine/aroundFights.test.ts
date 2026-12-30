import { describe, expect, it } from 'vitest';
import { MONSTERS, TECHNIQUE_LIST } from '../data/combat';
import { CRACKED_COST_PCT, doctorFee, PRESSURE_PACE, PRESSURE_SEC_PER_REALM, SENSE_DANGER_HOLD_SEC, WOUND_REST_MULT, WOUND_SEC, woundFrom } from '../data/aroundFights';
import { REALMS } from '../data/realms';
import { roleOf } from '../data/techniqueRole';
import { gearUp, newSimGame } from './balance/sim';
import type { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { adviceOn, healShare, heartShare, huntAdvice, pressureSec, takeWound, wounds } from './systems/aroundFights';
import { newCombatState, techniqueQiCost, tickCombat } from './systems/combat';
import { addItem, useItem } from './systems/inventory';
import { endLife, rebirthState } from './systems/legacy';
import { powerAgainst } from './systems/power';
import { monsterDuelStats } from './systems/quickFight';
import { playerDuelStats } from './systems/rivals';
import { spiritualSense } from './systems/sense';

// Before and after the fight (roadmap stage 61, Release 2).

const REALM = 4;

function cultivator(): Game {
  const g = newSimGame(7);
  const s = g.state;
  s.player.realm = REALM;
  s.player.stage = REALMS[REALM].stageNames.length - 1;
  gearUp(g, REALM);
  return g;
}

/** Facing `m` in the wilds, as a hunt would. */
function facing(g: Game, monsterId: string): void {
  g.state.action = { type: 'combat', regionId: 'x', monsterId } as never;
  g.state.combat = newCombatState(monsterId);
}

const foeAt = (realm: number, boss = false) => Object.values(MONSTERS).find((m) => m.realm === realm && !!m.boss === boss && !m.id.includes('terror'))!;

describe('the pressure of a greater realm', () => {
  it('presses for seconds by the realms between, shortened by a steady Dao Heart, never below your realm', () => {
    const g = cultivator();
    const s = g.state;
    s.player.daoHeart = 30;
    expect(pressureSec(s, { realm: REALM + 2 })).toBe(PRESSURE_SEC_PER_REALM * 2);
    expect(pressureSec(s, { realm: REALM })).toBe(0);
    expect(pressureSec(s, { realm: REALM - 1 })).toBe(0);
    s.player.daoHeart = 90;
    expect(pressureSec(s, { realm: REALM + 2 })).toBe(0);
    expect(heartShare(60)).toBeCloseTo(0.5);
  });

  it('in the fight, your strikes come slower while it presses', () => {
    const g = cultivator();
    const s = g.state;
    s.player.daoHeart = 30;
    facing(g, foeAt(REALM + 1).id);
    tickCombat(g, 0.01);
    expect(s.combat!.read!.pressed).toBeGreaterThan(0);
    const before = s.combat!.playerAttackTimer;
    tickCombat(g, 0.1);
    expect(before - s.combat!.playerAttackTimer).toBeCloseTo(0.1 * PRESSURE_PACE, 5);
  });
});

describe('holding back', () => {
  it('shows equal power for matching fighters even when their powers cannot be multiplied', () => {
    const fighter = { ...playerDuelStats(cultivator()), attack: 1e220, maxHp: 1e225 };
    const { mine, theirs } = powerAgainst(fighter, fighter);
    expect(mine).toBeGreaterThan(1e220);
    expect(Number.isFinite(mine)).toBe(true);
    expect(theirs / mine).toBeCloseTo(1, 12);
  });

  it('keeps the Seated Sage fight finite when attack times vitality overflows', () => {
    const g = cultivator();
    const s = g.state;
    const sage = Object.values(MONSTERS).find((m) => m.name === 'Seated Sage')!;
    s.player.realm = REALMS.length - 1;
    // Wait for the first basic strike so we can inspect the fight before it ends.
    s.player.loadout.fill(null);
    s.holdBack = true;
    facing(g, sage.id);
    const mods = { ...g.mods(), maxHpFlat: 8.74e224, attackFlat: 1e221 };
    g.mods = () => mods;
    const p = powerAgainst(playerDuelStats(g), monsterDuelStats(sage), true);
    expect(Number.isFinite(p.mine)).toBe(true);
    expect(Number.isFinite(p.theirs)).toBe(true);
    tickCombat(g, 0.01);
    const c = s.combat!;
    expect(c.read!.heldBack).toBe(0.0001);
    // A broken in-progress fight from before the fix, after a JSON round trip.
    c.enemyHp = Number.NaN;
    c.read!.heldBack = Number.NaN;
    s.combat = JSON.parse(JSON.stringify(c));
    tickCombat(g, 0.01);
    expect(s.combat!.enemyHp).toBe(sage.hp);
    expect(s.combat!.read!.heldBack).toBe(0.0001);
    for (let i = 0; i < 60 && !s.stats.kills; i++) tickCombat(g, 0.1);
    expect(s.stats.kills).toBe(1);
  });

  it('a lesser foe in the wilds is fought at its measure, only when switched on', () => {
    const g = cultivator();
    const s = g.state;
    const lesser = foeAt(1);
    facing(g, lesser.id);
    tickCombat(g, 0.01);
    expect(s.combat!.read!.heldBack).toBeUndefined();
    s.holdBack = true;
    facing(g, lesser.id);
    tickCombat(g, 0.01);
    const share = s.combat!.read!.heldBack!;
    expect(share).toBeGreaterThan(0);
    expect(share).toBeLessThan(0.1);
    // Not a foe of your own realm.
    facing(g, foeAt(REALM).id);
    tickCombat(g, 0.01);
    expect(s.combat!.read!.heldBack).toBeUndefined();
  });

  it('held back, the number shown is what the foe lost', () => {
    const g = cultivator();
    g.state.holdBack = true;
    facing(g, foeAt(1).id);
    tickCombat(g, 0.01);
    const share = g.state.combat!.read!.heldBack!;
    g.blow({ kind: 'strike', by: 'you', amount: 1e9, crit: false, element: null });
    expect(g.blows.at(-1)).toMatchObject({ amount: Math.round(1e9 * share) });
  });

  it('held back, the lesser foe lasts far longer', () => {
    const lasts = (hold: boolean) => {
      const g = cultivator();
      g.state.holdBack = hold;
      facing(g, foeAt(1).id);
      let t = 0;
      while (g.state.combat && (g.state.stats.kills ?? 0) === 0 && t < 120) {
        tickCombat(g, 0.1);
        t += 0.1;
      }
      return t;
    };
    expect(lasts(true)).toBeGreaterThan(lasts(false) * 3);
  });

  it('is kept for the next life', () => {
    const g = cultivator();
    g.state.holdBack = true;
    endLife(g, 'voluntary');
    expect(rebirthState(g.state)!.holdBack).toBe(true);
  });
});

describe('sensing danger', () => {
  it('a boss felt before it comes: its first blow waits, and a shield talisman goes up', () => {
    const g = cultivator();
    const s = g.state;
    const boss = foeAt(REALM, true);
    s.talismanBelt = ['golden_shield_talisman', null, null];
    addItem(s, 'golden_shield_talisman', 1);
    facing(g, boss.id);
    tickCombat(g, 0.01);
    expect(s.combat!.read!.sensed).toBe(true);
    expect(s.combat!.enemyAttackTimer).toBeGreaterThan(boss.attackIntervalSec + SENSE_DANGER_HOLD_SEC - 0.1);
    expect(s.buffs.some((b) => b.id === 'talisman:golden_shield_talisman')).toBe(true);
  });

  it('an ordinary foe is not sensed, and neither is a boss far above your Sense', () => {
    const g = cultivator();
    const s = g.state;
    facing(g, foeAt(REALM).id);
    tickCombat(g, 0.01);
    expect(s.combat!.read!.sensed).toBe(false);
    facing(g, foeAt(REALM + 3, true).id);
    tickCombat(g, 0.01);
    expect(s.combat!.read!.sensed).toBe(false);
  });
});

describe('wounds that outlast a fight', () => {
  it('a fight lost leaves a wound of the foe kind', () => {
    const g = cultivator();
    const s = g.state;
    const strong = foeAt(REALM + 2, true);
    facing(g, strong.id);
    for (let i = 0; i < 400 && s.combat; i++) {
      s.player.hp = Math.min(s.player.hp, 1);
      tickCombat(g, 0.25);
    }
    expect(s.combat).toBeNull();
    expect(wounds(s).map((b) => b.id)).toEqual([woundFrom(strong)]);
  });

  it('a wound heals with time, faster at rest, and does not stack', () => {
    const g = cultivator();
    const s = g.state;
    takeWound(g, 'coldQi', WOUND_SEC, 'test');
    takeWound(g, 'coldQi', 60, 'test');
    expect(wounds(s)).toHaveLength(1);
    s.action = { type: 'meditate' };
    g.step(100);
    expect(wounds(s)[0].remainingSec).toBeCloseTo(WOUND_SEC - 100 * WOUND_REST_MULT, 0);
  });

  it('each has its cure: a pill, or a town doctor for a fee', () => {
    const g = cultivator();
    const s = g.state;
    takeWound(g, 'crackedMeridians', WOUND_SEC, 'test');
    addItem(s, 'meridian_mending_pill', 1);
    useItem(g, 'meridian_mending_pill');
    expect(wounds(s)).toHaveLength(0);
    takeWound(g, 'poisoned', WOUND_SEC, 'test');
    takeWound(g, 'soulScar', WOUND_SEC, 'test');
    s.spiritStones = doctorFee(REALM) - 1;
    expect(g.seeDoctor()).toBe(false);
    s.spiritStones = doctorFee(REALM);
    expect(g.seeDoctor()).toBe(true);
    expect(wounds(s)).toHaveLength(0);
    expect(s.spiritStones).toBe(0);
  });

  it('the meridian pills knit the Torn Meridians a Heart-Devouring Pill leaves', () => {
    for (const pill of ['meridian_mending_pill', 'blood_jade_rebirth_pill']) {
      const g = cultivator();
      const s = g.state;
      s.buffs.push({ id: 'tornMeridians', name: 'Torn Meridians', kind: 'pill', modifiers: [{ key: 'cultivationPct', value: -40 }], remainingSec: 1800 });
      addItem(s, pill, 1);
      useItem(g, pill);
      expect(s.buffs.some((b) => b.id === 'tornMeridians')).toBe(false);
    }
  });

  it('cracked meridians make arts cost more, a soul scar dulls the Sense, and poison halves healing', () => {
    const g = cultivator();
    const s = g.state;
    const t = TECHNIQUE_LIST.find((x) => x.qiCost > 0)!;
    const cost = techniqueQiCost(s, t);
    const sense = spiritualSense(s);
    takeWound(g, 'crackedMeridians', WOUND_SEC, 'test');
    takeWound(g, 'soulScar', WOUND_SEC, 'test');
    expect(techniqueQiCost(s, t)).toBeCloseTo(cost * (1 + CRACKED_COST_PCT / 100));
    expect(spiritualSense(s)).toBeLessThan(sense);
    expect(healShare(s)).toBe(1);
    takeWound(g, 'poisoned', WOUND_SEC, 'test');
    expect(healShare(s)).toBe(0.5);
  });

  it('a soul blow scars the soul; water chills; wood poisons; the rest crack meridians', () => {
    expect(woundFrom({ damageType: 'soul', element: 'water' })).toBe('soulScar');
    expect(woundFrom({ damageType: 'qi', element: 'water' })).toBe('coldQi');
    expect(woundFrom({ damageType: 'physical', element: 'wood' })).toBe('poisoned');
    expect(woundFrom({ damageType: 'physical', element: null })).toBe('crackedMeridians');
  });
});

describe('battle advice', () => {
  const pick = (role: string) => TECHNIQUE_LIST.find((t) => roleOf(t) === role)!;
  const arts = [pick('mend'), pick('control'), pick('finisher')].map((t, slot) => ({ slot, t, wait: 0, affordable: true }));
  const base = { myHpShare: 1, foeHpShare: 1, foeWindup: false, foeElement: null, overcomes: () => false };

  it('mends when low, breaks a wind-up, finishes a foe nearly down, and says nothing when nothing stands out', () => {
    expect(huntAdvice(arts, { ...base, myHpShare: 0.2 })?.slot).toBe(0);
    expect(huntAdvice(arts, { ...base, foeWindup: true })?.slot).toBe(1);
    expect(huntAdvice(arts, { ...base, foeHpShare: 0.1 })?.slot).toBe(2);
    expect(huntAdvice(arts, base)).toBeNull();
    expect(huntAdvice(arts.map((a) => ({ ...a, wait: 3 })), { ...base, myHpShare: 0.2 })).toBeNull();
  });

  it('is on for new cultivators until Foundation, unless set', () => {
    expect(adviceOn('auto', 0)).toBe(true);
    expect(adviceOn('auto', 3)).toBe(false);
    expect(adviceOn('on', 9)).toBe(true);
    expect(adviceOn('off', 0)).toBe(false);
  });
});

describe('saves', () => {
  it('an older save does not hold back', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, unknown>;
    delete raw.holdBack;
    raw.version = 153;
    expect((upgradeRaw(raw as never) as { holdBack: unknown }).holdBack).toBe(false);
  });
});
