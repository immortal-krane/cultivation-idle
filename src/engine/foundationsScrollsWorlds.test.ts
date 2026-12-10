// The Foundations audit, 8 Dec 2026: a scroll names its result first, and the Three Thousand introduce
// a world from its Dao, with tending and sanctuaries said only when a world can use them.
import { describe, expect, it } from 'vitest';
import { TECHNIQUES } from '../data/combat';
import { ITEM_LIST } from '../data/items';
import { MAIN_DAO_REGION } from '../data/worlds';
import { Game } from './game';
import { createInitialState } from './state';
import { scrollKindLead, scrollLead } from './systems/foundationsScrolls';
import { anySanctuary, firstWorldsIntro, sanctuaryWhen, tendingGate, worldLitBy } from './systems/foundationsThreeThousand';

function fresh(): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({ name: 'Walker', root: { grade: 'human', elements: [{ element: 'fire', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  return g;
}

const artScroll = (onJian: boolean) =>
  ITEM_LIST.find((i) => {
    const t = i.teaches;
    if (t?.kind !== 'technique' || i.id.includes('sutra')) return false;
    const art = TECHNIQUES[t.id];
    return art && !art.sixPath && (art.path === 'jian') === onJian;
  })!;

describe('a scroll names what reading it does', () => {
  it('a cultivation manual changes your meditation rate and says its element against your root', () => {
    const s = fresh().state;
    const read = scrollLead(s, 'manual_nine_suns')!;
    expect(read.lead).toBe('Changes your meditation rate');
    expect(read.lines[0].text).toContain('Fire');
    expect(read.lines[1].text).toContain('Matches your spirit root');
    expect(read.lines[1].tone).toBe('good');
    expect(read.lines[2].text).toContain('switch to it');
  });

  it('a martial scroll teaches a combat art and says whether your path and weapon fit', () => {
    const s = fresh().state;
    expect(scrollLead(s, artScroll(true).id)!.lines.some((l) => l.text === 'Your path and weapon fit it.')).toBe(!!s.equipment.weapon);
    s.equipment.weapon = null;
    const own = scrollLead(s, artScroll(true).id)!;
    expect(own.lead).toBe('Learn a combat art');
    expect(own.lines[0].text).toContain('straight sword');
    // The sword set down: the path fits and the hand does not.
    expect(own.lines.some((l) => l.text.startsWith('Your path fits, but your hand does not') && l.tone === 'bad')).toBe(true);
    const other = scrollLead(s, artScroll(false).id)!;
    expect(other.lines.some((l) => l.text.startsWith('You walk') && l.tone === 'bad')).toBe(true);
    expect(scrollKindLead(artScroll(false).id)).toBe('Learn a combat art');
  });

  it('says nothing for an item that teaches nothing', () => {
    expect(scrollKindLead(ITEM_LIST.find((i) => !i.teaches)!.id)).toBeNull();
  });
});

describe('the Three Thousand introduce a world from its Dao', () => {
  it('names the Dao that lit the first world, until a world is worked', () => {
    const g = fresh();
    const s = g.state;
    expect(firstWorldsIntro(s)).toBeNull();
    s.daos.fire.level = 6;
    expect(worldLitBy(s, 'fire')).toBe('Your Dao of Fire lit this world when it reached Dao Seed.');
    expect(firstWorldsIntro(s)?.text).toContain('Your Dao of Fire lit its world');
    s.legacy.worlds = { fire: { stage: 0, progressSec: 0, paid: true, region: MAIN_DAO_REGION.fire } };
    expect(firstWorldsIntro(s)).toBeNull();
  });

  it('folds tending away until the offering is made, and says sanctuaries come at the last step', () => {
    const s = fresh().state;
    s.daos.fire.level = 6;
    const closed = tendingGate(s, 'fire');
    expect(closed.open).toBe(false);
    expect(closed.text).toContain('offering');
    expect(sanctuaryWhen(s, 'fire')).toContain('Earth Immortal');
    expect(anySanctuary(s)).toBe(false);

    s.legacy.worlds = { fire: { stage: 0, progressSec: 0, paid: true, region: MAIN_DAO_REGION.fire } };
    expect(tendingGate(s, 'fire').open).toBe(true);

    s.legacy.worlds.fire.stage = 4;
    expect(sanctuaryWhen(s, 'fire')).toBeNull();
    expect(anySanctuary(s)).toBe(true);
  });

  it('drops the realm from the sanctuary line once you have it', () => {
    const s = fresh().state;
    s.daos.fire.level = 6;
    s.player.realm = 9;
    expect(sanctuaryWhen(s, 'fire')).toBe('Grown to Sanctuary, it can be made active for a lasting bonus from its Dao.');
  });
});
