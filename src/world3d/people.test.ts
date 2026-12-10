import { describe, expect, it } from 'vitest';
import { COMPANIONS } from '../data/companions';
import { REGION_MAP } from '../data/map';
import { RIVALS } from '../data/rivals';
import { inside } from './controller';
import { drillsAt, ONE_OFF, peopleFor, presentAt, stanceFor, talkFirst, TOWNSFOLK_MODELS, WANDERER_HOME } from './people';
import { siteFor } from './site';
import { CAST_LINES, DISCIPLE_LINES, TOWN_LINES } from './talk';
import { heightAt, slopeAt } from './terrain';

/** Who is in each region (people.ts), checked as people somebody has to walk up to. */

const REGIONS = REGION_MAP.map((r) => r.id);
const everyone = REGIONS.flatMap((id) => peopleFor(siteFor(id)).npcs.map((n) => ({ ...n, region: id })));

describe('the cast', () => {
  it('is placed in full, each of them exactly once', () => {
    const placed = everyone.filter((n) => n.castId).map((n) => n.castId!);
    expect(placed.sort()).toEqual(COMPANIONS.map((c) => c.id).sort());
  });

  it('puts each rival in the region their sect holds, inside its walls', () => {
    for (const r of RIVALS) {
      const n = everyone.find((x) => x.castId === r.id)!;
      const site = siteFor(n.region);
      expect(site.sect?.id, `${r.name} is not in ${r.sect}'s region`).toBe(r.sect);
      expect(Math.abs(n.x - site.sect!.x) < 23 && Math.abs(n.z - site.sect!.z) < 23, `${r.name} is outside the compound`).toBe(true);
    }
  });

  it('puts each wanderer in their home region', () => {
    const wanderers = COMPANIONS.filter((c) => c.kind === 'wanderer');
    expect(Object.keys(WANDERER_HOME).sort()).toEqual(wanderers.map((w) => w.id).sort());
    for (const w of wanderers) expect(everyone.find((n) => n.castId === w.id)!.region).toBe(WANDERER_HOME[w.id]);
  });

  it('never waits for you where you arrive: a wanderer is found by going and looking', () => {
    for (const [id, region] of Object.entries(WANDERER_HOME)) {
      const site = siteFor(region);
      const n = everyone.find((x) => x.castId === id)!;
      expect(Math.hypot(n.x - site.spawn.x, n.z - site.spawn.z), `${n.name} stands at the arrival point`).toBeGreaterThan(20);
    }
  });

  it('gives every one of them something to say', () => {
    for (const c of COMPANIONS) expect(CAST_LINES[c.id]?.length ?? 0, `${c.name} has no lines`).toBeGreaterThan(0);
  });
});

