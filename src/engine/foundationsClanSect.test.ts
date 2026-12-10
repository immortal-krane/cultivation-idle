import { describe, expect, it } from 'vitest';
import { SECT_REMEMBERS_RANK } from '../data/finds';
import { LEAVE_SECT_KARMA, MORTAL_SECTS, SECT_RANKS, TOURNAMENTS } from '../data/sects';
import { SETTLEMENTS } from '../data/settlements';
import { Game } from './game';
import { amount } from './numText';
import { createInitialState, type ChildState } from './state';
import { holdingTag, leavingCosts, nextRankOpens, nextRankTakes, sectStandingTag } from './systems/foundationsClanSect';
import { endLife, rebirthState } from './systems/legacy';

// Whose a clan asset is, what the next sect rank opens, and the price of leaving
// (the Foundations audit, 8 Dec 2026). The tags must say what rebirth and leaving really do.

function newGame(): Game {
  const game = new Game(createInitialState(21, 0), 'test');
  game.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  game.state.action = null;
  game.state.player.realm = 2;
  return game;
}

describe('the Foundations audit: clan holdings and sect rank', () => {
  it('clan tags match rebirth: children, towns and caravans stay with the life, the name and seat pass on', () => {
    const game = newGame();
    const s = game.state;
    const [seat, town, to] = SETTLEMENTS;
    s.clan = { ...s.clan, founded: true, name: 'Lin Clan', seat: seat.id, towns: [{ id: town.id, takenDay: 0, bought: true }] };
    s.clan.caravans = [{ id: 1, to: to.id, stake: 100, size: 'train', back: 9999, escort: null }];
    s.clan.children = [{ uid: 1, name: 'Lin Mei' } as ChildState];
    expect(holdingTag({ kind: 'child' }).owner).toBe('yours');
    expect(holdingTag({ kind: 'caravan' }).line).toContain('lost with it');
    expect(holdingTag({ kind: 'town', bought: true }).line).toContain('stays with this life');
    expect(holdingTag({ kind: 'sectTown', townId: town.id }).owner).toBe('sect');
    endLife(game, 'voluntary');
    const next = rebirthState(game.state)!;
    expect(next.clan.children).toEqual([]);
    expect(next.clan.towns).toEqual([]);
    expect(next.clan.caravans).toEqual([]);
    expect(next.clan.name).toBe('Lin Clan');
    expect(next.clan.seat).toBe(seat.id);
  });

  it('the next rank says what it opens and takes, and leaving lists its price', () => {
    const game = newGame();
    const s = game.state;
    const sect = MORTAL_SECTS.find((x) => x.karmaMin === undefined && x.karmaMax === undefined)!;
    game.joinSect(sect.id);
    s.sect.rank = 1;
    s.sect.totalContribution = 400;
    s.sect.contribution = 150;
    const inner = TOURNAMENTS.find((t) => t.rank === 2)!;
    const opens = nextRankOpens(s)!;
    expect(opens.some((o) => o.includes(inner.name))).toBe(true);
    expect(opens).toContain('the sect remembers you in a later life');
    expect(nextRankTakes(s)).toBe(`Still to go: ${amount(SECT_RANKS[2].contribution - 400)} more contribution.`);

    const costs = leavingCosts(s);
    expect(costs).toContain(`${Math.abs(LEAVE_SECT_KARMA)} karma, as a betrayal`);
    expect(costs.some((c) => c.startsWith('150 unspent'))).toBe(true);
    expect(sectStandingTag(s)!.line).toContain(`Reach ${SECT_RANKS[SECT_REMEMBERS_RANK].name}`);

    // What it said is what leaving does: karma down, rank and contribution gone, the gates shut.
    const karma = s.player.karma;
    game.leaveSect();
    expect(s.player.karma).toBe(karma + LEAVE_SECT_KARMA);
    expect(s.sect.id).toBeNull();
    expect(s.sect.left).toContain(sect.id);
    expect(leavingCosts(s)).toEqual([]);
  });
});
