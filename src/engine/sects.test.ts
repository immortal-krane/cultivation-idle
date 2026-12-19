import { describe, expect, it } from 'vitest';
import { LOT_POOL } from '../data/auction';
import { REGIONS } from '../data/combat';
import { ESSENCE_ITEM } from '../data/lifespan';
import { ITEMS } from '../data/items';
import { SECT_GEAR_BANDS, sectGearId, sectGearShelf, SECT_STYLES } from '../data/sectGear';
import { MISSION_SLOTS, SECT_INHERITANCE_CONTRIBUTION, SECT_INHERITANCE_RANK, SECT_RANKS, SECTS } from '../data/sects';
import { marketStock, SETTLEMENTS } from '../data/settlements';
import { SKILL_ACTIONS } from '../data/skills';
import { SUPREME_ARTS } from '../data/supremeArts';
import { FOUNDER_TREASURES } from '../data/treasures';
import { Game } from './game';
import { createInitialState } from './state';
import { playerStats } from './stats';
import { setModifierSources } from './systems/equipSets';
import { rebirthLedger } from './systems/legacy';
import { generateMission, promotionGains, promotionRequirements, stipendAmount, tickSect, treasuryEntries } from './systems/sect';
import { cultivationRate } from './systems/cultivation';
import { trialBlocker } from './systems/supreme';

// The Sects pass (2026-10-18), as the owner chose: ranks past Nascent Soul, each sect's own gear
// sold only in its treasury, and its founding inheritance won through a trial.

function member(sectId: string, rank: number, realm: number): Game {
  const g = new Game(createInitialState(61, 0), 'test');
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
  g.state.sect = { ...g.state.sect, id: sectId, rank, contribution: 0, totalContribution: 0 };
  return g;
}

describe('the ranks', () => {
  it('go on past Grand Elder into the immortal realms, each asking for more', () => {
    expect(SECT_RANKS.map((r) => r.name).slice(5)).toEqual(['Grand Elder', 'Supreme Elder', 'Sect Protector', 'Sect Ancestor']);
    for (let i = 1; i < SECT_RANKS.length; i++) {
      expect(SECT_RANKS[i].contribution).toBeGreaterThan(SECT_RANKS[i - 1].contribution);
      expect(SECT_RANKS[i].realm).toBeGreaterThanOrEqual(SECT_RANKS[i - 1].realm);
      expect(SECT_RANKS[i].mult).toBeGreaterThan(SECT_RANKS[i - 1].mult);
    }
  });

  it('a Grand Elder rises to Supreme Elder with the realm and the contribution, not before', () => {
    const g = member('azureCloud', 5, 6);
    g.state.sect.totalContribution = SECT_RANKS[6].contribution;
    expect(promotionRequirements(g.state)!.every((r) => r.met)).toBe(false);
    g.state.player.realm = SECT_RANKS[6].realm;
    expect(promotionRequirements(g.state)!.every((r) => r.met)).toBe(true);
    g.promoteInSect();
    expect(g.state.sect.rank).toBe(6);
  });

  it('the promotion box says what the next rank gives: the stipend it pays and the bonus it multiplies', () => {
    const g = member('azureCloud', 5, 6);
    const gains = promotionGains(g.state)!;
    const before = stipendAmount(g.state);
    expect(gains[0]).toContain(before.toLocaleString('en'));
    expect(gains[1]).toBe(`The sect's bonuses: ×${SECT_RANKS[5].mult} to ×${SECT_RANKS[6].mult}`);
    g.state.sect.rank = SECT_RANKS.length - 1;
    expect(promotionGains(g.state)).toBeNull();
  });

  it('the rebirth ledger names the sect that will remember you, and what it gives back', () => {
    const g = member('azureCloud', 1, 2);
    g.state.sect.totalContribution = 10000;
    const said = () => rebirthLedger(g.state).asleep.find((l) => l.includes('remembers you'));
    expect(said()).toBeUndefined(); // an Outer Disciple is not remembered
    g.state.sect.rank = 2;
    expect(said()).toBe('The Azure Cloud Sword Sect remembers you: join it again and it gives back 2,000 contribution');
  });
});

