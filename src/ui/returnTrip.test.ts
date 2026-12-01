import { beforeEach, describe, expect, it, vi } from 'vitest';

// The way back from a shortage belongs to the cultivator who set off on it (ui/returnTrip.ts). A slot
// switch or a rebirth while it is open must not hand the next cultivator a Back into a plan they
// never made (the connections audit, 2026-11-30).

let rt: typeof import('./returnTrip');
beforeEach(async () => {
  vi.resetModules();
  rt = await import('./returnTrip');
});

const life = (createdAt: number, lives: number) => ({ createdAt, legacy: { lives } });
const RESTORE = { actionId: 'x', mode: 'times' as const, qty: 20, keep: 0, where: 'adder' as const };
const TRIP = { label: 'Minor Healing Pill ×20', page: 'skill:alchemy', itemId: 'spirit_grass', need: 40, restore: RESTORE };

describe('the way back belongs to one cultivator', () => {
  it('stays for the same cultivator, however often it is checked, and Back puts the plan back', () => {
    const a = rt.tripOwnerKey('slot0', life(1, 0));
    rt.noteTripOwner(a);
    rt.setReturnTrip(TRIP);
    rt.noteTripOwner(a);
    expect(rt.currentTrip()).toEqual(TRIP);
    rt.armRestore(RESTORE);
    expect(rt.takeRestore('adder', 'x')).toEqual(RESTORE);
  });

  it('is put away, with any plan waiting to be put back, when another slot is opened', () => {
    rt.noteTripOwner(rt.tripOwnerKey('slot0', life(1, 0)));
    rt.setReturnTrip(TRIP);
    rt.armRestore(RESTORE);
    rt.noteTripOwner(rt.tripOwnerKey('slot1', life(5, 0)));
    expect(rt.currentTrip()).toBeNull();
    expect(rt.takeRestore('adder', 'x')).toBeNull();
  });

  it('is put away when the same slot is reborn', () => {
    const before = rt.tripOwnerKey('slot0', life(1, 2));
    const after = rt.tripOwnerKey('slot0', life(1, 3));
    expect(after).not.toBe(before);
    rt.noteTripOwner(before);
    rt.setReturnTrip(TRIP);
    rt.noteTripOwner(after);
    expect(rt.currentTrip()).toBeNull();
  });

  it('a cancelled detour leaves nothing behind', () => {
    rt.noteTripOwner(rt.tripOwnerKey('slot0', life(1, 0)));
    rt.setReturnTrip(TRIP);
    rt.setReturnTrip(null);
    expect(rt.currentTrip()).toBeNull();
    expect(rt.takeRestore('adder', 'x')).toBeNull();
  });
});
