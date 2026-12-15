import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cloudSum } from '../engine/save';
import { SAVE_VERSION } from '../engine/state';
import { resolveOpening } from '../platform/syncRules';
import { linkStep } from './accountChoice';
import { handoffKey, handoffOf } from './handoff';
import { returnSpot } from './steamPlace';
import { steamPatch } from './steamWrite';

// The website still agrees with the shared vectors the Steam client's C# is tested against
// (shared/vectors, unity/Core.Tests). A change here that breaks one is a change to the protocol both
// editions speak: export again (npm run shared) and run the C# tests (npm run crossplay) with it.

const read = <T>(name: string): T => JSON.parse(readFileSync(resolve(__dirname, '../../shared/vectors', name), 'utf8')) as T;

describe('shared vectors (website side)', () => {
  it('the shared export is of this save version', () => {
    // A stale export makes the Steam build open every current cultivator read only. After a new
    // SAVE_VERSION: npm run shared, and commit shared/ with it.
    expect(read<{ saveVersion: number }>('../content/ids.json').saveVersion, 'shared/ is stale: npm run shared').toBe(SAVE_VERSION);
  });
  it('numbers cross as the same JSON text', () => {
    for (const v of read<{ bits: string; json: string }[]>('numbers.json')) {
      const n = new Float64Array(new Uint8Array(Buffer.from(v.bits, 'hex')).buffer)[0];
      expect(JSON.stringify(n)).toBe(v.json);
    }
  });
  it('the cloud checksum', () => {
    for (const v of read<{ json: string; sum: string }[]>('cloudsum.json')) expect(cloudSum(JSON.parse(v.json))).toBe(v.sum);
  });
  it('the hand-off reading', () => {
    for (const v of read<{ save: string; key: string }[]>('handoff.json')) expect(handoffKey(handoffOf(JSON.parse(v.save)))).toBe(v.key);
  });
  it('what the Steam client writes', () => {
    for (const v of read<{ row: string; place: never; knownVersion: number; found?: string[]; out: string }[]>('steamPatch.json'))
      expect(JSON.stringify(steamPatch(JSON.parse(v.row), v.place, v.knownVersion, v.found))).toBe(v.out);
  });
  it('where the Steam client returns', () => {
    for (const v of read<{ save: string; expect: unknown }[]>('returnSpot.json')) expect(returnSpot(JSON.parse(v.save))).toEqual(v.expect);
  });
  it('opening a cultivator on two devices', () => {
    for (const v of read<{ local: never; base: never; cloud: never; expect: string }[]>('opening.json')) expect(resolveOpening(v.local, v.base, v.cloud)).toBe(v.expect);
  });
  it('linking a PC cultivator', () => {
    for (const v of read<{ pc: number; account: [number, number][]; max: number; expect: unknown }[]>('linkStep.json'))
      expect(linkStep({ identity: v.pc }, v.account.map(([identity, slot]) => ({ identity, slot })), v.max)).toEqual(v.expect);
  });
});
