import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ACQUIRED_PHYSIQUES } from '../data/physiques';
import { RANKED_TREASURES } from '../data/treasures';
import { deserialize, serialize } from './save';
import { SAVE_VERSION } from './state';
import { projectQueue, queueShortages } from './systems/batchPlan';
import { effectivePotency } from './systems/treasures';
import { forgeOptions } from './systems/gearForge';
import { specPreview } from './systems/physique';
import { worldWork } from './systems/worldGrowth';

// A save from before the 2026-11-21 package, with everything the package touches, loads and works.

const FIXTURE = 'e2e/.shot-save.json';

describe.skipIf(!existsSync(FIXTURE))('an old save', () => {
  it('loads at the new version with its queue, gear, treasures, bodies, worlds and lives', () => {
    const raw = JSON.parse(readFileSync(FIXTURE, 'utf8'));
    // The fixture is rebuilt now and then (npm run shots), so it may be as new as the game: loading must
    // still work, which is what this checks.
    expect(raw.version).toBeLessThanOrEqual(SAVE_VERSION);
    delete raw.sum;
    const body = ACQUIRED_PHYSIQUES.find((d) => !d.element)!;
    const top = RANKED_TREASURES.find((t) => t.rank === 1)!;
    // What a long-played save of the old version would hold.
    raw.activityQueue = [
      { kind: 'craft', actionId: 'mine_copper', qty: 20, made: 7 },
      { kind: 'timed', activity: 'meditate', sec: 3600, spent: 0 },
    ];
    raw.action = { type: 'meditate', queued: true };
    raw.bank.wooden_sword = 2;
    raw.treasures.owned.push({ uid: 9001, defId: top.id, subdued: true, devoured: 69, devourPoints: 0, foundAt: 0 });
    raw.physique.bodies = [{ id: body.id, stage: 6, progress: 0 }];
    raw.legacy.worlds = { fire: { stage: 2, progressSec: 100, paid: true, region: 'x' } };
    raw.legacy.lives = 3;
    delete raw.idleActivity;
    const s = deserialize(JSON.stringify(raw));
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.idleActivity).toBe('meditate');
    expect(s.activityQueue).toHaveLength(2);
    expect(projectQueue(s).pool.get('copper_ore')).toBeGreaterThanOrEqual(13);
    expect(queueShortages(s)).toHaveLength(2);
    const fed = s.treasures.owned.find((t) => t.uid === 9001)!;
    expect(fed.devoured).toBe(69);
    expect(effectivePotency(fed)).toBe(100);
    expect(forgeOptions(s, 'wooden_sword').length).toBeGreaterThan(0);
    expect(specPreview(s, body.id, body.fullModifiers[0].key)).toBeTruthy();
    expect(worldWork(s, 'fire').worked).toBe(true);
    expect(s.legacy.lives).toBe(3);
    // And it saves and loads again unchanged.
    expect(deserialize(serialize(s)).activityQueue).toEqual(s.activityQueue);
  });
});
