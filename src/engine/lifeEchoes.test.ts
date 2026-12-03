import { describe, expect, it } from 'vitest';
import { TECHNIQUES } from '../data/combat';
import { ITEMS } from '../data/items';
import { ART_MIN_USES, ART_REMEMBERED } from '../data/lifeEchoes';
import { TAKE_DISCIPLE_REALM } from '../data/lineage';
import { REGION_MAP } from '../data/map';
import { OPPORTUNITY_BY_ID } from '../data/opportunities';
import { Game } from './game';
import { createInitialState, type GameState, type PersonalDiscipleState } from './state';
import { endLife, rebirthState } from './systems/legacy';
import { echoesOfLife, echoWaiting, heirloomItem, heirloomOffer } from './systems/lifeEchoes';
import { tickLineage } from './systems/lineage';
import { discoverOpportunity, resolveOpportunity } from './systems/opportunities';
import { courtesyHere, nothingDares, regardIn, standing } from './systems/recognition';
import { stallsHere } from './systems/settlement';

// A life worth remembering (roadmap stage 46, release 2): what a past life leaves in the world, and
// the world treating you as your realm deserves.

const weapon = Object.values(ITEMS).find((i) => i.equip?.slot === 'weapon' && i.equip.realmReq === 1 && i.equip.weaponType === 'jian' && !i.baseId)!;
const art = Object.keys(TECHNIQUES)[0];

