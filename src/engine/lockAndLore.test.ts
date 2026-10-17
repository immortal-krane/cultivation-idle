import { describe, expect, it } from 'vitest';
import { LORE_TIERS } from '../data/beastLore';
import { MONSTERS } from '../data/combat';
import { fmtBar } from '../ui/format';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { consignBlocker } from './systems/auction';
import { beastLore, monsterCombatant } from './systems/combat';
import { isJunk, isLocked, junkForSale } from './systems/settlement';

// Players' asks (2026-10-17): a lock for the ring (Aprix), beast lore from fighting (Aprix), bars
// that fit their numbers (El), and a Chronicle not filled with arts fading.

function game(realm = 3): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  return g;
}

describe('a lock in the ring', () => {
  it('holds every grade, and keeps a thing from junk, the pedlar, the market and the auction', () => {
    const g = game();
    const s = g.state;
    s.bank.iron_sword = 3;
    s.bank.iron_sword_fine = 1;
    g.toggleJunk('iron_sword');
    expect(isJunk(s, 'iron_sword')).toBe(true);
    g.toggleLock('iron_sword_fine');
    expect(isLocked(s, 'iron_sword')).toBe(true);
    expect(isLocked(s, 'iron_sword_fine')).toBe(true);
    expect(isJunk(s, 'iron_sword')).toBe(false);
    expect(junkForSale(s).some((j) => j.itemId.startsWith('iron_sword'))).toBe(false);
    g.toggleJunk('iron_sword');
    expect(s.junk).not.toContain('iron_sword');
    expect(consignBlocker(s, 'iron_sword', 1)).toMatch(/locked/);
    g.toggleLock('iron_sword');
    expect(isLocked(s, 'iron_sword')).toBe(false);
  });

  it('keeps a known scroll from being sold as junk', () => {
    const g = game();
    const s = g.state;
    s.bank.manual_azure_wood = 1;
    expect(isJunk(s, 'manual_azure_wood')).toBe(true);
    g.toggleLock('manual_azure_wood');
    expect(isJunk(s, 'manual_azure_wood')).toBe(false);
  });

  it('starts empty on a save from before', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 49;
    delete raw.locked;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.locked).toEqual([]);
  });
});

describe('beast lore', () => {
  it('climbs with kills of the kind, from the count the game already keeps', () => {
    const g = game();
    const id = Object.keys(MONSTERS)[0];
    expect(beastLore(g.state, id).tier).toBeNull();
    g.state.stats[`kill_${id}`] = 60;
    const lore = beastLore(g.state, id);
    expect(lore.tier?.name).toBe('Studied');
    expect(lore.next?.name).toBe('Known');
    g.state.stats[`kill_${id}`] = 1e6;
    expect(beastLore(g.state, id).tier).toEqual(LORE_TIERS[LORE_TIERS.length - 1]);
  });

  it('lowers that beast’s guard and evasion in a fight', () => {
    const m = Object.values(MONSTERS).find((x) => x.defense > 10)!;
    const plain = monsterCombatant(m, { venom: 0, suppressPct: 0, suppressSec: 0, shredPct: 0, shredSec: 0, dots: [] });
    const known = monsterCombatant(m, { venom: 0, suppressPct: 0, suppressSec: 0, shredPct: 0, shredSec: 0, dots: [], loreGuardPct: 20, loreEvasionPct: 10 });
    expect(known.defense.physical).toBeCloseTo(plain.defense.physical * 0.8);
    expect(known.evasion).toBeCloseTo(plain.evasion * 0.9);
  });
});

describe('the bars and the Chronicle', () => {
  it('a bar’s number keeps every digit below a million and shortens above', () => {
    expect(fmtBar(987_654)).toBe('987,654');
    expect(fmtBar(187_846_472)).toBe('187.8M');
  });

  it('an art’s buff ending in a fight is not told in the Chronicle; a pill’s still is', () => {
    const g = game();
    const s = g.state;
    s.buffs.push({ id: 'daoDomain', name: 'Sword Domain', kind: 'technique', modifiers: [], remainingSec: 0.5 });
    s.buffs.push({ id: 'pillbuff', name: 'Warm Elixir', kind: 'pill', modifiers: [], remainingSec: 0.5 });
    g.simulate(2, 1);
    const lines = s.log.map((l) => l.text);
    expect(lines.some((t) => t.includes('Sword Domain has faded'))).toBe(false);
    expect(lines.some((t) => t.includes('Warm Elixir has faded'))).toBe(true);
  });
});
