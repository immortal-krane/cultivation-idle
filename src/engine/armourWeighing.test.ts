import { describe, expect, it } from 'vitest';
import { BACKLASH_SHARE, habitOf } from '../data/bossHabits';
import { MONSTERS, usualArmour, USUAL_ARMOUR_ANCESTOR_FROM } from '../data/combat';
import { ABILITY_LEVEL, DAO_ABILITY_BY_DAO } from '../data/daoAbilities';
import { REALMS } from '../data/realms';
import { RIVAL_BY_ID } from '../data/rivals';
import { SOUL_WEAK_CAP } from '../data/soul';
import type { DamageType } from '../data/types';
import { gearUp, newSimGame } from './balance/sim';
import { Game } from './game';
import { createInitialState } from './state';
import { playerStats } from './stats';
import { blowAt, damageReduction, instantThrough, monsterCombatant, newCombatState, tickCombat, usualArmourShare } from './systems/combat';
import { abilityText, abilityValue } from './systems/daoAbilities';
import { rankingRow, trustedBuild, type RankingEntry } from './systems/heavenlyRanking';
import { duelPower, matchupNotes, powerOf } from './systems/power';
import { monsterDuelStats } from './systems/quickFight';
import { playerDuelStats, rivalStatsAt, strike, type DuelStats } from './systems/rivals';

// How armour is weighed (systems/combat.ts, damageReduction): two faults an audit measured, and
// three small slips beside them (2026-11-26).
//
// 1. A monster's armour stood many times past the cap from Void Refinement, so nothing that cut it
//    by a share did anything there: Severing Edge, shred arts, beast lore, a calligrapher's words,
//    the Body Road's pierce. 343 of 447 monsters.
// 2. Every instant fight weighed a cultivator's armour on the old yardstick, where it turned three
//    quarters of every blow from Void Refinement whatever they wore; Combat Power did the same.

const KINDS: DamageType[] = ['physical', 'qi', 'soul'];
const armourOf = (defense: number): Record<DamageType, number> => ({ physical: defense, qi: defense * 0.8, soul: defense * 0.5 });
const oldTurned = (d: number, realm: number, cap = 0.75) => Math.min(cap, d / (d + 60 * (1 + 2 * realm)));

/** A cultivator geared for the realm, as the balance report's is (balance/sim.ts). */
function cultivator(realm: number, stage = Math.floor(REALMS[realm].stageNames.length / 2)): Game {
  const g = newSimGame(7);
  g.state.player.realm = realm;
  g.state.player.stage = stage;
  gearUp(g, realm);
  return g;
}

const armoured = (me: DuelStats, k: number): DuelStats => ({ ...me, defense: { physical: me.defense.physical * k, qi: me.defense.qi * k, soul: me.defense.soul * k } });