function made(seed = 7): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({
    name: 'Old Feng',
    root: { grade: 'human', elements: [{ element: 'metal', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  return g;
}

function disciple(name: string, closeness: number): PersonalDiscipleState {
  return { uid: closeness, name, gender: 'female', grade: 'earth', realm: 2, progress: 0, taughtCount: 0, takenAt: 0, background: 'x', closeness, read: 0, choice: null, timeDate: null };
}

/** A life that leaves a named weapon, two close disciples and a well-worn art, ended and reborn. */
function rebornWithEchoes(): Game {
  const g = made();
  g.state.player.realm = 4;
  g.state.weaponDeeds[weapon.id] = { kills: 3000, bosses: 10, storms: 1, felled: null, name: 'Kingsbane', namedAge: 30 };
  g.state.weaponDeeds['no_such'] = { kills: 10, bosses: 0, storms: 0, felled: null, name: null, namedAge: -1 };
  g.state.lineage.disciples = [disciple('Lan Yue', 90), disciple('Bai Shi', 60), disciple('Mo Xu', 50), disciple('Ku Ren', 10)];
  g.state.techniqueMastery = { [art]: ART_MIN_USES * 4 };
  endLife(g, 'oldAge');
  const next = new Game(rebirthState(g.state)!, 'test');
  next.state.player.realm = 5;
  return next;
}

describe('what a life leaves in the world', () => {
  it('leaves its named weapons, its closest disciples and its best art', () => {
    const next = rebornWithEchoes();
    const echoes = next.state.legacy.echoes;
    expect(echoes.filter((e) => e.kind === 'heirloom').map((e) => e.weapon!.deeds.name)).toEqual(['Kingsbane']);
    expect(echoes.filter((e) => e.kind === 'line').map((e) => e.disciple!.name)).toEqual(['Lan Yue', 'Bai Shi']);
    expect(echoes.filter((e) => e.kind === 'art').map((e) => e.art!.techniqueId)).toEqual([art]);
    expect(echoes.every((e) => e.life === 1 && e.lifeName === 'Old Feng' && !e.met)).toBe(true);
  });

  it('a life with nothing worth it leaves nothing', () => {
    const g = made();
    g.state.techniqueMastery = { [art]: ART_MIN_USES - 1 };
    expect(echoesOfLife(g.state, { life: 1, name: 'x' })).toEqual([]);
  });

  it('meets them only in a later life, and fills in who they were', () => {
    const first = made();
    for (let i = 0; i < 400; i++) {
      first.state.opportunities.inbox = [];
      discoverOpportunity(first, 'explore');
    }
    expect(Object.keys(first.state.opportunities.record).some((id) => OPPORTUNITY_BY_ID[id].echo)).toBe(false);

    const next = rebornWithEchoes();
    let found = null;
    for (let i = 0; i < 4000 && !found; i++) {
      next.state.opportunities.inbox = [];
      discoverOpportunity(next, 'explore');
      found = next.state.opportunities.inbox.find((o) => OPPORTUNITY_BY_ID[o.id].echo === 'heirloom') ?? null;
    }
    expect(found).not.toBeNull();
    expect(found!.fill).toMatchObject({ weapon: 'Kingsbane', pastName: 'Old Feng', pastLife: 'your first life' });
  });
});

describe('meeting them', () => {
  function meet(g: Game, kind: 'heirloom' | 'line' | 'art', choice: string) {
    const e = echoWaiting(g.state, kind)!;
    const def = Object.values(OPPORTUNITY_BY_ID).find((o) => o.echo === kind)!;
    g.state.opportunities.inbox = [{ uid: 999, id: def.id, foundAt: 0, realm: g.state.player.realm, echo: e.uid, fill: {} }];
    return resolveOpportunity(g, 999, choice)!;
  }

  it('the old weapon comes back made over for a realm below yours, its name and deeds kept, once', () => {
    const g = rebornWithEchoes();
    const itemId = heirloomItem(g.state, weapon.id);
    expect(ITEMS[itemId].equip!.weaponType).toBe('jian');
    expect(ITEMS[itemId].equip!.realmReq).toBeLessThanOrEqual(g.state.player.realm - 1);
    expect(ITEMS[itemId].equip!.realmReq).toBeGreaterThanOrEqual(weapon.equip!.realmReq);
    meet(g, 'heirloom', 'take');
    expect(g.state.bank[itemId]).toBe(1);
    expect(g.state.weaponDeeds[itemId]).toMatchObject({ name: 'Kingsbane', kills: 3000, bosses: 10, storms: 1 });
    expect(echoWaiting(g.state, 'heirloom')).toBeNull();
  });

  it('a weapon never comes back better than one realm below you', () => {
    const g = made();
    g.state.player.realm = 1;
    expect(heirloomItem(g.state, weapon.id)).toBe(weapon.id);
  });

  it('leaving it is a choice too, and it is still met', () => {
    const g = rebornWithEchoes();
    const heart = g.state.player.daoHeart;
    meet(g, 'heirloom', 'leave');
    expect(g.state.player.daoHeart).toBeGreaterThan(heart);
    expect(echoWaiting(g.state, 'heirloom')).toBeNull();
  });

  it('a weapon let rest from the list is gone for good, with any encounter waiting on it (Legion)', () => {
    const g = rebornWithEchoes();
    const e = echoWaiting(g.state, 'heirloom')!;
    // Its stats are known before it is taken: the piece it comes back as, and its deeds.
    expect(heirloomOffer(g.state, e)).toEqual({ itemId: heirloomItem(g.state, weapon.id), deeds: expect.objectContaining({ name: 'Kingsbane', kills: 3000 }) });
    const def = Object.values(OPPORTUNITY_BY_ID).find((o) => o.echo === 'heirloom')!;
    g.state.opportunities.inbox = [{ uid: 999, id: def.id, foundAt: 0, realm: g.state.player.realm, echo: e.uid, fill: {} }];
    const heart = g.state.player.daoHeart;
    expect(g.letEchoRest(e.uid)).toBe(true);
    expect(g.state.legacy.echoes.some((x) => x.uid === e.uid)).toBe(false);
    expect(g.state.opportunities.inbox).toHaveLength(0);
    expect(echoWaiting(g.state, 'heirloom')).toBeNull();
    // Nothing is given for it, and it cannot be let rest twice; the family and the art still wait.
    expect(g.state.player.daoHeart).toBe(heart);
    expect(g.letEchoRest(e.uid)).toBe(false);
    expect(echoWaiting(g.state, 'line')).not.toBeNull();
  });

  it('a disciple’s descendant waits at your door, of their family and root, through the candidates changing', () => {
    const g = rebornWithEchoes();
    g.state.player.realm = Math.max(5, TAKE_DISCIPLE_REALM);
    meet(g, 'line', 'teach');
    const kin = g.state.lineage.candidates.find((c) => c.descendantOf === 'Lan Yue')!;
    expect(kin.name.startsWith('Lan ')).toBe(true);
    expect(kin.name).not.toBe('Lan Lan');
    expect(kin.name).not.toBe('Lan Yue');
    expect(kin.grade).toBe('earth');
    g.state.lineage.candidateDay = -100;
    tickLineage(g);
    expect(g.state.lineage.candidates.some((c) => c.uid === kin.uid)).toBe(true);
    // The other family is still waiting.
    expect(echoWaiting(g.state, 'line')!.disciple!.name).toBe('Bai Shi');
  });

  it('the art is remembered in the hands: a share of its old mastery', () => {
    const g = rebornWithEchoes();
    meet(g, 'art', 'watch');
    expect(g.state.techniqueMastery[art]).toBe(Math.round(ART_MIN_USES * 4 * ART_REMEMBERED));
  });
});

describe('the world treats you as your realm deserves', () => {
  const low = REGION_MAP.find((r) => r.realmReq === 0)!;

  function at(realm: number): GameState {
    const g = made();
    g.state.player.realm = realm;
    g.state.map.regionId = low.id;
    return g.state;
  }

  it('calls you what your realm is', () => {
    expect(standing(at(0)).address).toBe('young friend');
    expect(standing(at(4)).address).toBe('elder');
    expect(standing(at(20)).address).toBe('ancestor');
  });

  it('a land well below you respects you, then reveres you', () => {
    expect(regardIn(at(2), low.id)).toBeNull();
    expect(regardIn(at(3), low.id)!.word).toBe('Respected');
    expect(regardIn(at(6), low.id)!.word).toBe('Revered');
    expect(nothingDares(at(2), low.id)).toBe(false);
    expect(nothingDares(at(3), low.id)).toBe(true);
  });

  it('its market keeps a courtesy price on goods, never on gear', () => {
    const plain = at(0);
    const known = at(6);
    expect(courtesyHere(known)).toBeCloseTo(0.15);
    const before = new Map(stallsHere(plain).map((e) => [e.itemId, e.price]));
    if (!before.size) return; // No market where the test stands.
    for (const e of stallsHere(known)) {
      // A market keeps the core a tier below each buyer's realm (data/beastCores.ts), so not every shelf is shared.
      const was = before.get(e.itemId);
      if (was === undefined) continue;
      if (ITEMS[e.itemId].equip) expect(e.price).toBe(was);
      else expect(e.price).toBe(Math.max(1, Math.round(was * 0.85)));
    }
  });
});
