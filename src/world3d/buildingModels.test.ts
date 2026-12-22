import { describe, expect, it } from 'vitest';
import { buildingModelName, coloursFor, eavesOf, fitBuilding, glowingPaint, isGilt, keepsGilt, keptColours, NO_PART, paintedIn, paintParts, paintZones, PAINTED_IN, plinthOf, recolour, SIGN_AT, signOn, skyLightOf, ZONE } from './buildingModels';
import { REGION_MAP } from '../data/map';
import { piece, SECT_STYLE, siteFor, TOWN_STYLE, type Style } from './site';

/** Buildings made as 3D models (buildingModels.ts): which, where, and in whose colours. */

const all = () => true;

describe('which model draws a piece', () => {
  it('is the one made for its kind, if it has been made', () => {
    const house = piece('house', 0, 0, 0, 7, 7, TOWN_STYLE.azureFoothills);
    expect(buildingModelName(house, all)).toBe('house');
    expect(buildingModelName(house, () => false)).toBeNull();
    expect(buildingModelName(piece('sword', 0, 0, 0, 2, 2, SECT_STYLE.azureCloud), all)).toBe('swordMonument');
    expect(buildingModelName(piece('wall', 0, 0, 0, 9, 1, TOWN_STYLE.azureFoothills), all)).toBeNull();
  });

  it('is a hut in a town of thatch, and a hut on stilts over the marsh', () => {
    const marsh = TOWN_STYLE.blackwindMarsh;
    expect(buildingModelName(piece('house', 0, 0, 0, 7, 7, marsh), all)).toBe('hut');
    expect(buildingModelName(piece('teahouse', 0, 0, 0, 7, 7, marsh), all)).toBe('hut');
    expect(buildingModelName(piece('hut', 0, 0, 0, 6, 5, marsh, { stilts: true }), all)).toBe('stiltHut');
  });

  it('is the one a piece names for itself once that has shipped, and its kind\'s own until then', () => {
    const apothecary = piece('house', 0, 0, 0, 7, 7, TOWN_STYLE.azureFoothills, { model: 'apothecary' });
    expect(buildingModelName(apothecary, all)).toBe('apothecary');
    expect(buildingModelName(apothecary, (n) => n === 'house')).toBe('house');
    expect(buildingModelName(apothecary, () => false)).toBeNull();
    // A well has no other look to fall back on.
    expect(buildingModelName(piece('well', 0, 0, 0, 3.6, 3.6, TOWN_STYLE.azureFoothills), all)).toBe('wellPavilion');
  });

  it('waits, for a piece with a signboard, until the model says where the board hangs', () => {
    // Whichever kinds have had their boards measured so far, the rule holds for every one.
    for (const kind of ['restaurant', 'teahouse', 'auction', 'hut'] as const) {
      const labelled = piece(kind, 0, 0, 0, 7, 7, TOWN_STYLE.azureFoothills, { label: 'A name' });
      expect(buildingModelName(labelled, all) === null, kind).toBe(SIGN_AT[kind] === undefined);
    }
    expect(buildingModelName(piece('hall', 0, 0, 0, 18, 11, SECT_STYLE.azureCloud, { label: 'Azure Cloud Sect' }), all)).toBe('hall');
    // A sect's gate also carries its emblem, and waits for the model to say where that goes.
    const sectGate = piece('gate', 0, 0, 0, 6.4, 0.8, SECT_STYLE.azureCloud, { label: 'Azure Cloud Sect', sect: 'azureCloud' });
    expect(buildingModelName(piece('gate', 0, 0, 0, 5.6, 0.7, TOWN_STYLE.azureFoothills), all)).toBe('gate');
    expect(buildingModelName(sectGate, all) === null || SIGN_AT.gate?.emblemUp !== undefined).toBe(true);
  });
});

