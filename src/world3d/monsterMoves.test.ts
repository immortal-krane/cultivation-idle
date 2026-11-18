import { describe, expect, it } from 'vitest';
import { HUNTING_GROUND_BY_ID, AGGRO_RADIUS } from '../data/hunt';
import { MONSTERS } from '../data/combat';
import { alerted, beastPose, DIE_SEC, FLINCH_SEC, LUNGE_SEC, rigAct, strikeClip } from './beastMotion';
import { BODY_PLAN, bendGlsl, type BodyPlan } from './bodyBend';
import { ALERT_SEC, newHerd, tickHerd, wound } from './herd';
import { beastModelFor, monsterModelFor, pickClips } from './playerModel';

// Monsters that move their bodies (beastMotion.ts, bodyBend.ts, herd.ts): the roar on seeing you,
// a rigged one's blow, flinch and fall, and the beasts that bend.

const AT = { x: 50, z: -40 };

describe('a monster that sees you', () => {
  it('stands its ground a moment, facing you, roaring, before it comes', () => {
    const h = newHerd(HUNTING_GROUND_BY_ID.lowerTerraces, AT, 1);
    const wolf = h.foes.find((f) => f.monsterId === 'greyWolf') ?? h.foes.find((f) => f.monsterId !== 'spiritRabbit')!;
    const me = { x: wolf.x + AGGRO_RADIUS - 1, z: wolf.z };
    const start = { x: wolf.x, z: wolf.z };
    tickHerd(h, 1 / 30, me);
    expect(wolf.mode).toBe('chase');
    for (let t = 0; t < ALERT_SEC - 0.1; t += 1 / 30) tickHerd(h, 1 / 30, me);
    expect(Math.hypot(wolf.x - start.x, wolf.z - start.z)).toBeLessThan(0.01);
    expect(Math.abs(wolf.facing - Math.PI / 2)).toBeLessThan(0.2);
    for (let t = 0; t < 1; t += 1 / 30) tickHerd(h, 1 / 30, me);
    expect(Math.hypot(wolf.x - start.x, wolf.z - start.z)).toBeGreaterThan(1);
  });

  it('comes at once if you strike it first, or strike it as it roars', () => {
    const h = newHerd(HUNTING_GROUND_BY_ID.lowerTerraces, AT, 1);
    const wolf = h.foes.find((f) => f.monsterId !== 'spiritRabbit')!;
    wolf.timer = 3;
    wound(wolf, 1);
    expect(wolf.mode).toBe('chase');
    expect(wolf.timer).toBeLessThanOrEqual(0);
  });

  it('rears up as it roars, if it has no bones to roar with', () => {
    const p = beastPose({ mode: 'chase', age: ALERT_SEC / 2, speed: 0, windup: 0, falling: 1, t: 0, height: 2, alert: true });
    expect(p.pitch).toBeLessThan(-0.2);
    expect(p.squash).toBeGreaterThan(1.05);
    expect(alerted('chase', 'roam', 0.2)).toBe(true);
    expect(alerted('chase', 'recover', 0.2)).toBe(false);
    expect(alerted('chase', 'roam', ALERT_SEC + 0.1)).toBe(false);
  });
});

describe('a monster with bones', () => {
  it('falls, strikes, roars and flinches by its own clips, in that order of need', () => {
    expect(rigAct({ mode: 'dead', age: 0, alert: false, struckAgo: 0 })).toBe('die');
    expect(rigAct({ mode: 'windup', age: 0, alert: false, struckAgo: 0 })).toBe('strike');
    expect(rigAct({ mode: 'recover', age: LUNGE_SEC / 2, alert: false, struckAgo: 0 })).toBe('strike');
    expect(rigAct({ mode: 'chase', age: 0.1, alert: true, struckAgo: 9 })).toBe('roar');
    expect(rigAct({ mode: 'chase', age: 2, alert: false, struckAgo: FLINCH_SEC / 2 })).toBe('flinch');
    expect(rigAct({ mode: 'chase', age: 2, alert: false, struckAgo: 9 })).toBeNull();
    expect(DIE_SEC).toBeGreaterThan(1);
  });

  it('a king strikes heavy, a caster with an art, the rest a plain blow', () => {
    const clips = pickClips(['Walk', 'Run', 'Stand', 'Attack', 'Heavy', 'Cast', 'Flinch', 'Die', 'Die2', 'Roar']);
    expect(clips.die).toEqual(['Die', 'Die2']);
    expect(clips.roar).toBe('Roar');
    expect(strikeClip(clips, 'revenantSoldier', false)).toBe('Attack');
    expect(strikeClip(clips, 'godCorpse', true)).toBe('Heavy');
    expect(strikeClip(clips, 'jungleShaman', false)).toBe('Cast');
    expect(pickClips(['Walk', 'Run', 'Stand']).die).toEqual([]);
  });
});

describe('a beast without bones', () => {
  it('bends by a body that is really its own: every one named is a monster or a tamed beast with a model', () => {
    for (const id of Object.keys(BODY_PLAN)) {
      const known = (id in MONSTERS ? monsterModelFor(id) : null) ?? beastModelFor(id);
      expect(known, id).not.toBeNull();
    }
  });

  it('every kind of body bends the vertex it is given, and only that', () => {
    for (const plan of ['slither', 'wings', 'legs', 'hem'] as BodyPlan[]) {
      const glsl = bendGlsl(plan);
      expect(glsl, plan).toContain('transformed.');
      expect(glsl, plan).not.toContain('gl_Position');
    }
  });
});
