import { describe, expect, it } from 'vitest';
import { shouldNotify } from './notify';

describe('when a notification is shown', () => {
  it('only when switched on, allowed by the browser, and the game is out of sight', () => {
    expect(shouldNotify({ enabled: true, permission: 'granted', hidden: true })).toBe(true);
    expect(shouldNotify({ enabled: false, permission: 'granted', hidden: true })).toBe(false);
    expect(shouldNotify({ enabled: true, permission: 'denied', hidden: true })).toBe(false);
    expect(shouldNotify({ enabled: true, permission: 'default', hidden: true })).toBe(false);
    expect(shouldNotify({ enabled: true, permission: 'granted', hidden: false })).toBe(false);
  });
});