describe('a monster’s armour, cut by a share', () => {
  it('whole, turns exactly what it always turned: every monster, every kind of blow, both caps', () => {
    for (const m of Object.values(MONSTERS)) {
      const whole = armourOf(m.defense);
      for (const kind of KINDS) {
        for (const cap of [0.75, SOUL_WEAK_CAP]) {
          expect(damageReduction(whole[kind], m.realm, false, cap, whole[kind]), `${m.name}, ${kind}, cap ${cap}`).toBe(oldTurned(whole[kind], m.realm, cap));
        }
      }
    }
  });

  it('turns less once a share is cut, for every monster with armour: no realm where a 20% cut does nothing', () => {
    let pastCap = 0;
    for (const m of Object.values(MONSTERS)) {
      if (m.defense <= 0) continue;
      const whole = m.defense;
      expect(damageReduction(whole * 0.8, m.realm, false, 0.75, whole), m.name).toBeLessThan(damageReduction(whole, m.realm, false, 0.75, whole));
      if (oldTurned(whole, m.realm) < 0.75) continue;
      pastCap++;
      // Past its cap a cut bites by the same amount at every realm.
      const through = (left: number) => (1 - damageReduction(whole * left, m.realm, false, 0.75, whole)) / 0.25;
      expect(through(0.8), `${m.name}, 20% cut`).toBeCloseTo(1.176, 3);
      expect(through(0.5), `${m.name}, half cut`).toBeCloseTo(1.6, 6);
      expect(through(0), `${m.name}, all of it`).toBeCloseTo(4, 6);
    }
    // Most of the game's monsters stand past the cap: this is who the fault touched.
    expect(pastCap).toBeGreaterThan(300);
  });

  it('never turns more for being cut less, and a monster under its cap is weighed as before', () => {
    for (const m of Object.values(MONSTERS)) {
      const whole = m.defense;
      let last = 0;
      for (let left = 0; left <= 1.0001; left += 0.05) {
        const r = damageReduction(whole * left, m.realm, false, 0.75, whole);
        expect(r, `${m.name} at ${left}`).toBeGreaterThanOrEqual(last - 1e-12);
        last = r;
        if (oldTurned(whole, m.realm) < 0.75) expect(r).toBe(oldTurned(whole * left, m.realm));
      }
    }
  });

  it('lets beast lore and an armour-breaking art bite past Void Refinement', () => {
    const m = Object.values(MONSTERS).find((x) => x.realm === 9 && !x.boss)!;
    const effects = { ...newCombatState(m.id).effects, loreGuardPct: 20 };
    const known = monsterCombatant(m, effects);
    const fresh = monsterCombatant(m);
    const through = (c: typeof known) => 1 - damageReduction(c.defense.physical, m.realm, false, 0.75, c.whole!.physical);
    expect(through(fresh)).toBe(0.25);
    expect(through(known) / through(fresh)).toBeCloseTo(1.176, 3);
    const broken = monsterCombatant(m, { ...effects, loreGuardPct: 0, shredPct: 30, shredSec: 5 });
    // 30% cut: 0.525 of a blow's share against 0.25, so 32.3% gets through where 25% did.
    expect(through(broken) / through(fresh)).toBeCloseTo(1.29, 3);
  });

  it('gives Severing Edge the same gain at every realm from Void Refinement, with the game’s own strike', () => {
    const edged = (on: boolean) => {
      const g = new Game(createInitialState(11, 0), 'test');
      g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
      g.state.action = null;
      g.state.player.realm = 9;
      // Both hold the Dao at the same level (a Dao's level has bonuses of its own); one has its ability in a slot.
      g.state.daos.metal.level = ABILITY_LEVEL + 2;
      if (on) g.state.legacy.daoBuild[DAO_ABILITY_BY_DAO.metal!.slot] = ['metal'];
      g.invalidate();
      return g;
    };
    const plain = edged(false);
    const sharp = edged(true);
    const cut = abilityValue(sharp.state, 'metal') / 100;
    expect(abilityValue(plain.state, 'metal')).toBe(0);
    expect(cut).toBeGreaterThan(0);
    const left = 0.75 * (1 - cut);
    const expected = (1 - left / (left + 0.25)) / 0.25;
    for (let realm = 6; realm <= 12; realm++) {
      const here = Object.values(MONSTERS).filter((m) => m.realm === realm && !m.boss).sort((a, b) => a.defense - b.defense);
      const m = here[Math.floor(here.length / 2)];
      const mean = (g: Game) => {
        let sum = 0;
        let hits = 0;
        for (let i = 0; i < 1500; i++) {
          const r = blowAt(g, m, 1);
          if (r.hit) {
            sum += r.amount;
            hits++;
          }
        }
        return sum / Math.max(1, hits);
      };
      // It was exactly nothing at every one of these realms.
      expect(mean(sharp) / mean(plain), `${REALMS[realm].name}, ${m.name}`).toBeCloseTo(expected, 1);
    }
  });
});

