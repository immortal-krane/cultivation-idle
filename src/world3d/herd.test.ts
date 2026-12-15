import { describe, expect, it } from 'vitest';
import { AGGRO_RADIUS, FOE_REACH, FOE_WINDUP_SEC, GROUND_HERD, GROUND_RADIUS, HERD_RETURN_SEC, HUNTING_GROUND_BY_ID, KING_RETURN_SEC } from '../data/hunt';
import { REGION_MAP } from '../data/map';
import { inside, inTrunk, trunkGrid } from './controller';
import { growsWild, plantsOf, rocksOf, treesOf, trunksOf } from './forest';
import { calm, foeInReach, foeSize, newHerd, tickHerd, wound, type Herd } from './herd';
import { HuntField } from './hunting';
import { siteFor } from './site';
import { maskOf, strokesOf } from './streets';
import { heightAt, WALK_RADIUS } from './terrain';

/** The monsters of a ground, moving (herd.ts), run without a screen. */

const AT = { x: 50, z: -40 };
const REGIONS = REGION_MAP.map((r) => r.id);
const near = () => newHerd(HUNTING_GROUND_BY_ID.lowerTerraces, AT, 1);
const far = () => newHerd(HUNTING_GROUND_BY_ID.moonshadowRidge, AT, 2);
const run = (h: Herd, sec: number, me: { x: number; z: number } | null, dt = 1 / 30) => {
  const events = [];
  for (let t = 0; t < sec; t += dt) events.push(...tickHerd(h, dt, me));
  return events;
};

describe('a herd', () => {
  it('holds a full herd, and a far ground its king too, all inside the ground', () => {
    const h = far();
    expect(h.foes.filter((f) => !f.king)).toHaveLength(GROUND_HERD);
    expect(h.foes.filter((f) => f.king).map((f) => f.monsterId)).toEqual(['moonshadowWolfKing']);
    expect(near().foes.some((f) => f.king)).toBe(false);
    for (const f of h.foes) expect(h.ground.monsters.includes(f.monsterId) || f.king).toBe(true);
  });

  it('is the same herd from the same seed', () => {
    const a = near();
    const b = near();
    run(a, 20, null);
    run(b, 20, null);
    expect(a.foes).toEqual(b.foes);
  });

  it('roams its ground and stays in it while nobody comes near', () => {
    const h = near();
    const start = h.foes.map((f) => ({ x: f.x, z: f.z }));
    run(h, 60, null);
    for (const f of h.foes) expect(Math.hypot(f.x - AT.x, f.z - AT.z)).toBeLessThan(GROUND_RADIUS);
    expect(h.foes.some((f, i) => Math.hypot(f.x - start[i].x, f.z - start[i].z) > 1), 'nothing moved').toBe(true);
  });
});

describe('a hunter comes for you', () => {
  it('comes when you are near, winds up in reach, and swings', () => {
    const h = near();
    const wolf = h.foes.find((f) => f.monsterId === 'greyWolf') ?? h.foes.find((f) => f.monsterId !== 'spiritRabbit')!;
    const me = { x: wolf.x + AGGRO_RADIUS - 1, z: wolf.z };
    let swung = false;
    for (let t = 0; t < 10 && !swung; t += 1 / 30) {
      const ev = tickHerd(h, 1 / 30, me);
      swung = ev.some((e) => e.uid === wolf.uid && e.lands);
    }
    expect(swung).toBe(true);
    expect(Math.hypot(wolf.x - me.x, wolf.z - me.z)).toBeLessThanOrEqual(FOE_REACH);
  });

  it('misses if you step out of reach while it winds up: that is dodging', () => {
    const h = near();
    const wolf = h.foes.find((f) => f.monsterId !== 'spiritRabbit')!;
    const me = { x: wolf.x + 1.5, z: wolf.z };
    // Stand still until it begins its wind-up...
    for (let t = 0; t < 5 && wolf.mode !== 'windup'; t += 1 / 30) tickHerd(h, 1 / 30, me);
    expect(wolf.mode).toBe('windup');
    // ...then step back, out of reach, before it lands.
    const away = { x: wolf.x + 6, z: wolf.z };
    const ev = run(h, FOE_WINDUP_SEC + 0.05, away).filter((e) => e.uid === wolf.uid);
    expect(ev).toHaveLength(1);
    expect(ev[0].lands).toBe(false);
  });

  it('gives up if you lead it too far, goes home, and heals', () => {
    const h = near();
    const wolf = h.foes.find((f) => f.monsterId !== 'spiritRabbit')!;
    wound(wolf, 1);
    expect(wolf.mode).toBe('chase');
    // You run: far past its ground.
    run(h, 30, { x: AT.x + 200, z: AT.z });
    expect(wolf.hp).toBe(wolf.maxHp);
    expect(wolf.provoked).toBe(false);
    expect(Math.hypot(wolf.x - AT.x, wolf.z - AT.z)).toBeLessThan(GROUND_RADIUS);
  });
});

describe('a skittish creature', () => {
  it('runs from you, until you hit it', () => {
    const h = near();
    const rabbit = h.foes.find((f) => f.monsterId === 'spiritRabbit')!;
    expect(rabbit, 'no rabbit in this herd to test with').toBeDefined();
    const me = { x: rabbit.x + 3, z: rabbit.z };
    run(h, 0.5, me);
    const d0 = Math.hypot(rabbit.x - me.x, rabbit.z - me.z);
    expect(rabbit.mode).toBe('flee');
    run(h, 0.5, me);
    expect(Math.hypot(rabbit.x - me.x, rabbit.z - me.z)).toBeGreaterThan(d0);
    wound(rabbit, 1);
    run(h, 0.1, me);
    expect(['chase', 'windup']).toContain(rabbit.mode);
  });
});