describe('standing a model on a piece', () => {
  const box = { min: [-0.5, -0.3, -0.42], max: [0.5, 0.31, 0.42] } as { min: [number, number, number]; max: [number, number, number] };

  it('spans the piece across, eaves included, and keeps its shape where the footprint allows', () => {
    const { scale } = fitBuilding(box, { w: 7, d: 7 });
    expect(scale[0]).toBeCloseTo(9);
    expect(scale[2]).toBeCloseTo(9);
    expect(scale[1]).toBeCloseTo(9);
  });

  it('is pressed in front to back on a shallow footprint, never stretched on a thin one', () => {
    // A deep hall on a shallow footprint: its steps stop short of the door.
    const hall = fitBuilding(box, { w: 18, d: 11 });
    expect(0.84 * hall.scale[2]).toBeCloseTo(13);
    expect(hall.scale[1]).toBeCloseTo((hall.scale[0] + hall.scale[2]) / 2);
    // A gate is drawn on a footprint 0.7 m deep, and keeps its own proportions.
    const gate = fitBuilding({ min: [-0.5, -0.45, -0.1], max: [0.5, 0.45, 0.1] }, { w: 5.6, d: 0.7 });
    expect(gate.scale[2]).toBeCloseTo(gate.scale[0]);
    expect(gate.scale[1]).toBeCloseTo(gate.scale[0]);
  });

  it('puts its base on the ground and its middle on the piece', () => {
    const { scale, offset } = fitBuilding(box, { w: 7, d: 7 });
    expect(box.min[1] * scale[1] + offset[1]).toBeCloseTo(0);
    expect(((box.min[0] + box.max[0]) / 2) * scale[0] + offset[0]).toBeCloseTo(0);
    expect(((box.min[2] + box.max[2]) / 2) * scale[2] + offset[2]).toBeCloseTo(0);
  });

  it('hangs a signboard on the model’s board, just in front of it', () => {
    const sign = signOn(box, { w: 18, d: 11 }, { up: 0.6, forward: 0.2 });
    const { scale } = fitBuilding(box, { w: 18, d: 11 });
    expect(sign.local[1]).toBeCloseTo(0.6 * 0.61 * scale[1]);
    expect(sign.local[2]).toBeGreaterThan(0.2 * 0.84 * scale[2]);
    expect(sign.w).toBeCloseTo(3.6);
  });

  it('makes a board the size its model asks for: a waystone’s is tall', () => {
    const sign = signOn(box, { w: 1.4, d: 0.8 }, SIGN_AT.waystone!);
    expect(sign.h).toBeGreaterThan(sign.w);
  });
});