describe('a cultivator’s armour in an instant fight', () => {
  it('marks your armour, and another player’s, as worn; a beast’s and a rival’s are left as they were', () => {
    const g = cultivator(6);
    expect(playerDuelStats(g).ward).toBe(true);
    expect(monsterDuelStats(Object.values(MONSTERS)[0]).ward).toBeUndefined();
    expect(rivalStatsAt(6.5, RIVAL_BY_ID.moQingyu).ward).toBeUndefined();
    // What is published is as it was; whoever reads a build marks it.
    const row = JSON.parse(JSON.stringify(rankingRow(g)));
    expect('ward' in row.build).toBe(false);
    const read = trustedBuild({ ...row, user_id: 'u', slot: 0 } as RankingEntry);
    expect(read?.ward).toBe(true);
  });

  it('in the realm’s usual armour, takes what it always took: nothing set here has moved', () => {
    for (let realm = 0; realm < REALMS.length; realm++) {
      for (const kind of KINDS) {
        const usual = usualArmour(realm, kind) * REALMS[realm].stats.defense;
        expect(instantThrough(usual, realm, true, kind), `${REALMS[realm].name}, ${kind}`).toBeCloseTo(1 - oldTurned(usual, realm), 12);
        // And a blow never lands harder than one at no armour at all.
        expect(usualArmourShare(realm, kind)).toBeLessThanOrEqual(1);
        // Nor softer than the quarter that got through at the old cap.
        expect(usualArmourShare(realm, kind)).toBeGreaterThanOrEqual(0.25);
      }
    }
    // The early realms, where armour was weighed the same either way, are untouched.
    for (let realm = 0; realm <= 2; realm++) for (const kind of KINDS) expect(usualArmourShare(realm, kind)).toBe(1);
  });

  it('turns more with more of it at every realm from Void Refinement, where it turned the same whatever you wore', () => {
    for (let realm = 6; realm < REALMS.length; realm++) {
      const usual = usualArmour(realm) * REALMS[realm].stats.defense;
      // The old yardstick: half, usual and double all at the cap.
      expect(oldTurned(usual / 2, realm)).toBe(0.75);
      expect(instantThrough(usual / 2, realm, true), REALMS[realm].name).toBeGreaterThan(instantThrough(usual, realm, true) * 1.15);
      if (realm < USUAL_ARMOUR_ANCESTOR_FROM) expect(instantThrough(usual * 2, realm, true), REALMS[realm].name).toBeLessThan(instantThrough(usual, realm, true) * 0.85);
      // From Dao Ancestor the usual armour is already the most armour turns.
      else expect(instantThrough(usual * 2, realm, true)).toBeCloseTo(0.25, 12);
    }
  });

  it('leaves a blow at a beast or a rival exactly as it was', () => {
    for (const m of Object.values(MONSTERS)) {
      const d = monsterDuelStats(m);
      for (const kind of KINDS) expect(instantThrough(d.defense[kind], d.realm, d.ward)).toBe(1 - oldTurned(d.defense[kind], d.realm));
    }
    for (let p = 0.5; p < 18; p += 1) {
      const d = rivalStatsAt(p, RIVAL_BY_ID.moQingyu);
      for (const kind of KINDS) expect(instantThrough(d.defense[kind], d.realm, d.ward)).toBe(1 - oldTurned(d.defense[kind], d.realm));
    }
  });

  it('softens a beast’s blow at a better-armoured cultivator, in the fight’s own strike', () => {
    for (const realm of [6, 9, 12]) {
      const me = playerDuelStats(cultivator(realm));
      const foe = monsterDuelStats(Object.values(MONSTERS).find((m) => m.realm === realm && !m.boss && m.damageType === 'physical')!);
      const taken = (who: DuelStats) => {
        const rng = { seed: 99 };
        let sum = 0;
        for (let i = 0; i < 2000; i++) sum += strike(rng, foe, who, 1);
        return sum;
      };
      const now = taken(me);
      expect(taken(armoured(me, 2)), REALMS[realm].name).toBeLessThan(now * 0.9);
      expect(taken(armoured(me, 0.5)), REALMS[realm].name).toBeGreaterThan(now * 1.1);
    }
  });

  it('says so when their blows go round your guard, past Void Refinement too', () => {
    const me = playerDuelStats(cultivator(8));
    const soulRival = Object.values(RIVAL_BY_ID).find((r) => rivalStatsAt(8.5, r).damageType === 'soul')!;
    const them = rivalStatsAt(8.5, soulRival);
    // Thin against the soul even for a cultivator: a fiftieth of their armour against the body.
    const thin = { ...me, defense: { ...me.defense, soul: me.defense.physical * 0.02 } };
    expect(matchupNotes(thin, them).some((n) => n.includes('go round your guard'))).toBe(true);
    // In the usual armour of each kind nothing goes round: the fight is the one it was.
    const d = REALMS[8].stats.defense;
    const usual = { ...me, defense: { physical: usualArmour(8) * d, qi: usualArmour(8, 'qi') * d, soul: usualArmour(8, 'soul') * d } };
    expect(matchupNotes(usual, them).some((n) => n.includes('go round your guard'))).toBe(false);
  });
});