describe.each(REGIONS)('%s', (id) => {
  const site = siteFor(id);
  const { npcs } = peopleFor(site);

  it('is the same crowd every visit', () => {
    expect(peopleFor(site).npcs).toBe(npcs);
  });

  it('stands everybody somewhere they can be reached: dry, level, and out of the walls', () => {
    for (const n of npcs) {
      const ground = Math.max(heightAt(site.land, n.x, n.z), ...site.decks.map((d) => d.h));
      expect(inside(n.x, n.z, site.solids, 0.35), `${n.name} is inside a wall`).toBe(false);
      expect(ground, `${n.name} is in the water`).toBeGreaterThan(site.land.waterLevel);
      if (!site.decks.length) expect(slopeAt(site.land, n.x, n.z), `${n.name} is on a slope`).toBeLessThan(0.5);
    }
  });

  it('walks nobody through a wall', () => {
    for (const n of npcs.filter((x) => x.route)) {
      const [a, b] = n.route!;
      for (let t = 0; t <= 1; t += 0.05) expect(inside(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, site.solids, 0.35), `${n.name}'s route runs into a wall`).toBe(false);
    }
  });

  it('keeps every venue', () => {
    for (const v of site.town?.venues ?? []) expect(npcs.filter((n) => n.venue === v), `nobody keeps the ${v}`).toHaveLength(1);
    // And keeps its door clear: nobody standing in it.
    for (const d of site.doors) for (const n of npcs.filter((x) => !x.route)) expect(Math.hypot(n.x - d.x, n.z - d.z), `${n.name} stands in the door to ${d.name}`).toBeGreaterThan(d.r * 0.6);
  });

  it('stands nobody on something waiting to be found', () => {
    for (const n of npcs) {
      for (const f of site.spots) expect(Math.hypot(n.x - f.x, n.z - f.z), `${n.name} stands on a gathering spot`).toBeGreaterThan(2);
      // A cache somebody stands beside is not hidden: the hilltop wanderers once stood on two.
      for (const f of site.secrets) expect(Math.hypot(n.x - f.x, n.z - f.z), `${n.name} stands by ${f.id}`).toBeGreaterThan(8);
      for (const w of site.waystones) expect(Math.hypot(n.x - w.x, n.z - w.z), `${n.name} blocks a waystone`).toBeGreaterThan(w.r);
      // Nor where the monsters roam.
      for (const g of site.grounds) expect(Math.hypot(n.x - g.x, n.z - g.z), `${n.name} stands in ${g.name}`).toBeGreaterThan(g.r + 2);
    }
  });

  it('never stands two people in one place', () => {
    const still = npcs.filter((n) => !n.route);
    for (let i = 0; i < still.length; i++) for (let j = i + 1; j < still.length; j++) expect(Math.hypot(still[i].x - still[j].x, still[i].z - still[j].z), `${still[i].name} / ${still[j].name}`).toBeGreaterThan(1);
  });

  it('gives everybody something to say, and the town something to talk about', () => {
    for (const n of npcs) expect(n.lines.length, `${n.name} has nothing to say`).toBeGreaterThan(0);
    if (site.town) expect(TOWN_LINES[id]?.length ?? 0).toBeGreaterThan(2);
    if (site.sect) expect(DISCIPLE_LINES[site.sect.id]?.length ?? 0).toBeGreaterThan(1);
  });
});

describe('walking among people', () => {
  it('goes round somebody standing in the way, never through them', async () => {
    const { Walker, PERSON_RADIUS } = await import('./walker');
    const w = new Walker(siteFor('fallenBattlefield'));
    // Somebody standing 3 m straight ahead (the camera looks north, along -z).
    const ahead = { x: w.mover.x, z: w.mover.z - 3 };
    w.setCrowd([ahead]);
    w.hold({ forward: 1, right: 0, sprint: false, jump: false });
    let closest = Infinity;
    for (let i = 0; i < 120; i++) {
      w.tick(1 / 60);
      closest = Math.min(closest, Math.hypot(w.mover.x - ahead.x, w.mover.z - ahead.z));
    }
    expect(closest).toBeGreaterThan(PERSON_RADIUS + 0.4 - 1e-6);
  });
});

describe('the townsfolk models', () => {
  it('give everybody but the cast a model to be drawn from once it is made', () => {
    for (const n of everyone.filter((x) => x.kind !== 'cast')) expect(n.model, `${n.region} ${n.id}`).toBeDefined();
    for (const n of everyone.filter((x) => x.kind === 'cast')) expect(n.model, n.id).toBeUndefined();
  });

  it('dress each as who they are: a model of their own sex, the keeper of their own venue', () => {
    const female = new Set(['townswoman', 'oldWoman', 'stallholder', 'teaMaster', 'discipleFemale', 'child', 'washerwoman']);
    for (const n of everyone.filter((x) => x.model)) expect(female.has(n.model!) ? 'female' : 'male', `${n.region} ${n.id}`).toBe(n.look.gender);
    const keepers = everyone.filter((n) => n.kind === 'keeper');
    expect(new Set(keepers.map((n) => `${n.venue}:${n.model}`))).toEqual(new Set(['market:stallholder', 'auction:auctioneer', 'restaurant:host', 'teahouse:teaMaster'].filter((k) => keepers.some((n) => k.startsWith(`${n.venue}:`)))));
  });

  it('puts every model somewhere in the world, so none is made for nobody', () => {
    const used = new Set(everyone.map((n) => n.model).filter(Boolean));
    for (const m of TOWNSFOLK_MODELS) expect(used.has(m), m).toBe(true);
  });
});

