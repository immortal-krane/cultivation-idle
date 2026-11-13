import { describe, expect, it } from 'vitest';
import { devourOnlyRank, FINDABLE_TREASURES, DEVOURS_PER_RANK } from '../data/treasures';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState, earnStones, LEDGER_HOURS, spendStones } from './state';
import { addItem } from './systems/inventory';
import { buyTreasureLead, leadPrice, lookingFor, setWanted, WANTED_PRICE_MULT } from './systems/treasureLeads';
import { grantTreasure, TEMPER_POINTS, temperBlocker, temperCost, temperTreasure } from './systems/treasures';

// Players' asks, 2026-11-03: where the spirit stones go (O_foR_LiL_olD), leads for the treasures you
// want (flawzz), and treasures refined with materials (El).

function game(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.state.created = true;
  return g;
}

describe('the stone ledger', () => {
  it('keeps what came in and went out, by where, for the last day', () => {
    const g = game();
    const s = g.state;
    earnStones(s, 500, 'Hunting');
    spendStones(s, 200, 'Markets');
    spendStones(s, -50, 'Markets');
    const h = s.ledger[s.ledger.length - 1];
    expect(h.earned.Hunting).toBe(500);
    expect(h.spent.Markets).toBe(150);
    // A day and more later, the old hour is gone.
    s.time.worldSec += (LEDGER_HOURS + 1) * 3600;
    earnStones(s, 1, 'Hunting');
    expect(s.ledger).toHaveLength(1);
  });

  it('is written by the game itself, not only by hand: a sale at the market', () => {
    const g = game();
    const s = g.state;
    s.bank.spirit_grass = 10;
    g.sell('spirit_grass', 10);
    expect(Object.keys(s.ledger.at(-1)?.earned ?? {})).toContain('Selling');
  });
});

describe('treasures you are looking for', () => {
  it('get every lead while any is open to you, at twice the price', () => {
    const g = game();
    const s = g.state;
    s.player.realm = 6;
    const plain = leadPrice(s);
    const target = FINDABLE_TREASURES.find((t) => t.realmReq <= 6)!;
    setWanted(s, target.id, true);
    expect(lookingFor(s)).toEqual([target.id]);
    expect(leadPrice(s)).toBe(plain * WANTED_PRICE_MULT);
    s.spiritStones = 1e15;
    expect(buyTreasureLead(g)).toBe(true);
    expect(s.treasures.leads[0].defId).toBe(target.id);
  });
});

describe('tempering a treasure', () => {
  it('takes cores and stones, once a day, for half a devouring of progress', () => {
    const g = game();
    const s = g.state;
    s.player.realm = 6;
    const def = FINDABLE_TREASURES.find((t) => t.rank > devourOnlyRank(t) + 1 && !t.artificial)!;
    const inst = grantTreasure(g, def.id, 0)!;
    inst.subdued = true;
    const cost = temperCost(s, inst);
    expect(temperBlocker(s, inst.uid)).toMatch(/Needs/);
    addItem(s, cost.core, cost.cores * 10);
    s.spiritStones = cost.stones * 10;
    expect(temperTreasure(g, inst.uid)).not.toBeNull();
    expect(inst.devourPoints).toBeCloseTo(TEMPER_POINTS);
    expect(temperBlocker(s, inst.uid)).toMatch(/today/);
    expect(Object.keys(s.ledger.at(-1)?.spent ?? {})).toContain('Treasures');
  });

  it('climbs the Ranking when the progress is there', () => {
    const g = game();
    const s = g.state;
    s.player.realm = 6;
    const def = FINDABLE_TREASURES.find((t) => t.rank > devourOnlyRank(t) + 1 && !t.artificial)!;
    const inst = grantTreasure(g, def.id, 0)!;
    inst.subdued = true;
    inst.devourPoints = DEVOURS_PER_RANK - TEMPER_POINTS;
    const cost = temperCost(s, inst);
    addItem(s, cost.core, cost.cores);
    s.spiritStones = cost.stones;
    expect(temperTreasure(g, inst.uid)?.climbed).toBe(true);
    expect(inst.defId).not.toBe(def.id);
  });
});

describe('a save from before', () => {
  it('gets an empty ledger, an empty wish list, and treasures never tempered', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    delete raw.ledger;
    delete raw.treasures.wanted;
    raw.treasures.owned = [{ uid: 1, defId: FINDABLE_TREASURES[0].id, subdued: true, devourPoints: 0, devoured: 0, foundAt: 0 }];
    raw.version = 90;
    const state = upgradeRaw(raw);
    expect(state.ledger).toEqual([]);
    expect(state.treasures.wanted).toEqual([]);
    expect(state.treasures.owned[0].temperedDay).toBe(-1);
  });
});