describe('Combat Power', () => {
  it('rises with armour at Void Refinement and above, where no armour moved it', () => {
    for (const realm of [6, 7, 8, 9, 12, 16]) {
      const me = playerDuelStats(cultivator(realm));
      const p = (k: number) => duelPower(armoured(me, k)).power;
      expect(p(2), REALMS[realm].name).toBeGreaterThan(p(1) * 1.05);
      expect(p(10), REALMS[realm].name).toBeGreaterThan(p(2) * 1.05);
      expect(p(0.5), REALMS[realm].name).toBeLessThan(p(1) * 0.97);
    }
  });

  it('reads as it did for a cultivator in their realm’s usual armour, and for every beast and rival', () => {
    for (let realm = 5; realm < REALMS.length; realm++) {
      const st = REALMS[realm].stats;
      const fighter = { realm, maxHp: st.hp, attack: st.attack, accuracy: st.accuracy, evasion: st.evasion, defense: usualArmour(realm) * st.defense, attackIntervalSec: 2.4, critChance: 5 };
      const before = powerOf(fighter).power;
      expect(Math.abs(powerOf({ ...fighter, ward: true }).power - before), REALMS[realm].name).toBeLessThanOrEqual(Math.max(1, before * 1e-9));
    }
    // A beast's number is the old formula's, to the digit.
    const m = Object.values(MONSTERS).find((x) => x.realm === 9)!;
    const offence = (m.attack * (1 + 0.05 * 0.5)) / Math.max(0.2, m.attackIntervalSec);
    const agility = Math.max(0.25, (m.accuracy / Math.max(1, REALMS[9].stats.accuracy) + m.evasion / Math.max(1, REALMS[9].stats.evasion)) / 2);
    expect(powerOf({ realm: m.realm, maxHp: m.hp, attack: m.attack, accuracy: m.accuracy, evasion: m.evasion, defense: m.defense, attackIntervalSec: m.attackIntervalSec, critChance: 5 }).power).toBe(
      Math.round(Math.sqrt(offence * (m.hp / (1 - oldTurned(m.defense, m.realm)))) * Math.sqrt(agility)),
    );
  });
});

describe('Soul Backlash', () => {
  it('is softened by your soul defence as a blow is, not by the old yardstick', () => {
    const realm = 6;
    const lord = Object.values(MONSTERS).find((m) => m.realm === realm && habitOf(m) === 'soulBacklash')!;
    expect(lord, 'a lord with the habit at Void Refinement').toBeTruthy();
    const g = cultivator(realm, REALMS[realm].stageNames.length - 1);
    const s = g.state;
    const soul = playerStats(s, g.mods()).defense.soul;
    const struck: number[] = [];
    g.blow = (b) => {
      if (b.kind === 'struck') struck.push(b.amount);
    };
    s.action = { type: 'combat', regionId: 'x', monsterId: lord.id } as never;
    s.combat = newCombatState(lord.id);
    s.player.qi = playerStats(s, g.mods()).maxQi;
    // One tick: the belt's arts go one after another, and every one after the first is cast too soon.
    tickCombat(g, 0.1);
    const asABlow = Math.max(1, Math.round(lord.attack * BACKLASH_SHARE * (1 - damageReduction(soul, realm, true))));
    const onTheOldYardstick = Math.max(1, Math.round(lord.attack * BACKLASH_SHARE * (1 - damageReduction(soul, realm))));
    expect(struck.length).toBeGreaterThan(0);
    for (const amount of struck) expect(amount).toBe(asABlow);
    expect(asABlow).toBeGreaterThan(onTheOldYardstick * 2);
  });
});

describe('The Other Door', () => {
  it('says what it does: each kill adds to your plain strikes', () => {
    const g = new Game(createInitialState(3, 0), 'test');
    g.state.created = true;
    expect(abilityText(g.state, DAO_ABILITY_BY_DAO.death!)).toContain('to your plain strikes');
  });
});