describe('a town keeps the day', () => {
  const out = (region: string, hour: number) => everyone.filter((n) => n.region === region && presentAt(n, hour));
  const towns = REGIONS.filter((id) => everyone.some((n) => n.region === id && n.kind === 'townsfolk'));

  it('is busiest at noon and quietest in the small hours, but never empty', () => {
    for (const id of towns) {
      const folk = (h: number) => out(id, h).filter((n) => n.kind === 'townsfolk').length;
      expect(folk(12), id).toBeGreaterThan(folk(20));
      expect(folk(17), id).toBeGreaterThan(folk(2));
      expect(folk(20), id).toBeGreaterThanOrEqual(folk(2));
      expect(folk(12), id).toBe(everyone.filter((n) => n.region === id && n.kind === 'townsfolk').length);
      // A city keeps someone on its streets all night.
      if (everyone.some((n) => n.region === id && n.kind === 'guard')) expect(folk(2), id).toBeGreaterThan(0);
    }
  });

  it('never sends home anyone you came to see: the cast, the keepers and the gate guards are always there', () => {
    for (const n of everyone.filter((x) => x.kind === 'cast' || x.kind === 'keeper' || x.kind === 'guard')) {
      for (const h of [0, 3, 6, 12, 18, 22]) expect(presentAt(n, h), `${n.region} ${n.id} at ${h}`).toBe(true);
    }
  });

  it('keeps one disciple in every sect on watch at night, standing rather than drilling', () => {
    for (const id of REGIONS) {
      const disciples = everyone.filter((n) => n.region === id && n.kind === 'disciple');
      if (!disciples.length) continue;
      const night = disciples.filter((n) => presentAt(n, 2));
      expect(night.length, id).toBe(1);
      expect(drillsAt(night[0], 2)).toBe(false);
      expect(disciples.filter((n) => presentAt(n, 10) && drillsAt(n, 10)).length, id).toBe(disciples.length);
    }
  });

  it('reads hours that run past midnight the right way round', () => {
    expect(presentAt({ hours: [22, 4] }, 23)).toBe(true);
    expect(presentAt({ hours: [22, 4] }, 3)).toBe(true);
    expect(presentAt({ hours: [22, 4] }, 12)).toBe(false);
    expect(presentAt({ hours: [8, 18] }, 18)).toBe(false);
    expect(presentAt({}, 3)).toBe(true);
  });
});