describe('sect gear', () => {
  it('every sect sells its own set in each band, by rank, and it is real gear for the band’s realm', () => {
    for (const sect of SECTS) {
      expect(SECT_STYLES[sect.id], sect.id).toBeDefined();
      const shelf = sectGearShelf(sect.id);
      expect(shelf).toHaveLength(SECT_GEAR_BANDS.length * 3);
      for (const e of shelf) {
        const item = ITEMS[e.itemId];
        expect(item?.equip, e.itemId).toBeDefined();
        expect(treasuryEntries(sect).some((x) => x.itemId === e.itemId)).toBe(true);
      }
      SECT_GEAR_BANDS.forEach((band, b) => expect(ITEMS[sectGearId(sect.id, b, 'robe')].equip!.realmReq).toBe(band.realm));
    }
  });

  it('is sold nowhere else: no market, no auction lot, no forge', () => {
    const ids = new Set(SECTS.flatMap((s) => sectGearShelf(s.id).map((e) => e.itemId)));
    for (const t of SETTLEMENTS) for (const e of marketStock(t)) expect(ids.has(e.itemId), `${t.name} sells ${e.itemId}`).toBe(false);
    for (const l of LOT_POOL) expect(ids.has(l.id)).toBe(false);
    for (const a of Object.values(SKILL_ACTIONS)) for (const o of a.outputs) expect(ids.has(o.itemId), `${a.id} makes ${o.itemId}`).toBe(false);
    // And never a forge's grade of it.
    for (const id of ids) expect(ITEMS[`${id}_flawless`]).toBeUndefined();
  });

  it('is worth no more at a counter than forged gear of its realm, so contribution never turns into a fortune', () => {
    SECT_GEAR_BANDS.forEach((band, b) => {
      const robe = ITEMS[sectGearId('azureCloud', b, 'robe')];
      // Every band stands at a forged tier's realm (data/highCrafting.ts), and costs no more than it.
      const forged = ITEMS[`hg_${band.realm}_robe`];
      expect(forged, `hg_${band.realm}_robe`).toBeDefined();
      expect(robe.sellPrice).toBeLessThanOrEqual(forged.sellPrice);
    });
  });

  it('the robe and the charm make a pair on any path, and the weapon completes the set', () => {
    const g = member('heavenlyThunder', 8, 15);
    g.state.equipment.robe = sectGearId('heavenlyThunder', 0, 'robe');
    g.state.equipment.treasure = sectGearId('heavenlyThunder', 0, 'treasure');
    const two = setModifierSources(g.state).find((x) => x.source.includes('Heavenly Thunder'));
    expect(two?.modifiers.some((m) => m.key === 'physiquePct')).toBe(true);
    g.state.equipment.weapon = sectGearId('heavenlyThunder', 0, 'weapon');
    const three = setModifierSources(g.state).filter((x) => x.source.includes('Heavenly Thunder'));
    expect(three.flatMap((x) => x.modifiers).some((m) => m.key === 'tribulationResistPct')).toBe(true);
  });
});

describe('the founding inheritance', () => {
  it('one per sect, with a founder’s treasure, unranked', () => {
    for (const sect of SECTS) {
      expect(SUPREME_ARTS.filter((a) => a.sect === sect.id), sect.id).toHaveLength(1);
      const relic = FOUNDER_TREASURES.find((t) => t.founderOf === sect.id);
      expect(relic?.rank, sect.id).toBe(0);
    }
  });

  it('only the sect’s own may seek it, and only once high enough in it', () => {
    const art = SUPREME_ARTS.find((a) => a.sect === 'bloodMoon')!;
    expect(trialBlocker(member('azureCloud', 8, 12), art.id)).toMatch(/Only the Blood Moon Palace/);
    expect(trialBlocker(member('bloodMoon', SECT_INHERITANCE_RANK - 1, 12), art.id)).toMatch(/supreme elders/);
    expect(trialBlocker(member('bloodMoon', SECT_INHERITANCE_RANK, 12), art.id)).toBeNull();
  });

  it('won, it gives the art and the founder’s treasure, and is paid for in contribution too', () => {
    const g = member('nineStar', SECT_INHERITANCE_RANK, 17);
    g.state.player.stage = 9;
    const art = SUPREME_ARTS.find((a) => a.sect === 'nineStar')!;
    g.state.spiritStones = 1e18;
    g.state.bank.beast_core_5 = 50;
    g.state.sect.contribution = SECT_INHERITANCE_CONTRIBUTION + 10;
    g.state.player.daoHeart = 100;
    let r = null;
    for (let i = 0; i < 6 && !g.state.supreme.owned[art.id]; i++) {
      g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
      const trial = g.state.supreme.trials[art.id];
      if (trial) trial.lastFailAt = 0;
      r = g.attemptSupremeTrial(art.id);
    }
    expect(r?.ok).toBe(true);
    expect(g.state.supreme.owned[art.id]).toBeDefined();
    expect(g.state.sect.contribution).toBe(10);
    const relic = FOUNDER_TREASURES.find((t) => t.founderOf === 'nineStar')!;
    expect(g.state.treasures.owned.find((t) => t.defId === relic.id)?.subdued).toBe(true);
  });
});