describe('painting a model in a place’s colours', () => {
  const px = (...hex: string[]) =>
    new Uint8ClampedArray(hex.flatMap((h) => {
      const n = parseInt(h.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
    }));

  it('changes nothing in the colours it was painted in', () => {
    const p = px(PAINTED_IN.roof, PAINTED_IN.wall, '#123456');
    const before = p.slice();
    expect(recolour(p, PAINTED_IN, TOWN_STYLE.azureFoothills)).toBe(false);
    expect(p).toEqual(before);
  });

  it('turns each part into the new colour for that part', () => {
    const to: Style = SECT_STYLE.heavenlyThunder;
    const p = px(PAINTED_IN.roof, PAINTED_IN.wall, PAINTED_IN.pillar, PAINTED_IN.base);
    recolour(p, PAINTED_IN, to);
    const close = (i: number, hex: string) => {
      const n = parseInt(hex.slice(1), 16);
      [(n >> 16) & 255, (n >> 8) & 255, n & 255].forEach((c, k) => expect(Math.abs(p[i * 4 + k] - c)).toBeLessThanOrEqual(12));
    };
    close(0, to.roof);
    close(1, to.wall);
    close(2, to.pillar);
    close(3, to.base);
  });

  it('keeps the shading: a darker tile stays darker than a lighter one', () => {
    const p = px('#2a323a', '#4a5560');
    recolour(p, PAINTED_IN, TOWN_STYLE.frostpeak);
    const light = (i: number) => p[i * 4] + p[i * 4 + 1] + p[i * 4 + 2];
    expect(light(0)).toBeLessThan(light(1));
    expect(p[3]).toBe(255);
  });

  it('reads the part from the softened paint, so a dark line in the stone stays stone', () => {
    const mortar = '#3e3c38';
    const p = px(mortar);
    recolour(p, PAINTED_IN, SECT_STYLE.hundredPills, px(PAINTED_IN.base));
    // Painted as the base (grey-brown), not as the roof (green), and still dark.
    expect(p[1]).toBeLessThan(p[0] + 8);
    expect(p[0] + p[1] + p[2]).toBeLessThan(3 * 0x8d);
  });

  it('never takes the plinth for roof, nor the walls above for stone', () => {
    // Stone in shadow, a colour the roof's key is nearer than the base's.
    const shadow = '#3c4148';
    const low = px(shadow);
    recolour(low, PAINTED_IN, SECT_STYLE.hundredPills, low, Uint8Array.of(ZONE.low));
    const high = px(shadow);
    recolour(high, PAINTED_IN, SECT_STYLE.hundredPills, high, Uint8Array.of(ZONE.high));
    // Low down it is stone (no green); up high, the same colour is roof (green).
    expect(low[1]).toBeLessThanOrEqual(low[0] + 4);
    expect(high[1]).toBeGreaterThan(high[0] + 10);
  });
  it('repaints a model painted in its own colours from those, straw and all', () => {
    const hut = paintedIn('hut');
    expect(hut).not.toEqual(PAINTED_IN);
    expect(keepsGilt('hut')).toBe(false);
    // Golden straw is the hut's roof, and takes the marsh's roof colour, gilt-looking or not.
    const p = px(hut.roof);
    recolour(p, hut, TOWN_STYLE.blackwindMarsh, p, undefined, keepsGilt('hut'));
    const marsh = parseInt(TOWN_STYLE.blackwindMarsh.roof.slice(1), 16);
    expect(Math.abs(p[0] - ((marsh >> 16) & 255))).toBeLessThanOrEqual(12);
    expect(paintedIn('house')).toEqual(PAINTED_IN);
  });

  it('leaves a part that keeps its colour exactly as painted', () => {
    // Only the roof differs: a wall pixel off the wall's key stays as it was, shade and hue.
    const to = { ...PAINTED_IN, roof: '#7a4a8a' };
    const p = px('#e8dcc0', PAINTED_IN.roof);
    recolour(p, PAINTED_IN, to);
    expect([p[0], p[1], p[2]]).toEqual([0xe8, 0xdc, 0xc0]);
    expect(p[4]).not.toBe(parseInt(PAINTED_IN.roof.slice(1, 3), 16));
  });

  it('gives each market stall its own awning, and keeps its timber and goods', () => {
    const a = coloursFor(piece('stall', 0, 0, 0, 3, 2, TOWN_STYLE.azureFoothills), 'stall');
    const b = coloursFor(piece('stall', 1, 0, 0, 3, 2, TOWN_STYLE.azureFoothills), 'stall');
    expect(a.roof).not.toBe(b.roof);
    expect({ ...a, roof: '' }).toEqual({ ...paintedIn('stall'), roof: '' });
    expect(coloursFor(piece('house', 0, 0, 0, 7, 7, TOWN_STYLE.frostpeak), 'house')).toEqual(TOWN_STYLE.frostpeak);
  });

  it('leaves alone a colour a model keeps everywhere, a bell’s bronze', () => {
    const bronze = '#7d6b45';
    const p = px(bronze, PAINTED_IN.pillar);
    recolour(p, PAINTED_IN, SECT_STYLE.myriadBeast, p, undefined, true, [bronze]);
    expect([p[0], p[1], p[2]]).toEqual([0x7d, 0x6b, 0x45]);
    // A pillar, nearer its own key than the bronze, is still repainted.
    expect(p[4]).not.toBe(parseInt(PAINTED_IN.pillar.slice(1, 3), 16));
  });

  it('leaves gilding gold, and still repaints brown wood', () => {
    expect(isGilt(0xc8, 0xa0, 0x40)).toBe(true);
    expect(isGilt(0x6b, 0x4a, 0x30)).toBe(false);
    expect(isGilt(0xec, 0xe5, 0xd3)).toBe(false);
    const p = px('#c8a040');
    recolour(p, PAINTED_IN, SECT_STYLE.bloodMoon);
    expect([p[0], p[1], p[2]]).toEqual([0xc8, 0xa0, 0x40]);
  });
});

describe('where on a model its paint lies', () => {
  it('marks the paint of the bottom of the model low, and the rest high', () => {
    // Two triangles: one on the ground, one at the top, each painted in its own half of a 4x2 picture.
    const position = [0, 0, 0, 1, 0, 0, 0, 0.1, 0, 0, 1, 0, 1, 1, 0, 0, 0.9, 0];
    const uv = [0, 0, 0.5, 0, 0, 1, 0.5, 0, 1, 0, 0.5, 1];
    const zones = paintZones(position, uv, [0, 1, 2, 3, 4, 5], 4, 2);
    expect(zones[0]).toBe(ZONE.low);
    expect(zones[3]).toBe(ZONE.high);
  });
});

describe('which part of a building its paint is', () => {
  const dark = [0x2a, 0x32, 0x3a, 255];
  const bright = [0xc8, 0xc8, 0xc0, 255];
  // A 4x4 picture, all dark roof tile but one lit edge.
  const picture = () => {
    const p = new Uint8ClampedArray(64);
    for (let i = 0; i < 16; i++) p.set(dark, 4 * i);
    p.set(bright, 4);
    return p;
  };
  // A triangle on the ground (for the model's height), painted in the far corner.
  const ground = { position: [0, 0, 0, 1, 0, 0, 0, 0.1, 0], uv: [1, 1, 1, 0.95, 0.95, 1] };

  it('takes a sloping triangle of dark tiles for roof, lit edge and all', () => {
    // Facing up, painted in the picture's near corner.
    const position = [...ground.position, 0, 1, 0, 1, 1, 0, 0, 1.2, -1];
    const uv = [...ground.uv, 0, 0, 0.75, 0, 0, 0.75];
    const parts = paintParts(position, uv, [0, 1, 2, 3, 4, 5], picture(), 4, 4, PAINTED_IN);
    expect(parts[0]).toBe(0);
    expect(parts[1]).toBe(0);
    // A pixel no triangle is painted with.
    expect(parts[10]).toBe(NO_PART);
    // Repainted by that, the lit edge takes the roof's colour, not the wall's.
    const p = picture();
    recolour(p, PAINTED_IN, SECT_STYLE.hundredPills, p, undefined, true, [], parts);
    expect(p[5]).toBeGreaterThan(p[4] + 10);
  });

  it('never takes an upright triangle for roof, however dark', () => {
    const position = [...ground.position, 0, 1, 0, 1, 1, 0, 0, 1.2, 0];
    const uv = [...ground.uv, 0, 0, 0.75, 0, 0, 0.75];
    const parts = paintParts(position, uv, [0, 1, 2, 3, 4, 5], picture(), 4, 4, PAINTED_IN);
    expect(parts[0]).not.toBe(0);
    expect(parts[0]).not.toBe(NO_PART);
  });
});

describe('paint that gives its own light', () => {
  it('lights the pixels near a glowing colour, and leaves the rest dark', () => {
    const p = new Uint8ClampedArray([40, 70, 200, 255, 120, 120, 120, 255]);
    expect(glowingPaint(p, ['#3050c8'])).toBe(true);
    expect(p[2]).toBeGreaterThan(200);
    expect([p[4], p[5], p[6]]).toEqual([0, 0, 0]);
    expect(p[7]).toBe(255);
    expect(glowingPaint(new Uint8ClampedArray([120, 120, 120, 255]), ['#3050c8'])).toBe(false);
  });
});

describe('how much of the sky’s light a model takes', () => {
  it('gives a prop the most, a dark-walled building more than a plaster one, and the rest what they had', () => {
    for (const prop of ['stoneBath', 'outdoorWeaponRack', 'practiceDummy', 'stele', 'wineJars']) expect(skyLightOf(prop), prop).toBe(4);
    // Logs, planks, stone and mud: black on the side away from the sun under the light set for plaster.
    for (const dark of ['snowLodge', 'wellPavilion', 'granary', 'fisherHut', 'watchtower', 'thatchCottage', 'memorialArch', 'stiltHut']) expect(skyLightOf(dark), dark).toBe(3);
    expect(skyLightOf('earthHouse')).toBe(2);
    // The small things remade in Blender: brick, bronze and dark planks, then paler stone and steel; a
    // waystone's face is turned from the sun most of the day, and takes what a stone prop does.
    for (const dark of ['chimney', 'cauldron', 'boat']) expect(skyLightOf(dark), dark).toBe(3);
    for (const grey of ['swordMonument', 'starArray']) expect(skyLightOf(grey), grey).toBe(2);
    expect(skyLightOf('waystone')).toBe(4);
    expect(skyLightOf('lantern')).toBe(1);
    // Plaster-walled, whoever built them: as dark in shade as each other, and left alone.
    for (const pale of ['house', 'hall', 'teahouse', 'apothecary', 'shophouse', 'inn', 'wineShop', 'farmhouse', 'smithy', 'mountainTemple', 'bambooHouse']) expect(skyLightOf(pale), pale).toBe(1);
  });
});

describe('a sect’s seat built from the world map', () => {
  // Each model as its recipe builds it (art/blender): across, tall, deep, in metres; and the piece it
  // is made for, which is the part of it that stands on the ground.
  const SEAT = {
    gateHall: { size: [26, 18.38, 13.6], piece: { w: 25.4, d: 13 }, stoneTo: 7.92, wallFrom: 9.6 },
    greatPagoda: { size: [14.59, 24.5, 15.35], piece: { w: 12.6, d: 12.6 }, stoneTo: 1.75, wallFrom: 3.9 },
    sectPavilion: { size: [11.77, 8.39, 10.29], piece: { w: 10.2, d: 8 }, stoneTo: 1.35, wallFrom: 2.8 },
    stoneTower: { size: [7.57, 14.07, 7.57], piece: { w: 6, d: 6 }, stoneTo: 9.55, wallFrom: 10.5 },
    pineKnoll: { size: [13.08, 16.33, 11.22], piece: { w: 11, d: 11 }, stoneTo: 0, wallFrom: 16.33 },
  } as const;
  const names = Object.keys(SEAT) as (keyof typeof SEAT)[];

  it('stands each large building at the size the map paints it, not pressed to a town plot', () => {
    for (const name of names) {
      const { size, piece: p } = SEAT[name];
      const box = { min: [-size[0] / 2, 0, -size[2] / 2] as [number, number, number], max: [size[0] / 2, size[1], size[2] / 2] as [number, number, number] };
      const { scale } = fitBuilding(box, p, eavesOf(name));
      for (const s of scale) expect(Math.abs(s - 1), `${name} is drawn ${s.toFixed(3)} times its size`).toBeLessThan(0.01);
    }
    // The gate hall and the pagoda are the large ones: 26 m across, and 24 m tall.
    expect(SEAT.gateHall.size[0]).toBeGreaterThan(25);
    expect(SEAT.greatPagoda.size[1]).toBeGreaterThan(23);
  });

  it('draws the line between stone and timber where each one’s stone stops', () => {
    for (const name of names) {
      const { size, stoneTo, wallFrom } = SEAT[name];
      const line = plinthOf(name) * size[1];
      expect(line, `${name}'s stone`).toBeGreaterThanOrEqual(stoneTo);
      expect(line, `${name}'s walls`).toBeLessThan(wallFrom);
    }
  });

  it('paints the buildings in the sect’s colours and leaves the pine its own', () => {
    const sect = SECT_STYLE.azureCloud;
    for (const name of ['gateHall', 'greatPagoda', 'sectPavilion', 'stoneTower']) {
      expect(coloursFor(piece('house', 0, 0, 0, 6, 6, sect, { model: name }), name)).toEqual(sect);
      expect(paintedIn(name)).toEqual(PAINTED_IN);
      expect(keepsGilt(name)).toBe(false);
      // Bare timber and brass are the same in every sect.
      expect(keptColours(name)).toContain('#c9a13c');
    }
    // The name boards, and the dark of a slit or a lookout's window.
    for (const name of ['gateHall', 'sectPavilion']) expect(keptColours(name)).toContain('#33261f');
    for (const name of ['gateHall', 'stoneTower']) expect(keptColours(name)).toContain('#2a2826');
    expect(coloursFor(piece('house', 0, 0, 0, 11, 11, sect, { model: 'pineKnoll' }), 'pineKnoll')).toEqual(PAINTED_IN);
  });

  it('draws a piece that names one by it, once it has shipped', () => {
    const has = (n: string) => names.includes(n as keyof typeof SEAT) || n === 'house';
    for (const name of names) expect(buildingModelName(piece('house', 0, 0, 0, 6, 6, SECT_STYLE.azureCloud, { model: name }), has)).toBe(name);
    expect(buildingModelName(piece('house', 0, 0, 0, 6, 6, SECT_STYLE.azureCloud, { model: 'stoneTower' }), (n) => n === 'house')).toBe('house');
  });

  it('gives stone and dark needles more of the sky’s light, and plaster what it had', () => {
    for (const stone of ['gateHall', 'stoneTower', 'pineKnoll']) expect(skyLightOf(stone), stone).toBe(3);
    for (const pale of ['greatPagoda', 'sectPavilion']) expect(skyLightOf(pale), pale).toBe(1);
  });
});

// The Gate of Wailing shipped on 8 Dec 2026 and was never seen until 22 Dec: it carries its sect's name
// and emblem, nobody had said where they hang on it, and the shared gate was drawn in its place.
describe('a building with a model of its own', () => {
  it('is drawn by that model in every land, not by the shared one for its kind', () => {
    let own = 0;
    for (const { id } of REGION_MAP) {
      for (const p of siteFor(id).pieces.filter((x) => x.model)) {
        expect(buildingModelName(p, () => true), `${id}: the ${p.model} at ${p.x}, ${p.z}`).toBe(p.model);
        own++;
      }
    }
    expect(own).toBeGreaterThan(100);
    const gates = (id: string) => siteFor(id).pieces.filter((p) => p.kind === 'gate' && p.sect).map((p) => p.model);
    expect(gates('soulValley')).toEqual(['soulGate']);
    expect(gates('venomJungle')).toEqual(['beastGate']);
  });
});
