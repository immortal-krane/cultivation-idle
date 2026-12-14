// Test vectors for the Steam world's ground (unity/AscendantDaoSteam/Assets/Scripts/Core/WalkLand.cs):
// the web walk's land before anything is built on it, at fixed points in every region, so the C# port
// is checked to give the website's numbers (unity/Core.Tests). Written with the rest of shared/:
//
//   npm run shared
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, it } from 'vitest';
import { LAND } from '../src/world3d/regions';
import { hillHeight, smoothstep } from '../src/world3d/terrain';

const RUN = import.meta.env.MODE === 'shared';
const OUT = resolve(__dirname, '../shared/vectors/walkLand.json');

/** Points inside and far past the web walk's edge, the ground the Steam world carries on. */
const POINTS: [number, number][] = [
  [0, 0], [17.5, -41.25], [-72, 0], [150, 150], [200, -300], [-450, 120], [333.3, 512.7],
  [-600, -600], [640, -640], [-1234.5, 987.25], [2048, 0.125], [-0.5, -3000],
];

describe.skipIf(!RUN)('shared walk land vectors', () => {
  it('writes shared/vectors/walkLand.json', () => {
    const regions = Object.entries(LAND).map(([id, land]) => ({
      id,
      seed: land.seed, amp: land.amp, scale: land.scale, terrace: land.terrace,
      points: POINTS.map(([x, z]) => {
        const hill = hillHeight(land, x, z);
        let terraced = hill;
        if (land.terrace > 0) {
          const q = hill / land.terrace;
          terraced = (Math.floor(q) + smoothstep(0.78, 1, q - Math.floor(q))) * land.terrace;
        }
        return { x, z, hill, terraced };
      }),
    }));
    mkdirSync(join(OUT, '..'), { recursive: true });
    writeFileSync(OUT, `${JSON.stringify(regions, null, 1)}\n`);
  });
});
