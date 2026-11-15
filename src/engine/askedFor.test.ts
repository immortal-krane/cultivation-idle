import { describe, expect, it } from 'vitest';
import { DAOS, type DaoId } from '../data/daos';
import { Game } from './game';
import { TREATISE_ITEM } from '../data/dungeons';
import { SKILL_ACTIONS } from '../data/skills';
import { upgradeRaw } from './save';
import { tickTreatise } from './systems/puppets';
import { createInitialState } from './state';
import { dropOdds, RARE_DROP } from './systems/combat';
import { effectiveLuck, luckChanceMult } from './systems/luck';
import { immortalSources, LAW_LEVELS, lawModifiers, LAW_REALM } from './systems/immortal';

// Roadmap stage 40, "The things you asked for" (the Discord, November 2026).

describe('see what a Law gives before fusing it (Aaru)', () => {
  it('the preview is exactly what the fused Law then gives', () => {
    const ids = Object.keys(DAOS).filter((id) => DAOS[id as DaoId].perLevel.length > 0) as DaoId[];
    const pair: [DaoId, DaoId] = [ids[0], ids[1]];
    const g = new Game(createInitialState(3, 0), 'test');
    g.state.player.realm = LAW_REALM;
    g.state.immortal.laws = [pair];
    const law = immortalSources(g.state).find((x) => x.source.startsWith('Law of'))!;
    expect(law.modifiers).toEqual(lawModifiers(pair));
    const total = (key: string) => pair.flatMap((id) => DAOS[id].perLevel).filter((m) => m.key === key).reduce((s, m) => s + m.value * LAW_LEVELS, 0);
    for (const m of lawModifiers(pair)) expect(m.value).toBeCloseTo(total(m.key), 2);
  });
});

describe('drop chances with the working shown (Haru)', () => {
  it('multiplies the table by fortune on a rare drop and by loot chance, capped at certain', () => {
    const g = new Game(createInitialState(3, 0), 'test');
    const mods = { ...g.mods(), lootChancePct: 35 };
    const fortune = luckChanceMult(effectiveLuck(g.state, mods));
    const rare = dropOdds(g.state, mods, 0.05);
    expect(rare.fortune).toBeCloseTo(fortune, 9);
    expect(rare.loot).toBeCloseTo(1.35, 9);
    expect(rare.chance).toBeCloseTo(0.05 * fortune * 1.35, 9);
    // A common drop is not touched by fortune.
    const common = dropOdds(g.state, mods, RARE_DROP + 0.2);
    expect(common.fortune).toBe(1);
    expect(dropOdds(g.state, mods, 0.9).chance).toBe(1);
  });
});

describe('a Treatise kept open by itself (flawzz)', () => {
  const made = () => {
    const g = new Game(createInitialState(5, 0), 'test');
    g.createCharacter({ name: 'T', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    g.save = () => {};
    g.state.bank[TREATISE_ITEM] = 3;
    return g;
  };
  const open = (g: Game) => g.state.buffs.some((b) => b.id === 'craftTreatise');

  it('reads one only when turned on and a profession is being worked', () => {
    const g = made();
    const action = Object.values(SKILL_ACTIONS).find((a) => a.level <= 1 && a.inputs.length === 0)!;
    tickTreatise(g);
    expect(open(g)).toBe(false);
    g.state.puppets.readTreatise = true;
    tickTreatise(g); // meditating: nothing worked, nothing spent
    expect(g.state.bank[TREATISE_ITEM]).toBe(3);
    g.state.action = { type: 'skill', actionId: action.id, progressSec: 0 };
    tickTreatise(g);
    expect(open(g)).toBe(true);
    expect(g.state.bank[TREATISE_ITEM]).toBe(2);
    // While one is open, no other is read.
    tickTreatise(g);
    expect(g.state.bank[TREATISE_ITEM]).toBe(2);
    // Run out, and the next is read.
    g.state.buffs = g.state.buffs.filter((b) => b.id !== 'craftTreatise');
    tickTreatise(g);
    expect(g.state.bank[TREATISE_ITEM]).toBe(1);
  });

  it('an older save starts with it off', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    raw.version = 110;
    delete raw.puppets.readTreatise;
    expect(upgradeRaw(raw).puppets.readTreatise).toBe(false);
  });
});
