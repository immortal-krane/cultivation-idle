import { describe, expect, it } from 'vitest';
import { PATHS, REGIONS, regionFloor } from '../data/combat';
import { ITEMS } from '../data/items';
import { FOLLOW_UP_LINKS, FOLLOW_UPS, LATE_OPPORTUNITIES } from '../data/lateOpportunities';
import { OPPORTUNITIES, OPPORTUNITY_BY_ID, OPPORTUNITY_INBOX_MAX } from '../data/opportunities';
import { LAST_OPEN_REALM, REALMS } from '../data/realms';
import { FINDABLE_TREASURES, IMMORTAL_RANKED, TREASURE_BY_ID, treasureSlots } from '../data/treasures';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { arriveFollowUps, discoverOpportunity, resolveOpportunity } from './systems/opportunities';
import { gainTreasureLead, LEAD_KILLS, leadPrice, MAX_LEADS, progressLeads } from './systems/treasureLeads';
import { canDevour, grantTreasure, rollTreasureFor, soulSubdueCap, subdueOdds, treasureModifiers } from './systems/treasures';

// The Opportunities and Treasures pass: encounters for every realm, encounters that come back, a
// record of what was met, the Immortal Ranking, treasures that grow, and leads to hunt.

function game(realm = 3): Game {
  const g = new Game(createInitialState(81, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.player.ageYears = 20;
  return g;
}

describe('encounters for every realm', () => {
  it('give each realm from Nascent Soul to Dao Ancestor its own', () => {
    for (let r = 4; r <= LAST_OPEN_REALM; r++) {
      expect(LATE_OPPORTUNITIES.some((o) => o.minRealm === r), REALMS[r].name).toBe(true);
    }
    expect(LATE_OPPORTUNITIES.length).toBeGreaterThanOrEqual(20);
  });

  it('give only real items, and treasure leads only where a treasure could be', () => {
    for (const o of OPPORTUNITIES) {
      for (const c of o.choices) {
        for (const out of [c.success, c.failure]) {
          for (const it of [...(out?.items ?? []), ...(out?.lootTable ?? [])]) expect(ITEMS[it.itemId], `${o.id}/${c.id}: ${it.itemId}`).toBeTruthy();
          if (out?.followUp) expect(OPPORTUNITY_BY_ID[out.followUp.id]?.followUpOnly, `${o.id}/${c.id}`).toBe(true);
        }
      }
    }
  });

  it('lean to the band you are in, without losing the early ones', () => {
    const g = game(12);
    let late = 0;
    let early = 0;
    for (let i = 0; i < 300; i++) {
      g.state.opportunities.inbox = [];
      discoverOpportunity(g, 'explore', 0);
      const def = OPPORTUNITY_BY_ID[g.state.opportunities.inbox[0]?.id];
      // The people in your life keep their full weight; it is the generic early ones that step back.
      if (!def || def.rival || def.companion) continue;
      if (def.minRealm >= 8) late++;
      else early++;
    }
    expect(late).toBeGreaterThan(early);
    expect(early).toBeGreaterThan(0);
  });

  it('every martial path has an encounter of its own, met only on that path (Fĕ̈r)', () => {
    // The sword's grave was there first, for everyone; every other path has one written for it.
    for (const path of Object.keys(PATHS).filter((p) => p !== 'jian')) {
      const own = OPPORTUNITIES.filter((o) => o.path === path);
      expect(own, path).toHaveLength(1);
      for (const c of own[0].choices) for (const it of c.success.items ?? []) expect(ITEMS[it.itemId], `${own[0].id} gives ${it.itemId}`).toBeTruthy();
    }
    // Drawn for a spear cultivator, never for anybody else.
    const g = game(6);
    const seen = new Set<string>();
    for (let i = 0; i < 2000; i++) {
      g.state.opportunities.inbox = [];
      for (const source of ['explore', 'meditate', 'combat'] as const) discoverOpportunity(g, source, 0);
      for (const inst of g.state.opportunities.inbox) seen.add(inst.id);
    }
    const pathOnes = [...seen].map((id) => OPPORTUNITY_BY_ID[id]).filter((o) => o.path);
    expect(pathOnes.every((o) => o.path === g.state.player.activePath)).toBe(true);
    g.state.player.activePath = 'qiang';
    for (let i = 0; i < 3000 && !g.state.opportunities.inbox.some((x) => x.id === 'spearAtThePass'); i++) {
      g.state.opportunities.inbox = [];
      discoverOpportunity(g, 'explore', 0);
    }
    expect(g.state.opportunities.inbox.map((x) => x.id)).toContain('spearAtThePass');
  });

  it('insight into a Dao not yet open goes to your best open one, and says so (Mostnongenericname)', () => {
    // Great Ascension: Heavenly Tribulation, a cosmological Dao, does not open until Earth Immortal.
    const g = game(8);
    g.state.daos.tribulation.percent = 0;
    g.state.player.daoHeart = 100;
    g.state.opportunities.inbox.push({ uid: 900, id: 'failedAscender', foundAt: 0, realm: 8 });
    const r = resolveOpportunity(g, 900, 'listen')!;
    expect(g.state.daos.tribulation.percent).toBe(0);
    expect(r.gained.join(' ')).not.toMatch(/Heavenly Tribulation/);
    expect(r.gained.join(' ')).toMatch(/insight \(Dao of/);
  });

  it('never draws a follow-up at random', () => {
    const g = game(17);
    for (let i = 0; i < 300; i++) {
      g.state.opportunities.inbox = [];
      for (const source of ['explore', 'meditate', 'combat'] as const) discoverOpportunity(g, source, 0);
      for (const inst of g.state.opportunities.inbox) expect(OPPORTUNITY_BY_ID[inst.id].followUpOnly).toBeFalsy();
    }
  });
});

describe('encounters that come back', () => {
  it('return when their time comes, at the first encounter’s realm, and are recorded', () => {
    const g = game(2);
    const s = g.state;
    s.bank.minor_healing_pill = 5;
    s.opportunities.inbox.push({ uid: 99, id: 'dyingSenior', foundAt: 0, realm: 1 });
    expect(resolveOpportunity(g, 99, 'heal')).toBeTruthy();
    expect(s.opportunities.record.dyingSenior.chose.heal).toBe(1);
    expect(s.opportunities.pending).toHaveLength(1);
    arriveFollowUps(g, 0);
    expect(s.opportunities.inbox).toHaveLength(0);
    s.time.worldSec += 24 * 3600 + 1;
    arriveFollowUps(g, 0);
    expect(s.opportunities.inbox.map((o) => o.id)).toEqual(['seniorReturns']);
    expect(s.opportunities.inbox[0].realm).toBe(1);
    expect(s.opportunities.record.seniorReturns.met).toBe(1);
  });

  it('wait for room in a full inbox', () => {
    const g = game(2);
    const s = g.state;
    s.opportunities.inbox = Array.from({ length: OPPORTUNITY_INBOX_MAX }, (_, i) => ({ uid: i + 1, id: 'spiritSpring', foundAt: 0, realm: 2 }));
    s.opportunities.pending.push({ id: 'villageShrine', dueSec: 0, realm: 1 });
    arriveFollowUps(g, 0);
    expect(s.opportunities.pending).toHaveLength(1);
  });

  it('are each linked from a real choice', () => {
    for (const link of FOLLOW_UP_LINKS) {
      expect(OPPORTUNITY_BY_ID[link.opportunity]?.choices.some((c) => c.id === link.choice), `${link.opportunity}/${link.choice}`).toBe(true);
    }
    const reached = new Set(OPPORTUNITIES.flatMap((o) => o.choices.flatMap((c) => [c.success.followUp?.id, c.failure?.followUp?.id])));
    for (const f of FOLLOW_UPS) expect(reached.has(f.id), f.id).toBe(true);
  });

  it('take no more stones than you have', () => {
    const g = game(2);
    const s = g.state;
    s.spiritStones = 5;
    s.opportunities.inbox.push({ uid: 7, id: 'courtsDispleasure', foundAt: 0, realm: 10 });
    s.player.daoHeart = 0;
    resolveOpportunity(g, 7, 'stand');
    expect(s.spiritStones).toBe(0);
  });
});

describe('the Immortal Ranking', () => {
  it('holds sixteen, climbing with the realm, and every bonus a share', () => {
    expect(IMMORTAL_RANKED.map((t) => t.rank)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    for (let i = 1; i < IMMORTAL_RANKED.length; i++) expect(IMMORTAL_RANKED[i].realmReq).toBeLessThanOrEqual(IMMORTAL_RANKED[i - 1].realmReq);
    const flat = ['hpRegenFlat', 'qiShieldFlat', 'physiqueFlat', 'soulDefenseFlat', 'evasionFlat', 'accuracyFlat', 'attackFlat', 'maxHpFlat'];
    for (const t of IMMORTAL_RANKED) for (const m of t.modifiers) expect(flat, `${t.id} ${m.key}`).not.toContain(m.key);
  });

  it('is what an immortal mostly finds', () => {
    const g = game(12);
    let immortal = 0;
    for (let i = 0; i < 200; i++) if (TREASURE_BY_ID[rollTreasureFor(g.state, Math.random)!]?.tier === 'immortal') immortal++;
    expect(immortal).toBeGreaterThan(100);
  });

  it('will not eat across Rankings, and climbs on its own', () => {
    const g = game(17);
    const imm = grantTreasure(g, 'samadhi_true_fire', 0)!;
    const mortal = grantTreasure(g, 'fallen_heart_flame', 0)!;
    imm.subdued = mortal.subdued = true;
    expect(canDevour(g.state, imm.uid, mortal.uid)).toMatch(/first Ranking/);
    expect(canDevour(g.state, mortal.uid, imm.uid)).toMatch(/too much/);
    for (let i = 0; i < 3; i++) {
      const food = grantTreasure(g, 'primal_chaos_wind', 0)!;
      food.subdued = true;
      g.devourTreasure(imm.uid, food.uid);
    }
    expect(TREASURE_BY_ID[imm.defId].rank).toBeLessThan(9);
    expect(TREASURE_BY_ID[imm.defId].tier).toBe('immortal');
  });

  it('keeps its top two for devouring', () => {
    expect(FINDABLE_TREASURES.filter((t) => t.tier === 'immortal').every((t) => t.rank > 2)).toBe(true);
  });
});

describe('treasures that keep their worth', () => {
  it('grow their flat bonuses with your realm, and leave the shares alone', () => {
    const g = game(4);
    const t = grantTreasure(g, 'yellow_springs_earth_heart', 0)!;
    const at4 = treasureModifiers(t, g.state);
    g.state.player.realm = 12;
    const at12 = treasureModifiers(t, g.state);
    const shield = (m: typeof at4) => m.find((x) => x.key === 'qiShieldFlat')!.value;
    const hp = (m: typeof at4) => m.find((x) => x.key === 'maxHpPct')!.value;
    expect(shield(at12)).toBeGreaterThan(shield(at4) * 100);
    expect(hp(at12)).toBe(hp(at4));
  });

  it('are not subdued at a glance however vast the soul', () => {
    const g = game(9);
    const t = grantTreasure(g, 'purple_heaven_thunder', 0)!;
    const before = subdueOdds(g.state, g, t).chance;
    g.state.buffs.push({ id: 'vastSoul', name: 'A Vast Soul', kind: 'pill', modifiers: [{ key: 'soulDefenseFlat', value: 1e12 }], remainingSec: 999 });
    g.invalidate();
    expect(soulSubdueCap(9)).toBeLessThan(500);
    const after = subdueOdds(g.state, g, t).chance;
    // An immortal's soul is already past what counts; more of it changes nothing.
    expect(after).toBe(before);
    expect(after).toBeLessThan(0.6);
  });

  it('get a seventh slot at Earth Immortal and an eighth at Golden Immortal', () => {
    expect(treasureSlots(8)).toBe(6);
    expect(treasureSlots(9)).toBe(7);
    expect(treasureSlots(12)).toBe(8);
  });
});

describe('treasure leads', () => {
  it('point to a treasure in a region you can hunt, and pay off after enough kills there', () => {
    const g = game(6);
    const s = g.state;
    s.spiritStones = leadPrice(s);
    expect(g.buyTreasureLead()).toBe(true);
    expect(s.spiritStones).toBe(0);
    const lead = s.treasures.leads[0];
    expect(regionFloor(REGIONS.find((r) => r.id === lead.regionId)!)).toBeLessThanOrEqual(6);
    const before = s.treasures.owned.length;
    for (let i = 0; i < LEAD_KILLS - 1; i++) progressLeads(g, lead.regionId);
    progressLeads(g, 'somewhereElse');
    expect(s.treasures.owned.length).toBe(before);
    progressLeads(g, lead.regionId);
    expect(s.treasures.leads).toHaveLength(0);
    expect(s.treasures.owned.map((t) => t.defId)).toContain(lead.defId);
  });

  it('are at most three at once, and can be given up', () => {
    const g = game(6);
    for (let i = 0; i < MAX_LEADS + 2; i++) gainTreasureLead(g);
    expect(g.state.treasures.leads).toHaveLength(MAX_LEADS);
    g.dropTreasureLead(0);
    expect(g.state.treasures.leads).toHaveLength(MAX_LEADS - 1);
  });
});

describe('a save from before', () => {
  it('has an empty record, nothing coming back, and no leads', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 47;
    delete raw.opportunities.record;
    delete raw.opportunities.pending;
    delete raw.treasures.leads;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.opportunities).toMatchObject({ record: {}, pending: [] });
    expect(up.treasures.leads).toEqual([]);
  });
});
