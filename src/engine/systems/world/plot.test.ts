import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CROP_BY_ID, CROPS, FERTILIZER_YIELD_BONUS } from '../../../data/farming';
import { STARTER_MANUALS } from '../../../data/manuals';
import { PLOT_SLOWER, PLOTS_MOST } from '../../../data/steamWorks';
import { WALK_DAY_SEC } from '../../../data/time';
import { setClock } from '../../clock';
import { Game } from '../../game';
import { deserialize, serialize } from '../../save';
import { createInitialState, type GameState } from '../../state';
import { xpForLevel } from '../../xp';
import { growthTarget } from '../farming';
import { itemCount } from '../inventory';
import { endLife, rebirthState } from '../legacy';
import { CARE_MOST, CARE_YIELD, carePlot, careWhy, digPlot, growsFor, plotView, reapPlot, sowPlot, sowWhy } from './plot';

const NOW = Date.UTC(2026, 9, 6, 12), BED = 'redDust:yard.bed', RICE = CROP_BY_ID.spiritRice, LONG = CROP_BY_ID.jadeGinseng;
let g: Game;
const s = (): GameState => g.state;
const wait = (sec: number): void => { s().time.worldSec += sec; };
const ripen = (): void => wait(growsFor(CROP_BY_ID[plotView(s(), BED)!.crop]));
beforeEach(() => {
  setClock(() => NOW);
  g = new Game(createInitialState(7, NOW), 'plot-test');
  g.createCharacter({ name: 'Wei Lan', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: STARTER_MANUALS[0], path: 'jian' });
  s().tutorial.announced.push('skill:farming');
  Object.assign(s().bank, { spirit_rice: 100, jade_ginseng: 10 });
});
afterEach(() => { g.dispose(); setClock(null); });

