import { describe, expect, it } from 'vitest';
import { windowView } from './windowView';

// The hall's window: the world's hour and season outside (windowView.ts).

describe('the view from the window', () => {
  it('follows the hour: stars at night, and a day sky that is not the night one', () => {
    const night = windowView(23, 'spring', 2);
    const noon = windowView(12, 'spring', 2);
    expect(night.stars).toBe(true);
    expect(noon.stars).toBe(false);
    expect(noon.sky).not.toEqual(night.sky);
    expect(windowView(6, 'spring', 2).sky).not.toEqual(noon.sky);
    expect(windowView(18, 'spring', 2).sky).not.toEqual(noon.sky);
  });

  it('follows the season: blossom, afternoon rain, leaves, snow', () => {
    expect(windowView(10, 'spring', 2).weather).toBe('petals');
    expect(windowView(15, 'summer', 2).weather).toBe('rain');
    expect(windowView(9, 'summer', 2).weather).toBeNull();
    expect(windowView(10, 'autumn', 2).weather).toBe('leaves');
    expect(windowView(10, 'winter', 2).weather).toBe('snow');
  });

  it('above the clouds, the weather is all below you', () => {
    expect(windowView(10, 'winter', 9).weather).toBeNull();
    expect(windowView(10, 'winter', 9).sky[0]).not.toBe(windowView(10, 'winter', 2).sky[0]);
  });
});