describe('the pavilion scrolls', () => {
  it('stand in every sect, the Upper Lands’ too (memx86, 2026-12-05: no Unending Tide Canon above)', () => {
    for (const sect of SECTS) {
      expect(sect.library.some((e) => e.itemId === 'scroll_unendingTideCanon'), sect.name).toBe(true);
    }
  });
});

describe('pills made of years of life', () => {
  it('are sold in no market (Blackshard, 2026-12-05)', () => {
    for (const town of SETTLEMENTS) {
      const ids = marketStock(town).map((e) => e.itemId);
      for (const id of ['heaven_defying_qi_pill', 'life_bound_body_pill', 'heart_devouring_pill', 'life_essence']) expect(ids, `${town.name}: ${id}`).not.toContain(id);
    }
  });
});

describe('queueing a mission from the board (Kit, 2026-12-05)', () => {
  it('asks for a gathering mission as Make: what is still short, not times', () => {
    const g = member(SECTS[0].id, 1, 2);
    g.state.activityQueue = [];
    const action = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering' && a.level === 1)!;
    const itemId = action.outputs[0].itemId;
    const stat = `made_${itemId}`;
    g.state.stats[stat] = 5;
    if (!g.state.tutorial.announced.includes('skill:herbGathering')) g.state.tutorial.announced.push('skill:herbGathering'); // a mission for a hidden profession cannot be queued
    g.state.sect.missions = [{ uid: 903, type: 'gather', target: itemId, qty: 30, stat, base: 0, contribution: 10, stones: 1 }];
    expect(g.missionJob(903)).toMatchObject({ kind: 'craft', make: 25 });
    expect(g.queueMission(903)).toBe(1);
    expect(g.state.activityQueue[0]).toMatchObject({ kind: 'craft', make: 25, produced: 0 });
  });

  it('queues the kills a hunt still owes, and nothing for a mission that cannot be queued', () => {
    const g = member(SECTS[0].id, 1, 2);
    g.state.activityQueue = [];
    const region = REGIONS.find((r) => r.monsters.length > 0)!;
    const monsterId = region.monsters[0];
    const stat = `kill_${monsterId}`;
    g.state.stats[stat] = 4;
    g.state.sect.missions = [
      { uid: 901, type: 'hunt', target: monsterId, qty: 12, stat, base: 1, contribution: 10, stones: 1 },
      { uid: 902, type: 'cultivate', target: '', qty: 100, stat: 'qiCultivated', base: g.state.stats.qiCultivated ?? 0, contribution: 10, stones: 1 },
    ];
    expect(g.queueMission(902)).toBe(0);
    expect(g.queueMission(901)).toBe(1);
    const job = g.state.activityQueue[0];
    expect(job).toMatchObject({ kind: 'fight', monsterId, qty: 9 });
  });
});

describe('the mission board (Kit, 2026-12-06)', () => {
  it('fills five places, and a cultivation mission asks about an hour of your meditation', () => {
    const g = member(SECTS[0].id, 1, 9);
    g.state.sect.missions = [];
    g.state.sect.nextPostAt = 0;
    tickSect(g);
    expect(g.state.sect.missions).toHaveLength(MISSION_SLOTS);
    expect(MISSION_SLOTS).toBe(5);
    const hour = cultivationRate(g.state, g.mods()).total * 3600;
    for (let i = 0; i < 400; i++) {
      const m = generateMission(g);
      if (m.type === 'cultivate') expect(m.qty).toBeLessThanOrEqual(Math.round(hour) + 1);
    }
  });
});

describe('delivery missions (players, 2026-12-10 and 14)', () => {
  it('never ask for a pill brewed from your own life, or a recipe you have not found', () => {
    const g = member(Object.keys(SECTS)[0], 1, 12);
    for (const skill of Object.values(g.state.skills)) skill.xp = 1e12;
    const asked = new Set<string>();
    for (let i = 0; i < 3_000; i++) {
      const m = generateMission(g);
      if (m.type === 'deliver') asked.add(m.target);
    }
    const barred = Object.values(SKILL_ACTIONS).filter((a) => a.hidden || a.inputs.some((i) => i.itemId === ESSENCE_ITEM)).map((a) => a.outputs[0].itemId);
    expect(asked.size).toBeGreaterThan(20);
    expect(barred.filter((id) => asked.has(id))).toEqual([]);
  });
});