describe('the land it walks on', () => {
  it('never walks onto ground it is told is blocked', () => {
    // A wall of lava down the middle of the ground.
    const h = newHerd(HUNTING_GROUND_BY_ID.lowerTerraces, AT, 1, (x) => Math.abs(x - AT.x) < 2);
    const side = h.foes.map((f) => Math.sign(f.x - AT.x));
    run(h, 60, null);
    run(h, 10, { x: AT.x - 8, z: AT.z });
    h.foes.forEach((f, i) => {
      expect(Math.abs(f.x - AT.x)).toBeGreaterThanOrEqual(2);
      expect(Math.sign(f.x - AT.x), 'crossed the lava').toBe(side[i]);
    });
  });
});

describe('walls and trees', () => {
  it('in every land it keeps its whole body out of them, and still reaches you round them', () => {
    let chased = 0;
    let met = 0;
    for (const id of REGIONS) {
      const site = siteFor(id);
      const strokes = strokesOf(site);
      const clear = growsWild(site, strokes.length ? maskOf(strokes) : null);
      const trees = treesOf(site, clear, 1.6);
      const trunks = trunkGrid(trunksOf(site, trees, rocksOf(site, clear, 1.6), plantsOf(site, clear, 1.6, trees)));
      const blocked = (x: number, z: number, r = 0.6) => Math.hypot(x, z) > WALK_RADIUS - 2 || (!!site.land.lava && heightAt(site.land, x, z) < site.land.waterLevel + 0.1) || inside(x, z, site.solids, r) || inTrunk(x, z, trunks);
      for (const g of site.grounds) {
        const roaming = newHerd(HUNTING_GROUND_BY_ID[g.id], g, 7, blocked);
        run(roaming, 30, null, 0.1);
        for (let t = 0; t < 30; t += 0.1) {
          tickHerd(roaming, 0.1, null);
          for (const f of roaming.foes) expect(blocked(f.x, f.z, foeSize(f.monsterId, f.king).radius), `${g.id}: ${f.monsterId}`).toBe(false);
        }
        for (let k = 0; k < 6; k++) {
          const me = { x: g.x + Math.sin(k * 1.047) * 9, z: g.z + Math.cos(k * 1.047) * 9 };
          if (blocked(me.x, me.z, 0.4)) continue;
          const h = newHerd(HUNTING_GROUND_BY_ID[g.id], g, 5 + k, blocked);
          const f = h.foes[0];
          wound(f, 1);
          chased++;
          for (let t = 0; t < 10; t += 1 / 30) if (tickHerd(h, 1 / 30, me).some((e) => e.uid === f.uid)) { met++; break; }
        }
      }
    }
    expect(chased).toBeGreaterThan(100);
    // (A king too broad for the gap you stand behind may be kept from you.)
    expect(met / chased).toBeGreaterThan(0.97);
  }, 60_000);
});

describe('killing, and what comes back', () => {
  it('lies dead, then something else wanders in; a king is gone longer, and comes back to its lair', () => {
    const h = far();
    const one = h.foes.find((f) => !f.king)!;
    const king = h.foes.find((f) => f.king)!;
    wound(one, one.hp);
    wound(king, king.hp);
    expect(one.mode).toBe('dead');
    expect(foeInReach(h, { x: one.x, z: one.z }, 0.1)).toBeNull();
    run(h, HERD_RETURN_SEC + 0.5, null, 0.25);
    expect(one.mode).not.toBe('dead');
    expect(one.hp).toBe(one.maxHp);
    expect(king.mode).toBe('dead');
    run(h, KING_RETURN_SEC, null, 0.5);
    expect(king.mode).not.toBe('dead');
    expect(king.monsterId).toBe('moonshadowWolfKing');
    expect(Math.hypot(king.x - AT.x, king.z - AT.z)).toBeLessThan(6);
  });

  it('calms: when you are driven off, everything goes home', () => {
    const h = near();
    for (const f of h.foes) wound(f, 1);
    calm(h);
    for (const f of h.foes) expect(f.mode).toBe('home');
    run(h, 20, null);
    for (const f of h.foes) {
      expect(f.hp).toBe(f.maxHp);
      expect(Math.hypot(f.x - AT.x, f.z - AT.z)).toBeLessThan(GROUND_RADIUS);
    }
  });

  it('finds the nearest live foe in reach, and nothing out of it', () => {
    const h = near();
    const f = h.foes[0];
    expect(foeInReach(h, { x: f.x + 1, z: f.z }, 2)).toBe(f);
    expect(foeInReach([h], { x: AT.x + 500, z: AT.z }, 2)).toBeNull();
  });
});

describe('a region’s herds together', () => {
  it('never give two foes the same number, so a blow lands on the foe it was aimed at', () => {
    for (const id of REGIONS) {
      const field = new HuntField(siteFor(id));
      const uids = field.herds.flatMap((h) => h.foes.map((f) => f.uid));
      expect(new Set(uids).size, id).toBe(uids.length);
      for (const f of field.herds.flatMap((h) => h.foes)) expect(field.foe(f.uid)).toBe(f);
    }
  }, 20_000);
});
