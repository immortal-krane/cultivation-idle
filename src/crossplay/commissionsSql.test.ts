import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COMMISSIONS } from '../data/commissions';

// The server only pays an errand it knows (migration 034 lists them by hand). This keeps that list
// and the game's errands the same: a new errand in data/commissions.ts fails here until a migration
// adds it to the server's list too.
describe('the errands the server accepts', () => {
  it('match the errands the game has', () => {
    const sql = readFileSync(new URL('../../supabase/migrations/034_commission_receipts.sql', import.meta.url), 'utf8');
    const list = /which not in \(([^)]*)\)/.exec(sql);
    expect(list, 'claim_commission names its errands').not.toBeNull();
    const server = [...list![1].matchAll(/'([^']+)'/g)].map((x) => x[1]).sort();
    expect(server).toEqual(Object.keys(COMMISSIONS).sort());
  });
});