describe('a bed of earth', () => {
  it('takes one seed, grows many times slower than a field, waits when it is ripe, and is brought in once', () => {
    expect(sowPlot(g, BED, 'spiritRice')).toBe(true);
    expect(itemCount(s(), 'spirit_rice')).toBe(99);
    expect(growsFor(RICE)).toBe(growthTarget(RICE) * PLOT_SLOWER);
    wait(growsFor(RICE) - 1);
    expect(plotView(s(), BED)).toMatchObject({ ready: false, nextSec: 1 });
    expect(reapPlot(g, BED, 'spiritRice')).toEqual([]);
    wait(1e6);
    const xp = s().skills.farming.xp;
    expect(reapPlot(g, BED, 'spiritGrass')).toEqual([]);
    const [[id, qty]] = reapPlot(g, BED, 'spiritRice');
    expect([id, itemCount(s(), 'spirit_rice')]).toEqual(['spirit_rice', 99 + qty]);
    expect(qty).toBeGreaterThanOrEqual(RICE.yield[0]);
    expect(reapPlot(g, BED, 'spiritRice')).toEqual([]);
    expect([plotView(s(), BED), itemCount(s(), 'spirit_rice'), s().skills.farming.xp]).toEqual([null, 99 + qty, xp]);
  });

  it('never bears more for a seed than a field at its best', () => {
    expect(CARE_MOST * CARE_YIELD).toBeLessThan(FERTILIZER_YIELD_BONUS);
    let most = 0, least = 99;
    for (let i = 0; i < 400; i++) {
      sowPlot(g, BED, 'spiritRice');
      s().kept.world.plots[0].cared = 99;
      ripen();
      const [[, qty]] = reapPlot(g, BED, 'spiritRice');
      most = Math.max(most, qty);
      least = Math.min(least, qty);
    }
    expect(most).toBe(Math.round(RICE.yield[1] * (1 + CARE_MOST * CARE_YIELD)));
    expect(least).toBeGreaterThan(RICE.yield[0]);
    expect(most).toBeLessThan(Math.round(RICE.yield[1] * (1 + FERTILIZER_YIELD_BONUS)));
  });

  it('is looked after once on a day of the walk, for some days, and not when it is ripe', () => {
    s().skills.farming.xp = xpForLevel(LONG.level);
    expect(careWhy(s(), BED)).toContain('Nothing');
    expect(sowPlot(g, BED, 'jadeGinseng')).toBe(true);
    expect(carePlot(g, BED)).toBe(false);
    const until = Math.floor(growsFor(LONG) / WALK_DAY_SEC);
    expect(until).toBeGreaterThan(CARE_MOST);
    for (let i = 0; i < CARE_MOST; i++) { wait(WALK_DAY_SEC); expect([carePlot(g, BED), carePlot(g, BED)]).toEqual([true, false]); }
    expect(plotView(s(), BED)!.cared).toBe(CARE_MOST);
    s().kept.world.plots[0].day = 0;
    expect(careWhy(s(), BED)).toContain('all the care');
    s().kept.world.plots[0].cared = 0;
    ripen();
    expect(careWhy(s(), BED)).toContain('ripe');
  });

  it('is dug up again for the seed, and for nothing more', () => {
    sowPlot(g, BED, 'spiritRice');
    expect([digPlot(g, BED, 'spiritGrass'), digPlot(g, BED, 'spiritRice'), digPlot(g, BED, 'spiritRice')]).toEqual([false, true, false]);
    expect(itemCount(s(), 'spirit_rice')).toBe(100);
    sowPlot(g, BED, 'spiritRice');
    ripen();
    expect(digPlot(g, BED, 'spiritRice')).toBe(false);
  });

  it('refuses what could not be grown in a field, what the bed is not for, a bed that is taken, and a ninth', () => {
    expect(sowWhy(s(), BED, 'jadeGinseng')).toContain('Farming 20');
    expect(sowWhy(s(), BED, 'flameLily')).toContain('Requires');
    expect(sowWhy(s(), BED, 'spiritRice', ['spiritGrass'])).toContain('does not grow');
    expect(sowWhy(s(), BED, 'toString')).toContain('does not grow');
    expect(sowWhy(s(), 'constructor', 'spiritRice')).toContain('does not grow');
    expect(sowWhy(s(), BED, 'spiritGrass')).toBe(itemCount(s(), 'spirit_grass') ? null : 'You hold 0 of 1 Spirit Grass.');
    s().locked.push('spirit_rice');
    expect(sowWhy(s(), BED, 'spiritRice')).toContain('locked');
    s().locked = [];
    for (let i = 0; i < PLOTS_MOST; i++) expect(sowPlot(g, `${BED}${i}`, 'spiritRice')).toBe(true);
    expect(sowPlot(g, `${BED}0`, 'spiritRice')).toBe(false);
    expect(sowPlot(g, BED, 'spiritRice')).toBe(false);
    expect(itemCount(s(), 'spirit_rice')).toBe(100 - PLOTS_MOST);
    s().kept.world.plots = [];
    s().legacy.seasonal = true;
    expect(sowWhy(s(), BED, 'spiritRice')).toContain('Ranked Ascent');
  });

  it('is kept by the save and by the next life, and gives the rare find no oftener than a field', () => {
    sowPlot(g, BED, 'spiritRice');
    const kept = structuredClone(s().kept.world.plots);
    expect(deserialize(serialize(s()))!.kept.world.plots).toEqual(kept);
    const crop = CROPS.find((c) => c.id === 'jadeGinseng')!;
    let found = 0;
    for (let i = 0; i < 2000; i++) { s().kept.world.plots = [{ at: BED, crop: crop.id, since: s().time.worldSec, cared: 0, day: 0 }]; ripen(); found += reapPlot(g, BED, crop.id).length - 1; }
    expect(found / 2000).toBeLessThan(crop.bonus!.chance * 1.6);
    expect(found).toBeGreaterThan(0);
    s().kept.world.plots = kept;
    endLife(g, 'oldAge');
    expect(rebirthState(s())!.kept.world.plots).toEqual(kept);
  });
});