describe('what people do standing still', () => {
  const keeper = { id: 'keeper:market', kind: 'keeper' as const, venue: 'market' as const };
  it('turns to talking with you as you come up, whoever they are, a guard or a disciple too', () => {
    expect(stanceFor(keeper, 3, true, false)).toEqual({ clip: 'Talk', key: 'attending' });
    expect(stanceFor({ id: 'cast:x', kind: 'cast' }, 3, true, false)?.clip).toBe('Talk');
    expect(stanceFor({ id: 'guard:n', kind: 'guard' }, 3, true, false)?.clip).toBe('Talk');
    expect(stanceFor({ id: 'd1', kind: 'disciple' }, 3, true, false)?.clip).toBe('Talk');
    // Left alone, a guard keeps his post and a disciple drills.
    expect(stanceFor({ id: 'guard:n', kind: 'guard' }, 3, false, false)).toBeNull();
    expect(stanceFor({ id: 'd1', kind: 'disciple' }, 3, false, false)).toBeNull();
  });
  it('walks as before when walking', () => {
    expect(stanceFor({ id: 't1', kind: 'townsfolk', route: [{ x: 0, z: 0 }] }, 3, false, true)).toBeNull();
  });
  it('has the old, the monk and the scholar stroll, and everyone else walk', () => {
    for (const model of ['oldMan', 'oldWoman', 'monk', 'scholar']) expect(stanceFor({ id: 't1', kind: 'townsfolk', model, route: [{ x: 0, z: 0 }] }, 3, false, true)?.clip, model).toBe('Stroll');
    expect(stanceFor({ id: 't1', kind: 'townsfolk', model: 'porter', route: [{ x: 0, z: 0 }] }, 3, false, true)).toBeNull();
  });
  it('sets each trade to its own work when standing: kneeling, crouching, lifting, playing', () => {
    const seen = (model: string) => {
      const out = new Set<string>();
      for (let s = 0; s < 60; s += 0.5) out.add(stanceFor({ id: 'folk', kind: 'townsfolk', model }, s, false, false)!.clip);
      return out;
    };
    expect(seen('washerwoman')).toEqual(new Set(['Kneel', 'Wait']));
    expect(seen('farmer')).toEqual(new Set(['Crouch', 'Lift', 'Wait']));
    expect(seen('fisherman')).toEqual(new Set(['Crouch', 'Wait']));
    expect(seen('porter')).toEqual(new Set(['Lift', 'Push', 'Wait']));
    expect(seen('child')).toEqual(new Set(['Dance', 'Wait']));
    // Coming up to them, they stop and talk.
    expect(stanceFor({ id: 'folk', kind: 'townsfolk', model: 'washerwoman' }, 1, true, false)?.clip).toBe('Talk');
  });
  it('has a keeper wait, and reach for the goods now and then, from the start each time', () => {
    const seen = new Map<string, number>();
    for (let s = 0; s < 140; s += 0.25) {
      const k = stanceFor(keeper, s, false, false)!;
      seen.set(k.key, (seen.get(k.key) ?? 0) + 0.25);
    }
    const reaches = [...seen.keys()].filter((k) => k.startsWith('use'));
    expect(reaches.length).toBeGreaterThanOrEqual(9);
    // Each reach lasts as long as the motion does.
    for (const r of reaches.slice(1, -1)) expect(seen.get(r)).toBeCloseTo(ONE_OFF.Use, 0);
    expect(seen.get('wait')).toBeGreaterThan(100);
  });
  it('keeps the auctioneer calling, and about half the market crowd chatting, each to their own time', () => {
    expect(stanceFor({ id: 'keeper:auction', kind: 'keeper', venue: 'auction' }, 50, false, false)?.clip).toBe('Talk');
    const crowd = Array.from({ length: 40 }, (_, i) => ({ id: `town:${i}`, kind: 'townsfolk' as const }));
    const chatting = crowd.filter((n) => [...Array(40)].some((_, s) => stanceFor(n, s, false, false)?.clip === 'Talk'));
    expect(chatting.length).toBeGreaterThan(10);
    expect(chatting.length).toBeLessThan(30);
    const now = chatting.map((n) => stanceFor(n, 0, false, false)?.clip);
    expect(new Set(now).size).toBe(2);
  });
});

describe('at a door', () => {
  it('goes in rather than chatting to someone only passing, but still talks to whoever is waiting there', () => {
    const walker = everyone.find((n) => n.kind === 'townsfolk' && n.route)!;
    const stander = everyone.find((n) => n.kind === 'townsfolk' && !n.route)!;
    const keeper = everyone.find((n) => n.kind === 'keeper')!;
    expect(talkFirst(walker, true)).toBe(false);
    expect(talkFirst(walker, false)).toBe(true);
    expect(talkFirst(stander, true)).toBe(true);
    expect(talkFirst(keeper, true)).toBe(true);
    expect(talkFirst(null, true)).toBe(false);
  });
});
